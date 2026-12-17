#!/usr/bin/env node
/**
 * ②.2.1 recallMinTop 绝对下限兜底 · 取证探针（p221b）
 *
 * 背景：相对门 `score >= top1 − delta` 数学上 top1 恒过门 ⇒ 库非空而话题完全无关时仍会硬注一段。
 * 本单把 `recallMinTop` 从「预留键」落成绝对下限：阈值 = `max(top1 − delta, recallMinTop)`；
 * `top1 < recallMinTop` ⇒ 整轮不注入（且 ⛔ 不落回时间倒序兜底）。
 *
 * 判据（逐条可复跑；退出码 0 全绿 ／ 1 判据红 ／ 2 前置缺失）：
 *   F-0 部署件同步：源码 lib 与部署件同 sha；部署件含 `minTop=` 新字段
 *   F-1 纯函数·默认关：applyRecallGate(x, delta, limit) / minTop=0 ⇒ 与旧行为一致（top1 恒过门）
 *   F-2 纯函数·绝对下限生效：阈值 = max(top1 − delta, minTop)，低于 minTop 的候选被挡
 *   F-3 纯函数·top1 < minTop：kept=[]、blockedCount=候选数、blockedTop=top1、truncated=0
 *   F-4 纯函数·边界与相对门优先：score == minTop 放行；top1−delta > minTop 时按相对门走
 *   A-1 装配面·默认（未配 minTop）：旧行为不变（kept=2、注入 2 条、gate 行 minTop=0）
 *   A-2 装配面·无关低分 + minTop：kept=0、blocked=候选数、整轮不注入（正文空，⛔ 不落回时间倒序）、
 *       RECALL_EMPTY_MARK reason=all-below-gate、gate 行字段齐（含 minTop）
 *   A-3 装配面·有关高相关 + minTop：正常放行（kept>0、注入含 top1）
 *   R-1 真实文本·负向（全库无关）：旧行为硬注 top1 ⇒ 配 minTop > top1 ⇒ kept=0、整轮不注入
 *   R-2 真实文本·正向（有相关）：同 minTop（0.30）下相关条正常放行
 *   L-1 gate 行字段：candidates／kept／blocked／truncated／blocked_top／top1／delta／limit／minTop
 *       ＋ 恒等式 candidates == kept + blocked + truncated（全挡场景也成立）
 *
 * 场地：全部临时 home + 临时库（os.tmpdir）；⛔ 不写真实库；模型用共享缓存 D:/Code/_models。
 * 样本：合成向量（精确控制余弦）＋ 语料库中性锚点（corpus adapter：near-print-shop / background-daily）。
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { pathToFileURL } from 'node:url'
import { GATE_QUERY, TARGET, FAR_B2, FAR_C1, UNRELATED } from '../../fixtures/corpus/adapters/trae/memory-samples.mjs'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const PLUGIN = join(HARNESS, 'packages', 'plugin-s4-memory')
const DEPLOYED = join(REPO, '.dsh-home', 'profiles', 'sdk', 'node_modules', '@larryagent', 'plugin-s4-memory')
const MODEL_ID = 'Xenova/bge-small-zh-v1.5'
const MODEL_DIR = 'D:/Code/_models'
const RECALL_NAME = 'larry-memory-recall'
const RECALL_EMPTY_MARK = '[S36-MEMORY] recall empty after session filter:'
const EVIDENCE = process.env.M221_EVIDENCE_DIR ?? 'D:/Code/_trae-evidence/p221-mintop'
const TEMP_ROOT = mkdtempSync(join(tmpdir(), 'p221b-mintop-'))
const KEEP_TEMP = (process.env.M221_KEEP_TEMP ?? '0') === '1'
const NL = String.fromCharCode(10)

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
const logLines = (path) => (existsSync(path) ? readFileSync(path, 'utf8').split(NL).filter((l) => l.length > 0) : [])

// ── 插件装配面（fake ctx，口径同 p221-gate-probe）────────────────────────────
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
function seedRows(dbPath, rows) {
  const db = new DatabaseSync(dbPath)
  try {
    const stmt = db.prepare(
      "INSERT INTO memories(session_id, source_event_seq, content, kind, created_at, embedding) VALUES(?,?,?,'memory',?,?)",
    )
    for (const row of rows) stmt.run(row.sessionId, row.seq, row.content, '2026-11-01 00:00:00', row.embedding)
  } finally {
    db.close()
  }
}
function recallIds(text, rows) {
  const byContent = new Map(rows.map((r) => [r.content, r.id]))
  const ids = []
  for (const line of text.split(NL)) {
    if (!line.startsWith('- [')) continue
    const close = line.indexOf('] ')
    if (close < 0) continue
    const content = line.slice(close + 2).replace(/^\([0-9]\.[0-9]{3}, [^)]+\) /, '')
    if (byContent.has(content)) ids.push(byContent.get(content))
  }
  return ids
}
const parseGate = (line) => ({
  counts: (/candidates=(\d+) kept=(\d+) blocked=(\d+) truncated=(\d+)/.exec(line) ?? null),
  blockedTop: /blocked_top=(\S+)/.exec(line)?.[1] ?? null,
  top1: /top1=(\S+)/.exec(line)?.[1] ?? null,
  delta: /delta=(\S+)/.exec(line)?.[1] ?? null,
  limit: /limit=(\S+)/.exec(line)?.[1] ?? null,
  minTop: /minTop=(\S+)/.exec(line)?.[1] ?? null,
})
const parseCountsObj = (m) => (m ? { candidates: Number(m[1]), kept: Number(m[2]), blocked: Number(m[3]), truncated: Number(m[4]) } : null)

// ── 合成向量（精确控制余弦；同 p221）────────────────────────────────────────
function normalize(vec) {
  let sum = 0
  for (const x of vec) sum += x * x
  const norm = Math.sqrt(sum)
  return norm === 0 ? vec.map(() => 0) : vec.map((x) => x / norm)
}
function orthogonalTo(q, seed) {
  let state = seed >>> 0
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0xffffffff - 0.5
  }
  const r = new Array(q.length).fill(0).map(() => next())
  let dot = 0
  for (let i = 0; i < q.length; i++) dot += r[i] * q[i]
  const orth = r.map((x, i) => x - dot * q[i])
  return normalize(orth)
}
function vectorWithCosine(qInput, cosine, seed) {
  const q = normalize(qInput)
  const orth = orthogonalTo(q, seed)
  const s = Math.sqrt(Math.max(0, 1 - cosine * cosine))
  return normalize(q.map((x, i) => cosine * x + s * orth[i]))
}

// ══════════════════════════════════════════════════════════════════════════
// 前置：部署件同步（exit 2）
// ══════════════════════════════════════════════════════════════════════════
const deployedIndex = join(DEPLOYED, 'lib', 'index.js')
const deployedRecall = join(DEPLOYED, 'lib', 'recall.js')
const sourceIndex = join(PLUGIN, 'lib', 'index.js')
const sourceRecall = join(PLUGIN, 'lib', 'recall.js')
if (!existsSync(deployedIndex) || !existsSync(deployedRecall) || !existsSync(sourceIndex) || !existsSync(sourceRecall)) {
  console.error('[p221b] ❌ 前置缺失：插件 lib 不存在（先在 packages/plugin-s4-memory 下 npm run build ＋同步部署件）')
  saveJson('findings.json', findings)
  process.exit(2)
}
const syncRows = [
  ['index.js', sourceIndex, deployedIndex],
  ['recall.js', sourceRecall, deployedRecall],
].map(([name, src, dep]) => ({ name, srcSha256: sha256File(src), depSha256: sha256File(dep), same: sha256File(src) === sha256File(dep) }))
const deployedText = readFileSync(deployedIndex, 'utf8')
const hasMinTopField = deployedText.includes('minTop=') && deployedText.includes('recallMinTop')
const deploySame = syncRows.every((r) => r.same)
saveJson('F0-deploy.json', { syncRows, deploySame, hasMinTopField })
judge('F-0-deploy-sync', deploySame && hasMinTopField,
  `lib 源/部署件同 sha=${deploySame}（${syncRows.map((r) => `${r.name}:${r.same ? 'same' : 'DIFF'}`).join(' ')}）；部署件含 minTop 新字段=${hasMinTopField}`)

const plugin = await import(pathToFileURL(deployedIndex).href)
const { createEmbedder } = await import(pathToFileURL(join(DEPLOYED, 'lib', 'embedding.js')).href)
const recall = await import(pathToFileURL(deployedRecall).href)
if (!recall.applyRecallGate || recall.applyRecallGate.length < 4) {
  console.error('[p221b] ❌ 前置缺失：部署件 applyRecallGate 未带第 4 参（minTop）——部署件未同步？')
  saveJson('findings.json', findings)
  process.exit(2)
}

// ══════════════════════════════════════════════════════════════════════════
// F-1..F-4 纯函数判据（applyRecallGate 语义）
// ══════════════════════════════════════════════════════════════════════════
const mkScored = (scores) => scores.map((score, i) => ({ row: { id: i + 1, content: `row${i + 1}`, created_at: 't' }, score }))
const brief = (g) => ({ kept: g.kept.map((e) => e.score), blockedCount: g.blockedCount, blockedTop: g.blockedTop, top1: g.top1, truncatedCount: g.truncatedCount })

// F-1 默认关（不传 / 0）：旧行为（top1 恒过门：0.25,0.20 >= 0.05；只有 0.04 被相对门挡）
const f1NoArg = recall.applyRecallGate(mkScored([0.25, 0.20, 0.04]), 0.20, 6)
const f1Zero = recall.applyRecallGate(mkScored([0.25, 0.20, 0.04]), 0.20, 6, 0)
const f1 = {
  noArg: brief(f1NoArg),
  zero: brief(f1Zero),
}
saveJson('F1-default-off.json', f1)
judge('F-1-pure-default-off',
  JSON.stringify(f1.noArg) === JSON.stringify(f1.zero) && f1.noArg.kept.length === 2 && f1.noArg.blockedCount === 1 && f1.noArg.kept[0] === 0.25,
  `不传 minTop：kept=[${f1.noArg.kept.join(',')}] blocked=${f1.noArg.blockedCount}；minTop=0：kept=[${f1.zero.kept.join(',')}] blocked=${f1.zero.blockedCount}（相同且=旧行为：top1 恒过门）`)

// F-2 绝对下限生效：阈值 = max(top1 − delta, minTop) = max(0.25, 0.30) = 0.30
const f2 = brief(recall.applyRecallGate(mkScored([0.45, 0.30, 0.28, 0.20]), 0.20, 6, 0.30))
saveJson('F2-floor-active.json', f2)
judge('F-2-pure-floor-active',
  JSON.stringify(f2.kept) === JSON.stringify([0.45, 0.30]) && f2.blockedCount === 2 && Math.abs(f2.blockedTop - 0.28) < 1e-12 && f2.truncatedCount === 0,
  `scored=[.45,.30,.28,.20] delta=0.20 minTop=0.30 ⇒ 阈值=max(0.25,0.30)=0.30；kept=[${f2.kept.join(',')}] blocked=${f2.blockedCount} blockedTop=${f2.blockedTop} truncated=${f2.truncatedCount}`)

// F-3 top1 < minTop ⇒ 全挡
const f3 = brief(recall.applyRecallGate(mkScored([0.25, 0.20, 0.10]), 0.20, 6, 0.30))
saveJson('F3-all-blocked.json', f3)
judge('F-3-pure-all-blocked',
  f3.kept.length === 0 && f3.blockedCount === 3 && Math.abs(f3.blockedTop - 0.25) < 1e-12 && f3.truncatedCount === 0 && Math.abs(f3.top1 - 0.25) < 1e-12,
  `scored=[.25,.20,.10] delta=0.20 minTop=0.30 ⇒ top1=0.25<minTop ⇒ kept=${f3.kept.length} blockedCount=${f3.blockedCount} blockedTop=${f3.blockedTop} truncated=${f3.truncatedCount}`)

// F-4 边界：== minTop 放行；相对门占优时按相对门
const f4eq = brief(recall.applyRecallGate(mkScored([0.30, 0.299999, 0.05]), 0.20, 6, 0.30))
const f4rel = brief(recall.applyRecallGate(mkScored([0.90, 0.69, 0.68]), 0.20, 6, 0.30))
saveJson('F4-boundary.json', { eq: f4eq, rel: f4rel })
judge('F-4-pure-boundary-and-relative',
  f4eq.kept.length === 1 && f4eq.kept[0] === 0.30 && f4eq.blockedCount === 2 &&
  JSON.stringify(f4rel.kept) === JSON.stringify([0.90]) && f4rel.blockedCount === 2,
  `score==minTop(0.30) 放行：kept=[${f4eq.kept.join(',')}] blocked=${f4eq.blockedCount}；相对门占优(top1−delta=0.70>0.30)：kept=[${f4rel.kept.join(',')}] blocked=${f4rel.blockedCount}`)

// ══════════════════════════════════════════════════════════════════════════
// 装配面（fake ctx＋临时库＋合成向量）
// ══════════════════════════════════════════════════════════════════════════
const embedder = createEmbedder({ modelId: MODEL_ID, cacheDir: MODEL_DIR })
const QUERY = `P221b 查询：${GATE_QUERY}`
const queryVector = await embedder.encode(QUERY)

async function assemblyArm(tag, { cosines, minTop }) {
  const home = mkdtempSync(join(TEMP_ROOT, `${tag}-`))
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const config = {
    dbPath,
    modelCacheDir: MODEL_DIR,
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallLimit: 6,
    recallDelta: 0.20,
    recallDedupThreshold: 1.01, // 合成向量是分数梯度，关掉去重（避免 0.80 去重干扰本臂）
  }
  if (minTop !== undefined) config.recallMinTop = minTop
  const ctx = applyPlugin(plugin, config)
  const labels = cosines.map((c, i) => `M221-${tag}-${i + 1}（cos=${c}）`)
  const seeded = labels.map((content, i) => ({
    sessionId: 'B',
    seq: i + 1,
    content,
    embedding: recall.encodeVector(vectorWithCosine(queryVector, cosines[i], i + 1)),
  }))
  try {
    seedRows(dbPath, seeded)
    emitUserMessage(ctx, 'A', 1, QUERY)
    const assembly = await runAssembly(ctx, 'A')
    const db = new DatabaseSync(dbPath)
    const rows = db.prepare('SELECT id, content FROM memories ORDER BY id').all()
    db.close()
    const gateLines = logLines(gateLog)
    const lastGate = gateLines[gateLines.length - 1] ?? ''
    const emptyMarks = logLines(degradedLog).filter((l) => l.includes(RECALL_EMPTY_MARK))
    const out = {
      minTop: minTop ?? null,
      cosines,
      injectedIds: recallIds(assembly.text, rows),
      injectedLineCount: assembly.text.split(NL).filter((l) => l.startsWith('- [')).length,
      assemblyText: assembly.text,
      fallbackText: assembly.fallback,
      gateLine: lastGate,
      parsed: parseGate(lastGate),
      emptyMarks,
    }
    saveJson(`${tag}.json`, out)
    return out
  } finally {
    ctx.dispose()
  }
}

// A-1 默认（未配 recallMinTop）：旧行为（0.25/0.20 过相对门 0.05，0.04 被挡）
const a1 = await assemblyArm('A1-default', { cosines: [0.25, 0.20, 0.04] })
const a1c = parseCountsObj(a1.parsed.counts)
judge('A-1-assembly-default-old-behavior',
  a1c?.kept === 2 && a1.injectedLineCount === 2 && a1.parsed.minTop === '0' && a1.assemblyText.includes('M221-A1-default-1'),
  `未配 recallMinTop：gate=${a1.gateLine}；注入 ${a1.injectedLineCount} 条（旧行为：top1 0.25 也照样注）；minTop 字段=${a1.parsed.minTop}`)

// A-2 低分 + minTop=0.30 ⇒ 整轮不注入
const a2 = await assemblyArm('A2-minTop-block', { cosines: [0.25, 0.20, 0.10], minTop: 0.30 })
const a2c = parseCountsObj(a2.parsed.counts)
judge('A-2-assembly-mintop-blocks-all',
  a2c?.candidates === 3 && a2c?.kept === 0 && a2c?.blocked === 3 && a2c?.truncated === 0 &&
  a2.injectedLineCount === 0 && a2.assemblyText === '' &&
  Math.abs(Number(a2.parsed.blockedTop) - 0.25) < 1e-3 && Math.abs(Number(a2.parsed.top1) - 0.25) < 1e-3 &&
  a2.parsed.minTop === '0.3' && a2.emptyMarks.some((l) => l.includes('reason=all-below-gate')),
  `minTop=0.30 同批低分：candidates=${a2c?.candidates} kept=${a2c?.kept} blocked=${a2c?.blocked} truncated=${a2c?.truncated} blocked_top=${a2.parsed.blockedTop} top1=${a2.parsed.top1} minTop=${a2.parsed.minTop}；注入行数=${a2.injectedLineCount} 正文=${JSON.stringify(a2.assemblyText)}（⛔ 不落回时间倒序）；EMPTY_MARK=${a2.emptyMarks.length}（${a2.emptyMarks.map((l) => /reason=([\w-]+)/.exec(l)?.[1] ?? '?').join(',')}）`)

// A-3 高相关 + minTop=0.30 ⇒ 正常放行
const a3 = await assemblyArm('A3-minTop-pass', { cosines: [0.95, 0.80, 0.60], minTop: 0.30 })
const a3c = parseCountsObj(a3.parsed.counts)
judge('A-3-assembly-mintop-passes-relevant',
  a3c?.candidates === 3 && a3c?.kept === 2 && a3c?.blocked === 1 && a3c?.truncated === 0 && a3.injectedLineCount === 2 && a3.assemblyText.includes('M221-A3-minTop-pass-1'),
  `minTop=0.30 高相关：candidates=${a3c?.candidates} kept=${a3c?.kept} blocked=${a3c?.blocked} truncated=${a3c?.truncated} 注入行数=${a3.injectedLineCount}（top1+次高过门，0.60<0.75 被挡）`)

// ══════════════════════════════════════════════════════════════════════════
// 真实文本臂（语料库中性锚点：near-print-shop 的 target/query ＋ 无关锚点/背景语料）
// ══════════════════════════════════════════════════════════════════════════
const realQuery = QUERY // ← TARGET 的同义改写（GATE_QUERY 即 QUERY）
const irrelevantTexts = [FAR_B2, FAR_C1, ...UNRELATED.slice(0, 6)]
const relevantTexts = [TARGET, ...irrelevantTexts.slice(0, 3)]

async function realTextArm(tag, texts, minTop) {
  const home = mkdtempSync(join(TEMP_ROOT, `${tag}-`))
  process.env.DSH_HOME = home
  const dbPath = join(home, 'memory.db')
  const degradedLog = join(home, 'degraded.log')
  const gateLog = join(home, 'gate.log')
  const config = {
    dbPath,
    modelCacheDir: MODEL_DIR,
    degradedLogPath: degradedLog,
    recallGateLogPath: gateLog,
    recallLimit: 6,
    recallDelta: 0.20,
    recallDedupThreshold: 1.01,
  }
  if (minTop !== undefined) config.recallMinTop = minTop
  const ctx = applyPlugin(plugin, config)
  const vectors = []
  for (const t of texts) vectors.push(recall.encodeVector(await embedder.encode(t)))
  try {
    seedRows(dbPath, texts.map((content, i) => ({ sessionId: 'B', seq: i + 1, content, embedding: vectors[i] })))
    emitUserMessage(ctx, 'A', 1, realQuery)
    const assembly = await runAssembly(ctx, 'A')
    const db = new DatabaseSync(dbPath)
    const rows = db.prepare('SELECT id, content FROM memories ORDER BY id').all()
    db.close()
    const gateLines = logLines(gateLog)
    const lastGate = gateLines[gateLines.length - 1] ?? ''
    const out = {
      minTop: minTop ?? null,
      texts,
      injectedIds: recallIds(assembly.text, rows),
      injectedLineCount: assembly.text.split(NL).filter((l) => l.startsWith('- [')).length,
      assemblyText: assembly.text,
      gateLine: lastGate,
      parsed: parseGate(lastGate),
      emptyMarks: logLines(degradedLog).filter((l) => l.includes(RECALL_EMPTY_MARK)),
    }
    saveJson(`${tag}.json`, out)
    return out
  } finally {
    ctx.dispose()
  }
}

// R-1a 旧行为（没配 minTop）：全库无关也会硬注一条（这就是要修的病灶）
const r1a = await realTextArm('R1a-irrelevant-off', irrelevantTexts, undefined)
const r1aTop1 = Number(r1a.parsed.top1)
judge('R-1a-real-irrelevant-old-behavior',
  r1a.injectedLineCount >= 1 && Number.isFinite(r1aTop1),
  `全库无关 + 未配 minTop（病灶复现）：top1=${r1a.parsed.top1} kept=${parseCountsObj(r1a.parsed.counts)?.kept} 注入 ${r1a.injectedLineCount} 条`)

// R-1b 配 minTop = top1 + 0.01 ⇒ 拦下、整轮不注入
const r1bMinTop = Math.round((r1aTop1 + 0.01) * 1000) / 1000
const r1b = await realTextArm('R1b-irrelevant-mintop', irrelevantTexts, r1bMinTop)
const r1bc = parseCountsObj(r1b.parsed.counts)
judge('R-1b-real-irrelevant-blocked',
  r1bc?.kept === 0 && r1bc?.blocked === irrelevantTexts.length && r1b.injectedLineCount === 0 && r1b.assemblyText === '' && r1b.emptyMarks.some((l) => l.includes('reason=all-below-gate')),
  `全库无关 + minTop=${r1bMinTop}（> top1 ${r1a.parsed.top1}）：kept=${r1bc?.kept} blocked=${r1bc?.blocked}/${irrelevantTexts.length} 注入行数=${r1b.injectedLineCount} 正文=${JSON.stringify(r1b.assemblyText)} EMPTY_MARK reason=${r1b.emptyMarks.map((l) => /reason=([\w-]+)/.exec(l)?.[1] ?? '?').join(',')}`)

// R-2 有相关（target 在库里）＋ 同 minTop=0.30 ⇒ 正常放行（注入含 target 正文）
const r2 = await realTextArm('R2-relevant-mintop', relevantTexts, 0.30)
const r2c = parseCountsObj(r2.parsed.counts)
judge('R-2-real-relevant-pass',
  (r2c?.kept ?? 0) >= 1 && r2.injectedLineCount >= 1 && r2.assemblyText.includes(TARGET) && Number(r2.parsed.top1) >= 0.30,
  `有相关 + minTop=0.30：top1=${r2.parsed.top1} candidates=${r2c?.candidates} kept=${r2c?.kept} blocked=${r2c?.blocked} 注入 ${r2.injectedLineCount} 条；注入含 target 正文=${r2.assemblyText.includes(TARGET)}`)

// ══════════════════════════════════════════════════════════════════════════
// L-1 gate 行字段 ＋ 恒等式
// ══════════════════════════════════════════════════════════════════════════
const gateSamples = [
  ['A1-default', a1.gateLine],
  ['A2-minTop-block', a2.gateLine],
  ['A3-minTop-pass', a3.gateLine],
  ['R1b-irrelevant-mintop', r1b.gateLine],
]
const requiredFields = ['candidates=', 'kept=', 'blocked=', 'truncated=', 'blocked_top=', 'top1=', 'delta=', 'limit=', 'minTop=', 'reason=ok']
const fieldCheck = gateSamples.map(([tag, line]) => ({
  tag,
  missing: requiredFields.filter((f) => !line.includes(f)),
  counts: parseCountsObj(parseGate(line).counts),
}))
const fieldsOk = fieldCheck.every((row) => row.missing.length === 0)
const identityOk = fieldCheck.every((row) => row.counts !== null && row.counts.candidates === row.counts.kept + row.counts.blocked + row.counts.truncated)
saveJson('L1-gate-line.json', { gateSamples, fieldCheck, fieldsOk, identityOk })
judge('L-1-gate-line-fields-identity', fieldsOk && identityOk,
  `gate 行必需字段全齐=${fieldsOk}（缺项：${fieldCheck.map((r) => `${r.tag}:[${r.missing.join(',')}]`).join(' ')}）；恒等式 candidates==kept+blocked+truncated=${identityOk}（${fieldCheck.map((r) => `${r.tag}:${r.counts?.candidates}=${r.counts?.kept}+${r.counts?.blocked}+${r.counts?.truncated}`).join(' | ')}）`)

// ── 收尾 ────────────────────────────────────────────────────────────────────
saveJson('findings.json', findings)
const failed = findings.filter((f) => !f.ok)
if (!KEEP_TEMP) {
  try { rmSync(TEMP_ROOT, { recursive: true, force: true }) } catch { /* 清理失败不判红 */ }
} else {
  console.log(`[p221b] KEEP_TEMP=1 ⇒ 临时根保留：${TEMP_ROOT}`)
}
console.log(`[p221b] findings: PASS=${findings.filter((f) => f.ok).length} FAIL=${failed.length}；证据 ${EVIDENCE}`)
process.exit(failed.length === 0 ? 0 : 1)
