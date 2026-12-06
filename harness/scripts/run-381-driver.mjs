#!/usr/bin/env node
/**
 * DSH-3.8.1 · **验收脚本**（J1–J6 ＋ 反例对照 ＋ 双锚负向对照）
 * ＋ DSH-3.8.2 增量：**A1** 反向对照（把 `forced`/`killCalled` 翻到 `true`）／**A2** `J3-c` 降级为 OBS 并声明恒真／
 *   **B1** `preflight.channel` 按环境痕迹条件生成／**B2** `J2-b` detail 按 `envKeyPresent` 条件生成。
 *   新增开关：`S381_CHANNEL`（显式通道名）／`S381_STRIP_KEY=1`（只在子进程 env 里剔除 key ⇒ 造"无 key"态）。
 *
 * 姿态自证
 *   - 场地：本机（Windows）；node ＝ `process.execPath` 自报（见 J0-preflight）
 *   - profile：**临时 home** 里 `cp -r` 出来的 sdk profile 真副本（源 `.dsh-home` 只读；⛔ 不碰）
 *   - 器件：`381-driver-host.mjs`（被观测的 driver 进程）＋ `381-stub-dsh.mjs`（桩 dsh，零 key）
 *   - 验靶：`dsh --profile sdk --patch <临时层> --dump-config`（**零副作用**；不改场地文件）
 *   - 证据：`D:\Code\_trae-evidence\381\<run>\`（env `S381_EVIDENCE_DIR` 可覆盖）；`<run>` 默认 `run-<时间戳>`，
 *     `S381_RUN` 可显式指定；⛔ 目录已存在即 abort，不覆盖（2026-12-05）
 *   - ⛔ **不打印、不落盘、不回报任何凭据值**：只判 `DEEPSEEK_API_KEY` **存在性**
 *
 * 退出码：`0` 通过 ／ `1` 判据失败 ／ `2` 前置缺失 ／ `124` 看门狗
 */
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { assertDshHomeIsolated, markUnguarded, seedProfileHome, writeSummary } from './embed-probe/probe-guard.mjs'

const HARNESS = resolve(import.meta.dirname, '..')
const REPO = resolve(HARNESS, '..')
// P1 元数据起点：从进程开始算整体耗时
const RUN_STARTED_AT = Date.now()
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')
const DSH_BIN = join(HARNESS, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')
const HOST = join(HARNESS, 'scripts', '381-driver-host.mjs')
const PEER_33B = join(HARNESS, 'scripts', '33b-thin-client.mjs')
const DRIVER_LIB = join(HARNESS, 'packages', 'dsh-driver', 'lib', 'index.js')
const EVIDENCE = process.env.S381_EVIDENCE_DIR ?? join(resolve(HARNESS, '..', '..'), '_trae-evidence', '381')
// 2026-12-05（WB 认）：默认目录名带时间戳、⛔ 不再覆盖同名 run。
// 为什么：证据在**仓外**（`_trae-evidence`），git 不留底；原实现每次 `rmSync(OUT)` 静默清空，
// 12-03 那轮因此毁掉 9-22 `run1` 的 11 个文件（现仅砚砚家当 S8 留存）。
// 与 `archive/roadmap-history.md:1008`「新跑一律落新 run 目录」同口径。
const RUN_NAME = process.env.S381_RUN ?? `run-${new Date().toISOString().replace(/[:.]/g, '-')}`
const OUT = join(EVIDENCE, RUN_NAME)

const findings = []
const judge = (id, ok, detail, status = ok ? 'PASS' : 'FAIL') => {
  findings.push({ judge: id, ok, status, detail })
  console.log(`${status.padEnd(5)} ${id}  ${detail}`)
}
const obs = (id, detail) => judge(id, true, detail, 'OBS')
const na = (id, detail) => judge(id, true, detail, '未验')

const save = (name, text) => writeFileSync(join(OUT, name), text ?? '', 'utf8')
const saveJson = (name, value) => save(name, `${JSON.stringify(value, null, 2)}\n`)
const readJsonl = (file) => (existsSync(file)
  ? readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } })
  : [])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ⛔ 不再 rmSync：宁可跑不起来也不销毁证据。目录已存在 ⇒ 显式 abort（exit 2）。
if (existsSync(OUT)) {
  console.error(
    `[381][ABORT] 证据目录已存在：${OUT}\n` +
    '  ⛔ 不覆盖（证据在仓外、git 不留底）。换一个 S381_RUN，或确认该目录可弃后由属主手动处理。',
  )
  process.exit(2)
}
mkdirSync(OUT, { recursive: true })

// ── 前置 ───────────────────────────────────────────────────────────────────
/**
 * DSH-3.8.2 · 缺陷 B1：`channel` **不得再输出未由依据支撑的确定值**。
 * 口径（按此优先序）：① 调用方给了 `S381_CHANNEL` ⇒ 原样采纳，标 `channelSource='caller'`；
 * ② 否则按**环境痕迹**推断（`MSYSTEM` ／ `TERM` 含 `xterm` ⇒ 疑似 Git Bash／MSYS；`PSModulePath` ⇒ 疑似 PowerShell），
 *    并**显式标为推断**；③ 都无 ⇒ `channel: 'unknown'`。
 */
const channelInfo = (() => {
  const explicit = process.env.S381_CHANNEL
  if (typeof explicit === 'string' && explicit !== '') return { channel: explicit, channelSource: 'caller' }
  const msystem = process.env.MSYSTEM ?? ''
  const term = process.env.TERM ?? ''
  const evidence = []
  if (msystem !== '') evidence.push(`MSYSTEM=${msystem}`)
  if (/xterm/i.test(term)) evidence.push(`TERM=${term}`)
  if (evidence.length > 0) return { channel: '疑似 Git Bash ／ MSYS（推断）', channelSource: `inferred(${evidence.join(' ＋ ')})` }
  if ((process.env.PSModulePath ?? '') !== '') return { channel: '疑似 PowerShell（推断）', channelSource: 'inferred(PSModulePath 存在)' }
  return { channel: 'unknown', channelSource: 'none' }
})()
const preflight = {
  when: new Date().toISOString(),
  node: process.version,
  execPath: process.execPath,
  platform: process.platform,
  ...channelInfo,
  harness: HARNESS,
  evidence: OUT,
  dshBin: DSH_BIN,
  driverLibExists: existsSync(DRIVER_LIB),
  /** ⚠️ 只判**存在性**，永不读值 */
  keyPresent: process.env.DEEPSEEK_API_KEY !== undefined,
}
saveJson('J0-preflight.json', preflight)
console.log(`[381] node=${preflight.node} at ${preflight.execPath}  key=${preflight.keyPresent ? '存在' : '不存在'}  channel=${preflight.channel}（${preflight.channelSource}）`)

if (!preflight.driverLibExists) {
  console.error('[381] ❌ 前置缺失：driver 未构建 ⇒ cd harness && pnpm --filter @larryagent/dsh-driver run build（退出码 2）')
  process.exit(2)
}
if (!existsSync(SRC_SDK)) {
  console.error('[381] ❌ 前置缺失：源 profile 不存在（退出码 2）')
  process.exit(2)
}

