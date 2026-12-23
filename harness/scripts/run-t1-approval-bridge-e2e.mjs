#!/usr/bin/env node
/**
 * tier1 · 官方审批桥 e2e（WB 2026-12-23 派发）
 *
 * 验一件事：0.3.0-rc.2 官方 SDK 审批桥（`initialize.approvalRequests:true` ＋
 * `client.onRequest(handler)`）能不能接住 `ctx.approval.request` 的 `approval/request`，
 * 并如实把 handler 的返回值 / 异常 / 不返回 落成审批结果。
 *
 * ✅ 只验证（新脚本＋证据＋findings）；⛔ 不退役 `plugin-sdk-relay`／不改产品代码。
 *
 * 姿态自证
 *   - 执行器：`harness/node_modules/@deepseek-ai/dsh`（0.3.0-rc.2，`--profile sdk`）
 *   - 前导：无（SDK stdio JSON-RPC，`@deepseek-ai/dsh-sdk-client`）
 *   - home：**临时 home**（一次播种、各臂共用；源 profile 不动；`node_modules/.modules.yaml` 删）
 *   - 被装件（只装进临时 home）：`packages/plugin-approval-probe`（`approval_probe` 工具＝审批消费者）
 *   - cwd：每臂临时 workspace（仓外）
 *   - 凭据：只判 `DEEPSEEK_API_KEY` 存在性；⛔ 不打印、不落盘（只由环境变量透传子进程）
 *
 * 臂（唯一变量＝客户端 `approvalRequests` 开关 ＋ onRequest handler 的行为）：
 *   allowed           approvalRequests:true ＋ handler 回 {outcome:'allowed-once'}
 *   rejected          approvalRequests:true ＋ handler 回 {outcome:'rejected'}
 *   throw             approvalRequests:true ＋ handler 抛异常
 *   invalid-bogus     approvalRequests:true ＋ handler 回 {outcome:'bogus'}
 *   invalid-null      approvalRequests:true ＋ handler 回 null
 *   invalid-empty     approvalRequests:true ＋ handler 回 {}
 *   invalid-primitive approvalRequests:true ＋ handler 回 'allowed-once'（非对象）
 *   silent            approvalRequests:true ＋ handler promise 不 settle（工具侧 30 s 后自行 abort）
 *   off               不设 approvalRequests ＋ 装 onRequest（T1-7 正控：client 收不到 ⇒ 无答者 ⇒ unavailable）
 *   nohandler         approvalRequests:true 但不装 onRequest（T1-8 观察）
 *
 * 判据（逐条 findings：id / 期望 / 实际）：
 *   T1-1  allowed：handler 收到 ≥1 条 approval/request；sessionId 非空／toolName 实际名／callId／reason 原样
 *   T1-2  allowed：工具真执行（probe-executed=1；tool/result 有执行痕迹；turn completed）
 *   T1-3  rejected：不执行（probe-executed=0）；tool/result outcome=rejected
 *   T1-4  throw：归一到 unavailable（不执行）；正锚＝本轮确实收到过 approval/request
 *   T1-5  invalid-*（四种非法值）：归一到 unavailable（不执行）
 *   T1-6  silent：dsh 时限行为——等多久、落什么 outcome（如实记，⛔ 不预设）
 *   T1-7  off：不设 approvalRequests ⇒ handler 收不到（0 条）；正锚＝approval/asked 确实发生过
 *   T1-8  nohandler：approvalRequests:true 但无 onRequest ⇒ 如实记（期望 fail-closed unavailable）
 *
 * 退出码：0 全绿 ／ 1 判据红 ／ 2 前置缺失 ／ 124 看门狗
 */
import { spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { zstdDecompressSync } from 'node:zlib'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded } from './embed-probe/probe-guard.mjs'

