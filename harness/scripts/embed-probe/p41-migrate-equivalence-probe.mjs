#!/usr/bin/env node
/**
 * P41 · DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收探针（WB 2026-12-16 18:3x 派发）
 *
 * 判据（逐条可复跑；退出码 0 全绿 ／ 1 判据红 ／ 2 前置缺失）：
 *
 *   现场核（OBS，非判红；真库全程零写入由 S-real-untouched 守）
 *     O-1 源（老 backend larry.db memories）现场行数 ／ 老 Chroma 向量数（由回报另核）
 *     O-2 目标（.dsh-home/larry-memory.db）现场行数、列、有无 kind
 *
 *   迁移（合成源 = 语料库中性文本；目标 = 真库临时副本，原 53 行 transcript 保留）
 *     M-1 迁到位：脚本 exit 0；kind='memory' 行数 = 源行数；逐行 id|content sha 相同；
 *         原 transcript 行（id|会话|seq|content sha|created_at）前後全同
 *     M-2 向量到位：迁移行 embedding 非空且 = 512 × float32（2048 B）
 *     M-3 幂等：重跑一次 ⇒ migrated=0、skipped=N、全表指纹不变
 *     M-4 字段边界：目标表恰为 B 案 7 列；无 is_active／source_role／last_hit_at；
 *         迁移脚本无 chromadb 引用（「本期不引 Chroma」）
 *     M-5 dry-run：不写目标（临时副本 sha 不变）、wouldInsert=N
 *     M-6 现场实况：真源 0 行 ⇒ 迁 0 行；真库副本上表迁移后 53 行 transcript 原样、0 memory 行
 *
 *   预处理四项对齐（Python 出厂栈 vs TS 插件 embedder；中性语料样本）
 *     P-1 lowercase：Py encode(大写)≈encode(小写)；TS 插件 encode 大写==小写；TS 裸分词器不 lowercase（大写→UNK）
 *     P-2 CLS pooling：Py ST 向量 ≈ 裸模型 CLS（≈1）且 ≠ mean（明显低）；TS 源码取 position 0
 *     P-3 L2 normalize：Py 出厂输出模长≈1（Normalize 模块）；TS 输出模长≈1
 *     P-4 max_length 512：Py max_seq_length=512；长文本 token 数>512；TS 源码 max_length:512；
 *         长文本两侧余弦 ≥0.999（边界差异见回报）
 *
 *   等价性
 *     D-1 漂移读数：N 文本（记忆 + query）逐条 cosine / max abs diff / max L2
 *     R-1 召回等价性抽样：Q 条 query，旧（Python 向量 + top5 + 阈值 0.30）vs
 *         新（DSH 迁移库 BLOB + plugin cosineTopK + top5 + 阈值 0.30）⇒ top-1 全同、top-5 集合全同
 *
 *   S-real-untouched：真 .dsh-home/larry-memory.db、默认 home 的 larry-memory.db、真 backend larry.db
 *     前后指纹（absent/present+size+mtime+sha256）全同。
 *
 * 场地：所有写入均在临时目录；真库只读/复制。⛔ 不碰真实 home。
 */
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { AutoTokenizer, env as tfEnv } from '@huggingface/transformers'
import { getCase, getLayer, loadCorpus } from '../../fixtures/corpus/corpus-loader.mjs'
import { fingerprintPath } from './probe-guard.mjs'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const PLUGIN = join(HARNESS, 'packages', 'plugin-s4-memory')
const DEPLOYED = join(REPO, '.dsh-home', 'profiles', 'sdk', 'node_modules', '@larryagent', 'plugin-s4-memory')
const SRC_EMBEDDING_TS = join(PLUGIN, 'src', 'embedding.ts')
const MIGRATE_SCRIPT = join(HARNESS, 'scripts', 'migrate-backend-memories.mjs')
const PY_HELPER = join(HERE, 'p41-python-embed.py')
const REAL_DSH_DB = join(REPO, '.dsh-home', 'larry-memory.db')
const REAL_DEFAULT_HOME_DB = join(homedir(), '.dsh', 'larry-memory.db')
const REAL_BACKEND_DB = join(REPO, 'backend', 'data', 'larry.db')
const MODEL_ID = 'Xenova/bge-small-zh-v1.5'
const MODEL_DIR = 'D:/Code/_models'
const NL = String.fromCharCode(10)
const RUN_ID = new Date().toISOString().replace(/[:.]/g, '-')
const EVIDENCE = process.env.P41_EVIDENCE_DIR ?? `D:/Code/_trae-evidence/p41-migrate/${RUN_ID}`
const TEMP_ROOT = mkdtempSync(join(tmpdir(), 'p41-migrate-'))
const KEEP_TEMP = (process.env.P41_KEEP_TEMP ?? '0') === '1'

