/**
 * wb-corpus-recount.mjs — 苏苏侧的语料独立复算器
 *
 * 属主／维护：苏星野（WorkBuddy）。位置与维护权见 `docs/corpus-constraints.md` §一·3
 * （`corpus/adapters/` 按家别分子目录，各家自建，语料属主不碰）。
 *
 * 这是什么、不是什么
 * ----------------
 * **是复算工具**：只回答「有多少条、有没有重复、各层分布是多少」这类**可数**的问题。
 * **不是判据**：⛔ 不判「某条素材合不合规」—— 那是属主的自检（`docs/corpus-spec.md` §五）
 * 与各家判据属主的事（砚砚 `BANNED_TOKENS`／阿衡 `PERSONA_TOKENS_STRONG`）。
 *
 * 为什么要有它（而不是直接跑属主的自检脚本）
 * --------------------------------------
 * 老大 2026-11-07 定：语料全链归月月，苏苏**不维护该链任何脚本**，但保留**独立复算权**。
 * 判据若由被维护方自己掌握，它就不再是外部判据 ⇒ 这里**自己算一遍**，与属主脚本互为对照：
 * 两边数对不上，要么她错了、要么我错了，都值得查（`docs/corpus-constraints.md` §四）。
 *
 * ⛔ 输出纪律：只打印**计数、分布、条目标识、哈希前 8 位**。
 *   ⛔ 不打印任何素材原文 —— 佐证用计数就够，贴原文等于把素材又搬一次
 *   （撞 `docs/corpus-spec.md` §七·3「取证可读，取料不可」）。
 *
 * 用法
 * ----
 *   node adapters/wb/corpus-recount.mjs                  # markdown 报告
 *   node adapters/wb/corpus-recount.mjs --json           # 机器可读（同一份数据）
 *   node adapters/wb/corpus-recount.mjs --dir <目录>      # 指向别的产物副本
 *
 * 退出码：0 = 结构校验与对账均通过；1 = 硬问题（版号不一致／cases 对不上／必填字段缺失）
 */

import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { loadCorpus, loadAnnotations, loadAnchors, SPEC_VERSION, CORPUS_DIR } from '../../corpus-loader.mjs'

const argv = process.argv.slice(2)
const asJson = argv.includes('--json')
const dirIdx = argv.indexOf('--dir')
const dir = dirIdx >= 0 ? argv[dirIdx + 1] : undefined
const opts = dir ? { dir } : undefined

const problems = []

/** 归一化只用于「找重复」：去空白与常见标点，不改变语义判断口径。 */
function norm(s) {
  return String(s)
    .replace(/\s+/g, '')
    .replace(/[，。、；：""''（）()「」『』！？!?,.;:]/g, '')
}

/** 短指纹：只用于在报告里指认「哪条重复」，⛔ 不用于任何判据。 */
function fp(s) {
  let h = 0
  const t = norm(s)
  for (let i = 0; i < t.length; i += 1) h = (h * 31 + t.charCodeAt(i)) >>> 0
  return h.toString(16).padStart(8, '0').slice(0, 8)
}

/**
 * 产物文件自身的 sha256 前 12 位 —— 回答「这份产物和上次核的是不是同一份」。
 *
 * 为什么不只用产物里的 `sourceHash`：它只覆盖 `sources/*`，**不覆盖 build 脚本**
 * ⇒ 「只改产线不改原料」的升级（如 v11 修去重规则）会让产物内容变、而 sourceHash 一字不动，
 * 于是同一个标记下挂两份不同产物，外部无法把「规则升级」与「数据漂移」「自己算错」区分开。
 * 取用方义务是「判据自备」（docs/corpus-spec.md §六），所以这枚指纹在本侧算，不依赖属主加字段。
 */
function artifactHash(file) {
  try {
    const buf = fs.readFileSync(path.join(dir || CORPUS_DIR, file))
    // ⚠️ 算之前先把行尾归一化成 LF：本机工作区是 CRLF、git 里存 LF，
    // 不归一化会让同一份内容在不同机器／不同 autocrlf 设置下算出不同指纹，
    // 于是「产物变了」的信号里混进「换了台机器」的噪声（2026-11-18 实测：281 行差 281 字节）。
    const norm = Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8')
    return createHash('sha256').update(norm).digest('hex').slice(0, 12)
  } catch {
    return '(读不到)'
  }
}