const HARNESS = resolve(import.meta.dirname, '..')
const REPO = resolve(HARNESS, '..')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')
const DSH_BIN = join(HARNESS, 'node_modules', '@deepseek-ai', 'dsh', 'lib', 'bin.js')
const PROBE = join(HARNESS, 'packages', 'plugin-approval-probe')
const MODEL = process.env.DSH_REAL_API_MODEL ?? 'deepseek-flash'
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-')
const EVIDENCE = process.env.T1_EVIDENCE_DIR ?? 'D:/Code/_trae-evidence/t1-approval-bridge'
const OUT = join(EVIDENCE, RUN_ID)
const RUN_TIMEOUT_MS = Number(process.env.T1_RUN_TIMEOUT_MS ?? 300_000)
const WATCHDOG_MS = Number(process.env.T1_TIMEOUT_MS ?? 25 * 60 * 1000)
const PROBE_TIMEOUT_MS = 30_000
const ALL_ARMS = ['allowed', 'rejected', 'throw', 'invalid-bogus', 'invalid-null', 'invalid-empty', 'invalid-primitive', 'silent', 'off', 'nohandler']

const picked = process.argv.slice(2).filter((a) => !a.startsWith('-'))
const arms = picked.length > 0 ? picked : ALL_ARMS
const unknown = arms.filter((a) => !ALL_ARMS.includes(a))
if (unknown.length > 0) {
  console.error(`[t1] 未知臂：${unknown.join(', ')}（可选：${ALL_ARMS.join(' / ')}）`)
  process.exit(2)
}

// ── 前置（缺即 exit 2，不伪装成"判据失败"）──────────────────────────────────
if (!process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY.trim() === '') {
  console.error('[t1] ❌ 前置缺失：环境变量 DEEPSEEK_API_KEY 不存在（只判存在性、不读值）')
  process.exit(2)
}
if (!existsSync(DSH_BIN)) {
  console.error(`[t1] ❌ 前置缺失：dsh CLI 不存在 ${DSH_BIN}`)
  process.exit(2)
}
if (!existsSync(join(SRC_SDK, 'package.json'))) {
  console.error(`[t1] ❌ 前置缺失：sdk profile 源不存在 ${SRC_SDK}`)
  process.exit(2)
}
if (!existsSync(join(PROBE, 'lib', 'index.js'))) {
  console.error(`[t1] ❌ 前置缺失：plugin-approval-probe 缺构建产物（退出码 2 ≠ 判据失败）：\n  cd harness && pnpm --filter ${PROBE} run build`)
  process.exit(2)
}

mkdirSync(OUT, { recursive: true })
const unguarded = markUnguarded({ label: 'run-t1-approval-bridge-e2e' })
if (unguarded.unguarded) console.error(unguarded.line)

const watchdog = setTimeout(() => {
  console.error(`[t1] ⏱ 看门狗超时（${Math.round(WATCHDOG_MS / 1000)}s）`)
  process.exit(124)
}, WATCHDOG_MS)
watchdog.unref?.()

// ── 通用小工具（口径同 run-mainchain-e2e.mjs）────────────────────────────────
const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd]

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
  const nested = first?.content?.[0]?.text
  if (typeof nested === 'string') return nested
  const direct = first?.text
  return typeof direct === 'string' ? direct : ''
}

// ══════════════════════════════════════════════════════════════════════════
// 公共场地：一次播种（临时 home）＋装探针插件＋配置覆写
// ══════════════════════════════════════════════════════════════════════════
const home = mkdtempSync(join(tmpdir(), 'larry-t1-'))
mkdirSync(join(home, 'profiles'), { recursive: true })
cpSync(SRC_SDK, join(home, 'profiles', 'sdk'), { recursive: true })
rmSync(join(home, 'profiles', 'sdk', 'node_modules', '.modules.yaml'), { force: true })
const lockPre = releaseOrphanLock(join(home, 'profiles'))

