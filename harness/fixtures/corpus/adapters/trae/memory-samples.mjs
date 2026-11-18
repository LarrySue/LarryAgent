/**
 * trae-memory-samples.mjs — 砚砚侧语料适配层（纯映射）
 *
 * 属主：沈知砚（Trae）。位置与维护权见 docs/corpus-constraints.md §一·3（`corpus/adapters/` 各家自建，语料属主不碰）。
 *
 * 本文件只做一件事：把语料库锚点组的 id 映射成 8 个探针一直用的常量名。
 * ⛔ 不存任何文本字面 —— 所有句子都从 `anchors.json` 经 `corpus-loader.mjs` 取，
 *    版本校验与深冻结由 loader 负责。
 * ⛔ 不放判据 —— 「素材该不该带某个词」的判断不在这里。本侧不保留重复词表：
 *    素材闸的源头责任在语料属主的自检（docs/corpus-spec.md §五「家人名 0 命中」）。
 *
 * 为什么保留这些常量名（TARGET／QUERY／…）
 * ---------------
 * 8 个探针的判断处全是符号引用（`SEED[0].text`／`includes(target)`／`rows.find(r => r.content === B1)`），
 * 换素材不改判据。保持导出名不变 ⇒ 探针只需改 import 路径，判据零改动。
 *
 * 与语料库的关系
 * ------------
 * `sources/anchors.json` 是文本正本，`anchors.json` 是它的产物。
 * 本文件只在启动时读一次产物；缺字段或结构变化由 loader 的 specVersion 校验拦下。
 */

import { loadAnchors, getAnchor } from '../../corpus-loader.mjs'

const anchors = loadAnchors()

function need(cond, what) {
  if (!cond) {
    throw new Error(
      `[trae-memory-samples] 锚点组结构不符：${what}\n`
      + '⇒ 语料库产物可能已升级，请先看 harness/fixtures/corpus/README.md §三 再改本映射。',
    )
  }
}

// ---- near_pair：近似三角（p02 的 target/query、p08 的同会话/跨会话条）----
const nearPrintShop = getAnchor(anchors, 'near-print-shop')
need(typeof nearPrintShop.target === 'string', 'near-print-shop.target')
need(typeof nearPrintShop.query === 'string', 'near-print-shop.query')
need(Array.isArray(nearPrintShop.variants) && nearPrintShop.variants.length >= 1, 'near-print-shop.variants[0]')
need(Array.isArray(nearPrintShop.far) && nearPrintShop.far.length >= 2, 'near-print-shop.far[0..1]')

/** 最相关目标句（p02 的 target／p08 的同会话旧条／p3holes 的种子 A1） */
export const TARGET = nearPrintShop.target
/** TARGET 的同义改写（p02 的 query／p08 的同会话新条即查询） */
export const QUERY = nearPrintShop.query
/** 跨会话近似条 */
export const NEAR_B1 = nearPrintShop.variants[0]
/** p08 同会话旧条（与 TARGET 同值，语义即「同一事件」） */
export const NEAR_A1 = TARGET
/** p08 同会话新条（与 QUERY 同值） */
export const NEAR_A2 = QUERY
/** 无关对照（p08 的 B2） */
export const FAR_B2 = nearPrintShop.far[0]
/** 无关对照（p08 的 C1） */
export const FAR_C1 = nearPrintShop.far[1]

/** A 类构造向量探针的基准查询句（p221／p222／p223／p3holes-a）：只用来 encode，不承载判据语义 */
export const GATE_QUERY = QUERY

// ---- llm_preferences：真 LLM prompt（probe-32c 的真 dsh 轮次）----
const llmPrefCsv = getAnchor(anchors, 'llm-pref-csv')
const llmPrefEncoding = getAnchor(anchors, 'llm-pref-encoding')
need(typeof llmPrefCsv.target === 'string', 'llm-pref-csv.target')
need(typeof llmPrefEncoding.target === 'string', 'llm-pref-encoding.target')

/** run-probe 第 1 句：必须能被模型当成「一条可被记住的偏好」 */
export const LLM_P1 = llmPrefCsv.target
/** run-probe 第 2 句：偏好补充，凑够 chain 用例的轮数 */
export const LLM_P2 = llmPrefEncoding.target

// ---- unrelated：背景语料（p02 两条探针的 24 条，原为两份逐字拷贝）----
const backgroundDaily = getAnchor(anchors, 'background-daily')
need(Array.isArray(backgroundDaily.far) && backgroundDaily.far.length > 0, 'background-daily.far')

/** p02-dsh-integration／p02-recall-probe 共用的背景语料（与 TARGET 语义无关） */
export const UNRELATED = backgroundDaily.far