function layersOf(caseObj) {
  const out = []
  for (const layer of ['high', 'mid', 'noise']) {
    const arr = caseObj[layer]
    if (Array.isArray(arr)) out.push([layer, arr])
  }
  return out
}

/** 文本字段可能是字符串（corpus）也可能是对象（annotations，带 source/url）。 */
function textOf(item) {
  if (typeof item === 'string') return item
  if (item && typeof item === 'object') return item.text ?? item.content ?? ''
  return ''
}

function stat(nums) {
  if (!nums.length) return { min: 0, max: 0, avg: 0 }
  const min = Math.min(...nums)
  const max = Math.max(...nums)
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length
  return { min, max, avg: Math.round(avg * 10) / 10 }
}

// ---------- 读取 ----------
const corpus = loadCorpus(opts)
const ann = loadAnnotations(opts)
const anchors = loadAnchors(opts)

// ---------- 校验 1：三产物版号与 kind ----------
const versions = { corpus: corpus.specVersion, annotations: ann.specVersion, anchors: anchors.specVersion }
const uniqVer = [...new Set(Object.values(versions))]
if (uniqVer.length !== 1) {
  problems.push(`三产物 specVersion 不一致：${JSON.stringify(versions)}`)
}
if (corpus.kind !== 'corpus') problems.push(`corpus.json 的 kind 应为 corpus，实为 ${corpus.kind}`)
if (ann.kind !== 'annotations') problems.push(`corpus-annotations.json 的 kind 应为 annotations，实为 ${ann.kind}`)
if (anchors.kind !== 'anchors') problems.push(`anchors.json 的 kind 应为 anchors，实为 ${anchors.kind}`)

// ---------- 复算 corpus ----------
const corpusCases = corpus.cases || []
const layerTotals = { high: 0, mid: 0, noise: 0 }
const perCaseHigh = []
const seen = new Map() // 归一化文本 → [{case, layer, idx, fp}]
let corpusTotal = 0

for (const c of corpusCases) {
  const label = String(c.name || '').split('·')[0] || String(c.name || '?')
  for (const [layer, arr] of layersOf(c)) {
    layerTotals[layer] += arr.length
    corpusTotal += arr.length
    if (layer === 'high') perCaseHigh.push(arr.length)
    arr.forEach((item, idx) => {
      const raw = textOf(item)
      const t = norm(raw)
      if (!t) return
      if (!seen.has(t)) seen.set(t, [])
      seen.get(t).push({ case: label, layer, idx, fp: fp(t), raw })
    })
  }
}
const dupGroups = [...seen.entries()].filter(([, v]) => v.length > 1)

// ⚠️ 判重分两级（2026-11-18 实测踩过）：build 的 used 用**原文**去重，本工具用**归一化**。
// 只看归一化会把「同一句、标点不同」误报成重复 ⇒ 必须把原文是否相同分开报。
const exactDups = []
const nearDups = []
for (const [, v] of dupGroups) {
  if (new Set(v.map((x) => x.raw)).size === 1) exactDups.push(v)
  else nearDups.push(v)
}

// ---------- 复算 annotations ----------
const annCases = ann.cases || []
let annTotal = 0
const sourceCount = {}
const catCount = {}
let withUrl = 0
let withCaptured = 0

/** source 值形如 `db:51`／`noise-ext:科普中国`／`自造·换说法(x)`／`neutral:百科选段`。
 *  细分太多（150+）直接铺开会淹没报告 ⇒ 先按大类聚合，细分只留 Top 5。 */
function category(src) {
  const s = String(src)
  const i = s.indexOf(':')
  if (i > 0) return s.slice(0, i)
  if (s.startsWith('自造')) return '自造'
  return '其他'
}

for (const c of annCases) {
  for (const [, arr] of layersOf(c)) {
    annTotal += arr.length
    for (const item of arr) {
      const src = (item && item.source) || '(none)'
      sourceCount[src] = (sourceCount[src] || 0) + 1
      const cat = category(src)
      catCount[cat] = (catCount[cat] || 0) + 1
      if (item && item.url) withUrl += 1
      if (item && item.capturedAt) withCaptured += 1
    }
  }
}
const topSources = Object.entries(sourceCount).sort((a, b) => b[1] - a[1]).slice(0, 5)
const topCats = Object.entries(catCount).sort((a, b) => b[1] - a[1])