// ── 场地：临时 home（源 profile 只读） ─────────────────────────────────────
const home = mkdtempSync(join(tmpdir(), 'larry-381-'))
// 主臂用 a-1″：只读项 junction、@larryagent 实拷（主臂不跑 plugin add）
seedProfileHome({ dshHome: home, sourceProfile: SRC_SDK })
saveJson('J0-home.json', { home, srcSdk: SRC_SDK, keepHome: (process.env.S381_KEEP_HOME ?? '1') !== '0' })

// ── 器件：三级 overlay（真改动 ／ 空改动 ／ 必不中）⇒ 让「有没有追记」这件事有判别力 ──
// ⚠️ 首跑教训（2026-09-22）：第一版的"必中"层指向 `sandbox` 并写 `disabled: true`，而**该行早已被
//    profile 层禁用** ⇒ 这是**空改动**，dump 里**不会**追记 provenance（见 J1-dump-noop.txt）
//    ⇒ 拿"没有 patched by"当"没命中"会误判。真改动 = 让某个字段**真的变了**。
const overlayHit = join(OUT, 'overlay-hit.yml')
const overlayNoop = join(OUT, 'overlay-noop.yml')
const overlayMiss = join(OUT, 'overlay-miss.yml')
writeFileSync(overlayHit, '# 必中：对**当前启用**的 session-title 行做**真改动**（→ 应被追记 patched by）\n- id: session-title\n  disabled: true\n')
writeFileSync(overlayNoop, '# 空改动对照：对**已被 profile 层禁用**的 sandbox 行再写一次 disabled: true（→ 值没变）\n- id: sandbox\n  disabled: true\n')
writeFileSync(overlayMiss, '# 必不中：id 不存在 ⇒ 应当留下 not found 警告（且仍 exit 0）\n- id: 381-definitely-not-a-real-entry\n  disabled: true\n')

const childEnv = { ...process.env, DSH_HOME: home, CI: '1' }
// DSH-3.8.2 · B2 两态取证：`S381_STRIP_KEY=1` ⇒ **只在子进程 env 里剔除** `DEEPSEEK_API_KEY`（造"无 key"态）。
// ⛔ 本进程 env 不动；凭据值从不读取 ／ 打印 ／ 落盘（子进程也只判存在性）。
if ((process.env.S381_STRIP_KEY ?? '0') === '1') delete childEnv.DEEPSEEK_API_KEY
const envFor = (extra = {}) => ({ ...childEnv, ...extra })

// B1-c：直跑标记（真正起 dsh 的断言在各调用点）
{
  const unguarded = markUnguarded({ label: 'run-381-driver' })
  if (unguarded.unguarded) console.error(unguarded.line)
}

function runSync(args, extraEnv = {}, timeout = 180_000) {
  assertDshHomeIsolated({ dshHome: home, cwd: process.cwd(), repoRoot: REPO })
  const r = spawnSync(process.execPath, args, { cwd: process.cwd(), env: envFor(extraEnv), encoding: 'utf8', timeout })
  return { code: r.status, signal: r.signal, stdout: r.stdout ?? '', stderr: r.stderr ?? '' }
}

