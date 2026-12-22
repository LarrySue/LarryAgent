#!/usr/bin/env node
/**
 * P34 · DSH-4 ③.4 读侧分流探针（WB 2026-11-22 派发 · 判据 S-1～S-4、S-7～S-8）
 *
 * 目标：两条长期记忆召回路（时间倒序降级路 selectRecentFiltered ＋ 语义 top-k 路
 * selectVectorRows）都只取 kind='memory'；「库非空」探针 selectMemoryProbe 也只数 kind='memory'
 *   （E3 改判 2026-12-22：原 selectRecent 不过滤 kind，transcript-only 库会被当成库非空）。
 *
 * 判据：
 *   S-1 语义路混合数据：Q（本会话 transcript）／M（他会话 memory）／T（他会话 transcript，
 *       但 embedding 与 M 完全相同 ⇒ 无 kind 过滤时本可被召回）。最终视图含 M、不含 T／Q；
 *       另读库确认三行仍在（防「删行」冒充过滤）。
 *   S-2 降级路混合数据：空模型缓存触发时间倒序降级；T 比 M 新。最终视图含 M、不含 T／Q；
 *       格式仍只有「时间＋正文」，无分数／来源前缀。
 *   S-3 过滤后为空可辨（E3 改判：夹具＝本会话 memory 行；判据条件原样）：最终正文为空；
 *       RECALL_EMPTY_MARK 恰好 1 条；gate 行含 reason=no-cross-session-vectors；provider 占位（=\u200B）。
 *   S-3b 夹具行核对（E3 改判；原 S-3b-selectRecent-sees-transcript）：本会话 memory 行与
 *       transcript 行都在库，两条召回路看不见它们。
 *   S-3c transcript-only 库按空处理（E3 新增）：无注入条／无占位、RECALL_EMPTY_MARK=0、无 gate 行。
 *   S-4 真空白库：无注入条、RECALL_EMPTY_MARK=0、无 gate 行（与 S-3 不同形）。
 *   S-7 部署件同步：源码 lib/*.js 与部署件同 SHA-256；哨兵 p34-kind-recall-filter-v1
 *       在部署件内命中；本探针 import 的是部署件。
 *   S-8 真实场地零写入：真 .dsh-home/larry-memory.db 与默认 home 记忆库／清单
 *       前后 absent/present＋sha256＋mtime 不变；全部测试库在临时 home。
 *
 * 退出码：0 全绿 ／ 1 判据红 ／ 2 前置缺失（部署件未同步／模型缓存不完整等）。
 */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { TARGET, QUERY, NEAR_B1 } from '../../fixtures/corpus/adapters/trae/memory-samples.mjs'
import { createHomeGuard, fingerprintPath } from './probe-guard.mjs'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const PLUGIN = join(HARNESS, 'packages', 'plugin-s4-memory')
const DEPLOYED = join(REPO, '.dsh-home', 'profiles', 'sdk', 'node_modules', '@larryagent', 'plugin-s4-memory')
const MODEL_ID = 'Xenova/bge-small-zh-v1.5'
const MODEL_DIR = 'D:/Code/_models'
const RECALL_NAME = 'larry-memory-recall'
const PLACEHOLDER = '\u200B'
const NL = String.fromCharCode(10)
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-')
const EVIDENCE = process.env.P34_EVIDENCE_DIR ?? `D:/Code/_trae-evidence/p34-kind-recall/${RUN_ID}`
const TEMP_ROOT = mkdtempSync(join(tmpdir(), 'p34-kind-recall-'))
const KEEP_TEMP = (process.env.P34_KEEP_TEMP ?? '0') === '1'

// ⚠️ 守卫根必须在任何 env 改动之前算好（本探针只改 DSH_HOME，仍按纪律先取）
const REAL_HOME_ROOT = join(homedir(), '.dsh')
const REPO_REAL_DB = join(REPO, '.dsh-home', 'larry-memory.db')
const REAL_MANIFEST = join(REPO, '.dsh-home', 'sessions', 'archive-manifest.jsonl')