// ---------- 复算 anchors ----------
const entries = anchors.entries || []
const roleCount = {}
// ⚠️ 必填字段**按 role 分**：契约列的是「可用字段全集」（id/role/target/query/variants/far），
// 不是「每一组都必须全有」。unrelated 天然没有 target，llm_preferences 天然没有 query ——
// 拿全集当必填会造出三处假红（2026-11-18 首次跑就踩了）。
const REQUIRED_BY_ROLE = {
  near_pair: ['id', 'role', 'target', 'query', 'variants', 'far'],
  llm_preferences: ['id', 'role', 'target'],
  unrelated: ['id', 'role', 'far'],
  label: ['id', 'role', 'target'],
  long_text: ['id', 'role', 'target'],
}
const unknownRoles = []
const missingField = []
for (const e of entries) {
  roleCount[e.role] = (roleCount[e.role] || 0) + 1
  const req = REQUIRED_BY_ROLE[e.role]
  if (!req) {
    unknownRoles.push(e.id || '(无 id)')
    continue
  }
  const lack = req.filter((k) => e[k] === undefined || e[k] === null)
  if (lack.length) missingField.push({ id: e.id, role: e.role, lack })
}
if (unknownRoles.length) {
  problems.push(`锚点组出现未登记 role：${[...new Set(unknownRoles)].join('、')}（契约可能已扩，先核 README §三）`)
}
if (missingField.length) {
  problems.push(`锚点组缺该 role 的必填字段：${missingField.map((x) => `${x.id}[${x.role}](${x.lack.join('/')})`).join('、')}`)
}
const dupAnchorIds = entries.map((e) => e.id).filter((id, i, a) => a.indexOf(id) !== i)
if (dupAnchorIds.length) problems.push(`锚点组 id 重复：${[...new Set(dupAnchorIds)].join('、')}`)

// ---------- 对账：corpus ↔ annotations 的 case 覆盖 ----------
const cIds = corpusCases.map((c) => String(c.name || '').split('·')[0])
const aIds = annCases.map((c) => c.id)
const onlyInCorpus = cIds.filter((id) => !aIds.includes(id))
const onlyInAnn = aIds.filter((id) => !cIds.includes(id))
if (onlyInCorpus.length) problems.push(`corpus 有、annotations 无：${onlyInCorpus.join('、')}`)
if (onlyInAnn.length) problems.push(`annotations 有、corpus 无：${onlyInAnn.join('、')}`)

