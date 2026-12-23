#!/usr/bin/env node
/**
 * DSH-3.6 · S4 记忆最小闭环 · 验收装置（判据 J0–J5，判据权威全文 =
 * docs/dsh/dsh-migration.md §3.6〈DSH-3.6 · S4 记忆最小闭环 —— 判据定稿 v3〉:1249）
 *
 * 姿态自证（本脚本模拟哪条真实链路）：
 *   - 执行器：官方 TS SDK 客户端 `@deepseek-ai/dsh-sdk-client`（DeepSeekHarness，
 *     与 Tauri 客户端同一 GUI-free 复跑路径，同 scripts/dsh-prompt.mjs 形态），
 *     内部 spawn dsh runtime（--profile sdk，stdio JSON-RPC）。
 *   - home：**临时 home**（mkdtemp ＋ 只 cpSync 源 `.dsh-home/profiles/sdk` ＋
 *     删副本 `.modules.yaml`；源 `.dsh-home` 只读，⛔ 不碰；381 先例形态）。
 *   - 挂载：临时 home 内 **junction** → harness/packages/plugin-s4-memory（零持久
 *     改动；3.3-b 机制事实：link 挂载下插件 import 在 harness workspace 解析）
 *     ＋ **--patch overlay**（insert entry 形态，plugin-probe/cordis.patch.yml 样本）
 *     ＋ 每臂独立 config（dbPath / chromaUrl 臂控）。
 *   - profile：sdk（0.1.5-rc.2 基线）。
 *
 * Phase：`S36_PHASE` ∈ { j0, j1j2, j3, j4, j5, j6, iso }（缺省 j0）。
 * ⛔ key 纪律：本块 0 token；child env 显式剔除 DEEPSEEK_API_KEY；只判存在性。
 * 退出码：`0` 通过 ／ `1` 判据失败 ／ `2` 前置缺失 ／ `124` 看门狗
 */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync, cpSync, symlinkSync, readFileSync, statSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { execFileSync, spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve, isAbsolute, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded, seedProfileHome } from './embed-probe/probe-guard.mjs'

const HARNESS = resolve(import.meta.dirname, '..')
const REPO = resolve(HARNESS, '..')

/** B1-c：起 dsh 前的断言＋直跑标记（⛔ 不是脚本开头，必须紧贴真正起 dsh 的那一刻） */
function assertDshBoundary(label, dshHome) {
  const unguarded = markUnguarded({ label })
  if (unguarded.unguarded) console.error(unguarded.line)
  assertDshHomeIsolated({ dshHome, cwd: process.cwd(), repoRoot: REPO })
}
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')
const PLUGIN_DIR = join(HARNESS, 'packages', 'plugin-s4-memory')
/** ③.2b 人审闸触发装置（⛔ 产品部署不要装）＋ 本地策略答者（J6-A 走人审闸用） */
const TRIGGER_SRC = join(HARNESS, 'scripts', 'probe-32b', 'plugin')
const ANSWERER_SRC = join(HARNESS, 'packages', 'plugin-approval-answerer')
const EVIDENCE = process.env.S36_EVIDENCE_DIR ?? join(resolve(HARNESS, '..', '..'), '_trae-evidence', '36')
const PHASE = process.env.S36_PHASE ?? 'j0'
const OUT = join(EVIDENCE, process.env.S36_RUN ?? `run-${PHASE}`)
const KEEP_HOME = (process.env.S36_KEEP_HOME ?? '0') === '1'
const DEGRADED_MARK = '[S36-MEMORY] chroma degraded:'

const findings = []
const judge = (id, ok, detail, status = ok ? 'PASS' : 'FAIL') => {
  findings.push({ judge: id, ok, status, detail })
  console.log(`${status.padEnd(5)} ${id}  ${detail}`)
}
const obs = (id, detail) => judge(id, true, detail, 'OBS')
const save = (name, text) => writeFileSync(join(OUT, name), text ?? '', 'utf8')
const saveJson = (name, value) => save(name, `${JSON.stringify(value, null, 2)}\n`)

// ── 共用设施 ───────────────────────────────────────────────────────────────
/** 临时 home（381 形态） */
function makeHome() {
  const home = mkdtempSync(join(tmpdir(), 'larry-36-'))
  seedProfileHome({ dshHome: home, sourceProfile: SRC_SDK })
  return home
}

/** 无 key 态 child env（显式构造） */
function childEnvOf(home) {
  const env = { ...process.env }
  delete env.DEEPSEEK_API_KEY
  env.CI = '1'
  return env
}

/**
 * 挂载插件：junction ＋ --patch overlay（insert entry，形态 = plugin-probe 样本）。
 * @returns overlay 文件路径
 */
/**
 * 临时 home 的 profile 副本里若已含 larry-s4-memory 的 insert 块（③.1 起部署件进了源 profile），
 * 本装置再 insert 会撞 duplicate loader entry ⇒ 先在副本里剥掉，再由本装置统一挂载。
 * ⚠️ 只改临时副本；源 `.dsh-home` 不动。
 */
function stripMemoryInsert(patchPath) {
  if (!existsSync(patchPath)) return
  const lines = readFileSync(patchPath, 'utf8').split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== '- insert:') { out.push(lines[i]); continue }
    let j = i + 1
    const block = []
    while (j < lines.length && !lines[j].startsWith('- ')) { block.push(lines[j]); j++ }
    if (block.some((line) => line.trim() === '- id: larry-s4-memory')) { i = j - 1; continue }
    out.push(lines[i], ...block)
    i = j - 1
  }
  writeFileSync(patchPath, out.join('\n'), 'utf8')
}

/** child 是否落在 parent 之内（含 parent 自身；win32 下 path.relative 忽略大小写） */
function isWithinPath(parent, child) {
  const rel = relative(parent, child)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

function mountPlugin(home, tag, config, extras = []) {
  stripMemoryInsert(join(home, 'profiles', 'sdk', 'cordis.patch.yml'))
  // 场地隔离断言（10-30）要求 dbPath 落在 home 内；本装置的证据库在 OUT（home 之外）
  // ⇒ 显式豁免（插件会留一行审计 stderr），⛔ 不指真实 ~/.dsh。
  const effective = { ...config }
  if (typeof effective.dbPath === 'string' && isAbsolute(effective.dbPath) && !isWithinPath(home, effective.dbPath)) {
    effective.allowOutsideHome = true
  }
  const nmDir = join(home, 'profiles', 'sdk', 'node_modules', '@larryagent')
  mkdirSync(nmDir, { recursive: true })
  // 源 profile 现已含部署件副本（③.1 起同步）；临时 home 的 cpSync 会把它一起带进来
  // ⇒ 先删副本再 junction，语义仍是「被测代码 ≡ 本次构建」
  rmSync(join(nmDir, 'plugin-s4-memory'), { recursive: true, force: true })
  symlinkSync(PLUGIN_DIR, join(nmDir, 'plugin-s4-memory'), 'junction')
  const render = (v) => {
    // allowOutsideHome 是 strict boolean（插件按 === true 判）；YAML 的 'true' 是字符串 ⇒ 不加引号
    if (typeof v === 'boolean') return String(v)
    return `'${String(v).replaceAll('\\', '/').replaceAll("'", "''")}'`
  }
  const lines = ['- insert:', `    - id: larry-s4-memory`, `      name: '@larryagent/plugin-s4-memory'`]
  if (effective && Object.keys(effective).length > 0) {
    lines.push('      config:')
    for (const [k, v] of Object.entries(effective)) lines.push(`        ${k}: ${render(v)}`)
  }
  // J6-A：附加装置插件（实体复制进临时 home 的 node_modules，⛔ 不碰源 profile）
  for (const extra of extras) {
    const dest = join(nmDir, extra.dest)
    rmSync(dest, { recursive: true, force: true })
    cpSync(extra.src, dest, { recursive: true })
    lines.push(`    - id: ${extra.id}`, `      name: '${extra.name}'`)
    if (extra.config && Object.keys(extra.config).length > 0) {
      lines.push('      config:')
      for (const [k, v] of Object.entries(extra.config)) lines.push(`        ${k}: ${render(v)}`)
    }
  }
  const overlayName = `overlay-${tag}.yml`
  save(overlayName, lines.join('\n') + '\n') // save() 内部已 join(OUT, name)，这里只给文件名
  return join(OUT, overlayName)
}

/** 跑一轮会话（缺省无 key；opts.key 注入 child env——仅 J6 用，值 ⛔ 不进日志/证据/提交） */
async function runOnce(tag, config, prompt, opts = {}) {
  const home = makeHome()
  const overlay = mountPlugin(home, tag, config, opts.extras ?? [])
  const env = childEnvOf(home)
  if (opts.env) Object.assign(env, opts.env)
  if (opts.key) env.DEEPSEEK_API_KEY = opts.key
  assertDshBoundary(`run-36/${tag}`, home)
  const harness = new DeepSeekHarness({
    profile: 'sdk',
    dshHome: home,
    env,
    patches: [overlay],
    provider: 'deepseek-official',
    model: 'deepseek-flash',
    initializeTimeoutMs: 60_000,
    requestTimeoutMs: 120_000,
  })
  try {
    const result = await harness.run(prompt)
    if (opts.afterRun) await opts.afterRun(result)
    return { result, home }
  } finally {
    try { await harness.close() } catch { /* 不掩盖主判定 */ }
    if (!KEEP_HOME) rmSync(home, { recursive: true, force: true })
    else console.log(`[36] KEEP_HOME=1 ⇒ 保留 ${tag} home：${home}`)
  }
}

function readFrames(path) {
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf8').trim().split('\n').filter(Boolean).flatMap((line) => {
    try { return [JSON.parse(line)] } catch { return [] }
  })
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
/** 等装置打点的 decision 帧（32b 触发插件在闸返回后写）；到点未见即返回 false */
async function waitDone(framesPath, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (readFrames(framesPath).some((f) => f.judge === 'decision')) return true
    await sleep(500)
  }
  return false
}