mkdirSync(EVIDENCE, { recursive: true })
const findings = []
const judge = (id, ok, detail) => {
  findings.push({ judge: id, ok, detail })
  console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} ${id}  ${detail}`)
}
const obs = (id, detail) => {
  findings.push({ judge: id, ok: true, detail })
  console.log(`OBS   ${id}  ${detail}`)
}
const save = (name, text) => writeFileSync(join(EVIDENCE, name), text ?? '', 'utf8')
const saveJson = (name, value) => save(name, `${JSON.stringify(value, null, 2)}${NL}`)
const sha256File = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function makeArmHome(tag) { return mkdtempSync(join(TEMP_ROOT, `${tag}-`)) }
function dbAll(path, sql, ...params) {
  const db = new DatabaseSync(path)
  try { return db.prepare(sql).all(...params) } finally { db.close() }
}
function dbGet(path, sql, ...params) {
  const db = new DatabaseSync(path)
  try { return db.prepare(sql).get(...params) } finally { db.close() }
}
function logLines(path) {
  if (!existsSync(path)) return []
  return readFileSync(path, 'utf8').split(NL).filter((line) => line.length > 0)
}
function seedRows(dbPath, rows) {
  const db = new DatabaseSync(dbPath)
  try {
    const stmt = db.prepare(
      'INSERT INTO memories(session_id, source_event_seq, content, kind, created_at) VALUES(?,?,?,?,?)',
    )
    for (const row of rows) stmt.run(row.sessionId, row.seq, row.content, row.kind, row.createdAt ?? '2026-11-01 00:00:00')
  } finally {
    db.close()
  }
}
function embeddingReady(dbPath, content) {
  const row = dbGet(dbPath, 'SELECT embedding FROM memories WHERE content = ? LIMIT 1', content)
  return Boolean(row?.embedding)
}
async function waitForEmbedding(dbPath, content, timeoutMs = 180_000) {
  const t0 = Date.now()
  while (Date.now() - t0 < timeoutMs) {
    if (embeddingReady(dbPath, content)) return true
    await sleep(200)
  }
  return false
}
function copyEmbedding(dbPath, fromContent, toContent) {
  const db = new DatabaseSync(dbPath)
  try {
    db.prepare('UPDATE memories SET embedding = (SELECT embedding FROM memories WHERE content = ?) WHERE content = ?')
      .run(fromContent, toContent)
  } finally {
    db.close()
  }
}
function writeEmbedding(dbPath, content, vector) {
  const db = new DatabaseSync(dbPath)
  try {
    db.prepare('UPDATE memories SET embedding = ? WHERE content = ?').run(vector, content)
  } finally {
    db.close()
  }
}
function blobEquals(dbPath, aContent, bContent) {
  const a = dbGet(dbPath, 'SELECT embedding FROM memories WHERE content = ? LIMIT 1', aContent)?.embedding
  const b = dbGet(dbPath, 'SELECT embedding FROM memories WHERE content = ? LIMIT 1', bContent)?.embedding
  if (!a || !b) return false
  return Buffer.from(a).equals(Buffer.from(b))
}

function makeFakeCtx() {
  const listeners = new Map()
  const contexts = []
  const sections = []
  const disposers = []
  const services = new Map()
  return {
    listeners,
    contexts,
    sections,
    get(name) { return services.get(name) },
    provide(name, value) { services.set(name, value); return () => {} },
    on(name, fn) {
      if (!listeners.has(name)) listeners.set(name, [])
      listeners.get(name).push(fn)
      return () => {}
    },
    effect(fn) {
      const disposer = fn()
      if (typeof disposer === 'function') disposers.push(disposer)
      return () => {}
    },
    systemPrompt: {
      context(def) { contexts.push(def); return () => {} },
      section(def) { sections.push(def); return () => {} },
      getContextOrder() { return 500 },
    },
    dispose() {
      for (const disposer of disposers.splice(0)) {
        try { disposer() } catch { /* 临时库关闭失败不判红 */ }
      }
    },
  }
}
function applyPlugin(plugin, config) {
  const ctx = makeFakeCtx()
  plugin.apply(ctx, config)
  return ctx
}
function emitUserMessage(ctx, sessionId, seq, text) {
  for (const fn of ctx.listeners.get('session/event') ?? []) {
    fn({ id: sessionId }, { type: 'user/message', seq, data: { content: [{ type: 'text', text }] } })
  }
}
/** 与真实 systemPrompt.assemble 同口径：provider 空文本 ⇒ 不产生注入条 */
async function runAssembly(ctx, sessionId) {
  const provider = ctx.contexts.find((c) => c.name === RECALL_NAME)
  if (!provider) throw new Error('recall context provider missing')
  const context = { agent: { session: { id: sessionId } } }
  const fallback = typeof provider.text === 'function' ? provider.text(context) : provider.text
  let current = {
    sections: [],
    contexts: fallback ? [{ name: RECALL_NAME, text: fallback }] : [],
    tools: [],
    variables: {},
  }
  for (const fn of ctx.listeners.get('system-prompt/assemble') ?? []) {
    current = await fn(current, context, async () => current)
  }
  const text = current.contexts.find((c) => c.name === RECALL_NAME)?.text ?? ''
  return { fallback, text }
}
function recallLines(text) {
  return text.split(NL).filter((line) => line.startsWith('- ['))
}

// ══════════════════════════════════════════════════════════════════════════
// 前置 · S-7：部署件同步 ＋ 哨兵 ＋ 模型缓存（不完整 ⇒ exit 2）
// ══════════════════════════════════════════════════════════════════════════
const srcLib = join(PLUGIN, 'lib')
const depLib = join(DEPLOYED, 'lib')
if (!existsSync(srcLib) || !existsSync(join(depLib, 'index.js'))) {
  console.error('[P34] ❌ 前置缺失：源码或部署件 lib 不存在（先 build＋同步部署件）')
  saveJson('findings.json', findings)
  process.exit(2)
}
const libFiles = readdirSync(srcLib).filter((file) => file.endsWith('.js')).sort()
const shaRows = libFiles.map((file) => {
  const src = join(srcLib, file)
  const dep = join(depLib, file)
  return {
    file,
    srcSha256: existsSync(src) ? sha256File(src) : null,
    depSha256: existsSync(dep) ? sha256File(dep) : null,
    same: existsSync(src) && existsSync(dep) && sha256File(src) === sha256File(dep),
  }
})
const deploySame = shaRows.every((row) => row.same)
saveJson('S7-deploy.json', { srcLib, depLib, files: shaRows, deploySame })
if (!deploySame) {
  console.error('[P34] ❌ 部署件与源码构建产物不同 SHA-256：停手（exit 2，不拿旧件跑判据）')
  saveJson('findings.json', findings)
  process.exit(2)
}

const plugin = await import(pathToFileURL(join(depLib, 'index.js')).href)
const embedding = await import(pathToFileURL(join(depLib, 'embedding.js')).href)
const recall = await import(pathToFileURL(join(depLib, 'recall.js')).href)
const deployedText = readFileSync(join(depLib, 'index.js'), 'utf8')
const sentinelHits = (deployedText.match(/p34-kind-recall-filter-v1/g) ?? []).length
saveJson('S7-sentinel.json', {
  indexPath: join(depLib, 'index.js'),
  sha256: sha256File(join(depLib, 'index.js')),
  sentinelHits,
  sentinelExport: plugin.P34_DEPLOY_SENTINEL ?? null,
})
if (sentinelHits < 1) {
  console.error('[P34] ❌ 部署件未命中哨兵 p34-kind-recall-filter-v1：停手（exit 2）')
  saveJson('findings.json', findings)
  process.exit(2)
}
judge('S-7-deploy-sync', deploySame,
  `${libFiles.length} 个 lib/*.js 源/部署件同 SHA-256=${deploySame}；哨兵 ×${sentinelHits}`)

if (!embedding.isModelReady(MODEL_DIR, MODEL_ID)) {
  console.error(`[P34] ❌ 前置缺失：共享模型缓存不完整 ${MODEL_DIR}/${MODEL_ID}（不得联网下载）`)
  saveJson('findings.json', findings)
  process.exit(2)
}

// ══════════════════════════════════════════════════════════════════════════
// S-8 · 真实场地入口快照（在任何 DSH_HOME 改动之前）
// ══════════════════════════════════════════════════════════════════════════
const guard = createHomeGuard({ root: REAL_HOME_ROOT, label: 'real-home' })
const realTargets = [
  REPO_REAL_DB,
  join(REAL_HOME_ROOT, 'larry-memory.db'),
  join(REAL_HOME_ROOT, 'sessions', 'archive-manifest.jsonl'),
  REAL_MANIFEST,
]
const realBefore = realTargets.map((path) => fingerprintPath(path))
const tempDbPaths = []

/** M／T／Q 取自语料库锚点（经本侧适配层），探针只加标签名不改素材 */
const M_TEXT = TARGET
const T_TEXT = NEAR_B1
const Q_TEXT = QUERY