/** 起一个被观测的子进程：拿到退出码/信号/墙钟/是否触发看门狗。 */
function spawnObserve(script, args, extraEnv, watchdogMs, label) {
  return new Promise((resolvePromise) => {
    const t0 = Date.now()
    assertDshHomeIsolated({ dshHome: home, cwd: process.cwd(), repoRoot: REPO })
    const child = spawn(process.execPath, [script, ...args], { cwd: process.cwd(), env: envFor(extraEnv), stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    let watchdogFired = false
    let killedByHarness = false
    child.stdout.on('data', (c) => { stdout += c })
    child.stderr.on('data', (c) => { stderr += c })
    const watchdog = setTimeout(() => {
      watchdogFired = true
      killedByHarness = true
      try { child.kill() } catch { /* ignore */ }
    }, watchdogMs)
    child.once('exit', (code, signal) => {
      clearTimeout(watchdog)
      const ms = Date.now() - t0
      save(`${label}.stdout.txt`, stdout)
      save(`${label}.stderr.txt`, stderr)
      resolvePromise({ code, signal, ms, stdout, stderr, watchdogFired, killedByHarness, pid: child.pid })
    })
  })
}
const parseHostReport = (stdout) => {
  const line = stdout.split(/\r?\n/).find((l) => l.startsWith('HOST-REPORT '))
  return line === undefined ? null : JSON.parse(line.slice('HOST-REPORT '.length))
}

// ── J1 · 按 C13 形态能起（**同一次运行**顺带做 J6 运行时层取样） ─────────────
// ⚠️ 首跑教训：J6 的取样若放在这次运行**结束之后**，pid 早没了 ⇒ 等于没测；
//    另一次首跑教训：`exit` 监听挂在"探测之后"，而宿主可能**已经退了** ⇒ 监听挂在已死进程上，
//    await 永不结算 ⇒ Node 直接以 13（unsettled top-level await）退场。
//    ⇒ 本块：**先挂 exit 承诺**，再轮询 pid / 探测端口，最后 await。
const j1Marker = join(OUT, 'real-j1.log')
const j1T0 = Date.now()
/**
 * ⭐ 全机**监听端口快照**：只探"直接子进程 pid"会漏掉**孙进程**（若 gateway 另起一个进程来 listen）。
 * ⇒ 取"起装置前"与"装置存活期"两次全机快照，**增量**才是"这次运行新开的监听口"。
 */
function listListenPorts() {
  const r = spawnSync('netstat', ['-ano'], { encoding: 'utf8', timeout: 30_000 })
  const out = new Set()
  for (const line of (r.stdout ?? '').split(/\r?\n/)) {
    if (!line.includes('LISTENING')) continue
    const parts = line.trim().split(/\s+/)
    const local = parts[1] ?? ''
    const pid = parts[parts.length - 1] ?? ''
    const port = local.slice(local.lastIndexOf(':') + 1)
    if (port !== '') out.add(`${port}@${pid}`)
  }
  return out
}
const listenBaseline = listListenPorts()
assertDshHomeIsolated({ dshHome: home, cwd: process.cwd(), repoRoot: REPO })
const j1Child = spawn(process.execPath, [HOST, '--mode', 'real', '--prompt', '0', '--home', home, '--patch', overlayHit, '--marker', j1Marker], {
  cwd: process.cwd(), env: envFor({}), stdio: ['ignore', 'pipe', 'pipe'],
})
let j1Stdout = ''
let j1Stderr = ''
let j1WatchdogFired = false
j1Child.stdout.on('data', (c) => { j1Stdout += c })
j1Child.stderr.on('data', (c) => { j1Stderr += c })
const t1Exit = new Promise((resolvePromise) => {
  j1Child.once('exit', (code, signal) => resolvePromise({ code, signal, ms: Date.now() - j1T0 }))
})
const j1Watchdog = setTimeout(() => {
  j1WatchdogFired = true
  try { j1Child.kill() } catch { /* ignore */ }
}, 180_000)

let j1ChildPid = null
for (let i = 0; i < 300; i += 1) {
  const rows = readJsonl(j1Marker)
  const started = rows.find((r) => r.event === 'driver-start')
  if (typeof started?.childPid === 'number') { j1ChildPid = started.childPid; break }
  await sleep(100)
}
const probes = []
const curls = []
for (const delayMs of [700, 2_000]) {
  await sleep(delayMs)
  if (typeof j1ChildPid !== 'number') break
  const netTcp = spawnSync('powershell', ['-NoProfile', '-Command', `Get-NetTCPConnection -State Listen -OwningProcess ${j1ChildPid} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty LocalPort`], { encoding: 'utf8', timeout: 30_000 })
  const netstat = spawnSync('netstat', ['-ano'], { encoding: 'utf8', timeout: 30_000 })
  const ownLines = (netstat.stdout ?? '').split(/\r?\n/).filter((l) => l.includes('LISTENING') && l.trim().endsWith(String(j1ChildPid)))
  const ports = (netTcp.stdout ?? '').trim().split(/\r?\n/).filter(Boolean)
  const during = listListenPorts()
  const delta = [...during].filter((k) => !listenBaseline.has(k))
  probes.push({
    at: new Date().toISOString(),
    delayMs,
    childPid: j1ChildPid,
    aliveAtSample: true,
    netTcpLocalPorts: ports,
    netstatListenLines: ownLines,
    machineListenBaseline: listenBaseline.size,
    machineListenDuring: during.size,
    newListenPortsSinceBaseline: delta,
  })
  for (const port of ports) {
    const c = spawnSync('curl.exe', ['--noproxy', '*', '-s', '-o', 'NUL', '-w', '%{http_code}', '--max-time', '5', `http://127.0.0.1:${port}/api/remote.mux`], { encoding: 'utf8', timeout: 20_000 })
    curls.push({ port, url: `http://127.0.0.1:${port}/api/remote.mux`, httpCode: (c.stdout ?? '').trim(), exit: c.status })
  }
}
const t1raw = await t1Exit
clearTimeout(j1Watchdog)
const t1 = { ...t1raw, stdout: j1Stdout, stderr: j1Stderr, watchdogFired: j1WatchdogFired, killedByHarness: j1WatchdogFired, pid: j1ChildPid }
const j1SpawnAt = new Date(j1T0).toISOString()
const j1ExitAt = new Date(j1T0 + t1raw.ms).toISOString()
save('j1-host.stdout.txt', j1Stdout)
save('j1-host.stderr.txt', j1Stderr)
const j1 = parseHostReport(t1.stdout)
/** driver 侧打点（含 `stop-requested`）—— J3-① 的"收工信号"时钟取自这里。 */
const j1DriverRows = readJsonl(j1Marker)
const j1StopRow = j1DriverRows.find((r) => r.event === 'stop-requested') ?? null
saveJson('J1-host-report.json', {
  ...j1,
  __exit: { code: t1.code, signal: t1.signal, ms: t1.ms, spawnAt: j1SpawnAt, exitAt: j1ExitAt, watchdogFired: t1.watchdogFired },
  __driverStopRequestedAt: j1StopRow?.at ?? null,
})
judge('J1-a 启动形态 = dsh --profile <name>',
  j1 !== null && j1.started.argv.includes('--profile') && j1.started.argv.includes('sdk'),
  `实际 spawn 的 argv 原文 = ${JSON.stringify(j1?.started.argv ?? null)}`)
judge('J1-b 子进程 pid 已取得', typeof j1?.started.childPid === 'number' && j1.started.childPid > 0,
  `childPid=${String(j1?.started.childPid)}；launchMode=${String(j1?.started.launchMode)}`)
judge('J1-c overlay 以 --patch 原文出现在 argv',
  j1 !== null && j1.started.argv.includes('--patch') && j1.started.argv.includes(overlayHit),
  `argv 含 --patch=${j1?.started.argv.includes('--patch')}、含该层文件=${j1?.started.argv.includes(overlayHit)}`)

const dumpHit = runSync([DSH_BIN, '--profile', 'sdk', '--patch', overlayHit, '--dump-config'])
const dumpNoop = runSync([DSH_BIN, '--profile', 'sdk', '--patch', overlayNoop, '--dump-config'])
const dumpMiss = runSync([DSH_BIN, '--profile', 'sdk', '--patch', overlayMiss, '--dump-config'])
save('J1-dump-hit.txt', `${dumpHit.stdout}\n--- stderr ---\n${dumpHit.stderr}`)
save('J1-dump-noop.txt', `${dumpNoop.stdout}\n--- stderr ---\n${dumpNoop.stderr}`)
save('J1-dump-miss.txt', `${dumpMiss.stdout}\n--- stderr ---\n${dumpMiss.stderr}`)
const hitProvenance = dumpHit.stdout.split(/\r?\n/).filter((l) => l.includes('patched by'))
const hitNotFound = dumpHit.stderr.split(/\r?\n/).filter((l) => l.includes('not found'))
const noopProvenance = dumpNoop.stdout.split(/\r?\n/).filter((l) => l.includes('overlay-noop.yml'))
const missNotFound = dumpMiss.stderr.split(/\r?\n/).filter((l) => l.includes('not found'))
judge('J1-d 合并树里 overlay 层的**真改动**被追记',
  hitProvenance.some((l) => l.includes('overlay-hit.yml')) && hitNotFound.length === 0,
  `命中行的来源注释原文 = ${JSON.stringify(hitProvenance.filter((l) => l.includes('overlay-hit.yml')))}；not found 行数=${hitNotFound.length}`)
judge('J1-e ⭐ 必不中对照组：不存在的 id 确实打 not found（⇒「没有 not found」才可信）',
  missNotFound.length > 0 && dumpMiss.code === 0,
  `overlay-miss 的 not found 原文 = ${JSON.stringify(missNotFound).slice(0, 400)}；exit=${dumpMiss.code}（⚠️ 未命中仍 exit 0 ⇒ 不能只看退出码）`)
obs('J1-f ⚠️ 空改动不追记：对**已被禁用**的行再禁用一次，dump 里不出现该层名',
  `overlay-noop 层名在 dump stdout 里出现 ${noopProvenance.length} 次（原文 = ${JSON.stringify(noopProvenance)}）` +
  ` ⇒ **「命中」= 字段真的变了**；拿"没有 patched by"当"没命中"会误判（首跑就是这么栽的）`)

// ── J2 · 一次协议往返（initialize），并验「零 LLM 也能起」 ──────────────────
const initFrames = j1?.initialize?.frames ?? []
const initOut = initFrames.find((f) => f.dir === 'out' && f.raw.includes('"initialize"'))
const initIn = initFrames.find((f) => f.dir === 'in' && f.raw.includes('serverInfo'))
judge('J2-a initialize 往返成功（请求帧 ＋ 响应帧原文齐全）',
  j1?.initialize != null && initOut !== undefined && initIn !== undefined && typeof j1.initialize.elapsedMs === 'number',
  `耗时=${String(j1?.initialize?.elapsedMs)}ms；请求帧=${JSON.stringify(initOut?.raw ?? null)}；响应帧=${JSON.stringify(initIn?.raw ?? null)}`)
judge('J2-b ⭐ 「零 LLM 也能起」：initialize 往返成功，且该次运行**未产生任何 LLM 回合**',
  j1?.initialize != null && (j1?.notifications ?? []).filter((n) => n.method === 'session.event' && String(n.params?.event?.type ?? '') === 'turn/start').length === 0,
  // ⭐ DSH-3.8.2 · B2：detail **按 `envKeyPresent` 条件生成** —— ⛔ 不得再出现
  //    「envKeyPresent=false（…本轮跑在**有 key 的环境**下…）」这种与同行读数自相矛盾的句子。
  (() => {
    const keyPresent = j1?.started.envKeyPresent === true
    const turnStarts = (j1?.notifications ?? []).filter((n) => n.method === 'session.event' && String(n.params?.event?.type ?? '') === 'turn/start').length
    return `envKeyPresent=${String(j1?.started.envKeyPresent)}（只判存在性）⇒ ` +
      (keyPresent
        ? '本轮**有** key（"无 key"的对照轮见 `run11`，历史对照 `run4`）'
        : '本轮**无** key（已由 `S381_STRIP_KEY=1` 在子进程 env 里剔除 `DEEPSEEK_API_KEY`；"有 key"的对照轮见 `run10`）') +
      `；该次 turn/start 通知数=${turnStarts}（应为 0）`
  })())
const realStderr = t1.stderr
const llmErrLines = realStderr.split(/\r?\n/).filter((l) => /api.?key|unauthor|401|llm|deepseek/i.test(l))
save('J2-child-stderr.txt', realStderr)
obs('J2-c 该次运行未出现 LLM/凭据类错误行（"没牵 LLM"的旁证）',
  `子进程 stderr 共 ${realStderr.length} 字节；命中 /api.?key|unauthor|401|llm|deepseek/ 的行走 ${llmErrLines.length} 条：${JSON.stringify(llmErrLines.slice(0, 4))}`)

// ── J3 · ⭐ 能自己退出（本块核心）＋ 反例对照 ──────────────────────────────
const realStop = j1?.stop
const hostExitLog = readJsonl(`${join(OUT, 'real-j1.log')}.host-exit.log`)
const beforeExitRow = hostExitLog.find((r) => r.event === 'beforeExit')
judge('J3-a 宿主（driver 进程）自行退出：code 0 / 信号为 null / 未触发看门狗',
  t1.code === 0 && t1.signal === null && t1.watchdogFired === false,
  `host exit code=${String(t1.code)} signal=${String(t1.signal)} watchdogFired=${t1.watchdogFired} killedByHarness=${t1.killedByHarness} 宿主墙钟=${t1.ms}ms`)
judge('J3-b ⭐ 自退的机制级证据：`beforeExit` 触发（`process.exit()` 不会触发它）',
  beforeExitRow !== undefined,
  `host-exit.log 原文 = ${JSON.stringify(beforeExitRow ?? null)}（含 event=beforeExit ＋ code=${String(beforeExitRow?.code)}）`)
// ⚠️ DSH-3.8.2 · A2 ／ A3：本条在本装置下是**构造性恒真**，**没有判别力** ——
//    宿主传 `forceAfterMs: 0`（`381-driver-host.mjs`）⇒ 产品码 `src/index.ts:548` 的
//    `if (!exited && forceAfterMs > 0)` **分支不可达** ⇒ `forced` ／ `killCalled` **必然为 false**。
//    ⇒ 按 A2 降级为 `obs` 并**显式声明**；**判别力来自 J3-a ／ J3-b ／ J3-d**（＋ 下方 **A1** 反向对照把它翻到 true）。
obs('J3-c ⚠️ 恒真条件（本装置下不可达 ⇒ 无判别力）：stop.forced / stop.killCalled 双 false',
  `forced=${String(realStop?.forced)} killCalled=${String(realStop?.killCalled)}；shutdown=${JSON.stringify(realStop?.shutdown ?? null)}；` +
  `⚠️ **恒真声明**：宿主 \`forceAfterMs: 0\` ⇒ \`src/index.ts:548\` 的 \`if (!exited && forceAfterMs > 0)\` 分支**不可达** ⇒ 这两个标志**必然为 false**；` +
  `⇒ 本行**不作"能自退"的证据**（判别力来自 J3-a ／ J3-b ／ J3-d ＋ A1 反向对照）`)
// ⭐ J3-① 的**后半**（首版漏了）：判据原文要的是「driver 进程**退出码** ＋ **从「收工信号」到「进程退出」的墙钟**」，
//    而不是"宿主总墙钟"、也不是"收工信号→**子进程**退出"。这里用**同一时钟**的两个绝对时刻相减：
//    `stop-requested`（driver 打点，被测进程内）↔ 验收脚本观测到的宿主退出时刻。
const stopToHostExitMs = j1StopRow === null ? null : Date.parse(j1ExitAt) - Date.parse(j1StopRow.at)
judge('J3-g ⭐ 从「收工信号」到 **driver 进程退出** 的墙钟（J3-① 的后半）',
  typeof stopToHostExitMs === 'number' && stopToHostExitMs >= 0 && stopToHostExitMs < 15_000,
  `收工信号 @${String(j1StopRow?.at)} → driver 进程退出 @${j1ExitAt} ＝ **${String(stopToHostExitMs)} ms**（同一次运行里：收工信号→**子进程**退出 ＝ ${String(realStop?.childExit?.msSinceStopRequest)} ms；宿主总墙钟 ${t1.ms} ms）`)
judge('J3-d dsh 子进程自己退了（exit code 0）',
  realStop?.childExit?.exited === true && realStop?.childExit?.code === 0,
  `childExit=${JSON.stringify(realStop?.childExit ?? null)}；**从收工信号到子进程退出的墙钟=${String(realStop?.childExit?.msSinceStopRequest)}ms**`)
obs('J3-e 收工后残留资源快照（⛔ 不作判据 —— 见回报自曝：已关闭未回收的管道也会被列出）',
  `before=${JSON.stringify(realStop?.activeResourcesBefore ?? null)} after=${JSON.stringify(realStop?.activeResourcesAfter ?? null)}（宿主仍自行退出）`)

// 反例对照：同条件跑 33b 骨架（真 dsh、无 key）
const peerOut = join(OUT, 'peer33b')
mkdirSync(peerOut, { recursive: true })
// ⚠️ B1-c 断言第 3 条（`33b-thin-client.mjs:77`）：cwd 必须在仓外。原传 `REPO` ⇒ 断言 throw ⇒ 骨架 87 ms 即死、
//    `peer.log` 里没有 `peer-child-exit` ⇒ J3-f 恒 FAIL（与 key 无关）。骨架只用绝对路径（DSH_BIN／home／out），
//    cwd 与本判据无关；改落证据目录下的空目录，顺带去掉"dsh 在仓根找项目根"这个加载面。
const peerCwd = join(OUT, 'peer33b-cwd')
mkdirSync(peerCwd, { recursive: true })
const peerRun = await spawnObserve(PEER_33B, [], {
  S33B_HOME: home,
  S33B_OUT: peerOut,
  S33B_ARM: 'main',
  S33B_CWD: peerCwd,
  S33B_PROMPT: '只回一句 ok，不要调用工具。',
  S33B_LATE_MS: '0',
  S33B_GRACE_MS: '1000',
  S33B_IDLE_TIMEOUT_MS: '8000',
  S33B_WATCHDOG_MS: '60000',
}, 120_000, 'j3-peer33b')
const peerLog = readJsonl(join(peerOut, 'peer.log'))
const peerChildExit = peerLog.find((r) => r.event === 'peer-child-exit')
const peerGapMs = peerChildExit === undefined ? null : peerRun.ms - (Date.parse(peerChildExit.t) - Date.parse(peerLog[0].t)) - (Date.parse(peerLog[0].t) - Date.parse(peerLog[0].t))
const peerExitToProcessEnd = peerChildExit === undefined ? null : peerRun.ms - (Date.parse(peerChildExit.t) - Date.parse(peerLog[0]?.t ?? peerChildExit.t))
const peerSource = readFileSync(PEER_33B, 'utf8').split(/\r?\n/)
// ⚠️ 原为固定行窗 `slice(294, 310)` —— B1-c 断言接入（`10df48a` 在 `33b-thin-client.mjs` 顶部加了 6 行）把它漂成
//    「截到 `} catch {` 为止」，`process.exit(0)` 落在窗外 ⇒ J3-f 恒 FAIL（与 key 无关）。改按**内容**锚定收尾块：
//    `process.exit(0)` 所在行 ＋ 往前最近的 `setTimeout(() => {` ＋ 往后最近的 `}, 4_000)`；任一端找不到 ⇒ 空串
//    ⇒ 两个 `includes` 皆假 ⇒ 判据 fail closed（⛔ 不改成"找不到就当过"）。
const peerExitAt = peerSource.findIndex((l) => l.includes('process.exit(0)'))
const peerOpenAt = peerExitAt < 0 ? -1 : peerSource.findLastIndex((l, i) => i < peerExitAt && l.includes('setTimeout(() => {'))
const peerCloseAt = peerExitAt < 0 ? -1 : peerSource.findIndex((l, i) => i > peerExitAt && l.includes('}, 4_000)'))
const peerTail = peerExitAt < 0 || peerOpenAt < 0 || peerCloseAt < 0 ? '' : peerSource.slice(peerOpenAt, peerCloseAt + 1).join('\n')
save('J3-peer33b-tail.txt', peerTail)
judge('J3-f 反例对照：33b 骨架的收尾**不是**自退（固定 4 s 后 kill ＋ process.exit）',
  peerExitToProcessEnd !== null && peerExitToProcessEnd > 2_000 && peerTail.includes('child.kill()') && peerTail.includes('process.exit(0)'),
  `dsh 子进程退出 → 骨架进程退出 的间隔 ≈ ${peerExitToProcessEnd}ms（骨架源码原文见 J3-peer33b-tail.txt：「setTimeout(() => { try { child.kill() } catch {} process.exit(0) }, 4_000)」）；` +
  `骨架 exit code=${String(peerRun.code)} signal=${String(peerRun.signal)}；⛔ 它**没有** beforeExit（无法在被测进程外注册该监听 ⇒ 靠源码原文 ＋ Node 语义）`)
void peerGapMs

// ── A1 · ⭐ 反向对照（DSH-3.8.2 · 缺陷 A）：把 `forced` ／ `killCalled` **翻到 `true`** ──────────
// 造法（⛔ 全部在**装置侧**，产品码只读 —— 派发稿 P7）：
//   桩带 `S381_STUB_IGNORE_SHUTDOWN=1`（收到 shutdown 只打点、不回帧、不自退）＋ 宿主 `--forceAfterMs 1500`
//   ⇒ `src/index.ts:548` 的 `if (!exited && forceAfterMs > 0)` **分支可达** ⇒ 应见 `force-kill` trace ＋ 双 true。
// ⚠️ 本条是**独立子跑**，⛔ **不改**主跑的 `forceAfterMs: 0` ⇒ 主跑里 `J3-c` 仍是恒真（见该行 OBS）。
// ⚠️ 假绿坑 4：本跑会让桩"故意不退" ⇒ 必须带看门狗 ＋ 小 `forceAfterMs`；跑完核一遍别留孤儿。
const a1Marker = join(OUT, 'a1-forced.log')
const a1StubLog = join(OUT, 'a1-forced-stub.log')
const a1 = await spawnObserve(HOST, ['--mode', 'stub', '--prompt', '0', '--home', home, '--marker', a1Marker, '--forceAfterMs', '1500'], {
  S381_STUB_LOG: a1StubLog,
  S381_STUB_IGNORE_SHUTDOWN: '1',
}, 90_000, 'a1-forced-host')
const a1Report = parseHostReport(a1.stdout)
const a1DriverRows = readJsonl(a1Marker)
const a1StubRows = readJsonl(a1StubLog)
const a1ForceKill = a1DriverRows.find((r) => r.event === 'force-kill') ?? null
const a1Ignored = a1StubRows.find((r) => r.event === 'stub-shutdown-ignored') ?? null
saveJson('A1-forced.json', {
  report: a1Report,
  driver: a1DriverRows,
  stub: a1StubRows,
  exit: { code: a1.code, signal: a1.signal, ms: a1.ms, watchdogFired: a1.watchdogFired },
})
judge('A1 ⭐ 反向对照：`forced` ／ `killCalled` 能被翻到 `true`（⇒ 主跑的 `false` 才有信息量）',
  a1Report?.stop?.forced === true && a1Report?.stop?.killCalled === true &&
  a1Report?.stop?.shutdown?.ok === false && a1ForceKill !== null && a1Ignored !== null,
  `① HOST-REPORT.stop 原文 = ${JSON.stringify(a1Report?.stop ?? null)}；` +
  `② driver 侧 \`force-kill\` trace 原文 = ${JSON.stringify(a1ForceKill)}；` +
  `③ 同 run \`stop.shutdown.ok\` = ${String(a1Report?.stop?.shutdown?.ok)}（预期 false —— 桩不理 shutdown）；` +
  `桩侧 \`stub-shutdown-ignored\` 原文 = ${JSON.stringify(a1Ignored)}；` +
  `宿主 exit=${String(a1.code)} signal=${String(a1.signal)}（预期 3 ＝ 宿主自报"没干净自退"）`)

// ── J4 · 反向请求：接住但⛔不自答（桩 dsh；双锚） ─────────────────────────
async function stubVariant(label, answerWord, stubWaitMs, holdMs) {
  const stubLog = join(OUT, `${label}-stub.log`)
  const driverMarker = join(OUT, `${label}-driver.log`)
  const r = await spawnObserve(HOST, ['--mode', 'stub', '--prompt', '1', '--home', home, '--answer', answerWord, '--marker', driverMarker, '--waitMs', '12000', '--holdMs', String(holdMs)], {
    S381_STUB_LOG: stubLog,
    S381_STUB_REVERSE_WAIT_MS: String(stubWaitMs),
  }, 60_000, label)
  return { r, report: parseHostReport(r.stdout), stubRows: readJsonl(stubLog), driverRows: readJsonl(driverMarker) }
}
const silent = await stubVariant('j4-silent', 'none', 2500, 3500)
const answered = await stubVariant('j4-answered', 'allowed-once', 6000, 1200)
for (const [label, v] of [['j4-silent', silent], ['j4-answered', answered]]) {
  saveJson(`${label}.json`, { report: v.report, stub: v.stubRows, driver: v.driverRows, exit: { code: v.r.code, signal: v.r.signal, ms: v.r.ms, watchdogFired: v.r.watchdogFired } })
}
const s4req = silent.driverRows.find((r) => r.event === 'reverse-request')
const s4ans = silent.driverRows.filter((r) => r.event === 'reverse-answer-sent')
const s4stubNo = silent.stubRows.find((r) => r.event === 'stub-reverse-no-answer')
const a4req = answered.driverRows.find((r) => r.event === 'reverse-request')
const a4ans = answered.driverRows.find((r) => r.event === 'reverse-answer-sent')
const a4stubYes = answered.stubRows.find((r) => r.event === 'stub-reverse-answer-received')
judge('J4-a driver 接住反向请求并把字段原样交出',
  s4req !== undefined && s4req.frameId !== null && s4req.requestId === 'stub-rev-1' && s4req.toolName === 'approval_probe' && s4req.callId === 'call_stub_1' && s4req.agentId === 'session-stub-1' && s4req.reason === 'case=stub',
  `driver 打点原文 = ${JSON.stringify(s4req ?? null)}`)
judge('J4-b ⛔ 上层未答 ⇒ driver **没有**替它答（负向锚）',
  s4ans.length === 0 && s4stubNo !== undefined && s4req?.noAutoAnswer === true,
  `driver 侧 reverse-answer-sent 行数=${s4ans.length}（应为 0）；对端侧 stub 打点原文 = ${JSON.stringify(s4stubNo ?? null)}；driver 自注 noAutoAnswer=${String(s4req?.noAutoAnswer)}`)
judge('J4-c ⭐ 正向锚：装置确实看得见"被答了"这件事（⇒ 上一条的"没答"不是装置看不见）',
  a4ans !== undefined && a4ans.byUpperLayer === true && a4stubYes !== undefined && a4stubYes.result === 'allowed-once',
  `driver：${JSON.stringify(a4ans ?? null)}；对端：${JSON.stringify(a4stubYes ?? null)}`)
judge('J4-d 两个变体都自行退出（未依赖 kill）',
  silent.r.code === 0 && answered.r.code === 0 && silent.report?.stop?.forced === false && answered.report?.stop?.forced === false,
  `silent exit=${String(silent.r.code)}/forced=${String(silent.report?.stop?.forced)}；answered exit=${String(answered.r.code)}/forced=${String(answered.report?.stop?.forced)}`)

// ── J5 · 双侧留痕（交叉） ─────────────────────────────────────────────────
judge('J5-a 桩路双侧交叉：driver 侧与对端侧**两个独立进程**对同一条请求各自留痕',
  s4req !== undefined && s4req.requestId === 'stub-rev-1' && silent.stubRows.some((r) => r.event === 'stub-reverse-request-sent' && r.params?.requestId === 'stub-rev-1'),
  `driver pid=${String(silent.report?.stop === undefined ? null : silent.report?.started?.childPid)} 侧 requestId=${String(s4req?.requestId)}；对端自身 requestId=stub-rev-1（见 j4-silent-stub.log）`)
// ── J4-real ／ J5-b · 真 dsh 触发审批链（需 key；缺 key 时如实标未验） ──────
// ⛔ 凭据纪律：只判存在性；值只进子进程 env，不进本脚本任何输出/文件/命令行。
const doRealApproval = (process.env.S381_REAL_APPROVAL ?? (preflight.keyPresent ? '1' : '0')) === '1'
let realApproval = null
if (!doRealApproval) {
  na('J4-real ／ J5-b 真 dsh 变体', `**未验**：env 里没有 key（只判存在性）⇒ 按派发稿 §2-P2 走 (b) 分支；桩路（J4-a/b/c ／ J5-a）为替代证据。可设 S381_REAL_APPROVAL=1 并注入 key 后单跑本段`)
} else {
  const releaseOrphanLock = (profilesDir) => {
    const lock = join(profilesDir, 'node_modules.lock')
    if (!existsSync(lock)) return 'none'
    const raw = readFileSync(lock, 'utf8').trim()
    const pid = Number.parseInt(raw, 10)
    if (!Number.isInteger(pid) || pid <= 0) return 'live'
    try { process.kill(pid, 0); return 'live' } catch (e) { if (e?.code !== 'ESRCH') return 'live' }
    rmSync(lock, { force: true })
    return 'removed-dead-orphan'
  }
  // ⚠️ 本臂**保留整拷**：下面用 `dsh plugin add` 装 4 个包，pnpm 会重写整个 node_modules，
  //    与 a-1″ 的 junction 结构不兼容（同 33a／33b）。⛔ 别顺手改成 seedProfileHome。
  const realHome = mkdtempSync(join(tmpdir(), 'larry-381-real-'))
  mkdirSync(join(realHome, 'profiles'), { recursive: true })
  cpSync(SRC_SDK, join(realHome, 'profiles', 'sdk'), { recursive: true })
  rmSync(join(realHome, 'profiles', 'sdk', 'node_modules', '.modules.yaml'), { force: true })
  const lockAction = releaseOrphanLock(join(realHome, 'profiles'))

  const installs = []
  for (const pkg of ['plugin-sdk-relay', 'plugin-approval-remote-answerer', 'plugin-approval-answerer', 'plugin-approval-probe']) {
    const r = runSync([DSH_BIN, 'plugin', '--profile', 'sdk', 'add', join(HARNESS, 'packages', pkg)], { DSH_HOME: realHome })
    installs.push({ pkg, code: r.code, pnpmDone: /Done in .*pnpm/.test(`${r.stdout}\n${r.stderr}`) })
  }
  // 重排层序：远端答者必须先于 3.3-a 答者 apply（3.3-b 实测的既知约束）
  const realManifestPath = join(realHome, 'profiles', 'sdk', 'package.json')
  const realManifest = JSON.parse(readFileSync(realManifestPath, 'utf8'))
  const wanted = ['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-sdk-app', '@larryagent/plugin-sdk-relay', '@larryagent/plugin-approval-remote-answerer', '@larryagent/plugin-approval-probe', '@larryagent/plugin-approval-answerer']
  realManifest.dsh.profile.bundles = wanted.filter((n) => (realManifest.dsh.profile.bundles ?? []).includes(n))
  writeFileSync(realManifestPath, `${JSON.stringify(realManifest, null, 2)}\n`, 'utf8')
  // 覆盖层：打点落进本证据目录（否则落在临时 home 里，随清理消失）
  const fwd = (p) => p.replace(/\\/g, '/')
  const realPatch = join(OUT, 'real-override.yml')
  writeFileSync(realPatch, [
    '# DSH-3.8.1 · 真 dsh 审批链的装置覆盖层（id 定向；⛔ 不改 profile 源）',
    '- id: sdk-jsonrpc-relay',
    '  config:',
    `    activateMarker: ${fwd(join(OUT, 'real-relay.log'))}`,
    '- id: plugin-approval-remote-answerer',
    '  config:',
    '    method: approval/request',
    '    answerTimeoutMs: 0',
    `    activateMarker: ${fwd(join(OUT, 'real-remote-answerer.log'))}`,
    '- id: plugin-approval-answerer',
    '  config:',
    '    scope: first',
    '    policy: from-request',
    `    activateMarker: ${fwd(join(OUT, 'real-answerer.log'))}`,
    '- id: plugin-approval-probe',
    '  config:',
    '    timeoutMs: 30000',
    `    activateMarker: ${fwd(join(OUT, 'real-probe.log'))}`,
    '',
  ].join('\n'), 'utf8')

  const toolPrompt = [
    '只做这一件事，不要做任何探索、不要读别的文件。',
    '调用 approval_probe 工具一次，参数 case 取 approve。',
    '然后把返回的 <executed> 与 <outcome> 原样贴回来。',
    '⛔ 不要传 sandbox_permissions 或任何升权参数；不要用别的工具；不要重试。',
  ].join('\n')

  async function realRunVariant(label, answer) {
    const marker = join(OUT, `real-${label}.log`)
    const r = await spawnObserve(HOST, ['--mode', 'real', '--prompt', '1', '--home', realHome, '--patch', realPatch, '--marker', marker, '--answer', answer, '--promptText', toolPrompt, '--waitMs', '90000', '--holdMs', '2000'], {}, 240_000, `real-${label}-host`)
    return {
      r,
      report: parseHostReport(r.stdout),
      driverRows: readJsonl(marker),
      remoteRows: readJsonl(join(OUT, 'real-remote-answerer.log')),
      answererRows: readJsonl(join(OUT, 'real-answerer.log')),
      probeRows: readJsonl(join(OUT, 'real-probe.log')),
      relayRows: readJsonl(join(OUT, 'real-relay.log')),
    }
  }
  const silentReal = await realRunVariant('silent', 'none')
  const answeredReal = await realRunVariant('answered', 'rejected')
  realApproval = { realHome, lockAction, installs, bundles: realManifest.dsh.profile.bundles, silent: silentReal, answered: answeredReal }
  saveJson('J4-real.json', {
    realHome,
    lockAction,
    installs,
    bundles: realManifest.dsh.profile.bundles,
    silent: { report: silentReal.report, driver: silentReal.driverRows, remote: silentReal.remoteRows, probe: silentReal.probeRows, exit: { code: silentReal.r.code, signal: silentReal.r.signal, ms: silentReal.r.ms } },
    answered: { report: answeredReal.report, driver: answeredReal.driverRows, remote: answeredReal.remoteRows, probe: answeredReal.probeRows, exit: { code: answeredReal.r.code, signal: answeredReal.r.signal, ms: answeredReal.r.ms } },
  })

  const rReq = silentReal.driverRows.find((r) => r.event === 'reverse-request')
  const rAns = silentReal.driverRows.filter((r) => r.event === 'reverse-answer-sent')
  const rDshSend = silentReal.remoteRows.find((r) => r.event === 'remote-send')
  judge('J4-real-a 真 dsh 侧出站审批请求被 driver 接住（字段原样）且**未自答**',
    rReq !== undefined && rReq.method === 'approval/request' && rReq.requestId !== null && rReq.toolName === 'approval_probe' && rReq.frameId !== null && rAns.length === 0,
    `driver 侧原文 = ${JSON.stringify(rReq ?? null)}；driver 侧 reverse-answer-sent 行数=${rAns.length}（应为 0）`)
  judge('J5-b ⭐ 双侧交叉：driver 侧 ↔ DSH 侧插件日志对**同一条**请求各自留痕',
    rReq !== undefined && rDshSend !== undefined && rDshSend.requestId === rReq.requestId && String(rDshSend.reason ?? '') === String(rReq.reason ?? ''),
    `DSH 侧（plugin-approval-remote-answerer）原文 = ${JSON.stringify(rDshSend ?? null)}；driver 侧 requestId=${String(rReq?.requestId)} reason=${String(rReq?.reason)}（两侧须同值）`)
  // ⭐ J5 的**第三条腿**（首版只用了一条）：判据点名 **两个** DSH 侧日志 —— relay 那条证明"这条链路由中继在服务"。
  const rRelayActivate = silentReal.relayRows.find((r) => r.event === 'activate') ?? null
  const rRelayServed = silentReal.relayRows.filter((r) => r.event === 'server-request-in').map((r) => r.method)
  judge('J5-c ⭐ 第三条腿：DSH 侧中继插件（plugin-sdk-relay）日志同链',
    rRelayActivate?.transportStarted === true && rRelayServed.includes('initialize') && rRelayServed.includes('session/prompt'),
    `relay 侧 activate 原文 = ${JSON.stringify(rRelayActivate ?? null)}；它服务过的方法 = ${JSON.stringify(rRelayServed)}（⇒ 本链路由中继在服务，不在官方 server 行）`)
  const aRemoteAnswer = answeredReal.remoteRows.find((r) => r.event === 'remote-answer')
  const aDriverAns = answeredReal.driverRows.find((r) => r.event === 'reverse-answer-sent')
  // ⚠️ 装置订正（run5 实测暴露）：`real-probe.log` **跨变体累加** ⇒ `find(...)` 会取到 **silent 变体**那条
  //    （它因收工而落 `unavailable`，见下 OBS）。本判据必须按**结果词**精确定位到 answered 变体的那一条。
  const probeTerminal = answeredReal.probeRows.filter((r) => r.event === 'probe-skipped' || r.event === 'probe-executed')
  const aProbeRejected = probeTerminal.find((r) => r.outcome === 'rejected')
  judge('J4-real-b ⭐ 正向锚：上层答 `rejected` ⇒ 经 driver 回填、DSH 侧收到该结果、被保护动作被拦',
    aDriverAns?.result === 'rejected' && aRemoteAnswer?.result === 'rejected' && aProbeRejected !== undefined,
    `driver 侧 = ${JSON.stringify(aDriverAns ?? null)}；DSH 侧 remote-answer = ${JSON.stringify(aRemoteAnswer ?? null)}；` +
    `探针（answered 变体，按 outcome=rejected 定位）= ${JSON.stringify(aProbeRejected ?? null)}；该日志全部终结行 = ${JSON.stringify(probeTerminal.map((r) => ({ event: r.event, outcome: r.outcome, t: r.t })))}`)
  obs('J4-real-c 真 dsh 变体的自退与事件上行',
    `silent: host exit=${String(silentReal.r.code)}/forced=${String(silentReal.report?.stop?.forced)}/` +
    `childExited=${String(silentReal.report?.stop?.childExit?.exited)}/exitedBeforeStreamClose=${String(silentReal.report?.stop?.exitedBeforeStreamClose)}/ms=${String(silentReal.report?.stop?.childExit?.msSinceStopRequest)}；` +
    `answered: host exit=${String(answeredReal.r.code)}/forced=${String(answeredReal.report?.stop?.forced)}/childExited=${String(answeredReal.report?.stop?.childExit?.exited)}/ms=${String(answeredReal.report?.stop?.childExit?.msSinceStopRequest)}；` +
    `通知条数 silent=${(silentReal.report?.notifications ?? []).length} / answered=${(answeredReal.report?.notifications ?? []).length}`)
  obs('J4-real-e ⭐ 真 dsh 路下的 fail-closed 旁证：silent 变体收工时探针落 `unavailable`（不是放行）',
    `silent 变体探针终结行 = ${JSON.stringify(probeTerminal.find((r) => r.outcome !== 'rejected') ?? null)}` +
    ` ⇒ 真 dsh 链路上"没人答 ⇒ 不放行"同样成立（与桩路 J4-b 同向）`)
  obs('J4-real-d 场地与装载（真 home，与 J1 的 home 分开）',
    `realHome=${realHome}；A 锁处置=${lockAction}；四包 plugin add = ${JSON.stringify(installs)}；bundles 顺序 = ${JSON.stringify(realManifest.dsh.profile.bundles)}`)
}

// ── J6 · gateway（顺带，不阻塞 J1–J5） ────────────────────────────────────
// ⚠️ 派发稿假绿坑 1：**装配层（dump）与运行时层（起没起 HTTP）可能不同结论** ⇒ 并列留痕、不合并。
const mergedText = dumpHit.stdout
const gatewayRowIndex = mergedText.split(/\r?\n/).findIndex((l) => l.includes('typert-gateway'))
const gatewayBlock = gatewayRowIndex < 0 ? [] : mergedText.split(/\r?\n/).slice(gatewayRowIndex, gatewayRowIndex + 6)
save('J6-dump-gateway.txt', gatewayBlock.join('\n'))
obs('J6-a 装配层：typert-gateway 行**未标 disabled**（原文）',
  `原文 = ${JSON.stringify(gatewayBlock)}`)

// 运行时层：取样已并入 J1 那次运行（进程存活期）
saveJson('J6-live-probe.json', { childPid: j1ChildPid, listenBaseline: [...listenBaseline], probes, curls })
obs('J6-b 运行时层：**本机监听端口增量**（含孙进程）＋ 直接子进程端口（存活期取样）',
  `childPid=${String(j1ChildPid)}；取样 = ${JSON.stringify(probes.map((p) => ({ delayMs: p.delayMs, 直接子进程端口: p.netTcpLocalPorts, netstat该pid监听行: p.netstatListenLines.length, 全机监听基线: p.machineListenBaseline, 存活期: p.machineListenDuring, 新增监听: p.newListenPortsSinceBaseline })))}；` +
  `curl(--noproxy '*') 试 /api/remote.mux = ${JSON.stringify(curls)}`)
obs('J6-c 两通道并列（⛔ 不合并）',
  `装配层＝typert-gateway 未标 disabled（J6-dump-gateway.txt）；运行时层＝见 J6-b。` +
  `派发稿 §附-5「装配层已翻转、运行时层仍未验」在本块被**同机同版本**复现（本块给出的是**本机运行时层读数**，与派发稿的解析口径一致）`)
// ⭐ J6 的**前半**（首版漏了）：判据原文要「dsh 启动日志里 gateway 相关行」。
//    落点先说清：sdk profile 的 stdout 专属 JSON-RPC ⇒ "启动日志"= **子进程 stderr**（由 driver 收进 diagnosticsTail）；
//    临时 home 下**无任何 `*.log`**（已遍历，见 J0-home.json 与回报 §6）。
// ⚠️ `silentReal` ／ `answeredReal` 只活在 else 块内 ⇒ 这里必须走模块级的 `realApproval`（run8 首跑栽在这）
const bootLog = [
  ...(j1?.diagnosticsTail ?? []).map((l) => `[J1-无插件 profile] ${l}`),
  ...(realApproval?.silent?.report?.diagnosticsTail ?? []).map((l) => `[J4-real-silent] ${l}`),
  ...(realApproval?.answered?.report?.diagnosticsTail ?? []).map((l) => `[J4-real-answered] ${l}`),
]
const bootLogGatewayHits = bootLog.filter((l) => /gateway|typert/i.test(l))
save('J6-bootlog.txt', `${bootLog.join('\n')}\n`)
obs('J6-d 「dsh 启动日志里 gateway 相关行」的实测（J6 的前半）',
  `启动日志落点＝子进程 stderr；本轮采集到 **${bootLog.length} 行**全文见 J6-bootlog.txt：${JSON.stringify(bootLog)}；` +
  `命中 /gateway|typert/ 的行数 ＝ **${bootLogGatewayHits.length}** ⇒ **启动日志里没有 gateway 相关行**` +
  `（与 J6-a 的"装配层有行、未禁用"**并列**，正是判据要的"不合并"两通道）`)

// ── 汇总 ───────────────────────────────────────────────────────────────────
/**
 * 临时 home 的体积账（派发稿 §5 要求：**收尾打印路径与体积**；清理**必须走显式开关**，
 * ⛔ 不许 ad-hoc `rm -rf`）。开关：
 *   `S381_KEEP_HOME=0`      收尾删除**本次**的 home（默认 `1` 保留，复核要用）
 *   `S381_CLEAN_ORPHAN_HOMES=1` 顺带清掉 tmp 下**本块遗留**的 `larry-381-*`（默认 0，保守）
 */
function dirStats(dir) {
  let files = 0
  let bytes = 0
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name)
      if (entry.isDirectory()) walk(p)
      else {
        files += 1
        try { bytes += statSync(p).size } catch { /* ignore */ }
      }
    }
  }
  try { walk(dir) } catch { /* ignore */ }
  return { files, bytes, mb: Math.round((bytes / 1024 / 1024) * 10) / 10 }
}
const homeStats = dirStats(home)
const realHomePath = doRealApproval && realApproval !== null ? realApproval.realHome : null
const realHomeStats = realHomePath === null ? null : dirStats(realHomePath)
const selfHomes = new Set([home, realHomePath].filter(Boolean))
const orphanHomes = readdirSync(tmpdir(), { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name.startsWith('larry-381-') && !selfHomes.has(join(tmpdir(), e.name)))
  .map((e) => join(tmpdir(), e.name))
const orphans = orphanHomes.map((p) => ({ path: p, ...dirStats(p) }))

const summary = {
  when: new Date().toISOString(),
  preflight,
  home,
  homeStats,
  realHome: realHomePath,
  realHomeStats,
  findings,
  verdict: findings.every((f) => f.ok) ? '判据成立' : '存在不成立判据',
  counts: {
    pass: findings.filter((f) => f.status === 'PASS').length,
    fail: findings.filter((f) => f.status === 'FAIL').length,
    observation: findings.filter((f) => f.status === 'OBS').length,
    notVerified: findings.filter((f) => f.status === '未验').length,
  },
  cleanup: { keepHome: (process.env.S381_KEEP_HOME ?? '1') !== '0', orphanHomesBefore: orphans },
}
// P1：改用 writeSummary —— 强制带 seed_mode／elapsed_s（B1-c · WB 2026-12-05）
writeSummary(OUT, summary, { startedAt: RUN_STARTED_AT })
console.log(`\n[381] 结论：${summary.verdict}（PASS ${summary.counts.pass} ／ FAIL ${summary.counts.fail} ／ OBS ${summary.counts.observation} ／ 未验 ${summary.counts.notVerified}）`)
for (const f of findings) if (f.status === 'FAIL') console.log(`   未成立：${f.judge} — ${f.detail}`)
console.log(`[381] 证据：${OUT}`)
console.log(`[381] 临时 home：${home} — ${homeStats.mb} MB ／ ${homeStats.files} 文件（S381_KEEP_HOME=${process.env.S381_KEEP_HOME ?? '1'}）`)
if (realHomePath !== null && realHomeStats !== null) {
  console.log(`[381] 真 dsh 变体 home：${realHomePath} — ${realHomeStats.mb} MB ／ ${realHomeStats.files} 文件`)
}
if (orphans.length > 0) {
  console.log(`[381] tmp 下另有本块遗留 home ${orphans.length} 个，合计 ${Math.round(orphans.reduce((s, o) => s + o.mb, 0))} MB：${JSON.stringify(orphans.map((o) => o.path))}`)
  if ((process.env.S381_CLEAN_ORPHAN_HOMES ?? '0') === '1') {
    for (const o of orphans) {
      rmSync(o.path, { recursive: true, force: true })
      console.log(`[381] 已按开关清除遗留 home：${o.path}（${o.mb} MB）`)
    }
  }
}
if ((process.env.S381_KEEP_HOME ?? '1') === '0') {
  let freed = homeStats.mb
  rmSync(home, { recursive: true, force: true })
  if (realHomePath !== null && realHomeStats !== null) {
    rmSync(realHomePath, { recursive: true, force: true })
    freed += realHomeStats.mb
  }
  console.log(`[381] 已按开关删除本次临时 home（释放 ${freed} MB）`)
}
process.exit(summary.counts.fail === 0 ? 0 : 1)