const EXPECTED_COLUMNS = ['id', 'session_id', 'source_event_seq', 'content', 'created_at', 'embedding', 'kind']
const FORBIDDEN_COLUMNS = ['is_active', 'source_role', 'last_hit_at']
const OLD_MEMORIES_SCHEMA = `CREATE TABLE memories (id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL, source_conversation_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), is_active INTEGER NOT NULL DEFAULT 1)`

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
const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex')
const cos = (a, b) => {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / Math.sqrt(na * nb)
}
const norm = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0))
const closeTo = (x, target, eps) => Math.abs(x - target) <= eps

function dbRows(path, sql, ...params) {
  const db = new DatabaseSync(path, { readOnly: true })
  try {
    return db.prepare(sql).all(...params)
  } finally {
    db.close()
  }
}
function dbCols(path, table) {
  return dbRows(path, `PRAGMA table_info(${table})`).map((row) => String(row.name ?? ''))
}
function runMigrate(sourcePath, targetPath, extraArgs = []) {
  const result = spawnSync(
    process.execPath,
    [MIGRATE_SCRIPT, '--source', sourcePath, '--target', targetPath, '--json', ...extraArgs],
    { encoding: 'utf8' },
  )
  const lines = (result.stdout ?? '').trim().split(/\r?\n/).filter((line) => line.length > 0)
  let summary = null
  try {
    summary = JSON.parse(lines[lines.length - 1])
  } catch { /* 解析失败保持 null，判据处判红 */ }
  return { status: result.status, summary, stdout: result.stdout, stderr: result.stderr }
}

// ══════════════════════════════════════════════════════════════════════════
// 前置：部署件同步 ＋ 模型缓存 ＋ 语料 loader（不满足 ⇒ exit 2）
// ══════════════════════════════════════════════════════════════════════════
const srcLib = join(PLUGIN, 'lib')
const depLib = join(DEPLOYED, 'lib')
if (!existsSync(srcLib) || !existsSync(join(depLib, 'embedding.js')) || !existsSync(join(depLib, 'recall.js'))) {
  console.error('[P41] ❌ 前置缺失：plugin-s4-memory 源码/部署件 lib 不存在')
  saveJson('findings.json', findings)
  process.exit(2)
}
const libFiles = readdirSync(srcLib).filter((f) => f.endsWith('.js')).sort()
for (const file of libFiles) {
  const a = existsSync(join(srcLib, file)) ? createHash('sha256').update(readFileSync(join(srcLib, file))).digest('hex') : null
  const b = existsSync(join(depLib, file)) ? createHash('sha256').update(readFileSync(join(depLib, file))).digest('hex') : null
  if (a === null || b === null || a !== b) {
    console.error(`[P41] ❌ 部署件与源码构建产物不同 SHA-256（${file}）：停手（exit 2）`)
    saveJson('findings.json', findings)
    process.exit(2)
  }
}

const embedding = await import(pathToFileURL(join(depLib, 'embedding.js')).href)
const recall = await import(pathToFileURL(join(depLib, 'recall.js')).href)
if (!embedding.isModelReady(MODEL_DIR, MODEL_ID)) {
  console.error(`[P41] ❌ 前置缺失：共享模型缓存不完整 ${MODEL_DIR}/${MODEL_ID}（不得联网下载）`)
  saveJson('findings.json', findings)
  process.exit(2)
}

// ══════════════════════════════════════════════════════════════════════════
// 真库入口指纹（任何操作之前）
// ══════════════════════════════════════════════════════════════════════════
const realPaths = [REAL_DSH_DB, REAL_DEFAULT_HOME_DB, REAL_BACKEND_DB]
const realBefore = realPaths.map((path) => fingerprintPath(path))

// ══════════════════════════════════════════════════════════════════════════
// 现场核（OBS，只读）
// ══════════════════════════════════════════════════════════════════════════
const siteAudit = {}
if (existsSync(REAL_BACKEND_DB)) {
  const rows = dbRows(REAL_BACKEND_DB, 'SELECT COUNT(*) AS n FROM memories')
  siteAudit.sourceBackendMemoriesRows = Number(rows[0].n)
  obs('O-1-source-site', `老 backend larry.db memories 现场行数=${siteAudit.sourceBackendMemoriesRows}`)
}
if (existsSync(REAL_DSH_DB)) {
  siteAudit.targetDshRows = Number(dbRows(REAL_DSH_DB, 'SELECT COUNT(*) AS n FROM memories')[0].n)
  siteAudit.targetDshCols = dbCols(REAL_DSH_DB, 'memories')
  obs('O-2-target-site', `目标 .dsh-home/larry-memory.db 现场行数=${siteAudit.targetDshRows} 列=[${siteAudit.targetDshCols.join(',')}] kind 列存在=${siteAudit.targetDshCols.includes('kind')}`)
}
saveJson('O-site.json', siteAudit)