// ══════════════════════════════════════════════════════════════════════════
// S-1 · 语义路混合数据
// ══════════════════════════════════════════════════════════════════════════
async function phaseS1() {
  const home = makeArmHome('s1')
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const dedupLog = join(home, 'dedup.log')
  tempDbPaths.push(dbPath)
  const ctx = applyPlugin(plugin, {
    dbPath,
    modelCacheDir: MODEL_DIR,
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallDedupLogPath: dedupLog,
    recallLimit: 8,
  })
  try {
    seedRows(dbPath, [
      { sessionId: 'B', seq: 1, content: M_TEXT, kind: 'memory' },
      { sessionId: 'C', seq: 1, content: T_TEXT, kind: 'transcript' },
    ])
    emitUserMessage(ctx, 'A', 1, Q_TEXT)
    // 插件只回填 memory 行 ⇒ 等 M 有向量后，把同一 BLOB 复制给 T。
    // ⚠️ 若后台回填赶在种子之前跑完（race），探针侧用部署件 embedding 模块补写，
    //    不把「M 没向量」解释成过滤成功；来源会记进证据。
    let mVectorSource = 'plugin-backfill'
    let mReady = await waitForEmbedding(dbPath, M_TEXT)
    if (!mReady) {
      const embedder = embedding.createEmbedder({ modelId: MODEL_ID, cacheDir: MODEL_DIR })
      writeEmbedding(dbPath, M_TEXT, recall.encodeVector(await embedder.encode(M_TEXT)))
      mVectorSource = 'probe-fallback'
      mReady = embeddingReady(dbPath, M_TEXT)
    }
    copyEmbedding(dbPath, M_TEXT, T_TEXT)
    const tVectorEqualsM = blobEquals(dbPath, M_TEXT, T_TEXT)

    const assembly = await runAssembly(ctx, 'A')
    const rows = dbAll(dbPath, 'SELECT id, session_id, kind, embedding IS NOT NULL AS has_vector FROM memories ORDER BY id')
    const kindCounts = Object.fromEntries(
      ['memory', 'transcript'].map((kind) => [kind, rows.filter((row) => row.kind === kind).length]),
    )
    const text = assembly.text
    const result = {
      dbPath,
      mReady,
      mVectorSource,
      tVectorEqualsM,
      rows,
      kindCounts,
      recallText: text,
      recallLineCount: recallLines(text).length,
      degradedLogLines: logLines(degradedLog),
    }
    saveJson('S1-semantic-mixed.json', result)
    judge('S-1a-semantic-memory-only',
      mReady && tVectorEqualsM && rows.length === 3 && text.includes('语义 top-') && text.includes(M_TEXT) && !text.includes(T_TEXT) && !text.includes(Q_TEXT),
      `M 向量来源=${mVectorSource}，T 向量≡M=${tVectorEqualsM}；语义路含 M=${text.includes(M_TEXT)}、含 T=${text.includes(T_TEXT)}、含 Q=${text.includes(Q_TEXT)}`)
    judge('S-1b-rows-preserved', rows.length === 3 && kindCounts.memory === 1 && kindCounts.transcript === 2,
      `库内仍 ${rows.length} 行：memory=${kindCounts.memory}／transcript=${kindCounts.transcript}（防删行冒充过滤）`)
  } finally {
    ctx.dispose()
  }
}