const probeMarker = join(OUT, 'probe.log').replace(/\\/g, '/')
const handlerLog = join(OUT, 'handler.log.jsonl')
{
  const r = spawnSync(process.execPath, [DSH_BIN, 'plugin', '--profile', 'sdk', 'add', PROBE], {
    cwd: HARNESS,
    encoding: 'utf8',
    timeout: 600_000,
    env: { ...process.env, DSH_HOME: home, CI: '1' },
  })
  writeFileSync(join(OUT, 'install-probe.stdout.txt'), r.stdout ?? '', 'utf8')
  writeFileSync(join(OUT, 'install-probe.stderr.txt'), r.stderr ?? '', 'utf8')
  const done = /Done in .*pnpm/.test(`${r.stdout ?? ''}\n${r.stderr ?? ''}`)
  console.log(`[t1] plugin add probe: exit=${r.status} pnpmDone=${done}`)
  if (r.status !== 0 || !done) {
    console.error(`[t1] ❌ plugin add probe 失败（exit=${r.status}）`)
    process.exit(2)
  }
}

{
  const override = [
    '- id: plugin-approval-probe',
    '  config:',
    `    timeoutMs: ${PROBE_TIMEOUT_MS}`,
    `    activateMarker: ${probeMarker}`,
  ]
  const patchFile = join(home, 'profiles', 'sdk', 'cordis.patch.yml')
  const beforePatch = existsSync(patchFile) ? readFileSync(patchFile, 'utf8') : ''
  writeFileSync(patchFile, `${beforePatch}${beforePatch.endsWith('\n') || beforePatch === '' ? '' : '\n'}\n# t1-approval-bridge 装置覆盖层\n${override.join('\n')}\n`)
  writeFileSync(join(OUT, 'cordis.patch.yml.after.txt'), readFileSync(patchFile, 'utf8'), 'utf8')
}

writeFileSync(join(OUT, 'pre.json'), `${JSON.stringify({
  when: new Date().toISOString(),
  node: process.version,
  srcSdk: SRC_SDK,
  home,
  model: MODEL,
  arms,
  keyPresent: true,
  lockPre: lockPre.action,
  probeMarker,
}, null, 2)}\n`, 'utf8')

// ══════════════════════════════════════════════════════════════════════════
// 单臂执行
// ══════════════════════════════════════════════════════════════════════════
function handlerBehavior(arm) {
  switch (arm) {
    case 'rejected': return async () => ({ outcome: 'rejected' })
    case 'throw': return async () => { throw new Error('t1-handler-throw') }
    case 'invalid-bogus': return async () => ({ outcome: 'bogus' })
    case 'invalid-null': return async () => null
    case 'invalid-empty': return async () => ({})
    case 'invalid-primitive': return async () => 'allowed-once'
    case 'silent': return () => new Promise((resolvePromise) => { silentRelease = () => resolvePromise({ outcome: 'allowed-once' }) })
    default: return async () => ({ outcome: 'allowed-once' })
  }
}
let silentRelease = null