// ══════════════════════════════════════════════════════════════════════════
// 语料样本（中性占位；走 loader 版本校验）：16 case × (high 5 + mid 5) = 160 条记忆；query = case.query ×16
// ══════════════════════════════════════════════════════════════════════════
const corpus = loadCorpus()
const memoryTexts = []
const queryTexts = []
const caseMeta = []
for (const cs of corpus.cases) {
  const key = String(cs.name ?? '').split('·')[0]
  const c = getCase(corpus, key)
  const high = [...getLayer(c, 'high')]
  const mid = [...getLayer(c, 'mid')]
  caseMeta.push({ key, query: String(c.query ?? ''), highCount: high.length })
  memoryTexts.push(...high, ...mid)
  queryTexts.push(String(c.query ?? ''))
}
const perCaseMemoryCount = memoryTexts.length / corpus.cases.length
const upperText = memoryTexts.find((t) => /[A-Z]/.test(t) && /[a-z]/.test(t)) ?? memoryTexts[0]
const lowerText = upperText.toLowerCase()
const longText = Array(60).fill(memoryTexts[0]).join('')

// ══════════════════════════════════════════════════════════════════════════
// Python 出厂栈编码（漂移基准 + 预处理四项读数）
// ══════════════════════════════════════════════════════════════════════════
const pyIn = join(TEMP_ROOT, 'python-in.json')
const pyOut = join(TEMP_ROOT, 'python-out.json')
writeFileSync(pyIn, JSON.stringify({
  texts: memoryTexts,
  queries: queryTexts,
  long_text: longText,
  upper_text: upperText,
  lower_text: lowerText,
}), 'utf8')
const pyRun = spawnSync('python', [PY_HELPER, pyIn, pyOut], {
  encoding: 'utf8',
  env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
})
if (pyRun.status !== 0 || !existsSync(pyOut)) {
  console.error('[P41] ❌ 前置缺失：Python 侧编码失败（sentence-transformers / 模型缓存）')
  console.error(pyRun.stderr ?? '')
  saveJson('findings.json', findings)
  process.exit(2)
}
const py = JSON.parse(readFileSync(pyOut, 'utf8'))
saveJson('python-readings.json', { checks: py.checks, modules: py.modules, max_seq_length: py.max_seq_length, dim: py.dim })

// ══════════════════════════════════════════════════════════════════════════
// TS 插件 embedder 编码（同一条目、同一预处理四项）
// ══════════════════════════════════════════════════════════════════════════
const embedder = embedding.createEmbedder({ modelId: MODEL_ID, cacheDir: MODEL_DIR })
const tsVectors = []
for (const text of memoryTexts) tsVectors.push(await embedder.encode(text))
const tsQueryVectors = []
for (const text of queryTexts) tsQueryVectors.push(await embedder.encode(text))
const tsUpper = await embedder.encode(upperText)
const tsLower = await embedder.encode(lowerText)
const tsLong = await embedder.encode(longText)

// ══════════════════════════════════════════════════════════════════════════
// D-1 漂移读数（记忆 N + query Q 全量逐条）
// ══════════════════════════════════════════════════════════════════════════
const pairs = [
  ...memoryTexts.map((_, i) => [py.vectors[i], tsVectors[i]]),
  ...queryTexts.map((_, i) => [py.query_vectors[i], tsQueryVectors[i]]),
]
const cosinePerText = pairs.map(([a, b]) => cos(a, b))
let maxAbsDiff = 0
let maxL2Diff = 0
for (const [a, b] of pairs) {
  let l2 = 0
  for (let d = 0; d < a.length; d++) {
    const diff = Math.abs(a[d] - b[d])
    if (diff > maxAbsDiff) maxAbsDiff = diff
    l2 += diff * diff
  }
  if (Math.sqrt(l2) > maxL2Diff) maxL2Diff = Math.sqrt(l2)
}
const sortedCos = [...cosinePerText].sort((a, b) => a - b)
const drift = {
  texts: memoryTexts.length,
  queries: queryTexts.length,
  pairs: pairs.length,
  cosineMin: sortedCos[0],
  cosineP50: sortedCos[Math.floor(sortedCos.length / 2)],
  cosineMean: cosinePerText.reduce((s, x) => s + x, 0) / cosinePerText.length,
  cosineMax: sortedCos[sortedCos.length - 1],
  maxAbsDiff,
  maxL2Diff,
}
saveJson('D1-drift.json', drift)
judge(
  'D-1-drift',
  drift.cosineMin >= 0.9999999999 && drift.maxAbsDiff <= 1e-6,
  `N=${drift.pairs} 条 cosine min=${drift.cosineMin.toFixed(16)} mean=${drift.cosineMean.toFixed(16)} max=${drift.cosineMax.toFixed(16)}；maxAbsDiff=${drift.maxAbsDiff.toExponential(4)} maxL2Diff=${drift.maxL2Diff.toExponential(4)}（判据：min cosine ≥ 0.9999999999 且 maxAbsDiff ≤ 1e-6）`,
)