// ══════════════════════════════════════════════════════════════════════════
// S-2 · 降级路混合数据（T 比 M 新）
// ══════════════════════════════════════════════════════════════════════════
async function phaseS2() {
  const home = makeArmHome('s2')
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const emptyCache = join(home, 'empty-cache')
  mkdirSync(emptyCache, { recursive: true })
  tempDbPaths.push(dbPath)
  const ctx = applyPlugin(plugin, {
    dbPath,
    modelCacheDir: emptyCache,
    degradedLogPath: degradedLog,
    recallLimit: 8,
  })
  try {
    seedRows(dbPath, [
      { sessionId: 'B', seq: 1, content: M_TEXT, kind: 'memory', createdAt: '2026-11-01 00:00:00' },
      { sessionId: 'C', seq: 1, content: T_TEXT, kind: 'transcript', createdAt: '2026-11-02 00:00:00' },
    ])
    emitUserMessage(ctx, 'A', 1, Q_TEXT) // Q 最新，但属于本会话
    const assembly = await runAssembly(ctx, 'A')
    const text = assembly.text
    const lines = recallLines(text)
    const onlyTimePlusContent = lines.every((line) => /^- \[[^\]]+\] .+$/.test(line) && !/\(\d\.\d{3}, /.test(line))
    const result = {
      dbPath,
      recallText: text,
      recallLines: lines,
      onlyTimePlusContent,
      degradedLogLines: logLines(degradedLog),
    }
    saveJson('S2-fallback-mixed.json', result)
    judge('S-2a-fallback-memory-only',
      lines.length === 1 && text.includes(M_TEXT) && !text.includes(T_TEXT) && !text.includes(Q_TEXT),
      `降级路 ${lines.length} 行；含 M=${text.includes(M_TEXT)}、含 T=${text.includes(T_TEXT)}、含 Q=${text.includes(Q_TEXT)}`)
    judge('S-2b-fallback-format', onlyTimePlusContent && text.includes('最近 '),
      `格式仍为「时间＋正文」=${onlyTimePlusContent}；标题为时间倒序（最近 N 条）=${text.includes('最近 ')}`)
  } finally {
    ctx.dispose()
  }
}

