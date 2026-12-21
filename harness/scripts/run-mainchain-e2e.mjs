#!/usr/bin/env node
/**
 * 完成线 A① · 主链路端到端一键复跑（WB 2026-12-16 20:1x 派发；⑤ 口径按 WB 20:2x 裁定改 C）
 *
 * 一条命令跑通：**新建 → 模型回合（含工具调用）→ 审批（真批准）→ 持久化 → 恢复**。
 * 恢复按裁定采 C（两段都要过）：
 *   J5-A 同进程续轮（runtime 级恢复）＋ J5-B 新进程读盘还原（持久化级恢复）。
 * 另含负向臂 `noanswerer`：不装答者 ⇒ 审批 unavailable ⇒ 工具未执行（fail-closed）。
 *
 * 用法（在 harness/ 下或任意 cwd；脚本自带路径解析）：
 *   node scripts/run-mainchain-e2e.mjs              # 两臂全跑（main + noanswerer）
 *   node scripts/run-mainchain-e2e.mjs main         # 只跑主链臂
 *   node scripts/run-mainchain-e2e.mjs noanswerer   # 只跑负向臂
 *
 * 姿态自证：
 *   - 执行器：`harness/node_modules/@deepseek-ai/dsh`（0.1.5-rc.2，`--profile sdk`）
 *   - 前导：**无**（直接走 SDK stdio JSON-RPC，`@deepseek-ai/dsh-sdk-client`）
 *   - home＋profile：**临时 home** 里 `cp -r` 的 sdk profile **真副本**（源 profile 不动；
 *     副本的 `node_modules/.modules.yaml` 删掉，DSH-3.7.4）
 *   - cwd：**临时 workspace 目录**（仓外；经 SDK `processCwd` 传入，不依赖调用者 cwd）
 *   - 凭据：只判 `DEEPSEEK_API_KEY` 存在性；⛔ 不打印、不落盘（只由环境变量透传给子进程）
 *   - 被装件（只装进临时 home）：`packages/plugin-approval-answerer`（本地策略答者，真批准）
 *     ＋ `packages/plugin-approval-probe`（`approval_probe` 工具 = 审批消费者）
 *   - J5-A：**同一** `DeepSeekHarness`（同一 runtime 子进程）同一 session 跑第二轮（新 turn）
 *   - J5-B：另起一个 **node 子进程**（不碰 SDK／runtime）读并解码落盘的 `session.*.jsonl.zstd`（版本无关；0.3.0 为 v4）
 *   - 跨进程 runtime resume（新进程带同 sessionId 调 prompt）**不进判据** —— DSH-3.2 已定性
 *     015 缺口（`session "<id>" already exists`，`archive/roadmap-history.md:618`）；本轮仅作
 *     OBS 记录 ＋ 证据 `turn2-resume.json`
 *
 * 判据（逐段独立可读，失败即知哪一段断）：
 *   J0-setup        插件装好（pnpm done）
 *   J1-create       ① 新建：拿到真 session id；会话日志目录含该 id；header.cwd＝临时 workspace（场地自证）
 *   J2-turn-tool    ② 回合：turn/end.reason.kind=completed ＋ assistant/message ＋ 工具 approval_probe 被真调用
 *   J3-approval     ③ 审批（main）：approval/asked ＋ approval/decided(allowed-once) 成对且同 id；
 *                   seq 次序 tool/call < asked < decided < tool/result；答者 decision 时间 ≤ probe-executed 时间
 *                   （工具只在批准后执行；probe-executed 仅在 outcome=allowed-once 时记录，见探针插件源码）；
 *                   tool/result 正文 <executed>true</executed> + allowed-once
 *   J4-persist      ④ 持久化：session.*.jsonl.zstd（0.3.0 为 v4）落盘、多帧 zstd 解码成功、回读含口令/审批/工具结果
 *   J5-A            ⑤ 同进程续轮：同一 harness 同 session 第二轮 → completed；答出第一轮工具结果里的
 *                   outcome（allowed-once）；同一日志追加 turn 2
 *   J5-B            ⑤ 新进程读盘还原：新 node 进程解码落盘日志 ⇒ 第一轮历史（口令/工具调用/审批/结果/消息）可取回
 *   J6-fail-closed  负向（noanswerer）：decided outcome=unavailable；probe-skipped 有、probe-executed=0；
 *                   tool/result <executed>false</executed> + unavailable（工具未执行）
 *
 * 退出码：0 全绿 ／ 1 判据红 ／ 2 前置缺失（缺 key／缺插件构建产物／缺 profile 源）／ 124 看门狗
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { zstdDecompressSync } from 'node:zlib'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded } from './embed-probe/probe-guard.mjs'

const HARNESS = resolve(import.meta.dirname, '..')
const REPO = resolve(HARNESS, '..')
const SRC_SDK = process.env.DSH_REAL_API_PROFILE_HOME
  ? join(resolve(process.env.DSH_REAL_API_PROFILE_HOME), 'sdk')
  : join(REPO, '.dsh-home', 'profiles', 'sdk')
const DSH_BIN = join(HARNESS, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')
const ANSWERER = join(HARNESS, 'packages', 'plugin-approval-answerer')
const PROBE = join(HARNESS, 'packages', 'plugin-approval-probe')
const MODEL = process.env.DSH_REAL_API_MODEL ?? 'deepseek-flash'
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-')
const EVIDENCE = process.env.MAINCHAIN_EVIDENCE_DIR ?? 'D:/Code/_trae-evidence/mainchain'
const OUT = join(EVIDENCE, RUN_ID)
const RUN_TIMEOUT_MS = Number(process.env.MAINCHAIN_RUN_TIMEOUT_MS ?? 300_000)
const WATCHDOG_MS = Number(process.env.MAINCHAIN_TIMEOUT_MS ?? 20 * 60 * 1000)
const ALL_ARMS = ['main', 'noanswerer']

const picked = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const arms = picked.length > 0 ? picked : ALL_ARMS
const unknown = arms.filter((a) => !ALL_ARMS.includes(a))
if (unknown.length > 0) {
  console.error(`[mainchain] 未知臂：${unknown.join(', ')}（可选：${ALL_ARMS.join(' / ')}）`)
  process.exit(2)
}

// ── 前置（缺即 exit 2，不伪装成"判据失败"）──────────────────────────────────
if (!process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY.trim() === '') {
  console.error('[mainchain] ❌ 前置缺失：环境变量 DEEPSEEK_API_KEY 不存在（只判存在性、不读值）')
  process.exit(2)
}
if (!existsSync(DSH_BIN)) {
  console.error(`[mainchain] ❌ 前置缺失：dsh CLI 不存在 ${DSH_BIN}`)
  process.exit(2)
}
if (!existsSync(join(SRC_SDK, 'package.json'))) {
  console.error(`[mainchain] ❌ 前置缺失：sdk profile 源不存在 ${SRC_SDK}`)
  process.exit(2)
}
{
  const need = [[PROBE, join(PROBE, 'lib', 'index.js')]]
  if (arms.includes('main')) need.push([ANSWERER, join(ANSWERER, 'lib', 'index.js')])
  const missing = need.filter(([, entry]) => !existsSync(entry))
  if (missing.length > 0) {
    console.error('[mainchain] ❌ 前置缺失：插件缺构建产物（退出码 2 ≠ 判据失败）：')
    for (const [dir] of missing) console.error(`  cd harness && pnpm --filter ${dir} run build`)
    process.exit(2)
  }
}

mkdirSync(OUT, { recursive: true })
const unguarded = markUnguarded({ label: 'run-mainchain-e2e' })
if (unguarded.unguarded) console.error(unguarded.line)

// 看门狗：超时退出码 124（与 run-s0-e2e 口径一致）
const watchdog = setTimeout(() => {
  console.error(`[mainchain] ⏱ 看门狗超时（${Math.round(WATCHDOG_MS / 1000)}s）`)
  process.exit(124)
}, WATCHDOG_MS)
watchdog.unref?.()

// ── 通用小工具 ───────────────────────────────────────────────────────────────
const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd]

/** 多帧 zstd 解码（口径同 tests/s0-session-log.ts：按 magic 切帧逐帧解） */
function decodeZstdFrames(buf) {
  const starts = []
  let i = buf.indexOf(ZSTD_MAGIC[0])
  while (i >= 0) {
    if (buf[i + 1] === ZSTD_MAGIC[1] && buf[i + 2] === ZSTD_MAGIC[2] && buf[i + 3] === ZSTD_MAGIC[3]) starts.push(i)
    i = buf.indexOf(ZSTD_MAGIC[0], i + 1)
  }
  if (starts.length === 0) throw new Error('no zstd frame magic found')
  const parts = []
  for (let k = 0; k < starts.length; k++) {
    const end = k + 1 < starts.length ? starts[k + 1] : buf.length
    try {
      parts.push(zstdDecompressSync(buf.subarray(starts[k], end)).toString('utf8'))
    } catch {
      parts.push(zstdDecompressSync(buf.subarray(starts[k])).toString('utf8'))
      break
    }
  }
  return parts.join('')
}