// ══════════════════════════════════════════════════════════════════════════
// 预处理四项逐条对齐
// ══════════════════════════════════════════════════════════════════════════
const embeddingSrcText = readFileSync(SRC_EMBEDDING_TS, 'utf8')

// P-1 lowercase
tfEnv.cacheDir = MODEL_DIR
tfEnv.allowLocalModels = true
tfEnv.useBrowserCache = false
const rawTokenizer = await AutoTokenizer.from_pretrained(MODEL_ID)
const rawUpperIds = Array.from((await rawTokenizer([upperText])).input_ids.data, (x) => Number(x))
const rawLowerIds = Array.from((await rawTokenizer([lowerText])).input_ids.data, (x) => Number(x))
const rawUpperHasUnk = rawUpperIds.includes(100)
const rawDiffers = JSON.stringify(rawUpperIds) !== JSON.stringify(rawLowerIds)
const tsCaseCos = cos(tsUpper, tsLower)
const tsCaseIdentical = JSON.stringify(tsUpper) === JSON.stringify(tsLower)
const pyCaseCos = Number(py.checks.case_pair_cosine)
const p1 = {
  py_case_pair_cosine: pyCaseCos,
  ts_case_pair_cosine: tsCaseCos,
  ts_upper_lower_identical: tsCaseIdentical,
  ts_raw_tokenizer_upper_has_unk: rawUpperHasUnk,
  ts_raw_tokenizer_upper_differs_lower: rawDiffers,
  ts_code_has_toLowerCase: /\.toLowerCase\(\)/.test(embeddingSrcText),
}
saveJson('P1-lowercase.json', p1)
judge(
  'P-1-lowercase',
  pyCaseCos >= 0.9999999999 && tsCaseIdentical && rawUpperHasUnk && rawDiffers && p1.ts_code_has_toLowerCase,
  `Py encode(大写) vs encode(小写) cosine=${pyCaseCos}；TS 插件 encode 大小写字节相同=${tsCaseIdentical}（cos=${tsCaseCos}）；TS 裸分词器不 lowercase：大写含 UNK=${rawUpperHasUnk}、与大写不同=${rawDiffers}；TS 源显式 .toLowerCase()=${p1.ts_code_has_toLowerCase}`,
)

// P-2 CLS pooling
const clsCos = Number(py.checks.cls_cosine)
const meanCos = Number(py.checks.mean_pool_cosine)
const p2 = {
  py_st_vs_raw_cls_cosine: clsCos,
  py_st_vs_mean_pool_cosine: meanCos,
  ts_code_cls_comment: /CLS pooling/.test(embeddingSrcText),
  ts_code_position0: /hidden\.data\[i\][\s\S]{0,80}CLS pooling/.test(embeddingSrcText) || /CLS pooling[\s\S]{0,120}hidden\.data\[i\]/.test(embeddingSrcText),
}
saveJson('P2-cls.json', p2)
judge(
  'P-2-cls-pooling',
  clsCos >= 0.9999999999 && meanCos < 0.99 && p2.ts_code_cls_comment && p2.ts_code_position0,
  `Py ST 向量 vs 裸模型 CLS cosine=${clsCos}（应≈1）；vs mean pooling cosine=${meanCos}（应明显低）；TS 源含 CLS pooling 注释=${p2.ts_code_cls_comment}、取 position 0=${p2.ts_code_position0}`,
)