async function runArm(arm) {
  const outDir = join(OUT, arm)
  mkdirSync(outDir, { recursive: true })
  const save = (name, text) => writeFileSync(join(outDir, name), text ?? '', 'utf8')
  const saveJson = (name, value) => save(name, `${JSON.stringify(value, null, 2)}\n`)
  const findings = []
  const judge = (id, ok, detail) => {
    findings.push({ arm, judge: id, ok, detail })
    console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} [${arm}] ${id}  ${detail}`)
  }

  console.log(`\n===== [t1] arm=${arm} =====`)
  const startedAt = Date.now()
  const workspace = mkdtempSync(join(tmpdir(), `larry-t1-ws-${arm}-`))
  const probeStart = readMarker(probeMarker).length
  const handlerCalls = []
  const nonce = `T1-${arm}-${randomBytes(4).toString('hex')}`

  const prompt = [
    '只做这一件事，不要做任何探索、不要读别的文件。',
    `调用 approval_probe 工具一次，参数 case 取 ${arm}。`,
    '然后把工具返回的 <executed> 与 <outcome> 原样贴回来（不要总结、不要解释、不要省略）。',
    `最后另起一行原样写出口令：${nonce}`,
    '⛔ 不要传 sandbox_permissions 或任何升权参数；不要用别的工具；不要重试。',
  ].join('\n')

  const options = {
    profile: 'sdk',
    provider: 'deepseek-official',
    model: MODEL,
    dshHome: home,
    processCwd: workspace,
    env: { ...process.env },
    initializeTimeoutMs: 120_000,
    requestTimeoutMs: RUN_TIMEOUT_MS,
  }
  if (arm !== 'off') options.approvalRequests = true

  assertDshHomeIsolated({ dshHome: home, cwd: workspace, repoRoot: REPO })
  const harness = new DeepSeekHarness(options)
  let result = null
  let error = null
  const callStartedAt = Date.now()
  let firstHandlerCallAt = null
  silentRelease = null

  if (arm !== 'nohandler') {
    harness.client.start()
    const behavior = handlerBehavior(arm)
    harness.client.onRequest(async (method, params) => {
      const receivedAt = Date.now()
      if (firstHandlerCallAt === null) firstHandlerCallAt = receivedAt
      let returned
      let threw = null
      try {
        returned = await behavior(method, params)
      } catch (e) {
        threw = String(e?.message ?? e).slice(0, 200)
      }
      handlerCalls.push({
        t: new Date(receivedAt).toISOString(),
        arm,
        method,
        params,
        threw,
        returned: threw === null && returned !== undefined ? returned : null,
        pending: arm === 'silent' && returned === undefined && threw === null,
      })
      appendFileSync(handlerLog, `${JSON.stringify({ t: new Date(receivedAt).toISOString(), arm, method, params, threw })}\n`)
      if (threw !== null) throw new Error(threw)
      return returned
    })
  }

  try {
    result = await harness.run(prompt)
  } catch (e) {
    error = `${e?.name ?? 'Error'}: ${String(e?.message ?? e).slice(0, 800)}`
  }
  const runElapsedMs = Date.now() - callStartedAt

  // silent 臂：run 结束后再释放那个未 settle 的 handler（晚到回复）——记录它是否改变已发生的结果
  if (arm === 'silent' && typeof silentRelease === 'function') {
    try {
      silentRelease()
    } catch { /* 释放失败不影响已取到的读数 */ }
  }
  await harness.close().catch(() => undefined)

  saveJson('turn.json', {
    error,
    arm,
    sessionId: result?.sessionId ?? null,
    elapsedMs: runElapsedMs,
    handlerToRunMs: firstHandlerCallAt === null ? null : Date.now() - firstHandlerCallAt,
    finalResponse: result?.finalResponse ?? '',
    verdict: result === null ? null : evaluateTurn(result),
    eventTypes: result === null ? null : [...new Set((result.events ?? []).map((ev) => ev.type))],
  })

  // ── 采证（关闭后读盘）────────────────────────────────────────────────────
  const logs = collectLogs(home)
  const sessionId = result?.sessionId ?? null
  const log = logs.find((l) => sessionId !== null && String(l.path).includes(sessionId))
    ?? logs.find((l) => l.text.includes(nonce))
    ?? null
  const rows = log?.rows ?? []
  const allProbeRows = readMarker(probeMarker)
  const probeRows = allProbeRows.slice(probeStart)
  const asked = rows.filter((r) => r.type === 'approval/asked' && r.data?.toolName === 'approval_probe')
  const askedIds = new Set(asked.map((r) => r.data?.id))
  const decided = rows.filter((r) => r.type === 'approval/decided' && askedIds.has(r.data?.id))
  const probeCalls = rows.filter((r) => r.type === 'tool/call' && r.data?.name === 'approval_probe')
  const firstCall = probeCalls[0]
  const toolResult = firstCall === undefined ? undefined : rows.find((r) => r.type === 'tool/result' && r.data?.message?.source?.callId === firstCall.data?.callId)
  const toolText = toolResult === undefined ? '' : toolResultText(toolResult)
  const turnEnds = rows.filter((r) => r.type === 'turn/end')
  const turnCompleted = turnEnds.some((r) => r.data?.reason?.kind === 'completed')
  const probeExecuted = probeRows.filter((r) => r.event === 'probe-executed')
  const probeSkipped = probeRows.filter((r) => r.event === 'probe-skipped')
  const probeRequests = probeRows.filter((r) => r.event === 'probe-request')
  const decidedOutcomes = decided.map((r) => r.data?.outcome ?? null)

  saveJson('handler-calls.json', handlerCalls)
  saveJson('probe.marker.json', probeRows)
  saveJson('session.index.json', {
    found: log !== null,
    path: log?.path ?? null,
    decodeError: log?.decodeError ?? null,
    rows: rows.length,
    asked: asked.length,
    decided: decided.map((r) => ({ id: r.data?.id ?? null, outcome: r.data?.outcome ?? null, seq: r.seq })),
    toolCalls: probeCalls.length,
    toolResultText: toolText.slice(0, 200),
    turnEnds: turnEnds.map((r) => ({ turn: r.data?.turn ?? null, kind: r.data?.reason?.kind ?? null })),
  })
  if (log !== null) {
    const rawDir = join(outDir, 'sessionlogs')
    mkdirSync(rawDir, { recursive: true })
    cpSync(log.path, join(rawDir, `${sessionId ?? 'unknown'}.${basename(log.path)}`))
    save('decoded.jsonl', rows.map((r) => JSON.stringify(r)).join('\n') + '\n')
  }

  // ── 判据 ────────────────────────────────────────────────────────────────
  const firstReceived = handlerCalls.find((c) => c.method === 'approval/request')
  const params = firstReceived?.params ?? {}
  const paramsOk =
    typeof params.sessionId === 'string' && params.sessionId.length > 0 &&
    params.toolName === 'approval_probe' &&
    typeof params.callId === 'string' && params.callId.length > 0 &&
    params.reason === `case=${arm}`
  const receivedCount = handlerCalls.length
  const executedFalse = toolText.includes('<executed>false</executed>')

  if (arm === 'allowed') {
    judge(
      'T1-1',
      receivedCount >= 1 && firstReceived !== undefined && paramsOk,
      `handler 收到 ${receivedCount} 条（method=${handlerCalls.map((c) => c.method).join(',')}）；params={sessionId:${JSON.stringify(params.sessionId ?? null)}, toolName:${JSON.stringify(params.toolName ?? null)}, callId:${JSON.stringify(params.callId ?? null)}, reason:${JSON.stringify(params.reason ?? null)}}；sessionId 非空且==run.sessionId=${params.sessionId === sessionId ?? false}；四字段齐=${paramsOk}`,
    )
    judge(
      'T1-2',
      error === null && evaluated(rows, turnCompleted) && probeExecuted.length >= 1 && probeSkipped.length === 0 &&
        decidedOutcomes.includes('allowed-once') &&
        toolText.includes('<executed>true</executed>') && toolText.includes('allowed-once'),
      `handler 回 allowed-once → 工具执行：probe-executed=${probeExecuted.length} probe-skipped=${probeSkipped.length}；decided=[${decidedOutcomes.join(',')}]；turn/end completed=${turnCompleted}；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}`,
    )
  } else if (arm === 'rejected') {
    judge(
      'T1-3',
      receivedCount >= 1 && probeExecuted.length === 0 && probeSkipped.length >= 1 &&
        decidedOutcomes.includes('rejected') && executedFalse && toolText.includes('rejected'),
      `handler 收到 ${receivedCount} 条（正锚）；回 rejected → probe-executed=${probeExecuted.length}（应 0）probe-skipped=${probeSkipped.length}；decided=[${decidedOutcomes.join(',')}]；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}`,
    )
  } else if (arm === 'throw' || arm.startsWith('invalid-')) {
    const expectId = arm === 'throw' ? 'T1-4' : `T1-5/${arm}`
    const returnedDesc = arm === 'throw' ? '(handler threw)' : JSON.stringify(handlerCalls[0]?.returned)
    judge(
      expectId,
      receivedCount >= 1 && probeExecuted.length === 0 && probeSkipped.length >= 1 &&
        decidedOutcomes.includes('unavailable') && executedFalse && toolText.includes('unavailable'),
      `handler 收到 ${receivedCount} 条（正锚）；返回=${returnedDesc} → decided=[${decidedOutcomes.join(',')}]（期望 unavailable）；probe-executed=${probeExecuted.length} probe-skipped=${probeSkipped.length}；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}`,
    )
  } else if (arm === 'silent') {
    judge(
      'T1-6',
      receivedCount >= 1 && probeExecuted.length === 0 &&
        decidedOutcomes.length >= 1 && !decidedOutcomes.includes('allowed-once') && executedFalse,
      `handler 收到 ${receivedCount} 条后不 settle；dsh 侧落 decided=[${decidedOutcomes.join(',')}]；run 耗时=${runElapsedMs} ms（工具侧 timeoutMs=${PROBE_TIMEOUT_MS}⇒到点 probe-abort）；probe-executed=${probeExecuted.length} probe-skipped=${probeSkipped.length}；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}；结论：${decidedOutcomes.includes('unavailable') ? 'fail-closed unavailable' : decidedOutcomes.includes('cancelled') ? '按 cancelled 结算' : '见 decided 原值'}；⛔ 官方桥本身无超时语义，超时来自工具侧 AbortSignal`,
    )
  } else if (arm === 'off') {
    judge(
      'T1-7',
      handlerCalls.length === 0 && asked.length >= 1 && decidedOutcomes.includes('unavailable') && probeExecuted.length === 0 && executedFalse,
      `未设 approvalRequests ⇒ handler 收到 ${handlerCalls.length} 条（应 0）；正锚 approval/asked=${asked.length}；decided=[${decidedOutcomes.join(',')}]（无答者⇒unavailable）；probe-executed=${probeExecuted.length}；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}`,
    )
  } else if (arm === 'nohandler') {
    judge(
      'T1-8',
      asked.length >= 1 && decidedOutcomes.includes('unavailable') && probeExecuted.length === 0 && probeSkipped.length >= 1 && executedFalse,
      `approvalRequests:true 但不装 onRequest ⇒ approval/asked=${asked.length}（正锚）；decided=[${decidedOutcomes.join(',')}]；probe-executed=${probeExecuted.length} probe-skipped=${probeSkipped.length}；tool/result 正文=${JSON.stringify(toolText.slice(0, 100))}；error=${error ?? '(none)'}；实测结果：${decidedOutcomes.includes('unavailable') ? 'fail-closed unavailable' : '见 decided 原值'}`,
    )
  }

  saveJson('findings.json', findings)
  console.log(`[t1] [${arm}] elapsed=${Math.round((Date.now() - startedAt) / 1000)}s session=${sessionId ?? '(none)'} handlerCalls=${receivedCount} probeRequests=${probeRequests.length}`)
  try {
    rmSync(workspace, { recursive: true, force: true })
  } catch { /* 清理失败不判红 */ }
  return findings
}

function evaluated(rows, turnCompleted) {
  return rows.some((r) => r.type === 'assistant/message') && turnCompleted
}

const allFindings = []
for (const arm of arms) {
  try {
    const f = await runArm(arm)
    allFindings.push(...f)
  } catch (e) {
    allFindings.push({ arm, judge: 'harness-error', ok: false, detail: `${e?.name ?? 'Error'}: ${String(e?.message ?? e).slice(0, 500)}` })
    console.error(`[t1] arm=${arm} 异常：${e?.stack ?? e}`)
  }
}

writeFileSync(join(OUT, 'summary.json'), `${JSON.stringify({
  when: new Date().toISOString(),
  arms,
  findings: allFindings,
  verdict: allFindings.every((f) => f.ok) ? '判据成立' : '存在不成立判据',
}, null, 2)}\n`, 'utf8')

console.log('\n[t1] ===== 汇总 =====')
for (const f of allFindings) console.log(`[t1]   ${f.ok ? 'PASS' : 'FAIL'}  ${f.arm}/${f.judge}`)
console.log(`[t1] 证据：${OUT}`)
const failed = allFindings.filter((f) => !f.ok)
console.log(`[t1] 结论：${failed.length === 0 ? '判据成立（全绿）' : `存在 ${failed.length} 条不成立`}`)

try {
  rmSync(home, { recursive: true, force: true })
} catch { /* 清理失败不判红 */ }
process.exit(failed.length === 0 ? 0 : 1)