/** 递归列 session 日志（session*.jsonl(.zstd)） */
function listSessionLogs(root) {
  const found = []
  const walk = (dir) => {
    if (!existsSync(dir)) return
    for (const dirent of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, dirent.name)
      if (dirent.isDirectory()) walk(full)
      else if (/^session.*\.jsonl(\.zstd)?$/.test(dirent.name)) found.push(full)
    }
  }
  walk(root)
  return found.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
}

/** 读 + 解码 + 解析一层会话日志 */
function loadSessionLog(path) {
  const raw = readFileSync(path)
  const text = path.endsWith('.zstd') ? decodeZstdFrames(raw) : raw.toString('utf8')
  const rows = text.split('\n').filter((line) => line.trim() !== '').flatMap((line) => {
    try {
      return [JSON.parse(line)]
    } catch {
      return []
    }
  })
  return { path, bytes: raw.length, text, rows }
}

function collectLogs(home) {
  return listSessionLogs(join(home, 'sessions')).map((path) => {
    try {
      return { ...loadSessionLog(path), decodeError: null }
    } catch (e) {
      return { path, bytes: 0, text: '', rows: [], decodeError: String(e?.message ?? e) }
    }
  })
}

function readMarker(path) {
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf8').split('\n').filter((l) => l.trim() !== '').flatMap((l) => {
    try {
      return [JSON.parse(l)]
    } catch {
      return []
    }
  })
}