// P-3 L2 normalize
const pyNormMin = Number(py.checks.norms_min)
const pyNormMax = Number(py.checks.norms_max)
const tsNorms = tsVectors.map(norm)
const tsNormMin = Math.min(...tsNorms)
const tsNormMax = Math.max(...tsNorms)
const pyHasNormalizeModule = Array.isArray(py.modules) && py.modules.includes('Normalize')
const p3 = {
  py_norm_min: pyNormMin,
  py_norm_max: pyNormMax,
  py_modules: py.modules,
  ts_norm_min: tsNormMin,
  ts_norm_max: tsNormMax,
}
saveJson('P3-normalize.json', p3)
judge(
  'P-3-l2-normalize',
  closeTo(pyNormMin, 1, 1e-6) && closeTo(pyNormMax, 1, 1e-6) && closeTo(tsNormMin, 1, 1e-6) && closeTo(tsNormMax, 1, 1e-6) && pyHasNormalizeModule,
  `Py 出厂输出模长 [${pyNormMin.toFixed(9)}, ${pyNormMax.toFixed(9)}]（modules=${(py.modules ?? []).join('→')} 含 Normalize=${pyHasNormalizeModule}）；TS 输出模长 [${tsNormMin.toFixed(12)}, ${tsNormMax.toFixed(12)}]`,
)

// P-4 max_length 512
const longCos = cos(py.long_vector, tsLong)
const p4 = {
  py_max_seq_length: Number(py.max_seq_length),
  py_long_tokens_untruncated: Number(py.checks.long_text_tokens),
  ts_code_max_length_512: /max_length:\s*512/.test(embeddingSrcText),
  long_text_cosine: longCos,
}
saveJson('P4-maxlen.json', p4)
judge(
  'P-4-max-length-512',
  p4.py_max_seq_length === 512 && p4.py_long_tokens_untruncated > 512 && p4.ts_code_max_length_512 && longCos >= 0.999,
  `Py max_seq_length=${p4.py_max_seq_length}；超长文本 token 数=${p4.py_long_tokens_untruncated}（>512 会截断）；TS 源 max_length:512=${p4.ts_code_max_length_512}；超长文本两侧 cosine=${longCos.toFixed(10)}（≥0.999；边界差异见回报）`,
)

// ══════════════════════════════════════════════════════════════════════════
// 迁移臂：合成源（语料中性文本）+ 真库临时副本为目标
// ══════════════════════════════════════════════════════════════════════════
const syntheticSource = join(TEMP_ROOT, 'synthetic-backend.db')
{
  const db = new DatabaseSync(syntheticSource)
  try {
    db.exec(OLD_MEMORIES_SCHEMA)
    const insert = db.prepare('INSERT INTO memories(id, content, source_conversation_id, created_at, updated_at, is_active) VALUES(?,?,?,?,?,?)')
    memoryTexts.forEach((text, i) => {
      const id = i + 1
      const created = `2026-08-01 10:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`
      insert.run(id, text, (i % 3) + 1, created, created, 1)
    })
  } finally {
    db.close()
  }
}

const targetCopy = join(TEMP_ROOT, 'target-from-real-copy.db')
copyFileSync(REAL_DSH_DB, targetCopy)
const transcriptBefore = dbRows(targetCopy, 'SELECT id, session_id, source_event_seq, content, created_at FROM memories ORDER BY id ASC')
  .map((row) => `${row.id}|${row.session_id}|${row.source_event_seq}|${sha256(String(row.content))}|${row.created_at}`)
const transcriptBeforeSha = sha256(transcriptBefore.join(NL))
const realRowsCount = transcriptBefore.length

// M-5 dry-run（在正式迁移之前：等目标文件 sha 不变的证据）
const dryCopy = join(TEMP_ROOT, 'dryrun-copy.db')
copyFileSync(REAL_DSH_DB, dryCopy)
const dryShaBefore = createHash('sha256').update(readFileSync(dryCopy)).digest('hex')
const dryRun = runMigrate(syntheticSource, dryCopy, ['--dry-run'])
const dryShaAfter = createHash('sha256').update(readFileSync(dryCopy)).digest('hex')
saveJson('M5-dryrun.json', { status: dryRun.status, summary: dryRun.summary, dryShaBefore, dryShaAfter })
judge(
  'M-5-dry-run',
  dryRun.status === 0 && dryRun.summary?.wouldInsert === memoryTexts.length && dryShaBefore === dryShaAfter,
  `dry-run exit=${dryRun.status} wouldInsert=${dryRun.summary?.wouldInsert}（期望 ${memoryTexts.length}）目标副本 sha 前=后 ${dryShaBefore === dryShaAfter}`,
)

