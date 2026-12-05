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
 *   DSH_HOME      默认 %USERPROFILE%\.dsh
 *   TRAE_015_OUT  探针报告目录，默认 D:\Code\_trae-015
 *   PROBE_MS      存活毫秒数，默认 20000
 */
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { assertDshHomeIsolated, markUnguarded } from '../embed-probe/probe-guard.mjs'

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
 * a-1′（B1-c）：隔离 home = 顶层小文件拷贝 ＋ `node_modules` junction；⛔ 不碰真实 `~/.dsh`。
 * 未给 DSH_HOME 时自建临时 home（脚本仍可独立运行）。
 */
function ensureIsolatedHome() {
  const provided = process.env.DSH_HOME
  const dshHome = provided && provided.trim() !== '' ? provided : mkdtempSync(join(tmpdir(), '015-probe-'))
  const profileDir = join(dshHome, 'profiles', 'sdk')
  if (!existsSync(join(profileDir, 'package.json'))) {
    mkdirSync(profileDir, { recursive: true })
    for (const entry of readdirSync(SRC_SDK, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue
      cpSync(join(SRC_SDK, entry.name), join(profileDir, entry.name), { recursive: true })
    }
    const srcModules = join(SRC_SDK, 'node_modules')
    if (existsSync(srcModules)) {
      symlinkSync(srcModules, join(profileDir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir')
    }
  }
  return dshHome
}

const DSH_HOME = ensureIsolatedHome()

/**
 * 播种后校验（2026-12-05 · WB 判据 2）：靠**源 profile** 加载的插件必须在隔离 home 里真实存在。
 *
 * 为什么：015 是孤例（其余入口都自己从 `harness/packages/` 装插件）。2026-12-02 的 a-1′ 迁移把 home
 * 来源改成 `.dsh-home/profiles/sdk`，而 `@larryagent/plugin-015-preset-probe` 只装在**真实 home**
 * （deps ＋ bundles 都有）⇒ 迁完插件没了，探针静默不跑；再被 exit 处无条件读旧 `probe.json`
 * 冒充本轮，12-02 那轮因此报了假 ✅。
 *
 * 缺插件 ⇒ 播种阶段就 throw，⛔ 不放行到起 dsh（"失败要响"优先于"看起来正常"）。
 */
const REQUIRED_PLUGIN = '@larryagent/plugin-015-preset-probe'
{
  const profileDir = join(DSH_HOME, 'profiles', 'sdk')
  const pkg = JSON.parse(readFileSync(join(profileDir, 'package.json'), 'utf8'))
  const inDeps = Boolean(pkg.dependencies?.[REQUIRED_PLUGIN])
  const inBundles = (pkg.dsh?.profile?.bundles ?? []).includes(REQUIRED_PLUGIN)
  const pluginDir = join(profileDir, 'node_modules', '@larryagent', 'plugin-015-preset-probe')
  const onDisk = existsSync(pluginDir)
  if (!inDeps || !inBundles || !onDisk) {
    throw new Error(
      `[015] 播种校验失败：隔离 home 缺 ${REQUIRED_PLUGIN}（deps=${inDeps} bundles=${inBundles} disk=${onDisk}）` +
      ' ⇒ ⛔ 不起 dsh。源 profile（.dsh-home/profiles/sdk）里没有它；要真跑须先把插件装进源 profile，' +
      '或改走 harness/packages 自装挂法（两者都碰 B1-c 在飞面，另议）。',
    )
  }
}
const OUT_ROOT = process.env.TRAE_015_OUT ?? 'D:\\Code\\_trae-015'
const RUNS = join(OUT_ROOT, 'runs')
const ALIVE_MS = Number(process.env.PROBE_MS ?? 20_000)
// 隔离 home 不自带 `profiles/node_modules`（那层由 dsh 启动时自建）；dsh 入口改用 harness 安装树
const BIN = process.env.D15_DSH_BIN ?? join(HARNESS, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')

mkdirSync(RUNS, { recursive: true })

const args = [BIN, '--profile', 'sdk']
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