function releaseOrphanLock(profilesDir) {
  const lock = join(profilesDir, 'node_modules.lock')
  if (!existsSync(lock)) return { action: 'none', lock }
  const raw = readFileSync(lock, 'utf8').trim()
  const pid = Number.parseInt(raw, 10)
  if (!Number.isInteger(pid) || pid <= 0) return { action: 'live', lock, raw }
  let alive = true
  try {
    process.kill(pid, 0)
  } catch (e) {
    alive = e?.code !== 'ESRCH'
  }
  if (alive) return { action: 'live', lock, raw }
  const backup = `${lock}.bak.${Date.now()}`
  renameSync(lock, backup)
  return { action: 'renamed', lock, backup }
}

/** 判据 ② 的口径（同 tests/real-api.ts evaluateRun，只取断言所需字段） */
function evaluateTurn(result) {
  const hist = {}
  let turnEndReason
  for (const ev of result?.events ?? []) {
    hist[ev.type] = (hist[ev.type] ?? 0) + 1
    if (ev.type === 'turn/end') turnEndReason = ev.data?.reason
  }
  const assistantCount = hist['assistant/message'] ?? 0
  const failures = []
  if (assistantCount === 0) failures.push('缺 assistant/message')
  if ((result?.finalResponse ?? '').length === 0) failures.push('finalResponse 为空')
  if (turnEndReason === undefined) failures.push('无 turn/end')
  else if (turnEndReason.kind !== 'completed') failures.push(`turn/end.reason.kind=${turnEndReason.kind} code=${turnEndReason.error?.code ?? '-'}`)
  return {
    ok: failures.length === 0,
    turnEndKind: turnEndReason?.kind ?? null,
    errorCode: turnEndReason?.error?.code ?? null,
    assistantCount,
    finalResponseLength: (result?.finalResponse ?? '').length,
    failures,
  }
}

function normPath(p) {
  try {
    return resolve(String(p)).toLowerCase()
  } catch {
    return String(p).toLowerCase()
  }
}

function toolResultText(row) {
  const first = row?.data?.message?.content?.[0]
  // 0.1.5：content[0].content[0].text（嵌套块）；0.3.0：content[0].text 直挂
  const nested = first?.content?.[0]?.text
  if (typeof nested === 'string') return nested
  const direct = first?.text
  return typeof direct === 'string' ? direct : ''
}

/**
 * J5-B：另起一个 node 子进程（不碰 SDK／runtime）读盘解码会话日志，
 * 把「第一轮历史事件/消息」的可取回面以 JSON 报回。
 * ⚠️ 独立解码逻辑写在子进程里（不 import 主进程函数）——「新进程」才是被验对象。
 */
const READBACK_CHILD_CODE = `
import { readFileSync } from 'node:fs'
import { zstdDecompressSync } from 'node:zlib'
const MAGIC = [0x28, 0xb5, 0x2f, 0xfd]
const p = process.env.MAINCHAIN_LOG
const buf = readFileSync(p)
let starts = []
let i = buf.indexOf(MAGIC[0])
while (i >= 0) {
  if (buf[i + 1] === MAGIC[1] && buf[i + 2] === MAGIC[2] && buf[i + 3] === MAGIC[3]) starts.push(i)
  i = buf.indexOf(MAGIC[0], i + 1)
}
const parts = []
for (let k = 0; k < starts.length; k++) {
  const end = k + 1 < starts.length ? starts[k + 1] : buf.length
  try { parts.push(zstdDecompressSync(buf.subarray(starts[k], end)).toString('utf8')) }
  catch { parts.push(zstdDecompressSync(buf.subarray(starts[k])).toString('utf8')); break }
}
const text = parts.join('')
const rows = text.split('\\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l))
const header = rows.find((r) => r.type === 'session') ?? null
const evs = rows.filter((r) => r.type !== 'session')
const userTexts = evs.filter((r) => r.type === 'user/message').map((r) => (r.data?.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join(''))
const toolCalls = evs.filter((r) => r.type === 'tool/call').map((r) => r.data?.name ?? null)
const toolResults = evs.filter((r) => r.type === 'tool/result').map((r) => { const c = r.data?.message?.content?.[0]; return (c?.content?.[0]?.text ?? c?.text) ?? '' })
const decided = evs.filter((r) => r.type === 'approval/decided').map((r) => r.data?.outcome ?? null)
const asked = evs.filter((r) => r.type === 'approval/asked').length
const assistantCount = evs.filter((r) => r.type === 'assistant/message').length
const turnEnds = evs.filter((r) => r.type === 'turn/end').map((r) => ({ turn: r.data?.turn ?? null, kind: r.data?.reason?.kind ?? null }))
console.log(JSON.stringify({
  pid: process.pid, bytes: buf.length, headerId: header?.id ?? null, cwd: header?.cwd ?? null,
  events: evs.length, userTexts, toolCalls, toolResults, askedCount: asked, decided,
  assistantCount, turnEnds, rowTypes: [...new Set(evs.map((r) => r.type))],
}))
`