// ══════════════════════════════════════════════════════════════════════════
// S-3 · 过滤后为空可辨（2026-12-22 E3 改判：夹具＝本会话 memory 行；判据条件原样不改）
// ══════════════════════════════════════════════════════════════════════════
async function phaseS3() {
  const home = makeArmHome('s3')
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const dedupLog = join(home, 'dedup.log')
  tempDbPaths.push(dbPath)
  const ctx = applyPlugin(plugin, {
    dbPath,
    modelCacheDir: MODEL_DIR,
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallDedupLogPath: dedupLog,
    recallLimit: 8,
  })
  try {
    // 2026-12-22 E3 改判：原夹具「只有跨会话 transcript」在新口径（库非空＝存在 kind='memory' 行）下
    // 属于「无摘要库」；「过滤后为空」改用「本会话 memory 行」夹具：库里非空、但两条召回都被会话过滤掉。
    seedRows(dbPath, [
      { sessionId: 'A', seq: 101, content: 'S3-本会话记忆行一：只属于当前会话 A', kind: 'memory' },
      { sessionId: 'A', seq: 102, content: 'S3-本会话记忆行二：只属于当前会话 A', kind: 'memory' },
    ])
    emitUserMessage(ctx, 'A', 1, Q_TEXT)
    const assembly = await runAssembly(ctx, 'A')
    const degraded = logLines(degradedLog)
    const gateLines = logLines(gateLog)
    const emptyMarkerHits = degraded.filter((line) => line.includes(plugin.RECALL_EMPTY_MARK)).length
    const gateHit = gateLines.find((line) => line.includes('reason=no-cross-session-vectors')) ?? ''
    const rows = dbAll(dbPath, 'SELECT kind, COUNT(*) AS n FROM memories GROUP BY kind')
    const memoryRows = Number(rows.find((row) => row.kind === 'memory')?.n ?? 0)
    const transcriptRows = Number(rows.find((row) => row.kind === 'transcript')?.n ?? 0)
    const result = {
      dbPath,
      fallbackText: assembly.fallback,
      finalText: assembly.text,
      emptyMarkerHits,
      gateLine: gateHit,
      memoryRows,
      transcriptRows,
      degradedLogLines: degraded,
      gateLines,
    }
    saveJson('S3-current-session-memory.json', result)
    judge('S-3-filtered-empty-distinguishable',
      assembly.text === '' && assembly.fallback === PLACEHOLDER && emptyMarkerHits === 1 && gateHit !== '',
      `最终正文空=${assembly.text === ''}；provider 占位=${assembly.fallback === PLACEHOLDER}；RECALL_EMPTY_MARK=${emptyMarkerHits}；gate 行含 reason=no-cross-session-vectors=${gateHit !== ''}`)
    judge('S-3b-fixture-rows（2026-12-22 E3 改判；原 S-3b-selectRecent-sees-transcript）', memoryRows === 2 && transcriptRows === 1,
      `库内 memory=${memoryRows}／transcript=${transcriptRows}（本会话 memory 行在库、两条召回路看不见它）`)
  } finally {
    ctx.dispose()
  }
}

