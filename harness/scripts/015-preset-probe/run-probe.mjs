/**
 * 派发 002 · 探针驱动：在**真实 profile 内 boot** 起探针，并把 boot 期间的 stderr 完整落盘。
 *
 * 为什么不用 `--help`：`--help` 打完用法即退，插件图未必来得及激活 + 我们的 `ctx.inject`
 * 回调未必来得及触发 ⇒ 会得到"服务未就绪"的**假阴性**。sdk profile 的入口是 stdio JSON-RPC
 * 服务（"serve one SDK runtime until its client disconnects"），所以本驱动**保持 stdin 打开**
 * 让进程活到超时，再收回 stderr 作为原始证据。
 *
 * 用法：
 *   node harness/scripts/015-preset-probe/run-probe.mjs <label> [patchFile]
 * 环境：
 *   DSH_HOME         执行根 home（缺省自建临时 home）；已带 profile 则不重播
 *   TRAE_015_OUT     探针报告目录，默认 D:\Code\_trae-015
 *   PROBE_MS         存活毫秒数，默认 20000
 *   D15_DSH_BIN      dsh 入口覆盖（验证用，可指桩）
 *   D015_PLUGIN_SRC  插件实体源覆盖（验证「缺插件」用）
 *
 * 挂法（2026-12-05 老大＋WB 定案）：**A 类自装** —— 插件实体由本驱动 `cpSync` 进
 * `<home>/profiles/sdk/node_modules/@larryagent/`，加载走插件自带的 `cordis.patch.yml` insert；
 * ⛔ 不走 `dsh plugin add`、⛔ 不写源 profile（源 profile 的 deps/bundles 里没有它是**预期**）。
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { assertDshHomeIsolated, markUnguarded, seedProfileHome } from '../embed-probe/probe-guard.mjs'

const [label, patchArg] = process.argv.slice(2)
if (!label) {
  console.error('usage: node run-probe.mjs <label> [patchFile]')
  process.exit(2)
}
// 本轮起跑时刻：用于判定 probe.json 是不是本轮新写的（见 exit 处的「本轮命中才认」）
const RUN_STARTED_AT = Date.now()

const REPO = resolve(import.meta.dirname, '..', '..', '..')
const HARNESS = resolve(REPO, 'harness')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')

/**
 * 隔离 home（2026-12-05 改为 **a-1″** `seedProfileHome`）：白名单 junction ＋ `@larryagent` **实拷**。
 *
 * 为什么从 a-1′ 换掉：a-1′ 把整个 `node_modules` junction 到源 profile ⇒ 往
 * `node_modules/@larryagent/` 写就是**写源**。自装挂法必须能安全写 home 的 `@larryagent`，
 * 所以改用已裁定的 a-1″（WB 2026-12-03 核验通过；`@larryagent` 实拷＝唯一已知写点）。
 * 未给 DSH_HOME 时自建临时 home（脚本仍可独立运行）。
 */
function ensureIsolatedHome() {
  const provided = process.env.DSH_HOME
  const dshHome = provided && provided.trim() !== '' ? provided : mkdtempSync(join(tmpdir(), '015-probe-'))
  const profileDir = join(dshHome, 'profiles', 'sdk')
  if (!existsSync(join(profileDir, 'package.json'))) {
    seedProfileHome({ dshHome, sourceProfile: SRC_SDK })
  }
  return dshHome
}

const DSH_HOME = ensureIsolatedHome()

/**
 * 自装 ＋ 播种后校验（2026-12-05 · 老大＋WB 定案「判据 3 走自装挂法」）。
 *
 * 为什么：015 原是「B 类（靠源 profile）」孤例 —— 2026-12-02 的 a-1′ 迁移把 home 来源改成
 * `.dsh-home/profiles/sdk`，而 `@larryagent/plugin-015-preset-probe` 只装在**真实 home**
 * ⇒ 迁完插件没了、探针静默不跑，再被 exit 处读旧 `probe.json` 冒充本轮（12-02 假 ✅）。
 * 现在改成和 `32a` 那 7 个入口一样的 **A 类自装**：实体拷进 home、加载走插件自带 patch insert。
 *
 * 缺插件（源不在 / 装完不在 home / 缺 patch）⇒ **throw，⛔ 不放行到起 dsh**（"失败要响"优先）。
 */