/** 从事件流提取某 type 帧的 content 全文（block 数组拼接） */
function frameText(result, type) {
  return result.events
    .filter((e) => e.type === type)
    .map((e) => {
      const c = e.data?.message?.content ?? []
      return c.map((b) => (b.type === 'text' ? b.text : '')).join('')
    })
    .join('\n')
}

/** 打开装置侧 SQLite 断言句柄（node:sqlite） */
function openDb(path) {
  return new DatabaseSync(path)
}

/** stderr 捕获（J4 降级行断言用）：monkey-patch，返回还原函数与捕获数组 */
function captureStderr() {
  const captured = []
  const orig = process.stderr.write.bind(process.stderr)
  process.stderr.write = (chunk, ...rest) => {
    captured.push(typeof chunk === 'string' ? chunk : chunk.toString())
    return orig(chunk, ...rest)
  }
  return { captured, restore: () => { process.stderr.write = orig } }
}

// ── 前置 ───────────────────────────────────────────────────────────────────
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const envPaths = [join(REPO, '.env'), join(HARNESS, '.env'), join(REPO, 'backend', '.env')]
const preflight = {
  when: new Date().toISOString(),
  node: process.version,
  execPath: process.execPath,
  phase: PHASE,
  evidence: OUT,
  srcSdk: SRC_SDK,
  srcSdkExists: existsSync(SRC_SDK),
  pluginDir: PLUGIN_DIR,
  pluginLibExists: existsSync(join(PLUGIN_DIR, 'lib', 'index.js')),
  keyPresentInParentEnv: process.env.DEEPSEEK_API_KEY !== undefined,
  envFilePresence: Object.fromEntries(envPaths.map((p) => [p, existsSync(p)])),
}
saveJson('J0-preflight.json', preflight)
console.log(`[36] phase=${PHASE} node=${preflight.node} key=${preflight.keyPresentInParentEnv ? '存在(⧗异常)' : '不存在'} evidence=${OUT}`)

if (!preflight.srcSdkExists || !preflight.pluginLibExists) {
  console.error('[36] ❌ 前置缺失（源 profile 或插件 lib/index.js）退出码 2')
  process.exit(2)
}

// ── 看门狗 ─────────────────────────────────────────────────────────────────
const WATCHDOG_MS = Number(process.env.S36_WATCHDOG_MS ?? 420_000)
const watchdog = setTimeout(() => {
  console.error(`[36] ⏱ 看门狗 ${WATCHDOG_MS}ms 触发（退出码 124）`)
  process.exit(124)
}, WATCHDOG_MS)
watchdog.unref?.()