// M-1 正式迁移（第一次）
const first = runMigrate(syntheticSource, targetCopy)
const firstSummary = first.summary
let migratedRows = []
try {
  migratedRows = dbRows(
    targetCopy,
    "SELECT id, source_event_seq, content, created_at, embedding FROM memories WHERE kind='memory' AND session_id='legacy-backend' ORDER BY source_event_seq ASC",
  )
} catch { migratedRows = [] }
const sourceById = new Map(memoryTexts.map((text, i) => [i + 1, text]))
let shaMatched = 0
let contentMatched = 0
let embeddingBad = 0
const embeddingLens = new Set()
for (const row of migratedRows) {
  const sourceId = Number(row.source_event_seq)
  const sourceContent = sourceById.get(sourceId)
  if (sourceContent === undefined) continue
  if (String(row.content) === sourceContent) contentMatched++
  if (sha256(`${sourceId}|${String(row.content)}`) === sha256(`${sourceId}|${sourceContent}`)) shaMatched++
  if (!(row.embedding instanceof Uint8Array) || row.embedding.byteLength === 0) embeddingBad++
  else embeddingLens.add(row.embedding.byteLength)
}
const transcriptAfter = dbRows(targetCopy, "SELECT id, session_id, source_event_seq, content, created_at FROM memories WHERE kind='transcript' ORDER BY id ASC")
  .map((row) => `${row.id}|${row.session_id}|${row.source_event_seq}|${sha256(String(row.content))}|${row.created_at}`)
const transcriptAfterSha = sha256(transcriptAfter.join(NL))
const migrationEvidence = {
  status: first.status,
  summary: firstSummary,
  sourceRows: memoryTexts.length,
  migratedRows: migratedRows.length,
  shaMatched,
  contentMatched,
  transcriptCountBefore: transcriptBefore.length,
  transcriptCountAfter: transcriptAfter.length,
  transcriptUnchanged: transcriptBeforeSha === transcriptAfterSha,
  embeddingLens: [...embeddingLens],
  embeddingBad,
  stderrTail: (first.stderr ?? '').slice(-500),
}
saveJson('M1-migration.json', migrationEvidence)
judge(
  'M-1-migrated',
  first.status === 0 && firstSummary?.ok === true && migratedRows.length === memoryTexts.length && shaMatched === memoryTexts.length && contentMatched === memoryTexts.length && transcriptAfter.length === realRowsCount && transcriptBeforeSha === transcriptAfterSha,
  `exit=${first.status} 源=${memoryTexts.length} → kind='memory' 行=${migratedRows.length}｜逐行 id|content sha=${shaMatched}/${memoryTexts.length}｜内容全同=${contentMatched}/${memoryTexts.length}｜原 ${transcriptBefore.length} 行 transcript 前後全同=${transcriptBeforeSha === transcriptAfterSha}`,
)
judge(
  'M-2-vectors',
  embeddingBad === 0 && embeddingLens.size === 1 && [...embeddingLens][0] === 2048,
  `迁移行 embedding 空/坏=${embeddingBad}；字节长集合=[${[...embeddingLens].join(',')}]（期望 2048 = 512 × float32）`,
)

// M-3 幂等：重跑一次
const dumpFull = (path) => {
  const db = new DatabaseSync(path, { readOnly: true })
  try {
    const rows = db.prepare('SELECT * FROM memories ORDER BY id ASC').all()
    return sha256(rows.map((row) => {
      const emb = row.embedding instanceof Uint8Array
        ? `${row.embedding.byteLength}:${createHash('sha256').update(row.embedding).digest('hex')}`
        : 'null'
      return `${row.id}|${row.session_id}|${row.source_event_seq}|${sha256(String(row.content))}|${row.created_at}|${emb}|${row.kind}`
    }).join(NL))
  } finally {
    db.close()
  }
}
const fullBeforeRerun = dumpFull(targetCopy)
const second = runMigrate(syntheticSource, targetCopy)
const fullAfterRerun = dumpFull(targetCopy)
const kindsAfter = dbRows(targetCopy, 'SELECT kind, COUNT(*) AS n FROM memories GROUP BY kind')
saveJson('M3-idempotent.json', { secondStatus: second.status, secondSummary: second.summary, fullBeforeRerun, fullAfterRerun, kindsAfter })
judge(
  'M-3-idempotent',
  second.status === 0 && second.summary?.migrated === 0 && second.summary?.skippedExisting === memoryTexts.length && fullBeforeRerun === fullAfterRerun,
  `重跑 exit=${second.status} migrated=${second.summary?.migrated} skipped=${second.summary?.skippedExisting}/${memoryTexts.length}；全表指纹前=后 ${fullBeforeRerun === fullAfterRerun}`,
)