function readbackInNewProcess(logPath) {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', READBACK_CHILD_CODE], {
    encoding: 'utf8',
    timeout: 60_000,
    env: { ...process.env, MAINCHAIN_LOG: logPath },
  })
  if (r.status !== 0) return { ok: false, error: `child exit=${r.status} stderr=${String(r.stderr ?? '').slice(0, 300)}` }
  try {
    const parsed = JSON.parse(String(r.stdout ?? '').trim().split(/\r?\n/).pop())
    return { ok: true, ...parsed }
  } catch (e) {
    return { ok: false, error: `child stdout unparsable: ${String(e?.message ?? e)}` }
  }
}

// ══════════════════════════════════════════════════════════════════════════
// 单臂执行
// ══════════════════════════════════════════════════════════════════════════
async function runArm(arm) {
  const outDir = join(OUT, arm)
  mkdirSync(outDir, { recursive: true })
  const save = (name, text) => writeFileSync(join(outDir, name), text ?? '', 'utf8')
  const saveJson = (name, value) => save(name, `${JSON.stringify(value, null, 2)}\n`)

  const armFindings = []
  const judge = (id, ok, detail) => {
    armFindings.push({ arm, judge: id, ok, detail })
    console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} [${arm}] ${id}  ${detail}`)
  }
  const obs = (id, detail) => console.log(`OBS   [${arm}] ${id}  ${detail}`)

  console.log(`\n===== [mainchain] arm=${arm} =====`)
  const startedAt = Date.now()

  // ── 临时 home（cp -r 真副本）+ 临时 workspace（仓外 cwd）────────────────────
  const home = mkdtempSync(join(tmpdir(), `larry-mainchain-${arm}-`))
  const workspace = mkdtempSync(join(tmpdir(), `larry-mainchain-ws-${arm}-`))
  mkdirSync(join(home, 'profiles'), { recursive: true })
  cpSync(SRC_SDK, join(home, 'profiles', 'sdk'), { recursive: true })
  rmSync(join(home, 'profiles', 'sdk', 'node_modules', '.modules.yaml'), { force: true })
  const lockPre = releaseOrphanLock(join(home, 'profiles'))
  if (lockPre.action === 'live') {
    judge('J0-preflight', false, `临时 home 的 A 锁异常存活：${JSON.stringify(lockPre)}`)
    return armFindings
  }
  obs('fields', `repo=${REPO} | tempHome=${home} | cwd(workspace)=${workspace} | srcSdk=${SRC_SDK} | lockPre=${lockPre.action}`)

  // ── 装插件进临时 home（只装进副本；源 profile 不动）──────────────────────────
  const installs = []
  function installPkg(dir, label) {
    const r = spawnSync(process.execPath, [DSH_BIN, 'plugin', '--profile', 'sdk', 'add', dir], {
      cwd: HARNESS,
      encoding: 'utf8',
      timeout: 600_000,
      env: { ...process.env, DSH_HOME: home, CI: '1' },
    })
    save(`install-${label}.stdout.txt`, r.stdout ?? '')
    save(`install-${label}.stderr.txt`, r.stderr ?? '')
    const done = /Done in .*pnpm/.test(`${r.stdout ?? ''}\n${r.stderr ?? ''}`)
    installs.push({ label, dir, status: r.status, pnpmDone: done })
    console.log(`[mainchain] [${arm}] plugin add ${label}: exit=${r.status} pnpmDone=${done}`)
  }
  if (arm === 'main') installPkg(ANSWERER, 'answerer')
  installPkg(PROBE, 'probe')
  saveJson('J0-install.json', installs)
  judge('J0-setup', installs.every((i) => i.status === 0 && i.pnpmDone), JSON.stringify(installs))

  // ── 覆写配置（profile patch 层；按 id 覆写整行 config）─────────────────────────
  const answererMarker = join(outDir, 'answerer.log').replace(/\\/g, '/')
  const probeMarker = join(outDir, 'probe.log').replace(/\\/g, '/')
  const override = []
  if (arm === 'main') {
    override.push(
      '- id: plugin-approval-answerer',
      '  config:',
      '    scope: first',
      '    policy: from-request',
      `    activateMarker: ${answererMarker}`,
    )
  }
  override.push(
    '- id: plugin-approval-probe',
    '  config:',
    '    timeoutMs: 30000',
    `    activateMarker: ${probeMarker}`,
  )
  const patchFile = join(home, 'profiles', 'sdk', 'cordis.patch.yml')
  const beforePatch = existsSync(patchFile) ? readFileSync(patchFile, 'utf8') : ''
  writeFileSync(patchFile, `${beforePatch}${beforePatch.endsWith('\n') || beforePatch === '' ? '' : '\n'}\n# mainchain-e2e 装置覆盖层\n${override.join('\n')}\n`)
  save('cordis.patch.yml.after.txt', readFileSync(patchFile, 'utf8'))

  const nonce = `MAINC-${randomBytes(4).toString('hex')}`
  const prompt1 = [
    '只做这一件事，不要做任何探索、不要读别的文件。',
    '调用 approval_probe 工具一次，参数 case 取 approve。',
    '然后把工具返回的 <executed> 与 <outcome> 原样贴回来（不要总结、不要解释、不要省略）。',
    `最后另起一行原样写出口令：${nonce}`,
    '⛔ 不要传 sandbox_permissions 或任何升权参数；不要用别的工具；不要重试。',
  ].join('\n')
  const prompt2 = '只回答一个词，不要调用任何工具，不要做任何探索，也不要解释：上一回合你调用 approval_probe 后拿到的 <outcome> 是什么？'

  saveJson('pre.json', {
    when: new Date().toISOString(),
    arm,
    node: process.version,
    srcSdk: SRC_SDK,
    home,
    workspace,
    keyPresent: true,
    nonce,
  })

  // ── 同一 runtime：turn 1（新建 → 工具调用 → 审批）＋ main 臂 turn 2（J5-A 同进程续轮）──
  assertDshHomeIsolated({ dshHome: home, cwd: workspace, repoRoot: REPO })
  let result1 = null
  let error1 = null
  let result2 = null
  let error2 = null
  const harness1 = new DeepSeekHarness({
    profile: 'sdk',
    provider: 'deepseek-official',
    model: MODEL,
    dshHome: home,
    processCwd: workspace,
    env: { ...process.env },
    initializeTimeoutMs: 120_000,
    requestTimeoutMs: RUN_TIMEOUT_MS,
  })
  try {
    result1 = await harness1.run(prompt1)
    if (arm === 'main' && result1?.sessionId) {
      try {
        result2 = await harness1.run(prompt2, { sessionId: result1.sessionId })
      } catch (e) {
        error2 = `${e?.name ?? 'Error'}: ${String(e?.message ?? e).slice(0, 800)}`
      }
    }
  } catch (e) {
    error1 = `${e?.name ?? 'Error'}: ${String(e?.message ?? e).slice(0, 800)}`
  } finally {
    await harness1.close().catch(() => undefined)
  }
  saveJson('turn1.json', {
    error: error1,
    sessionId: result1?.sessionId ?? null,
    finalResponse: result1?.finalResponse ?? '',
    verdict: result1 === null ? null : evaluateTurn(result1),
    eventTypes: result1 === null ? null : [...new Set((result1.events ?? []).map((ev) => ev.type))],
    eventCount: result1?.events?.length ?? 0,
  })

  // ── 采证（关闭后读盘：日志此刻含 turn 1；main 臂还含 turn 2）──────────────────
  const logs1 = collectLogs(home)
  const answererRows1 = readMarker(answererMarker)
  const probeRows1 = readMarker(probeMarker)
  const sessionId1 = result1?.sessionId ?? null
  const log1 = logs1.find((l) => String(l.path).includes(sessionId1 ?? '\u0000')) ?? logs1.find((l) => l.text.includes(nonce)) ?? null
  const rowsAll = log1?.rows ?? []
  const allTurnEnds = rowsAll.filter((r) => r.type === 'turn/end')
  const firstTurnEnd = allTurnEnds.find((r) => Number(r.data?.turn ?? 1) === 1) ?? allTurnEnds[0] ?? null
  const rows1 = firstTurnEnd === null ? rowsAll : rowsAll.slice(0, rowsAll.indexOf(firstTurnEnd) + 1)
  const header1 = rowsAll.find((r) => r.type === 'session') ?? null

  saveJson('logs1.index.json', logs1.map((l) => ({
    path: l.path,
    bytes: l.bytes,
    rows: l.rows.length,
    decodeError: l.decodeError,
    rowTypes: l.rows.map((r) => r.type),
  })))
  if (log1 !== null) {
    const rawDir = join(outDir, 'sessionlogs')
    mkdirSync(rawDir, { recursive: true })
    cpSync(log1.path, join(rawDir, `${sessionId1 ?? 'unknown'}.${basename(log1.path)}`))
    save('turn1.decoded.jsonl', rows1.map((r) => JSON.stringify(r)).join('\n') + '\n')
  }

  // J1 · 新建
  const headerCwd = header1?.cwd ?? null
  judge(
    'J1-create',
    typeof sessionId1 === 'string' && sessionId1.length > 0 && log1 !== null && log1.decodeError === null && header1?.id === sessionId1 && headerCwd !== null && normPath(headerCwd) === normPath(workspace),
    `sessionId=${sessionId1 ?? '(none)'}；会话日志命中=${log1 !== null}${log1?.path ? `（${log1.path}）` : ''}；header.id==sessionId=${header1?.id === sessionId1}；header.cwd=${headerCwd ?? '(none)'}（==临时 workspace ${headerCwd !== null && normPath(headerCwd) === normPath(workspace)}）`,
  )

  // J2 · 模型回合 ＋ 工具调用（真调用，不是口述）
  const verdict1 = result1 === null ? null : evaluateTurn(result1)
  const toolCalls1 = rows1.filter((r) => r.type === 'tool/call')
  const probeCall = toolCalls1.find((r) => r.data?.name === 'approval_probe')
  const probeRequestRows = probeRows1.filter((r) => r.event === 'probe-request' && r.case === 'approve')
  judge(
    'J2-turn-tool',
    error1 === null && verdict1?.ok === true && verdict1.turnEndKind === 'completed' && probeCall !== undefined && probeRequestRows.length > 0,
    `run1 error=${error1 ?? '(none)'}；turn/end.reason.kind=${verdict1?.turnEndKind ?? '(none)'}；assistant/message=${verdict1?.assistantCount ?? 0}；finalResponse.len=${verdict1?.finalResponseLength ?? 0}；tool/call=[${toolCalls1.map((r) => r.data?.name).join(',')}]；probe-request(case=approve)=${probeRequestRows.length}（工具侧入口打点）`,
  )

  // J3 · 审批（main：allowed-once ＋ 批准后工具才执行）
  const asked1 = rows1.find((r) => r.type === 'approval/asked' && r.data?.toolName === 'approval_probe')
  const decided1 = asked1 === undefined ? undefined : rows1.find((r) => r.type === 'approval/decided' && r.data?.id === asked1.data?.id)
  const toolResult1 = probeCall === undefined ? undefined : rows1.find((r) => r.type === 'tool/result' && r.data?.message?.source?.callId === probeCall.data?.callId)
  const toolResultText1 = toolResult1 === undefined ? '' : toolResultText(toolResult1)
  if (arm === 'main') {
    const seqOk =
      probeCall !== undefined && asked1 !== undefined && decided1 !== undefined && toolResult1 !== undefined &&
      Number(probeCall.seq) < Number(asked1.seq) && Number(asked1.seq) < Number(decided1.seq) && Number(decided1.seq) < Number(toolResult1.seq)
    const answererDecision = answererRows1.find((r) => r.event === 'answerer-decision' && r.outcome === 'allowed-once')
    const probeExecuted = probeRows1.find((r) => r.event === 'probe-executed' && r.case === 'approve')
    const probeSkipped = probeRows1.filter((r) => r.event === 'probe-skipped' && r.case === 'approve')
    const timeOrderOk = answererDecision !== undefined && probeExecuted !== undefined && Date.parse(answererDecision.t) <= Date.parse(probeExecuted.t)
    judge(
      'J3-approval-allowed-causal',
      asked1 !== undefined && decided1 !== undefined && decided1.data?.outcome === 'allowed-once' && seqOk && probeExecuted !== undefined && probeSkipped.length === 0 && timeOrderOk && toolResultText1.includes('<executed>true</executed>') && toolResultText1.includes('allowed-once'),
      `asked(seq=${asked1?.seq ?? '-'}, tool=${asked1?.data?.toolName ?? '-'}) → decided(seq=${decided1?.seq ?? '-'}, outcome=${decided1?.data?.outcome ?? '-'}) → tool/result(seq=${toolResult1?.seq ?? '-'})；seq 次序 tool/call<asked<decided<tool/result=${seqOk}；答者 decision(${answererDecision?.t ?? '-'}) ≤ probe-executed(${probeExecuted?.t ?? '-'})=${timeOrderOk}；probe-executed=${probeExecuted ? 1 : 0} probe-skipped=${probeSkipped.length}；tool/result 正文=${JSON.stringify(toolResultText1.slice(0, 80))}`,
    )
  } else {
    const probeExecuted = probeRows1.filter((r) => r.event === 'probe-executed')
    const probeSkipped = probeRows1.find((r) => r.event === 'probe-skipped' && r.case === 'approve')
    const answererPresent = answererRows1.length > 0
    judge(
      'J6-fail-closed',
      asked1 !== undefined && decided1 !== undefined && decided1.data?.outcome === 'unavailable' && probeExecuted.length === 0 && probeSkipped !== undefined && toolResultText1.includes('<executed>false</executed>') && toolResultText1.includes('unavailable') && !answererPresent,
      `asked(seq=${asked1?.seq ?? '-'}) → decided(outcome=${decided1?.data?.outcome ?? '-'})；probe-executed=${probeExecuted.length}（应为 0）probe-skipped=${probeSkipped ? 1 : 0}；tool/result 正文=${JSON.stringify(toolResultText1.slice(0, 80))}；答者打点=${answererRows1.length}（本臂不装答者，应 0）`,
    )
  }

  // J4 · 持久化（zstd 日志落盘 + 解码回读）
  const persistedOk =
    log1 !== null && log1.decodeError === null && log1.bytes > 0 &&
    rows1.some((r) => r.type === 'user/message' && JSON.stringify(r.data ?? {}).includes(nonce)) &&
    rows1.some((r) => r.type === 'approval/asked') &&
    rows1.some((r) => r.type === 'tool/result' && toolResultText(r) !== '') &&
    rows1.some((r) => r.type === 'turn/end' && r.data?.reason?.kind === 'completed')
  judge(
    'J4-persist',
    persistedOk,
    `log=${log1?.path ?? '(none)'}（${log1?.bytes ?? 0} B，多帧 zstd 解码=${log1 !== null && log1.decodeError === null}）；turn1 回读行数=${rows1.length}；含口令=${rows1.some((r) => r.type === 'user/message' && JSON.stringify(r.data ?? {}).includes(nonce))}；含 approval/asked=${rows1.some((r) => r.type === 'approval/asked')}；含 tool/result=${rows1.some((r) => r.type === 'tool/result' && toolResultText(r) !== '')}`,
  )

  // ── J5-A 同进程续轮 ＋ J5-B 新进程读盘还原（main 臂）──────────────────────────
  if (arm === 'main') {
    // J5-A：同一 harness（同 runtime 子进程）同 session 第二轮
    const verdict2 = result2 === null ? null : evaluateTurn(result2)
    const turnEnds2 = rowsAll.filter((r) => r.type === 'turn/end' && Number(r.data?.turn) === 2)
    const answer2 = result2?.finalResponse ?? ''
    const j5a = {
      error: error2,
      requestedSessionId: sessionId1,
      resultSessionId: result2?.sessionId ?? null,
      verdict: verdict2,
      finalResponse: answer2,
      logRowsTurn1: rows1.length,
      logRowsTotal: rowsAll.length,
      turn2End: turnEnds2.map((r) => ({ seq: r.seq, kind: r.data?.reason?.kind ?? null })),
      answerHasAllowedOnce: /allowed-once/i.test(answer2),
      sameLogFile: log1 !== null,
      logFiles: logs1.length,
      sameHarnessInstance: true,
    }
    saveJson('J5a-sameproc.json', j5a)
    judge(
      'J5-A-sameproc-resume',
      error2 === null && result2 !== null && result2.sessionId === sessionId1 && verdict2?.ok === true && verdict2.turnEndKind === 'completed' && turnEnds2.some((r) => r.data?.reason?.kind === 'completed') && j5a.answerHasAllowedOnce && logs1.length === 1 && rowsAll.length > rows1.length,
      `同 harness 同 ${sessionId1} 第二轮 → sessionId=${result2?.sessionId ?? '(none)'} 同=${result2?.sessionId === sessionId1}；turn2 turn/end completed=${turnEnds2.some((r) => r.data?.reason?.kind === 'completed')}；同日志追加 ${rows1.length}→${rowsAll.length} 行；答案含第一轮工具结果 outcome(allowed-once)=${j5a.answerHasAllowedOnce}（答=${JSON.stringify(answer2.slice(0, 60))}）；日志文件数=${logs1.length}`,
    )

    // J5-B：新 node 进程读盘解码（不依赖 runtime resume）
    let j5b = { ok: false, error: 'no session log' }
    if (log1 !== null) j5b = readbackInNewProcess(log1.path)
    if (j5b.ok) {
      const userTextsJoined = (j5b.userTexts ?? []).join('\n')
      const toolResultsJoined = (j5b.toolResults ?? []).join('\n')
      j5b.historyComplete =
        j5b.headerId === sessionId1 &&
        userTextsJoined.includes(nonce) &&
        (j5b.toolCalls ?? []).includes('approval_probe') &&
        Number(j5b.askedCount) >= 1 &&
        (j5b.decided ?? []).includes('allowed-once') &&
        toolResultsJoined.includes('<executed>true</executed>') &&
        toolResultsJoined.includes('allowed-once') &&
        Number(j5b.assistantCount) >= 1 &&
        (j5b.turnEnds ?? []).some((t) => t.kind === 'completed')
    }
    saveJson('J5b-readback.json', j5b)
    judge(
      'J5-B-readback-newproc',
      j5b.ok === true && j5b.historyComplete === true,
      j5b.ok
        ? `新 node 子进程 pid=${j5b.pid} 读 ${log1?.path ?? '-'}（${j5b.bytes} B）解码：headerId==sessionId ${j5b.headerId === sessionId1}；事件 ${j5b.events}；含口令 ${(j5b.userTexts ?? []).join('\n').includes(nonce)}；tool/call=[${(j5b.toolCalls ?? []).join(',')}]；approval asked=${j5b.askedCount} decided=[${(j5b.decided ?? []).join(',')}]；assistant/message=${j5b.assistantCount}；turn/end=[${(j5b.turnEnds ?? []).map((t) => `${t.turn}:${t.kind}`).join(',')}]；tool/result 含 executed=true+allowed-once=${(j5b.toolResults ?? []).join('\n').includes('<executed>true</executed>') && (j5b.toolResults ?? []).join('\n').includes('allowed-once')}`
        : `新 node 进程读盘失败：${j5b.error}`,
    )

    // ── OBS（⛔ 不进判据）：跨进程 runtime resume —— DSH-3.2 已知 015 缺口 ────────
    let cross = null
    if (sessionId1 !== null) {
      assertDshHomeIsolated({ dshHome: home, cwd: workspace, repoRoot: REPO })
      const harnessX = new DeepSeekHarness({
        profile: 'sdk',
        provider: 'deepseek-official',
        model: MODEL,
        dshHome: home,
        processCwd: workspace,
        env: { ...process.env },
        initializeTimeoutMs: 120_000,
        requestTimeoutMs: RUN_TIMEOUT_MS,
      })
      try {
        const rx = await harnessX.run(prompt2, { sessionId: sessionId1 })
        cross = { ok: true, sessionId: rx.sessionId ?? null, finalResponse: rx.finalResponse ?? '' }
      } catch (e) {
        cross = { ok: false, error: `${e?.name ?? 'Error'}: ${String(e?.message ?? e).slice(0, 500)}` }
      } finally {
        await harnessX.close().catch(() => undefined)
      }
      saveJson('turn2-resume.json', {
        note: '跨进程 runtime resume（新进程带同 sessionId 调 prompt）：记录 DSH-3.2 已定性 015 缺口，⛔ 不进 J5 判据',
        requestedSessionId: sessionId1,
        ...cross,
      })
      obs('OBS-cross-process-resume', `新进程带同 sessionId 调 prompt ⇒ ${cross.ok ? '成功' : `被拒：${cross.error}`}（DSH-3.2 已定性 015 缺口，非本单回归；不进 J5 判据）`)
    }
  }

  // ── 收尾：证据落盘 ＋ 清理临时目录 ──────────────────────────────────────────
  saveJson('answerer.marker.json', answererRows1)
  saveJson('probe.marker.json', probeRows1)
  saveJson('findings.json', armFindings)
  obs('elapsed', `${Math.round((Date.now() - startedAt) / 1000)}s`)
  try {
    rmSync(home, { recursive: true, force: true })
    rmSync(workspace, { recursive: true, force: true })
  } catch {
    /* 清理失败不判红（证据已复制到证据目录） */
  }
  return armFindings
}

// ══════════════════════════════════════════════════════════════════════════
// 主流程：逐臂跑 ＋ 汇总
// ══════════════════════════════════════════════════════════════════════════
const allFindings = []
for (const arm of arms) {
  const armFindings = await runArm(arm)
  allFindings.push(...armFindings)
}

writeFileSync(join(OUT, 'summary.json'), `${JSON.stringify({
  when: new Date().toISOString(),
  arms,
  findings: allFindings,
  verdict: allFindings.every((f) => f.ok) ? '判据成立' : '存在不成立判据',
}, null, 2)}\n`, 'utf8')

console.log(`\n[mainchain] ===== 汇总 =====`)
for (const f of allFindings) console.log(`[mainchain]   ${f.ok ? 'PASS' : 'FAIL'}  ${f.arm}/${f.judge}`)
console.log(`[mainchain] 证据：${OUT}`)
const failed = allFindings.filter((f) => !f.ok)
console.log(`[mainchain] 结论：${failed.length === 0 ? '判据成立（全绿）' : `存在 ${failed.length} 条不成立`}`)
process.exit(failed.length === 0 ? 0 : 1)