const REQUIRED_PLUGIN = '@larryagent/plugin-015-preset-probe'
const PLUGIN_SRC = process.env.D015_PLUGIN_SRC ?? join(HARNESS, 'packages', 'plugin-015-preset-probe')
const dstModules = join(DSH_HOME, 'profiles', 'sdk', 'node_modules')
const pluginDst = join(dstModules, '@larryagent', 'plugin-015-preset-probe')
if (!existsSync(PLUGIN_SRC)) {
  throw new Error(
    `[015] 自装失败：缺 ${REQUIRED_PLUGIN} —— 插件源不存在 ${PLUGIN_SRC}（可用 D015_PLUGIN_SRC 覆盖）` +
    ' ⇒ ⛔ 不起 dsh。',
  )
}
mkdirSync(join(dstModules, '@larryagent'), { recursive: true })
cpSync(PLUGIN_SRC, pluginDst, { recursive: true })
{
  // 播种后校验（自装模式）：**我装的那份**必须在 home 里，且包名对得上
  const pkgPath = join(pluginDst, 'package.json')
  const pkg = existsSync(pkgPath) ? JSON.parse(readFileSync(pkgPath, 'utf8')) : null
  if (pkg?.name !== REQUIRED_PLUGIN) {
    throw new Error(
      `[015] 自装校验失败：缺 ${REQUIRED_PLUGIN} —— ${pluginDst} 里没有它（name=${pkg?.name ?? 'null'}）` +
      ' ⇒ ⛔ 不起 dsh。',
    )
  }
}
const SELF_PATCH = join(pluginDst, 'cordis.patch.yml')
if (!existsSync(SELF_PATCH)) {
  throw new Error(`[015] 自装校验失败：缺插件自带的 insert patch ${SELF_PATCH} ⇒ ⛔ 不起 dsh。`)
}
console.log(`[015] 自装完成：${pluginDst}（加载＝--patch insert；源 profile 的 deps/bundles 不含该插件＝预期）`)
const OUT_ROOT = process.env.TRAE_015_OUT ?? 'D:\\Code\\_trae-015'
const RUNS = join(OUT_ROOT, 'runs')
const ALIVE_MS = Number(process.env.PROBE_MS ?? 20_000)
// 隔离 home 不自带 `profiles/node_modules`（那层由 dsh 启动时自建）；dsh 入口改用 harness 安装树
const BIN = process.env.D15_DSH_BIN ?? join(HARNESS, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')

mkdirSync(RUNS, { recursive: true })

// 自装挂法：插件行由插件自带的 `cordis.patch.yml` insert；`--patch` 可重复（dsh bin 明确支持
// `--patch a.yml --patch b.yml`），调用方若另给 patch 一并带上。
const args = [BIN, '--profile', 'sdk', '--patch', SELF_PATCH]
if (patchArg !== undefined) args.push('--patch', resolve(patchArg))

// B1-c：断言打在真正起 dsh 的那一刻
const unguarded = markUnguarded({ label: '015-preset-probe' })
if (unguarded.unguarded) console.error(unguarded.line)
assertDshHomeIsolated({ dshHome: DSH_HOME, cwd: process.cwd(), repoRoot: REPO })

const child = spawn(process.execPath, args, {
  cwd: process.cwd(),
  env: { ...process.env, DSH_HOME, CI: '1', TRAE_015_OUT: OUT_ROOT },
  stdio: ['pipe', 'pipe', 'pipe'],
})

let out = ''
let err = ''
child.stdout.on('data', (d) => (out += d.toString('utf8')))
child.stderr.on('data', (d) => (err += d.toString('utf8')))

const closeStdin = setTimeout(() => child.stdin.end(), ALIVE_MS)
const kill = setTimeout(() => child.kill('SIGKILL'), ALIVE_MS + 3_000)

child.on('exit', (code, signal) => {
  clearTimeout(closeStdin)
  clearTimeout(kill)
  writeFileSync(join(RUNS, `${label}.stdout.txt`), out)
  writeFileSync(join(RUNS, `${label}.stderr.txt`), err)
  // 2026-12-05（WB 判据 1/3）：**本轮命中 `[015PROBE]` 才认 `probe.json`，且必须是本轮新写的**。
  // ⛔ 不再无条件读旧件 —— 「旧件冒充本轮」是 12-02 假 ✅ 的来源（源 profile 缺插件 ⇒ 探针没跑）。
  const lines = err.split(/\r?\n/).filter((l) => l.includes('[015PROBE]'))
  const ranThisRound = lines.length > 0
  const probePath = join(OUT_ROOT, 'probe.json')
  const runProbePath = join(RUNS, `${label}.probe.json`)
  let probe = null
  if (!ranThisRound) {
    console.log('--- 本轮未运行：零 [015PROBE] 命中 ⇒ ⛔ 不读旧 probe.json、不产出 runs/<label>.probe.json')
    if (existsSync(runProbePath)) {
      console.log(`--- ⚠️ 已存在旧件（非本轮产出，⛔ 勿引用）：${runProbePath} mtime=${statSync(runProbePath).mtime.toISOString()}`)
    }
    process.exitCode = 3
  } else if (!existsSync(probePath)) {
    console.log(`--- 本轮有 [015PROBE] 命中（${lines.length} 行），但 ${probePath} 不存在 ⇒ 不产出 runs/<label>.probe.json`)
    process.exitCode = 3
  } else if (statSync(probePath).mtimeMs < RUN_STARTED_AT) {
    console.log(`--- 本轮有 [015PROBE] 命中，但 ${probePath} mtime=${statSync(probePath).mtime.toISOString()} 早于本轮起跑 ⇒ 疑为旧件，不采信、不产出`)
    process.exitCode = 3
  } else {
    try {
      probe = JSON.parse(readFileSync(probePath, 'utf8'))
      writeFileSync(runProbePath, JSON.stringify(probe, null, 2))
    } catch (e) {
      console.log(`--- probe.json 解析失败：${e.message} ⇒ 不产出 runs/<label>.probe.json`)
      process.exitCode = 3
    }
  }
  console.log(`=== label=${label} patch=${patchArg ?? '(none)'} exit=${code} signal=${signal ?? '-'} ranThisRound=${ranThisRound} ===`)
  console.log(lines.join('\n'))
  console.log(`--- probe.json: A=${probe?.A ? 'ok' : 'null'} B=${probe?.B ? 'ok' : 'null'} C=${probe?.C ? 'ok' : 'null'} D=${probe?.D ? 'ok' : 'null'} notReady=${probe?.notReady ?? '-'}`)
  if (probe?.D?.verdict) console.log(`--- D.verdict=${JSON.stringify(probe.D.verdict)}`)
  if (probe?.errors?.length) console.log(`--- errors=${JSON.stringify(probe.errors)}`)
  console.log(`--- artifacts: ${join(RUNS, `${label}.stderr.txt`)}`)
})