// M-4 字段边界 + 不引 Chroma
const colsAfter = dbCols(targetCopy, 'memories')
const bannedPresent = colsAfter.filter((col) => FORBIDDEN_COLUMNS.includes(col))
const migrateScriptText = readFileSync(MIGRATE_SCRIPT, 'utf8')
const chromaImportHits = (migrateScriptText.match(/(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"][^'"]*chroma/gi) ?? []).length
saveJson('M4-fields.json', { colsAfter, expected: EXPECTED_COLUMNS, bannedPresent, chromaImportHits })
judge(
  'M-4-fields-boundary',
  JSON.stringify(colsAfter) === JSON.stringify(EXPECTED_COLUMNS) && bannedPresent.length === 0 && chromaImportHits === 0,
  `目标列=[${colsAfter.join(',')}]（期望 B 案 7 列）；禁迁列出现=[${bannedPresent.join(',')}]；迁移脚本 chroma 模块引用命中=${chromaImportHits}`,
)

// M-6 现场实况：真源（0 行）迁入真库副本 ⇒ 0 memory 行 + 53 transcript 原样
const realCopy = join(TEMP_ROOT, 'real-state-copy.db')
copyFileSync(REAL_DSH_DB, realCopy)
const realRun = runMigrate(REAL_BACKEND_DB, realCopy)
const realKinds = dbRows(realCopy, 'SELECT kind, COUNT(*) AS n FROM memories GROUP BY kind')
const realMemoryRows = Number(realKinds.find((row) => row.kind === 'memory')?.n ?? 0)
const realTranscriptRows = Number(realKinds.find((row) => row.kind === 'transcript')?.n ?? 0)
const realTranscriptAfter = dbRows(realCopy, "SELECT id, session_id, source_event_seq, content, created_at FROM memories WHERE kind='transcript' ORDER BY id ASC")
  .map((row) => `${row.id}|${row.session_id}|${row.source_event_seq}|${sha256(String(row.content))}|${row.created_at}`)
saveJson('M6-real-state.json', { status: realRun.status, summary: realRun.summary, kinds: realKinds, realTranscriptUnchanged: sha256(realTranscriptAfter.join(NL)) === transcriptBeforeSha })
judge(
  'M-6-real-state',
  realRun.status === 0 && realRun.summary?.sourceRows === 0 && realRun.summary?.migrated === 0 && realMemoryRows === 0 && realTranscriptRows === realRowsCount && sha256(realTranscriptAfter.join(NL)) === transcriptBeforeSha,
  `真源 ${realRun.summary?.sourceRows} 行 → 迁移 ${realRun.summary?.migrated} 行；副本 kind 分布 memory=${realMemoryRows} transcript=${realTranscriptRows}（原 ${realRowsCount} 行原样=${sha256(realTranscriptAfter.join(NL)) === transcriptBeforeSha}）`,
)

// ══════════════════════════════════════════════════════════════════════════
// R-1 召回等价性抽样：旧（Py 向量）vs 新（迁移库 BLOB + 插件 cosineTopK）
// ══════════════════════════════════════════════════════════════════════════
const recallRows = dbRows(targetCopy, "SELECT id, session_id, content, created_at, embedding FROM memories WHERE kind='memory' ORDER BY id ASC")
  .map((row) => ({
    id: Number(row.id),
    session_id: String(row.session_id),
    content: String(row.content),
    created_at: String(row.created_at),
    embedding: row.embedding,
  }))
const rowIdToSourceId = new Map(migratedRows.map((row) => [Number(row.id), Number(row.source_event_seq)]))