// ══════════════════════════════════════════════════════════════════════════
// S-3c · transcript-only 库按空处理（2026-12-22 E3 新增）
// ══════════════════════════════════════════════════════════════════════════
async function phaseS3c() {
  const home = makeArmHome('s3c')
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const dedupLog = join(home, 'dedup.log')
  tempDbPaths.push(dbPath)
  const ctx = applyPlugin(plugin, {
    dbPath,
    modelCacheDir: MODEL_DIR,
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallDedupLogPath: dedupLog,
    recallLimit: 8,
  })
  try {
    seedRows(dbPath, [{ sessionId: 'B', seq: 1, content: T_TEXT, kind: 'transcript' }])
    emitUserMessage(ctx, 'A', 1, Q_TEXT)
    const assembly = await runAssembly(ctx, 'A')
    const degraded = logLines(degradedLog)
    const gateLines = logLines(gateLog)
    const emptyMarkerHits = degraded.filter((line) => line.includes(plugin.RECALL_EMPTY_MARK)).length
    const rows = dbAll(dbPath, 'SELECT kind, COUNT(*) AS n FROM memories GROUP BY kind')
    const memoryRows = Number(rows.find((row) => row.kind === 'memory')?.n ?? 0)
    const transcriptRows = Number(rows.find((row) => row.kind === 'transcript')?.n ?? 0)
    const result = {
      dbPath,
      fallbackText: assembly.fallback,
      finalText: assembly.text,
      emptyMarkerHits,
      gateLineCount: gateLines.length,
      memoryRows,
      transcriptRows,
      degradedLogLines: degraded,
      gateLines,
    }
    saveJson('S3c-transcript-only.json', result)
    judge('S-3c-transcript-only-treated-empty（2026-12-22 E3 新增）',
      memoryRows === 0 && transcriptRows === 2 && assembly.fallback === '' && assembly.text === '' && emptyMarkerHits === 0 && gateLines.length === 0,
      `transcript-only：库内 memory=${memoryRows}／transcript=${transcriptRows}；provider 占位=${JSON.stringify(assembly.fallback)}；最终正文空=${assembly.text === ''}；RECALL_EMPTY_MARK=${emptyMarkerHits}；gate 行=${gateLines.length}`)
  } finally {
    ctx.dispose()
  }
}