// ---------- 输出 ----------
const now = new Date()
const pad2 = (n) => String(n).padStart(2, '0')
// 用本地时间：isoString 是 UTC，直接截会差 8 小时（2026-11-18 首次跑就显示成 11:45）
const stamp = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())} ${pad2(now.getHours())}:${pad2(now.getMinutes())}`

const report = {
  generatedAt: stamp,
  loaderSpecVersion: SPEC_VERSION,
  productVersions: versions,
  artifactHashes: {
    'corpus.json': artifactHash('corpus.json'),
    'corpus-annotations.json': artifactHash('corpus-annotations.json'),
    'anchors.json': artifactHash('anchors.json'),
  },
  corpus: {
    cases: corpusCases.length,
    layerTotals,
    total: corpusTotal,
    perCaseHigh: stat(perCaseHigh),
    duplicateGroups: dupGroups.length,
    exactDuplicates: exactDups.slice(0, 20).map((v) => ({
      fp: v[0].fp,
      count: v.length,
      where: v.map((x) => `${x.case}/${x.layer}[${x.idx}]`),
    })),
    nearDuplicates: nearDups.slice(0, 20).map((v) => ({
      fp: v[0].fp,
      count: v.length,
      where: v.map((x) => `${x.case}/${x.layer}[${x.idx}]`),
    })),
  },
  annotations: {
    cases: annCases.length,
    total: annTotal,
    byCategory: catCount,
    topSources: Object.fromEntries(topSources),
    withUrl,
    withCaptured,
  },
  anchors: {
    entries: entries.length,
    roleCount,
  },
  reconciliation: {
    casesMatched: onlyInCorpus.length === 0 && onlyInAnn.length === 0,
    onlyInCorpus,
    onlyInAnn,
  },
  problems,
  ok: problems.length === 0,
}

if (asJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  const L = []
  L.push(`## 语料独立复算 · ${report.generatedAt}`)
  L.push('')
  L.push(`> loader 支持 ${SPEC_VERSION}；三产物 ${uniqVer.join(' / ')}`)
  L.push('> 三个指纹各管一段：`sourceHash` 跟**原料**、`buildHash` 跟**产线**、`artifactHash` 跟**文件本身**（判「是不是同一份」用它）。')
  L.push('> 本报告只含计数与条目标识，不含素材原文。')
  L.push('')
  L.push('| 产物 | specVersion | sourceHash | buildHash | artifactHash（文件自身） |')
  L.push('|---|---|---|---|---|')
  L.push(`| corpus.json | ${versions.corpus} | \`${String(corpus.sourceHash).slice(0, 12)}\` | \`${String(corpus.buildHash || '(无)').slice(0, 12)}\` | \`${artifactHash('corpus.json')}\` |`)
  L.push(`| corpus-annotations.json | ${versions.annotations} | \`${String(ann.sourceHash).slice(0, 12)}\` | \`${String(ann.buildHash || '(无)').slice(0, 12)}\` | \`${artifactHash('corpus-annotations.json')}\` |`)
  L.push(`| anchors.json | ${versions.anchors} | \`${String(anchors.sourceHash).slice(0, 12)}\` | \`${String(anchors.buildHash || '(无)').slice(0, 12)}\` | \`${artifactHash('anchors.json')}\` |`)
  L.push('')
  L.push('### 批量语料 corpus.json')
  L.push(`- cases **${corpusCases.length}**；条目合计 **${corpusTotal}**`)
  L.push(`- 分层：high ${layerTotals.high} / mid ${layerTotals.mid} / noise ${layerTotals.noise}`)
  L.push(`- 每 case 的 high 条数：min ${report.corpus.perCaseHigh.min} / max ${report.corpus.perCaseHigh.max} / 均值 ${report.corpus.perCaseHigh.avg}`)
  L.push(`- 重复（归一化后）：**${dupGroups.length}** 组 —— 其中 **完全重复 ${exactDups.length}** 组 ／ 仅标点·空白差异 ${nearDups.length} 组`)
  for (const g of exactDups) {
    L.push(`  - ⚠️ 完全重复 \`${g[0].fp}\` ×${g.length} — ${g.map((x) => `${x.case}/${x.layer}[${x.idx}]`).join(' / ')}`)
  }
  for (const g of nearDups) {
    L.push(`  - ℹ️ 近似（标点·空白） \`${g[0].fp}\` ×${g.length} — ${g.map((x) => `${x.case}/${x.layer}[${x.idx}]`).join(' / ')}`)
  }
  L.push('')
  L.push('### 逐条标注 corpus-annotations.json')
  L.push(`- cases **${annCases.length}**；条目合计 **${annTotal}**`)
  L.push(`- 按大类：${topCats.map(([k, v]) => `${k} **${v}**`).join(' / ')}`)
  L.push(`- 细分 Top5：${topSources.map(([k, v]) => `${k} ${v}`).join(' / ')}`)
  L.push(`- 带 url：${withUrl} / ${annTotal}；带 capturedAt：${withCaptured} / ${annTotal}`)
  L.push('')
  L.push('### 锚点组 anchors.json')
  L.push(`- 组数 **${entries.length}**；role 分布：${Object.entries(roleCount).map(([k, v]) => `${k} ${v}`).join(' / ')}`)
  L.push(`- 必填字段（按 role 分：near_pair 需 target/query/variants/far；llm_preferences 需 target；unrelated 需 far）：${missingField.length ? `缺 ${missingField.length} 组` : '全部齐备'}`)
  L.push('')
  L.push('### 对账')
  L.push(`- cases 对应：${report.reconciliation.casesMatched ? '**一致**' : '**不一致**'}`)
  if (onlyInCorpus.length) L.push(`  - 仅 corpus 有：${onlyInCorpus.join('、')}`)
  if (onlyInAnn.length) L.push(`  - 仅 annotations 有：${onlyInAnn.join('、')}`)
  L.push('')
  L.push('---')
  L.push(problems.length ? `❌ 硬问题 ${problems.length} 条：\n${problems.map((p) => `- ${p}`).join('\n')}` : '✅ 结构校验与对账全部通过')
  console.log(L.join('\n'))
}

process.exit(report.ok ? 0 : 1)