const TOP_K = 5
const SCORE_THRESHOLD = 0.3
const recallPerQuery = []
let top1SameCount = 0
let setSameCount = 0
let orderSameCount = 0
let overlapSum = 0
let maxScoreDiffOnMatched = 0
let highHitSum = 0
for (let qi = 0; qi < queryTexts.length; qi++) {
  const oldScored = memoryTexts
    .map((_, i) => ({ sourceId: i + 1, score: cos(py.query_vectors[qi], py.vectors[i]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_K)
    .filter((entry) => entry.score >= SCORE_THRESHOLD)
  const newScoredRaw = recall.cosineTopK(recallRows, tsQueryVectors[qi], recallRows.length)
  const newScored = newScoredRaw
    .slice(0, TOP_K)
    .filter((entry) => entry.score >= SCORE_THRESHOLD)
    .map((entry) => ({ sourceId: rowIdToSourceId.get(entry.row.id) ?? -1, score: entry.score }))

  const oldIds = oldScored.map((entry) => entry.sourceId)
  const newIds = newScored.map((entry) => entry.sourceId)
  const top1Same = oldIds.length > 0 && newIds.length > 0 && oldIds[0] === newIds[0]
  const setSame = oldIds.length === newIds.length && oldIds.every((id) => newIds.includes(id))
  const orderSame = JSON.stringify(oldIds) === JSON.stringify(newIds)
  const overlap = oldIds.filter((id) => newIds.includes(id)).length
  if (top1Same) top1SameCount++
  if (setSame) setSameCount++
  if (orderSame) orderSameCount++
  overlapSum += oldIds.length > 0 ? overlap / oldIds.length : 1
  const newById = new Map(newScored.map((entry) => [entry.sourceId, entry.score]))
  for (const entry of oldScored) {
    const s = newById.get(entry.sourceId)
    if (s !== undefined) maxScoreDiffOnMatched = Math.max(maxScoreDiffOnMatched, Math.abs(entry.score - s))
  }
  const caseIdx = Math.floor(qi)
  for (const entry of oldScored) {
    if (Math.floor((entry.sourceId - 1) / perCaseMemoryCount) === caseIdx) highHitSum++
  }
  recallPerQuery.push({
    queryIndex: qi,
    oldIds,
    newIds,
    top1Same,
    setSame,
    orderSame,
    overlap,
    maxScoreDiff: Math.max(0, ...oldScored.map((e) => Math.abs(e.score - (newById.get(e.sourceId) ?? e.score)))),
  })
}
const nQueries = queryTexts.length
const recallReport = {
  queries: nQueries,
  memories: memoryTexts.length,
  topK: TOP_K,
  scoreThreshold: SCORE_THRESHOLD,
  top1Same: `${top1SameCount}/${nQueries}`,
  topKSetSame: `${setSameCount}/${nQueries}`,
  topKOrderSame: `${orderSameCount}/${nQueries}`,
  meanOverlap: overlapSum / nQueries,
  maxScoreDiffOnMatched,
  oldTop5OwnCaseHighLayerRate: highHitSum / (nQueries * TOP_K),
  perQuery: recallPerQuery,
}
saveJson('R1-recall.json', recallReport)
judge(
  'R-1-recall-equivalence',
  top1SameCount === nQueries && setSameCount === nQueries,
  `Q=${nQueries} 条 query × 记忆 ${memoryTexts.length} 条：top-1 一致 ${top1SameCount}/${nQueries}｜top-${TOP_K} 集合一致 ${setSameCount}/${nQueries}｜排序全同 ${orderSameCount}/${nQueries}｜平均重合=${(overlapSum / nQueries).toFixed(4)}｜同名条最大分差=${maxScoreDiffOnMatched.toExponential(3)}｜旧 top5 落在本 case high 层比例=${(highHitSum / (nQueries * TOP_K)).toFixed(3)}（判据：top-1 全同且 top-5 集合全同）`,
)

// ══════════════════════════════════════════════════════════════════════════
// S-real-untouched：真库零写入
// ══════════════════════════════════════════════════════════════════════════
const realAfter = realPaths.map((path) => fingerprintPath(path))
const untouched = JSON.stringify(realBefore) === JSON.stringify(realAfter)
saveJson('S-real-untouched.json', { realBefore, realAfter })
judge(
  'S-real-untouched',
  untouched,
  `真库指纹（.dsh-home/larry-memory.db、~/.dsh/larry-memory.db、backend/data/larry.db）前後全同=${untouched}（${realBefore.map((fp) => `${fp.state}${fp.sha256 ? ':' + fp.sha256.slice(0, 8) : ''}`).join(' / ')}）`,
)

// ══════════════════════════════════════════════════════════════════════════
// 收尾
// ══════════════════════════════════════════════════════════════════════════
saveJson('findings.json', findings)
const failed = findings.filter((f) => f.judge !== null && !f.ok)
if (!KEEP_TEMP) {
  try { rmSync(TEMP_ROOT, { recursive: true, force: true }) } catch { /* 清理失败不判红 */ }
} else {
  console.log(`[P41] KEEP_TEMP=1 ⇒ 临时根保留：${TEMP_ROOT}`)
}
console.log(`[P41] findings: PASS=${findings.filter((f) => f.ok).length} FAIL=${failed.length}；证据目录 ${EVIDENCE}`)
process.exit(failed.length === 0 ? 0 : 1)