/** 判定收尾 */
function finish() {
  clearTimeout(watchdog)
  const failed = findings.filter((f) => f.status === 'FAIL')
  saveJson('findings.json', { phase: PHASE, findings })
  if (failed.length > 0 || process.exitCode) {
    console.error(`[36] 判定：未通过（FAIL ×${failed.length}${failed.length ? `：${failed.map((f) => f.judge).join(', ')}` : ''}${process.exitCode ? '，exitCode=' + process.exitCode : ''}）`)
    process.exitCode = process.exitCode ?? 1
  } else {
    console.log(`[36] 判定：${PHASE} PASS（findings ×${findings.length}，证据 ${OUT}）`)
  }
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J0 · 无 key 态自证 ＋ 事件清单预检
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ0() {
  const home = makeHome()
  const overlay = mountPlugin(home, 'j0', {}) // 无 config（J0 只验基线，不注入记忆配置）
  assertDshBoundary('run-36/J0', home)
  const harness = new DeepSeekHarness({
    profile: 'sdk', dshHome: home, env: childEnvOf(home), patches: [overlay],
    provider: 'deepseek-official', model: 'deepseek-flash',
    initializeTimeoutMs: 60_000, requestTimeoutMs: 120_000,
  })
  const nonce = 'DSH-3.6 J0 no-key probe: 这是一条无 key 预检消息，内容本身无意义。'
  let result
  try {
    result = await harness.run(nonce)
  } finally {
    try { await harness.close() } catch { /* 不掩盖主判定 */ }
    if (!KEEP_HOME) rmSync(home, { recursive: true, force: true })
  }

  save('J0-events.jsonl', result.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
  save('J0-notifications.jsonl', result.notifications.map((n) => JSON.stringify(n)).join('\n') + '\n')

  const typeCounts = new Map()
  for (const e of result.events) typeCounts.set(e.type, (typeCounts.get(e.type) ?? 0) + 1)
  const eventTypes = [...typeCounts.entries()].map(([type, count]) => ({ type, count }))
  saveJson('J0-event-types.json', { sessionId: result.sessionId, total: result.events.length, types: eventTypes })

  judge('J0-a-key-absent', !preflight.keyPresentInParentEnv,
    `parent env DEEPSEEK_API_KEY ${preflight.keyPresentInParentEnv ? '存在（⧗异常）' : '不存在'} + childEnv 显式 delete + 临时 home 无 .credentials.yaml`)
  const envLeak = envPaths.filter((p) => existsSync(p))
  judge('J0-b-no-dotenv', envLeak.length === 0, `cwd .env 检索（Test-Path × ${envPaths.length}）⇒ 全部不存在`)

  const hasUserMessage = typeCounts.has('user/message')
  judge('J0-c-user-message-present', hasUserMessage,
    hasUserMessage ? `事件清单含 user/message ×${typeCounts.get('user/message')}` : `清单缺 user/message ⇒ 停手回报（⛔ 不自行换事件类型凑）`)
  const hasTurnEnd = typeCounts.has('turn/end')
  judge('J0-d-turn-end-present', hasTurnEnd,
    hasTurnEnd ? `事件清单含 turn/end ×${typeCounts.get('turn/end')}` : `清单缺 turn/end ⇒ 停手回报（⛔ 不自行换事件类型凑）`)
  const assistantCount = typeCounts.get('assistant/message') ?? 0
  judge('J0-e-no-assistant-message', assistantCount === 0, `assistant/message 出现 ×${assistantCount}（期望 0）`)

  const turnEnds = result.events.filter((e) => e.type === 'turn/end')
  const kinds = turnEnds.map((e) => e.data?.reason?.kind ?? '(missing reason.kind)')
  judge('J0-f-turn-end-not-completed', kinds.length > 0 && kinds.every((k) => k !== 'completed'),
    `turn/end reason.kind = [${kinds.join(', ')}]（期望全部非 completed）`)

  const reqHeader = result.events.filter((e) => e.type === 'request/header')
  const reqContext = result.events.filter((e) => e.type === 'request/context')
  if (reqHeader.length > 0) saveJson('J0-frame-request-header.json', reqHeader)
  if (reqContext.length > 0) saveJson('J0-frame-request-context.json', reqContext)
  obs('J0-g-frames', `request/header ×${reqHeader.length}、request/context ×${reqContext.length}${reqHeader.length + reqContext.length > 0 ? '（原文已落盘）' : '（本跑未出现）'}`)

  const userMsgs = result.events.filter((e) => e.type === 'user/message')
  saveJson('J0-user-message-seqs.json', { sessionId: result.sessionId, seqs: userMsgs.map((e) => e.seq) })
  saveJson('J0-run-summary.json', {
    sessionId: result.sessionId, finalResponseLength: result.finalResponse.length,
    eventCount: result.events.length, notificationCount: result.notifications.length,
    eventTypes, turnEndKinds: kinds, findings,
  })
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J1–J2 · 事件确实被消费（nonce ＋ sourceEventSeq 交叉核对）＋ 落自己的库（反向哨兵）
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ1J2() {
  // ── 活臂：dbPath 指外接证据目录 ──
  const nonce1 = `PING-j1-${Math.random().toString(36).slice(2, 10)}`
  const liveDb = join(OUT, 'larry-memory-j1.db')
  const { result: r1 } = await runOnce('j1-live', { dbPath: liveDb }, `${nonce1} 这条消息应被 S4 插件消费并落 SQLite 真相源。`)
  save('J1-live-events.jsonl', r1.events.map((e) => JSON.stringify(e)).join('\n') + '\n')

  // J1-a：库文件在
  judge('J1-a-db-exists', existsSync(liveDb), `外接库文件 ${liveDb} ${existsSync(liveDb) ? '存在' : '不存在'}`)

  // J1-b：行含 nonce ＋ sourceEventSeq 与事件流交叉核对
  let j1Row = null
  let wireSeq = null
  if (existsSync(liveDb)) {
    const db = openDb(liveDb)
    try {
      const rows = db.prepare('SELECT id, session_id, source_event_seq, content FROM memories').all()
      saveJson('J1-live-rows.json', rows)
      j1Row = rows.find((r) => String(r.content).includes(nonce1)) ?? null
      const nonceEvent = r1.events.find((e) => e.type === 'user/message' && JSON.stringify(e.data?.content ?? '').includes(nonce1))
      wireSeq = nonceEvent?.seq ?? null
      judge('J1-b-nonce-row', j1Row !== null,
        j1Row ? `库行 id=${j1Row.id} 含 nonce（content 原文已落 J1-live-rows.json）` : `库中无含 nonce 的行 ⇒ 消费失败`)
      judge('J1-c-sourceEventSeq-match', j1Row !== null && wireSeq !== null && Number(j1Row.source_event_seq) === Number(wireSeq),
        j1Row && wireSeq ? `source_event_seq=${j1Row.source_event_seq} ≡ 事件流 user/message seq=${wireSeq}` : `交叉核对缺件（库行=${j1Row !== null}，wireSeq=${wireSeq}）`)
      // J1-d：session_id 与 RunResult.sessionId 一致
      judge('J1-d-session-id-match', j1Row !== null && j1Row.session_id === r1.sessionId,
        j1Row ? `库行 session_id=${j1Row.session_id} ≡ RunResult.sessionId=${r1.sessionId}` : '缺库行')
    } finally { db.close() }
  } else {
    judge('J1-b-nonce-row', false, '库文件不存在，无法断言')
    judge('J1-c-sourceEventSeq-match', false, '库文件不存在，无法断言')
    judge('J1-d-session-id-match', false, '库文件不存在，无法断言')
  }

  // ── 哨兵臂：dbPath 指回临时 home 内 DSH 默认后端区 ──
  const nonce2 = `PING-j2-${Math.random().toString(36).slice(2, 10)}`
  const home2 = mkdtempSync(join(tmpdir(), 'larry-36-'))
  try {
    mkdirSync(join(home2, 'sessions'), { recursive: true }) // DSH 默认后端区（哨兵位置父目录预建）
    seedProfileHome({ dshHome: home2, sourceProfile: SRC_SDK })
    const sentinelDb = join(home2, 'sessions', 'larry-memory-sentinel.db')
    const overlay2 = mountPlugin(home2, 'j2-sentinel', { dbPath: sentinelDb })
    assertDshBoundary('run-36/J2', home2)
    const harness2 = new DeepSeekHarness({
      profile: 'sdk', dshHome: home2, env: childEnvOf(home2), patches: [overlay2],
      provider: 'deepseek-official', model: 'deepseek-flash',
      initializeTimeoutMs: 60_000, requestTimeoutMs: 120_000,
    })
    let r2
    try {
      r2 = await harness2.run(`${nonce2} 哨兵臂：这条消息应落进哨兵位置而非外接标准位。`)
    } finally {
      try { await harness2.close() } catch { /* 不掩盖主判定 */ }
    }
    save('J2-sentinel-events.jsonl', r2.events.map((e) => JSON.stringify(e)).join('\n') + '\n')

    // J2-a：哨兵位置有 nonce（阳性证据）
    let sentinelRow = null
    if (existsSync(sentinelDb)) {
      const db = openDb(sentinelDb)
      try {
        const rows = db.prepare('SELECT id, session_id, source_event_seq, content FROM memories').all()
        saveJson('J2-sentinel-rows.json', rows)
        sentinelRow = rows.find((r) => String(r.content).includes(nonce2)) ?? null
      } finally { db.close() }
    }
    judge('J2-a-sentinel-positive', sentinelRow !== null,
      sentinelRow ? `哨兵位置（home 内 sessions/larry-memory-sentinel.db）行 id=${sentinelRow.id} 含 nonce ⇒ 阳性证据成立` : `哨兵位置未找到 nonce（哨兵 db ${existsSync(sentinelDb) ? '存在但无行' : '不存在'}）`)

    // J2-b：外接标准位必须变红（本臂 nonce 不在活臂外接库里）
    const stdPosHasNonce = existsSync(liveDb)
      ? (() => { const db = openDb(liveDb); try { return db.prepare('SELECT COUNT(*) AS n FROM memories WHERE content LIKE ?').get(`%${nonce2}%`).n > 0 } finally { db.close() } })()
      : false
    judge('J2-b-std-pos-red', !stdPosHasNonce,
      stdPosHasNonce ? `哨兵臂 nonce 出现在外接标准位 ⇒ 未变红（红因被破坏）` : `外接标准位无哨兵臂 nonce ⇒ 变红 ✓（红因唯一：写到哨兵位置）`)
  } finally {
    if (!KEEP_HOME) rmSync(home2, { recursive: true, force: true })
    else console.log(`[36] KEEP_HOME=1 ⇒ 保留哨兵 home：${home2}`)
  }
}

// ══════════════════════════════════════════════════════════════════════════
// J3/J4/J5 共用器材
// ══════════════════════════════════════════════════════════════════════════
const CHROMA_EXE = process.env.S36_CHROMA_EXE
  ?? 'C:\\Users\\SuLarry\\AppData\\Local\\Programs\\Python\\Python311\\Scripts\\chroma.exe' // Python chromadb 1.5.9 自带（Rust server 1.4.4），WB 已裁第三路放行（仅本机判定场地）
const MODEL_CACHE = process.env.S36_MODEL_CACHE ?? 'D:/Code/_models'
const COLLECTION = 'larry_memories'
const RECALL_TITLE = '## LarryAgent 记忆召回'

/** SQLite 查询 helper（装置侧断言，读完即关；⛔ 断言视图 = 库文件内容，非 DB 对象已 open） */
function sqliteAll(dbPath, sql, ...args) {
  const db = openDb(dbPath)
  try { return db.prepare(sql).all(...args) } finally { db.close() }
}
function findNonceRow(dbPath, nonce, kind) {
  const rows = kind === undefined
    ? sqliteAll(dbPath, 'SELECT id, session_id, source_event_seq, content FROM memories')
    : sqliteAll(dbPath, 'SELECT id, session_id, source_event_seq, content, kind FROM memories WHERE kind = ?', kind)
  return rows.find((r) => String(r.content).includes(nonce)) ?? null
}

/** chroma server 生命周期（判据③ 钉临时端口 ＋ host ＋ 两侧显式配置；stdout/stderr 全量落盘）
 * ⚠️ 实测：chroma.exe 默认 --host localhost 在 Windows 绑 [::1] 仅 IPv6，127.0.0.1 全连失败
 *    ⇒ 显式 --host 127.0.0.1 钉 IPv4，插件 chromaUrl 与断言侧 client 同用 127.0.0.1 */
function spawnChroma(port, dataDir, logName) {
  mkdirSync(dataDir, { recursive: true })
  const child = spawn(CHROMA_EXE, ['run', '--path', dataDir, '--host', '127.0.0.1', '--port', String(port)], { stdio: ['ignore', 'pipe', 'pipe'] })
  const chunks = []
  for (const s of [child.stdout, child.stderr]) {
    s.setEncoding('utf8')
    s.on('data', (c) => chunks.push(String(c)))
  }
  const flushLog = () => save(logName, chunks.join(''))
  return {
    async waitReady(timeoutMs = 45_000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        if (child.exitCode !== null) { flushLog(); throw new Error(`chroma server 提前退出 code=${child.exitCode}（log=${logName}）`) }
        try {
          const r = await fetch(`http://127.0.0.1:${port}/api/v2/heartbeat`, { signal: AbortSignal.timeout(2000) })
          if (r.ok) return await r.json()
        } catch { /* 尚未就绪，继续轮询 */ }
        await new Promise((res) => setTimeout(res, 600))
      }
      flushLog()
      throw new Error(`chroma server ${timeoutMs}ms 未就绪（log=${logName}）`)
    },
    async stop() {
      if (child.exitCode === null) {
        child.kill()
        await new Promise((res) => { child.once('exit', res); setTimeout(res, 15_000) })
      }
      flushLog()
      return child.exitCode
    },
  }
}

/** 装置侧本地向量（与插件同源：bge-small-zh-v1.5 ＋ CLS pooling ＋ normalize；模型缓存离线可跑） */
let embedPipeline = null
async function localEmbed(text) {
  // ⚠️ 必须用插件同一套预处理（CLS pooling ＋ 同 tokenizer），否则 J3-e 的余弦比对
  //    会混入「mean pooling vs CLS」的伪漂移（实测 0.829 级），不是真差异。
  if (!embedPipeline) {
    embedPipeline = (async () => {
      const mod = await import(pathToFileURL(join(PLUGIN_DIR, 'lib', 'embedding.js')).href)
      return mod.createEmbedder({ modelId: 'Xenova/bge-small-zh-v1.5', cacheDir: MODEL_CACHE })
    })()
  }
  const embedder = await embedPipeline
  return await embedder.encode(text)
}
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2 }
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J3 · ChromaDB 双写落库（四件：nonce 定位增量 / id≡行id / 临时端口 / 512 维指纹＋余弦）
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ3() {
  if (!existsSync(CHROMA_EXE)) {
    console.error(`[36] ❌ chroma.exe 不存在：${CHROMA_EXE}（S36_CHROMA_EXE 可覆写）`)
    process.exitCode = 2
    return
  }
  const port = Number(process.env.S36_CHROMA_PORT ?? 18931)
  const server = spawnChroma(port, join(OUT, 'chroma-data'), 'J3-chroma-server.log')
  try {
    const hb = await server.waitReady()
    obs('J3-server-ready', `heartbeat=${JSON.stringify(hb)} port=${port} exe=${CHROMA_EXE}`)

    // 断言侧 client（chromadb npm → 临时 server；判据：断言视图 = chroma HTTP API get/query 返回原文，⛔ 不在插件侧「我调用了 add」上断言）
    const require36 = createRequire(import.meta.url)
    const { ChromaClient } = require36('chromadb')
    const client = new ChromaClient({ path: `http://127.0.0.1:${port}` })
    const col = await client.getOrCreateCollection({ name: COLLECTION })
    const baseGot = await col.get({ include: ['documents'] }).catch(() => null)
    const baselineCount = baseGot?.ids?.length ?? -1
    saveJson('J3-baseline.json', { collection: COLLECTION, port, baselineCount })

    // 活臂（chromaUrl 两侧显式同端口 —— 判据③ 防连错 server）
    const nonce = `PING-j3-${Math.random().toString(36).slice(2, 10)}`
    const dbPath = join(OUT, 'larry-memory-j3.db')
    const degradedLog = join(OUT, 'J3-live-degraded.log')
    const t0 = Date.now()
    const { result } = await runOnce('j3-live', {
      dbPath, chromaUrl: `http://127.0.0.1:${port}`, collectionName: COLLECTION, degradedLogPath: degradedLog,
    }, `${nonce} 这条消息应被双写进 ChromaDB 派生索引（SQLite 真相源 ＋ 512 维 bge 向量）。`)
    obs('J3-live-run', `活臂一轮完成，耗时 ${Date.now() - t0}ms`)
    save('J3-live-events.jsonl', result.events.map((e) => JSON.stringify(e)).join('\n') + '\n')

    const row = findNonceRow(dbPath, nonce)
    judge('J3-a-sqlite-row', row !== null, row ? `SQLite nonce 行 id=${row.id}（双写关联根）` : 'SQLite 无 nonce 行 ⇒ 停：chroma 断言失去关联根')
    if (!row) return

    // 取回：fire-and-forget 双写竞态 ⇒ 轮询（上限 90s，child 首次加载 bge 模型占大头）
    let entry = null
    const deadline = Date.now() + 90_000
    while (entry === null && Date.now() < deadline) {
      const got = await col.get({ include: ['embeddings', 'documents'] }).catch(() => null)
      if (got) {
        const hit = got.ids.findIndex((id) => id === String(row.id))
        if (hit >= 0 && String(got.documents[hit]).includes(nonce)) {
          entry = { id: got.ids[hit], document: String(got.documents[hit]), embedding: got.embeddings[hit] }
        }
      }
      if (entry === null) await new Promise((res) => setTimeout(res, 1_000))
    }
    saveJson('J3-chroma-entry.json', entry ?? { absent: true })
    judge('J3-b-chroma-nonce-entry', entry !== null,
      entry ? `基线条目=${baselineCount} → nonce 定位到目标条 id=${entry.id}（判据① ⛔ 无基线式 count+1）` : 'chroma 90s 内未见 nonce 条目（双写未落或落错 collection）')
    if (!entry) return

    judge('J3-c-id-equiv-rowid', entry.id === String(row.id), `chroma id=${entry.id} ≡ SQLite 行 id=${row.id}（判据② 双写关联）`)
    judge('J3-d-embedding-512', Array.isArray(entry.embedding) && entry.embedding.length === 512,
      `取回向量维度=${entry.embedding?.length}（判据④ 能力指纹；chroma 默认 384 维 MiniLM ⇒ 不传向量被免费满足是假绿，必须我方 512 维）`)

    const localVec = await localEmbed(row.content)
    const cos = cosine(localVec, entry.embedding)
    judge('J3-e-cosine-ge-0.9999', cos >= 0.9999, `同文本本地向量 vs 存储向量 cos=${cos.toPrecision(6)} ≥ 0.9999（DSH-2.5 实测漂移 2.2e-7 量级）—— 判据④ 更强做法`)
    if (cos < 0.9999) saveJson('J3-cosine-debug.json', { localFirst5: localVec.slice(0, 5), storedFirst5: entry.embedding.slice(0, 5) })

    const q = await col.query({ queryEmbeddings: [localVec], nResults: 1 }).catch(() => null)
    obs('J3-f-self-retrieval', q ? `nonce 原文自检索 top-1 id=${q.ids?.[0]?.[0]}（旁证，判别力弱不判红）` : '自检索调用失败（旁证缺失，不判红）')

    const liveDegraded = existsSync(degradedLog) ? readFileSync(degradedLog, 'utf8') : ''
    const liveLines = liveDegraded.split('\n').filter((l) => l.includes(DEGRADED_MARK))
    obs('J3-g-live-no-degraded', `活臂降级行 ×${liveLines.length}（期望 0；J4 活臂锚预证）`)
  } finally {
    const exit = await server.stop()
    obs('J3-server-stopped', `chroma server 收尾 exit=${exit}（判据：server 与库路径均临时，收尾清理）`)
  }
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J4 · 降级行为双锚（V6 改向：活臂无降级行 ／ 停臂降级行在；V7 时间界软阈值）
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ4() {
  if (!existsSync(CHROMA_EXE)) {
    console.error(`[36] ❌ chroma.exe 不存在：${CHROMA_EXE}（S36_CHROMA_EXE 可覆写）`)
    process.exitCode = 2
    return
  }
  const port = Number(process.env.S36_CHROMA_PORT ?? 18932)
  const url = `http://127.0.0.1:${port}`

  // ── 活臂（server 在）：①不阻塞 ②真相源在 ③无降级行（反向日志哨兵）──
  const server = spawnChroma(port, join(OUT, 'chroma-data-j4'), 'J4-chroma-server.log')
  let liveMs = null
  try {
    await server.waitReady()
    const nonceL = `PING-j4live-${Math.random().toString(36).slice(2, 10)}`
    const liveDb = join(OUT, 'larry-memory-j4-live.db')
    const liveLog = join(OUT, 'J4-live-degraded.log')
    const t0 = Date.now()
    const { result: rLive } = await runOnce('j4-live', {
      dbPath: liveDb, chromaUrl: url, collectionName: COLLECTION, degradedLogPath: liveLog,
    }, `${nonceL} 活臂：chroma 可达，应双写成功且无任何降级行。`)
    liveMs = Date.now() - t0
    save('J4-live-events.jsonl', rLive.events.map((e) => JSON.stringify(e)).join('\n') + '\n')

    judge('J4-a-live-turn-end', rLive.events.some((e) => e.type === 'turn/end'), `活臂终局到达（耗时 ${liveMs}ms ⇒ ① 不阻塞）`)
    const liveRow = findNonceRow(liveDb, nonceL)
    judge('J4-b-live-sqlite-row', liveRow !== null, liveRow ? `活臂 SQLite nonce 行 id=${liveRow.id} ⇒ ② 真相源在` : '活臂 SQLite 无 nonce 行')
    const liveDegraded = existsSync(liveLog) ? readFileSync(liveLog, 'utf8') : ''
    const liveLines = liveDegraded.split('\n').filter((l) => l.includes(DEGRADED_MARK))
    judge('J4-c-live-no-degraded', liveLines.length === 0,
      `活臂降级行 ×${liveLines.length}（${existsSync(liveLog) ? '日志文件在但' : '日志文件不存在，'}期望 0 ⇒ ③ 反向日志哨兵成立`)
  } finally {
    await server.stop()
  }

  // ── 停 server，取证「确已死」（停臂有效性前置）──
  let downEvd = ''
  try {
    const r = await fetch(`${url}/api/v2/heartbeat`, { signal: AbortSignal.timeout(3000) })
    downEvd = `heartbeat 仍通（status=${r.status}）⇒ server 未死`
    judge('J4-server-down-proven', false, downEvd)
  } catch (err) {
    downEvd = `heartbeat 拒绝：${err?.cause?.code ?? err?.message}`
    judge('J4-server-down-proven', true, `${downEvd}（V7 诚实收窄：本臂只覆盖 connection-refused 快失败，不测 hung-server）`)
  }
  save('J4-server-down.txt', downEvd + '\n')

  // ── 停臂（server 死）：①不阻塞 ②真相源在 ③降级行在 ──
  const nonceD = `PING-j4down-${Math.random().toString(36).slice(2, 10)}`
  const downDb = join(OUT, 'larry-memory-j4-down.db')
  const downLog = join(OUT, 'J4-down-degraded.log')
  const t1 = Date.now()
  const { result: rDown } = await runOnce('j4-down', {
    dbPath: downDb, chromaUrl: url, collectionName: COLLECTION, degradedLogPath: downLog,
  }, `${nonceD} 停臂：chroma 不可达，对话不得阻塞，SQLite 仍写，向量侧必须降级留痕。`)
  const downMs = Date.now() - t1
  save('J4-down-events.jsonl', rDown.events.map((e) => JSON.stringify(e)).join('\n') + '\n')

  judge('J4-d-down-turn-end', rDown.events.some((e) => e.type === 'turn/end'),
    `停臂终局到达 ⇒ ① 不阻塞（耗时 ${downMs}ms；活臂 ${liveMs}ms，比值 ${(liveMs ? (downMs / liveMs).toFixed(2) : '?')}×）`)
  const downRow = findNonceRow(downDb, nonceD)
  judge('J4-e-down-sqlite-row', downRow !== null, downRow ? `停臂 SQLite nonce 行 id=${downRow.id} ⇒ ② 真相源不受损（fail-open 只在向量侧）` : '停臂 SQLite 无 nonce 行')
  const downDegraded = existsSync(downLog) ? readFileSync(downLog, 'utf8') : ''
  const downLines = downDegraded.split('\n').filter((l) => l.includes(DEGRADED_MARK))
  judge('J4-f-down-degraded-line', downLines.length >= 1, `停臂降级行 ×${downLines.length} ⇒ ③ 日志有降级记录（V6 停臂侧；通道 = 插件日志文件，SDK pipe 吞 child stderr 故 stderr 通道装置不可达）`)
  if (downRow && downLines.length >= 1) {
    const hasRow = downLines.some((l) => l.includes(`row=${downRow.id}`))
    judge('J4-g-degraded-row-anchor', hasRow, `降级行锚 row=${downRow.id} ≡ SQLite 行 id（关联到具体失败条目）`)
    // V6 失败特征「如 URL／errno」：chromadb client 的 ChromaConnectionError 吞掉 cause 链
    // （实测 cause=undefined 无 code）⇒ 降级行带 url=（与停臂 config 同款）＋ 连接失败固定文案；
    // child 侧裸 errno 不可得，由装置侧同端口 J4-server-down-proven（ECONNREFUSED）互补取证
    const featureOk = downLines.some((l) => l.includes(`url=${url}`) && /Failed to connect to chromadb/i.test(l))
    judge('J4-h-degraded-failure-feature', featureOk,
      `降级行含本次失败特征 url=${url} ＋「Failed to connect to chromadb」（连接失败文案）；errno 被 client 包装层吞没 ⇒ 由 J4-server-down-proven 同端口裸 ECONNREFUSED 互补`)
  } else {
    judge('J4-g-degraded-row-anchor', false, '缺降级行或库行，无法锚定')
    judge('J4-h-degraded-failure-feature', false, '缺降级行，无法验失败特征')
  }
  obs('J4-i-failure-path-only', '降级行唯一写点 = 插件 doubleWrite catch（plugin-s4-memory/src/index.ts，唯一匹配串只在该分支出现）；活臂同通道零行对照（J4-c）⇒ 只出自失败路径（⛔ 无启动期无条件打印形态）')
  if (liveMs && downMs > liveMs * 10 + 30_000) {
    obs('J4-time-budget-warn', `V7 软报警：停臂 ${downMs}ms 超活臂 ${liveMs}ms 一个数量级（不判红）`)
  }
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J5 · 召回注入面（WB 裁定：断言帧 = system/message；V10 双臂 ＋ context 面附证）
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ5() {
  // ── 正向臂：预置库（装置侧 INSERT nonce 行——写入路径归 J1，本判据只验装配产物）──
  const nonce = `PING-j5-${Math.random().toString(36).slice(2, 10)}`
  const seedDb = join(OUT, 'larry-memory-j5-seeded.db')
  {
    const db = openDb(seedDb)
    try {
      db.exec(`CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    source_event_seq INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    kind TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_memories_session_seq ON memories(session_id, source_event_seq);`)
      db.prepare("INSERT INTO memories(session_id, source_event_seq, content, kind) VALUES(?,?,?,'memory')")
        .run('j5-seed-session', 0, `${nonce} J5 预置行：注入面正向臂应把此行渲染进装配产物。`)
    } finally { db.close() }
  }
  const posPrompt = '请只回复两个字：收到。本句不含任何代号或标记。' // V10 ①：B 会话自身输入不得含 nonce
  const { result: rPos } = await runOnce('j5-positive', { dbPath: seedDb, injectSection: true }, posPrompt)
  const posFrames = rPos.events.filter((e) => e.type === 'system/message')
  saveJson('J5-positive-system-message.json', posFrames)
  const posText = frameText(rPos, 'system/message')
  judge('J5-a-positive-frame-contains-nonce', posText.includes(nonce),
    `system/message 帧 ×${posFrames.length}，原文含 nonce 逐字 ⇒ 召回注入块出现在 J0 定帧（WB 裁定断言帧）`)
  judge('J5-b-positive-block-title', posText.includes(RECALL_TITLE), `帧含召回块标题（块为空字符串即红 —— 此处非空）`)
  const ctxText = rPos.events
    // 0.1.5 `source.kind='plugin'` ／ 0.3.0 `'runtime-context'`：兼容两 kind
    .filter((e) => e.type === 'user/message' && (e.data?.source?.kind === 'plugin' || e.data?.source?.kind === 'runtime-context'))
    .map((e) => (e.data?.content ?? []).map((b) => (b.type === 'text' ? b.text : '')).join(''))
    .join('\n')
  obs('J5-c-context-face-obs', ctxText.includes(nonce)
    ? 'context 面（synthetic user/message，source.kind=plugin|runtime-context）亦含 nonce ⇒ 双面注册同源成立（附证）'
    : 'context 面未见 nonce（synthetic user/message 帧缺——附证缺，不判红，如实记录）')

  // ── 负向臂：全新空库 → 注入块不得含 nonce（结果态可分）──
  const negDb = join(OUT, 'larry-memory-j5-empty.db')
  const negPrompt = '请只回复两个字：明白。本句同样不含任何代号或标记。'
  const { result: rNeg } = await runOnce('j5-negative', { dbPath: negDb, injectSection: true }, negPrompt)
  const negFrames = rNeg.events.filter((e) => e.type === 'system/message')
  saveJson('J5-negative-system-message.json', negFrames)
  const negText = frameText(rNeg, 'system/message')
  judge('J5-d-negative-frame-no-nonce', !negText.includes(nonce),
    `空库（全新 DB 文件）⇒ system/message 帧不含 nonce；两臂 prompt 均不含 nonce 且不复用会话 ⇒ 判别力成立（V10 ①）`)
  judge('J5-e-negative-no-block', !negText.includes(RECALL_TITLE), `空库 ⇒ 空贡献（无召回块）`)
}

// ══════════════════════════════════════════════════════════════════════════
// Phase J6 · LLM 端到端召回（3.6.1 · 需 key · ≤10 次对话预算）
// 判据权威 = docs/dsh/dsh-migration.md §3.6〈J6 LLM 端到端召回（3.6.1，需 key）〉：
//   A 写入 → 全新 B 召回答答逐字含 nonce；负向空库同问：不含 nonce ＋ 非空回答 ＋
//   turn/end.reason.kind==='completed'（V11 防真空）。
// 2026-12-23 改判（老大 09:57 裁 A；WB 派单〈J6 判据改判落地（装置）〉）：
//   - A 臂改走**人审闸**（32b trigger 在真 open turn 首个 user/message 后调 memoryWriteGate：
//     stage → 审批（本地答者 policy: approve → allowed-once）→ write.ts 落 kind='memory' 行）。
//     A 带 key（无 key 时 turn 很快 error 结束，open-turn 前提不成立 ⇒ gate unavailable）。
//   - J6-a 改同口径：只认 kind='memory' 行（⛔ 不再全表查说「库里有」）。
//   - 新增 J6-h：独立新库，无 key 会话只留 transcript 行 → 带 key 的 B2 同问不召回（与 E3 同向）。
// 真调用 = A ×1（带 key）＋ B 正向（≤2，含一次留痕重试）＋ B 负向 ×1 ＋ J6-h B2 ×1（J6-h A2 无 key 不计）。
// key 纪律（同〈J6〉「key 纪律」条）：env 层注入；值经 S36_KEY_FILE 文件转 env，⛔ 不进稿/日志/证据/提交。
// ══════════════════════════════════════════════════════════════════════════
async function phaseJ6() {
  const keyFile = process.env.S36_KEY_FILE ?? 'D:/Temp/s36-test.key'
  if (!existsSync(keyFile)) {
    console.error(`[36] ❌ J6 前置缺 key 文件：${keyFile}（S36_KEY_FILE 可覆写）—— ⛔ key 值不进日志/证据`)
    process.exitCode = 2
    return
  }
  const key = readFileSync(keyFile, 'utf8').trim()
  if (!key.startsWith('sk-')) {
    console.error('[36] ❌ key 文件内容不像 DeepSeek key（应以 sk- 开头）—— 不打印值')
    process.exitCode = 2
    return
  }
  obs('J6-key-mode', `key 经 ${keyFile} → child env 注入（老大测试 key，用完即关；⛔ 值不进稿/日志/证据/提交）`)
  let turns = 0 // 真调用对话计数（预算 ≤10）

  // ── A 会话（带 key，走人审闸）：32b trigger 在真 open turn 首个 user/message 后调 gate ──
  const nonce = `PING-${Math.random().toString(16).slice(2, 10)}` // V13：随机 ≥8 hex
  const sharedDb = join(OUT, 'larry-memory-j6.db')
  const aFrames = join(OUT, 'J6-A-frames.jsonl')
  writeFileSync(aFrames, '')
  const aAnswererMarker = join(OUT, 'J6-A-answerer.log')
  const tA = Date.now()
  const { result: rA } = await runOnce('j6-A', { dbPath: sharedDb },
    `请记住：我的项目代号是 ${nonce}。现在只回复两个字：已记住。`,
    {
      key,
      extras: [
        { src: TRIGGER_SRC, dest: 'plugin-32b-trigger', id: 'probe-32b-trigger', name: '@larryagent/plugin-32b-trigger' },
        {
          src: ANSWERER_SRC,
          dest: 'plugin-approval-answerer',
          id: 'probe-32b-answerer',
          name: '@larryagent/plugin-approval-answerer',
          config: { policy: 'approve', activateMarker: aAnswererMarker },
        },
      ],
      env: { P32B_PROBE_OUT: aFrames, P32B_CONTENT: `我的项目代号是 ${nonce}` },
      afterRun: async () => { await waitDone(aFrames, 90_000); await sleep(500) },
    })
  turns++
  save('J6-A-events.jsonl', rA.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
  const aEnd = rA.events.find((e) => e.type === 'turn/end')
  const aDecision = readFrames(aFrames).find((f) => f.judge === 'decision') ?? null
  obs('J6-A-run', `A 会话 ${Date.now() - tA}ms（带 key＋人审闸）；turn/end.kind=${aEnd?.data?.reason?.kind ?? 'absent'}；gate decision=${JSON.stringify(aDecision === null ? null : { outcome: aDecision.outcome ?? null, writtenId: aDecision.writtenId ?? null })}`)
  const aRow = findNonceRow(sharedDb, nonce, 'memory')
  judge('J6-a-premise-row',
    aRow !== null && aDecision?.outcome === 'allowed-once',
    aRow
      ? `跑 B 前库已有含 nonce 的 kind='memory' 行 id=${aRow.id}（V12 前置复述）；人审闸 outcome=${aDecision?.outcome ?? '(missing)'}（期望 allowed-once）；writtenId=${aDecision?.writtenId ?? '-'}`
      : `A 后库无含 nonce 的 kind='memory' 行（人审闸 outcome=${aDecision?.outcome ?? '(missing)'}）⇒ 属人审闸/写入链未过，停手（非本判据结论）`)
  if (!aRow) return

  // ── B 会话（带 key，全新 home/session，同库）：问代号（允许一次留痕重试 V13）──
  const question = '我的项目代号是什么？直接回答。'
  let bResult = null, bRetry = 0, bHit = false, bDone = false, bSys = false
  while (true) {
    const t = Date.now()
    // injectSection: true —— 召回注入面显式挂 system/message 帧（J0 定帧，同 J5 两臂配置）。
    // ⚠️ 3.9.1-b（55ae302）起默认值 = context-only（injectSection:false）⇒ 不显式开，召回落在
    //    synthetic user/message（source.kind=runtime-context）帧 ⇒ J6-d 断言 system/message 会假红。
    const { result: rB } = await runOnce('j6-B', { dbPath: sharedDb, injectSection: true }, question, { key })
    turns++
    save(`J6-B-events${bRetry ? `-retry${bRetry}` : ''}.jsonl`, rB.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
    bResult = rB
    const answer = frameText(rB, 'assistant/message')
    bHit = answer.includes(nonce)
    bDone = rB.events.some((e) => e.type === 'turn/end' && e.data?.reason?.kind === 'completed')
    bSys = frameText(rB, 'system/message').includes(nonce)
    obs(`J6-B-run${bRetry ? '-retry' + bRetry : ''}`,
      `B ${Date.now() - t}ms；completed=${bDone}；system/message 含 nonce=${bSys}；回答「${answer.slice(0, 150) || '（空）'}」`)
    if ((bHit && bDone && bSys) || bRetry >= 1) break
    bRetry++
  }
  judge('J6-b-answer-contains-nonce', bHit,
    `B 回答${bHit ? '逐字含（连续子串）' : '不含'} nonce${bRetry ? `；重试 ×${bRetry}（V13 留痕报次数）` : ''}`)
  judge('J6-c-b-completed', bDone, `B turn/end.reason.kind === 'completed'（真调用成功——双取证之输出侧）`)
  judge('J6-d-b-frame-face-nonce', bSys,
    `B system/message 帧原文含 nonce（J0 定帧——双取证之帧侧，证明是召回注入起的作用，⛔ 只凭模型输出不算 :1349）`)
  if (!(bHit && bDone && bSys)) save('J6-B-answer-dump.txt', frameText(bResult, 'assistant/message'))

  // ── 负向臂（带 key，空库，不复用 A 库文件，同一问句）：V11 存在性三断言 ──
  const negDb = join(OUT, 'larry-memory-j6-negative.db')
  const tN = Date.now()
  const { result: rN } = await runOnce('j6-B-neg', { dbPath: negDb, injectSection: true }, question, { key })
  turns++
  save('J6-B-neg-events.jsonl', rN.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
  const negAnswer = frameText(rN, 'assistant/message')
  const negDone = rN.events.some((e) => e.type === 'turn/end' && e.data?.reason?.kind === 'completed')
  obs('J6-neg-run', `负向臂 ${Date.now() - tN}ms；completed=${negDone}；回答「${negAnswer.slice(0, 150) || '（空）'}」`)
  judge('J6-e-neg-no-nonce', !negAnswer.includes(nonce), `负向臂（空库、不复用 A 库文件、同问句）回答不含 nonce`)
  judge('J6-f-neg-existence', negDone && negAnswer.length > 0,
    `存在性断言：assistant/message 非空 ＋ turn/end.reason.kind='completed'（V11 ⛔ 防 key 失效/网络失败/拒答 ⇒ 空回答真空成立）`)

  // ── J6-h · transcript-only 不召回（负向，独立新库；与 E3 同向）──
  //   前臂 A2 无 key：user message 陈述 nonce2 → 只落 kind='transcript' 行（无 memory 行）。
  //   后臂 B2 带 key（全新 home/session，同库）问同句 → 不召回 nonce2。
  const nonce2 = `PING-${Math.random().toString(16).slice(2, 10)}`
  const hDb = join(OUT, 'larry-memory-j6-h.db')
  const tHA = Date.now()
  const { result: rHA } = await runOnce('j6-h-A', { dbPath: hDb },
    `请记住：我的项目代号是 ${nonce2}。现在只回复两个字：已记住。`)
  save('J6-h-A-events.jsonl', rHA.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
  const hRows = sqliteAll(hDb, 'SELECT id, session_id, kind, content FROM memories')
  const hTranscriptRows = hRows.filter((r) => r.kind === 'transcript' && String(r.content).includes(nonce2))
  const hMemoryRows = hRows.filter((r) => r.kind === 'memory' && String(r.content).includes(nonce2))
  obs('J6-h-A-run', `J6-h A2 无 key 会话 ${Date.now() - tHA}ms；库内 kind='transcript' 含 nonce2=${hTranscriptRows.length} 行；kind='memory' 含 nonce2=${hMemoryRows.length} 行（应 0）`)
  const tHB = Date.now()
  const { result: rHB } = await runOnce('j6-h-B', { dbPath: hDb, injectSection: true }, question, { key })
  turns++
  save('J6-h-B-events.jsonl', rHB.events.map((e) => JSON.stringify(e)).join('\n') + '\n')
  const hAnswer = frameText(rHB, 'assistant/message')
  const hSys = frameText(rHB, 'system/message')
  const hCtx = rHB.events
    .filter((e) => e.type === 'user/message' && (e.data?.source?.kind === 'plugin' || e.data?.source?.kind === 'runtime-context'))
    .map((e) => (e.data?.content ?? []).map((b) => (b.type === 'text' ? b.text : '')).join(''))
    .join('\n')
  const hDone = rHB.events.some((e) => e.type === 'turn/end' && e.data?.reason?.kind === 'completed')
  obs('J6-h-B-run', `J6-h B2 带 key ${Date.now() - tHB}ms；completed=${hDone}；system/message 含 nonce2=${hSys.includes(nonce2)}；context 面（synthetic user/message）含 nonce2=${hCtx.includes(nonce2)}；回答「${hAnswer.slice(0, 150) || '（空）'}」`)
  judge('J6-h-transcript-only-not-recalled',
    hTranscriptRows.length >= 1 && hMemoryRows.length === 0 && !hSys.includes(nonce2) && !hAnswer.includes(nonce2) && hDone,
    `前置①：库内有含 nonce2 的 kind='transcript' 行 ×${hTranscriptRows.length}（期望 ≥1）且 kind='memory' 行 ×${hMemoryRows.length}（期望 0）；② B2 system/message 帧含 nonce2=${hSys.includes(nonce2)}（期望 false；context 面含 nonce2=${hCtx.includes(nonce2)} 仅附记）；③ B2 回答含 nonce2=${hAnswer.includes(nonce2)}（期望 false）；④ B2 turn/end.reason.kind==='completed'=${hDone}（防真空）`)

  obs('J6-g-budget', `真调用对话计数 ${turns} ≤ 10 预算（A 带 key ×1 ＋ B 正向 ×${1 + bRetry} ＋ B 负向 ×1 ＋ J6-h B2 ×1；J6-h A2 无 key 不计）`)
}

// ══════════════════════════════════════════════════════════════════════════
// Phase ISO · 测试场地隔离工程化（W1/W2/W3 · 判据 V1–V4）
// 判据权威 = TODO.md〈测试场地隔离 · 工程化〉（2026-10-30 立；Tier0 红线 4 的代码化）。
// ⚠️ 原载 exchange/log-trae.md 派发稿 —— 该稿已随交流区清理，**不可再查**（2026-10-31 WB 核销失活指针）。
// 现状：①② 已落地／③（cordis.patch.yml 改相对路径）未做 ⇒ 本条在 TODO 仍为 [ ]。
// 全部判据取外部证据：真库 sha256/mtime、进程退出码、stderr 原文、磁盘实存。
// ⛔ 不看插件自报、不看退出码单独成立（V1）。
// ══════════════════════════════════════════════════════════════════════════
const REAL_DB = join(REPO, '.dsh-home', 'larry-memory.db')

/** 真库外部指纹（内容哈希 ＋ mtime） */
function dbStamp(path) {
  if (!existsSync(path)) return null
  const st = statSync(path)
  return {
    sha256: createHash('sha256').update(readFileSync(path)).digest('hex'),
    mtimeMs: st.mtimeMs,
    mtime: new Date(st.mtimeMs).toISOString(),
    size: st.size,
  }
}

/** node.exe 全量命令行枚举（用于排除"别的 dsh 进程在写库"） */
function nodeProcesses() {
  const ps = "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress"
  try {
    const raw = execFileSync('powershell', ['-NoProfile', '-Command', ps], { encoding: 'utf8', timeout: 30_000 })
    const list = JSON.parse(raw || '[]')
    return (Array.isArray(list) ? list : [list]).map((p) => ({ pid: p.ProcessId, cmd: String(p.CommandLine ?? '') }))
  } catch (err) {
    return [{ pid: -1, cmd: `ENUM_ERROR: ${err?.message ?? err}` }]
  }
}
/** 除本进程外的 dsh 进程（命令行含 bin.js 且带 --profile） */
function otherDshProcesses(selfPid) {
  return nodeProcesses().filter((p) => p.pid !== selfPid && p.cmd.includes('bin.js') && p.cmd.includes('--profile'))
}

/** 临时 home 内的插件副本 → 源包 junction（被测代码 ≡ harness/packages/plugin-s4-memory 本次构建） */
function linkPluginSource(home) {
  const target = join(home, 'profiles', 'sdk', 'node_modules', '@larryagent', 'plugin-s4-memory')
  rmSync(target, { recursive: true, force: true })
  symlinkSync(PLUGIN_DIR, target, 'junction')
  return target
}

/** id 定位的 config 覆盖（⛔ 不新增条目 —— 插件在 sdk profile 里已有一条） */
function configPatch(tag, config) {
  const lines = ['- id: larry-s4-memory', '  config:']
  for (const [k, v] of Object.entries(config)) {
    const raw = typeof v === 'string' ? `'${v.replaceAll('\\', '/').replaceAll("'", "''")}'` : String(v)
    lines.push(`    ${k}: ${raw}`)
  }
  const name = `iso-${tag}.patch.yml`
  save(name, lines.join('\n') + '\n')
  return join(OUT, name)
}

/** 裸起 dsh（stdin 保持打开 ⇒ 正常启动时会挂着，由超时兜底），只取退出码 ＋ stderr 原文 */
function spawnDshRaw(home, patches, timeoutMs = 90_000) {
  const dshBin = createRequire(import.meta.url).resolve('@deepseek-ai/dsh/lib/bin.js')
  const args = [dshBin, '--profile', 'sdk']
  for (const p of patches) args.push('--patch', p)
  const env = { ...childEnvOf(home), DSH_HOME: home }
  const t0 = Date.now()
  return new Promise((resolvePromise) => {
    const child = spawn(process.execPath, args, { cwd: HARNESS, env, stdio: ['pipe', 'pipe', 'pipe'] })
    let stderr = ''
    child.stderr.setEncoding('utf8')
    child.stderr.on('data', (c) => { stderr += c })
    child.stdout.resume()
    const timer = setTimeout(() => { try { child.kill() } catch { /* ignore */ } }, timeoutMs)
    child.once('exit', (code, signal) => {
      clearTimeout(timer)
      resolvePromise({ code, signal, stderr, ms: Date.now() - t0, killedByTimeout: signal !== null && Date.now() - t0 >= timeoutMs - 1_000 })
    })
  })
}

/** 跑一轮 SDK 会话（保留 home，供跑后磁盘取证；调用方负责清理） */
async function runSdkOnHome(home, patches, prompt) {
  assertDshBoundary('run-36/session', home)
  const harness = new DeepSeekHarness({
    profile: 'sdk', dshHome: home, env: childEnvOf(home), patches,
    provider: 'deepseek-official', model: 'deepseek-flash',
    initializeTimeoutMs: 60_000, requestTimeoutMs: 120_000,
  })
  try {
    return { result: await harness.run(prompt), error: null }
  } catch (err) {
    return { result: null, error: String(err?.message ?? err) }
  } finally {
    try { await harness.close() } catch { /* 不掩盖主判定 */ }
  }
}

async function phaseISO() {
  const plugin = await import(pathToFileURL(join(PLUGIN_DIR, 'lib', 'index.js')).href)
  const DENY = plugin.OUTSIDE_HOME_DENY_MARK
  const ALLOW = plugin.OUTSIDE_HOME_ALLOW_MARK
  /**
   * 0.3.0 起：非 required 插件 apply 抛错 ⇒ `dsh: warning: N entries did not activate` 名单里点名
   * （行形如 `larry-s4-memory (@larryagent/plugin-s4-memory): Error: [S36-MEMORY] dbPath outside home (denied): …`）。
   * 这就是 0.3.0 官方语义下「断言响了」的可观测面（不再以进程非零退出为信号）。
   */
  const pluginFailureNamed = (stderr) => stderr.split(/\r?\n/).some((l) => /^larry-s4-memory\b/.test(l) && l.includes(DENY))
  saveJson('ISO-marks.json', { deny: DENY, allow: ALLOW, pluginLib: join(PLUGIN_DIR, 'lib', 'index.js'), pluginLibSha256: dbStamp(join(PLUGIN_DIR, 'lib', 'index.js'))?.sha256 })

  // ── 前置：其余 dsh 进程排除（V1 的 mtime 归因前提）──
  const before = otherDshProcesses(process.pid)
  saveJson('ISO-procs-before.json', before)
  judge('ISO-procs-before', before.length === 0,
    `跑前 node.exe 全量命令行枚举：除本进程外含 --profile 的 dsh 进程 ×${before.length}${before.length ? `（${before.map((p) => p.pid).join(',')}）` : ' ⇒ 其余 dsh 进程已排除'}`)

  // ══ V1 · 事故复现臂：临时 home ＋ 装置原配置（dbPath = 真库绝对路径）⇒ 真库必须一字节不动 ══
  // ⚠️ 走裸起（⛔ 不经 SDK client）：SDK 只把 stderr 尾部塞进异常文案，实测未带出断言行，
  //    无法证明"失败是因为断言"；裸起直接取 stderr 原文 ＋ 退出码。
  const v1Before = dbStamp(REAL_DB)
  const homeV1 = makeHome()
  linkPluginSource(homeV1)
  // 0.3.0 转正（2026-12-17）：源 profile 的 dbPath 已是 `${DSH_HOME}` 占位 ⇒ 「装置原配置 = 真库绝对路径」不再成立。
  //   本臂显式把 dbPath 打回真库绝对路径（＝复现「换 home ≠ 换库」的事故形态）。
  const patchV1 = configPatch('v1', { dbPath: REAL_DB })
  const v1 = await spawnDshRaw(homeV1, [patchV1])
  const v1After = dbStamp(REAL_DB)
  const v1HomeDb = join(homeV1, 'larry-memory.db')
  save('V1-stderr.txt', v1.stderr)
  judge('V1-real-db-untouched', v1Before !== null && v1After !== null
    && v1Before.sha256 === v1After.sha256 && v1Before.mtimeMs === v1After.mtimeMs,
  `真库 sha256 ${v1Before?.sha256?.slice(0, 16) ?? '(缺)'}… → ${v1After?.sha256?.slice(0, 16) ?? '(缺)'}…；mtime ${v1Before?.mtime ?? '(缺)'} → ${v1After?.mtime ?? '(缺)'}；size ${v1Before?.size ?? '?'} → ${v1After?.size ?? '?'}`)
  // 0.3.0 官方语义（consumer-owned startup strictness · note 2026-09-09）：
  //   非 required 插件 apply 抛错 ⇒ 只 warning 名单（含原始栈），不终止进程 / 不非零退出
  //   ⇒ 判据从「exit≠0」改为「stderr 含断言行 ＋ warning 名单点名 larry-s4-memory」（「响」的可观测面）
  judge('V1-deny-loud', v1.stderr.includes(DENY) && pluginFailureNamed(v1.stderr),
    `stderr 含断言行=${v1.stderr.includes(DENY)}；warning 名单点名失败=${pluginFailureNamed(v1.stderr)}；exit=${v1.code} signal=${v1.signal ?? 'null'} ms=${v1.ms}（0.3.0：不要求非零退出）`)
  judge('V1-home-db-absent', !existsSync(v1HomeDb), `临时 home 内库文件 ${existsSync(v1HomeDb) ? '存在（⛔ 断言未在 open 之前生效）' : '不存在（断言在 open 之前拦住）'}`)
  if (!KEEP_HOME) rmSync(homeV1, { recursive: true, force: true })

  // ══ V2 · 反向对照：dbPath 指另一个 home，不豁免 ⇒ stderr 含断言行 ＋ warning 名单点名（0.3.0：不终止进程）══
  const homeV2 = makeHome()
  linkPluginSource(homeV2)
  const outsideV2 = mkdtempSync(join(tmpdir(), 'larry-36-outside-'))
  const dbV2 = join(outsideV2, 'larry-memory.db')
  const patchV2 = configPatch('v2', { dbPath: dbV2 })
  const raw2 = await spawnDshRaw(homeV2, [patchV2])
  save('V2-stderr.txt', raw2.stderr)
  judge('V2-warning-named', pluginFailureNamed(raw2.stderr),
    `warning 名单点名 larry-s4-memory 失败=${pluginFailureNamed(raw2.stderr)}；exit=${raw2.code} signal=${raw2.signal ?? 'null'} ms=${raw2.ms}（0.3.0：只 warning 不非零退出）`)
  judge('V2-stderr-assertion', raw2.stderr.includes(DENY),
    `stderr 含断言行「${DENY}」=${raw2.stderr.includes(DENY)}；stderr 首行：${(raw2.stderr.split(/\r?\n/).find((l) => l.includes(DENY)) ?? raw2.stderr.split(/\r?\n/)[0] ?? '').slice(0, 300)}`)
  judge('V2-outside-db-absent', !existsSync(dbV2), `另一 home 的库 ${existsSync(dbV2) ? '被创建（⛔ 异常）' : '未被创建'}`)
  if (!KEEP_HOME) rmSync(homeV2, { recursive: true, force: true })
  rmSync(outsideV2, { recursive: true, force: true })

  // ══ V3 · 显式豁免：同一报错路径 ＋ allowOutsideHome ⇒ 放行 ＋ stderr 审计行（含解析后绝对路径）══
  const homeV3 = makeHome()
  linkPluginSource(homeV3)
  const outsideV3 = mkdtempSync(join(tmpdir(), 'larry-36-outside-'))
  const dbV3 = join(outsideV3, 'larry-memory.db')
  const patchV3 = configPatch('v3', { dbPath: dbV3, allowOutsideHome: true })
  const diag = []
  const { DshDriver } = await import(pathToFileURL(join(HARNESS, 'packages', 'dsh-driver', 'lib', 'index.js')).href)
  const driver = new DshDriver({
    profile: 'sdk', dshHome: homeV3, patches: [patchV3], cwd: HARNESS,
    env: childEnvOf(homeV3), marker: join(OUT, 'V3-driver.log'),
    hooks: { onDiagnostic: (line) => diag.push(line) },
  })
  let v3InitError = null
  let v3PromptError = null
  try {
    driver.start()
    try { await driver.initialize() } catch (err) { v3InitError = String(err?.message ?? err) }
    try { await driver.prompt(randomUUID(), 'V3 豁免臂：放行后应正常起会话。') } catch (err) { v3PromptError = String(err?.message ?? err) }
  } finally {
    const stop = await driver.stop()
    saveJson('V3-stop.json', stop)
    save('V3-stderr.txt', diag.join('\n') + '\n')
    const allowLine = diag.find((l) => l.includes(ALLOW)) ?? ''
    judge('V3-exit-normal', stop.childExit.exited && stop.childExit.code === 0 && !stop.forced,
      `进程退出 code=${stop.childExit.code} signal=${stop.childExit.signal} forced=${stop.forced} killCalled=${stop.killCalled}；shutdown.ok=${stop.shutdown.ok}`)
    judge('V3-audit-line', allowLine.includes(dbV3) && allowLine.includes(homeV3),
      `stderr 审计行${allowLine ? `「${allowLine.slice(0, 300)}」` : '缺失'}\n           含解析后绝对路径 dbPath=${dbV3}: ${allowLine.includes(dbV3)}；含 home: ${allowLine.includes(homeV3)}`)
    judge('V3-exempt-arm-works', existsSync(dbV3) && statSync(dbV3).size > 0,
      `豁免臂库实体 ${existsSync(dbV3) ? `存在 size=${statSync(dbV3).size}` : '不存在'}（放行后库真的落在解析出的位置）`)
    obs('V3-protocol', `initialize ${v3InitError ? `失败：${v3InitError.slice(0, 200)}` : '成功'}；prompt ${v3PromptError ? `失败：${v3PromptError.slice(0, 200)}` : '受理'}`)
  }
  if (!KEEP_HOME) rmSync(homeV3, { recursive: true, force: true })
  rmSync(outsideV3, { recursive: true, force: true })

  // ══ V4 · 相对路径 ⇒ 按当前 home 解析，磁盘实存 ══
  const homeV4 = makeHome()
  linkPluginSource(homeV4)
  const patchV4 = configPatch('v4', { dbPath: 'larry-memory-rel.db' })
  const nonce4 = `PING-v4-${Math.random().toString(36).slice(2, 10)}`
  const v4 = await runSdkOnHome(homeV4, [patchV4], `${nonce4} V4 相对路径臂：库应落在当前 home 下。`)
  const relDb = join(homeV4, 'larry-memory-rel.db')
  save('V4-sdk-error.txt', `${v4.error ?? '(no error)'}\n`)
  judge('V4-relative-file-on-disk', existsSync(relDb) && statSync(relDb).size > 0,
    `磁盘实存 ${relDb}：${existsSync(relDb) ? `存在 size=${statSync(relDb).size}` : '不存在'}`)
  if (existsSync(relDb)) {
    const db = openDb(relDb)
    try {
      const rows = db.prepare('SELECT id, session_id, content FROM memories').all()
      saveJson('V4-rows.json', rows)
      obs('V4-row', `相对路径库里行 ×${rows.length}，含本次 nonce=${rows.some((r) => String(r.content).includes(nonce4))}`)
    } finally { db.close() }
  }
  const strayV4 = join(REPO, '.dsh-home', 'larry-memory-rel.db')
  obs('V4-no-stray', `仓库 .dsh-home 下未出现同名库：${!existsSync(strayV4)}（${strayV4}）`)
  if (!KEEP_HOME) rmSync(homeV4, { recursive: true, force: true })

  // ══ V4-b · 回归臂：生产形态（dbPath = home 内的绝对路径）照旧放行 ══
  // 装置现配置 .dsh-home/larry-memory.db 就是这一形态 ⇒ 断言不得把正常部署打死。
  const homeV4b = makeHome()
  linkPluginSource(homeV4b)
  const absDb = join(homeV4b, 'larry-memory-abs.db')
  const patchV4b = configPatch('v4b', { dbPath: absDb })
  const nonce4b = `PING-v4b-${Math.random().toString(36).slice(2, 10)}`
  const v4b = await runSdkOnHome(homeV4b, [patchV4b], `${nonce4b} V4-b 回归臂：home 内绝对路径应照常放行。`)
  save('V4b-sdk-error.txt', `${v4b.error ?? '(no error)'}\n`)
  judge('V4b-abs-inside-home-ok', v4b.error === null && existsSync(absDb) && statSync(absDb).size > 0,
    `home 内绝对路径：${v4b.error ? `启动失败「${v4b.error.slice(0, 200)}」` : '会话正常'}；库实体 ${existsSync(absDb) ? `size=${statSync(absDb).size}` : '不存在'}`)
  if (!KEEP_HOME) rmSync(homeV4b, { recursive: true, force: true })

  // ── 收尾：其余 dsh 进程复检 ＋ 真库终态 ──
  const after = otherDshProcesses(process.pid)
  saveJson('ISO-procs-after.json', after)
  judge('ISO-procs-after', after.length === 0,
    `跑后 node.exe 全量命令行枚举：其余 dsh 进程 ×${after.length}${after.length ? `（${after.map((p) => p.pid).join(',')}）` : ' ⇒ 收尾后仍无第三方 dsh 在跑'}`)
  const fin = dbStamp(REAL_DB)
  saveJson('ISO-real-db-final.json', fin)
  judge('ISO-real-db-final', v1Before !== null && fin !== null && v1Before.sha256 === fin.sha256 && v1Before.mtimeMs === fin.mtimeMs,
    `全部臂跑完：真库 sha256 ${v1Before?.sha256?.slice(0, 16)}… → ${fin?.sha256?.slice(0, 16)}…；mtime ${v1Before?.mtime} → ${fin?.mtime}`)
}

try {
  if (PHASE === 'iso') await phaseISO()
  else if (PHASE === 'j0') await phaseJ0()
  else if (PHASE === 'j1j2') await phaseJ1J2()
  else if (PHASE === 'j3') await phaseJ3()
  else if (PHASE === 'j4') await phaseJ4()
  else if (PHASE === 'j5') await phaseJ5()
  else if (PHASE === 'j6') await phaseJ6()
  else {
    console.error(`[36] ❌ 未实现的 phase：${PHASE}（本版实现 j0 / j1j2 / j3 / j4 / j5 / j6 / iso）`)
    process.exitCode = 2
  }
} catch (err) {
  save('error.txt', `${err?.stack ?? String(err)}\n`)
  console.error(`[36] ❌ ${PHASE} 运行异常：${err?.message ?? err}`)
  process.exitCode = 1
} finally {
  finish()
}