// ══════════════════════════════════════════════════════════════════════════
// S-4 · 真空白库对照
// ══════════════════════════════════════════════════════════════════════════
async function phaseS4() {
  const home = makeArmHome('s4')
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const emptyCache = join(home, 'empty-cache')
  mkdirSync(emptyCache, { recursive: true })
  tempDbPaths.push(dbPath)
  const ctx = applyPlugin(plugin, {
    dbPath,
    modelCacheDir: emptyCache, // 真空库无 query ⇒ 不需要模型；避免无谓预取
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallLimit: 8,
  })
  try {
    const assembly = await runAssembly(ctx, 'A')
    const degraded = logLines(degradedLog)
    const gateLines = logLines(gateLog)
    const emptyMarkerHits = degraded.filter((line) => line.includes(plugin.RECALL_EMPTY_MARK)).length
    const result = {
      dbPath,
      fallbackText: assembly.fallback,
      finalText: assembly.text,
      emptyMarkerHits,
      gateLineCount: gateLines.length,
      degradedLogLines: degraded,
      gateLines,
    }
    saveJson('S4-vacuum.json', result)
    judge('S-4-vacuum-control',
      assembly.text === '' && assembly.fallback === '' && emptyMarkerHits === 0 && gateLines.length === 0,
      `真空库 ⇒ 正文空=${assembly.text === ''}；provider 不产生注入条=${assembly.fallback === ''}；RECALL_EMPTY_MARK=${emptyMarkerHits}；gate 行=${gateLines.length}`)
  } finally {
    ctx.dispose()
  }
}

// ══════════════════════════════════════════════════════════════════════════
// main
// ══════════════════════════════════════════════════════════════════════════
try {
  // 语义臂先跑；降级臂（空 cache）随后并阻断下载，避免后台预取干扰
  await phaseS1()
  await phaseS3()
  await phaseS3c()
  await phaseS4()
  const oldEndpoint = process.env.HF_ENDPOINT
  process.env.HF_ENDPOINT = 'http://127.0.0.1:9'
  await phaseS2()
  if (oldEndpoint === undefined) delete process.env.HF_ENDPOINT
  else process.env.HF_ENDPOINT = oldEndpoint

  // ── S-8 · 出口比对 ──────────────────────────────────────────────────────
  const guardResult = guard.verify()
  const realAfter = realTargets.map((path) => fingerprintPath(path))
  const realUnchanged = realTargets.map((path, i) => ({
    path,
    before: realBefore[i],
    after: realAfter[i],
    same: JSON.stringify(realBefore[i]) === JSON.stringify(realAfter[i]),
  }))
  saveJson('S8-real-venue.json', {
    guard: {
      label: guardResult.label,
      root: guardResult.root,
      ok: guardResult.ok,
      diffs: guardResult.diffs,
      before: guardResult.before,
      after: guardResult.after,
    },
    realTargets: realUnchanged,
    tempRoot: TEMP_ROOT,
    tempDbPaths,
    allUnderTemp: tempDbPaths.every((path) => path.startsWith(TEMP_ROOT)),
    evidenceDir: EVIDENCE,
  })
  judge('S-8a-real-venue-untouched',
    guardResult.ok && realUnchanged.every((row) => row.same),
    `真库／默认 home 守卫 diffs=${guardResult.diffs.length}；四个目标前后一致=${realUnchanged.every((row) => row.same)}（${realUnchanged.map((row) => `${row.path.split(/[\\/]/).slice(-2).join('/')}:${row.after.state}`).join(' | ')}）`)
  judge('S-8b-temp-isolation',
    tempDbPaths.length > 0 && tempDbPaths.every((path) => path.startsWith(TEMP_ROOT)),
    `${tempDbPaths.length} 个测试库全部在临时 home ${TEMP_ROOT}`)
  obs('S-8-scope', `证据目录=${EVIDENCE}；临时 home 在 ${KEEP_TEMP ? 'KEEP_TEMP=1 保留' : '跑完删除'}`)

  saveJson('findings.json', findings)
  const failed = findings.filter((finding) => !finding.ok).length
  console.log(`${NL}[P34] ${findings.length} judgments, ${failed} FAIL; evidence: ${EVIDENCE}`)
  if (!KEEP_TEMP) {
    try { rmSync(TEMP_ROOT, { recursive: true, force: true }) } catch { /* 临时目录清理失败不判红 */ }
  } else {
    console.log(`[P34] KEEP_TEMP=1 ⇒ ${TEMP_ROOT}`)
  }
  process.exit(failed ? 1 : 0)
} catch (err) {
  console.error(`[P34] ❌ 探针异常：${err?.stack ?? err}`)
  saveJson('findings.json', findings)
  if (!KEEP_TEMP) {
    try { rmSync(TEMP_ROOT, { recursive: true, force: true }) } catch { /* ignore */ }
  }
  process.exit(1)
}
