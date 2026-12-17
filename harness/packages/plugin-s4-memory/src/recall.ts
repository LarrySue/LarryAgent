/**
 * S4 记忆插件 · 向量召回纯函数（P0② 第一期）
 *
 * 口径：
 *   - 向量以 Float32Array 的原始字节存 SQLite BLOB（512 维 = 2048 B）；
 *   - 评估用余弦相似度；入库向量与 query 向量都由 embedding 模块做 L2 normalize，
 *     这里仍显式算模长，避免上游预处理变动时静默失真；
 *   - 只做"选哪 top-k"，不负责注入位置／条数（注入策略属第二期）。
 */

/** 召回结果的最小行面（与 memories 表列同名） */
export interface RecallRow {
  id: number
  content: string
  created_at: string
  /** 来源会话 id（②.2.2 注入可见化用；时间倒序老调用方可不提供） */
  session_id?: string
}

/** 带向量的行面（embedding 列原样，由 decodeVector 校验） */
export interface RecallVectorRow extends RecallRow {
  embedding: unknown
}

/** number[] → 落库 BLOB（小端 Float32 原始字节） */
export function encodeVector(vector: number[]): Uint8Array {
  const f32 = new Float32Array(vector.length)
  for (let i = 0; i < vector.length; i++) f32[i] = vector[i]
  return new Uint8Array(f32.buffer)
}

/**
 * 落库 BLOB → Float32Array。
 * node:sqlite 回读是 Uint8Array（实测，非 Buffer）；先复制到 4 字节对齐的新缓冲，
 * 避免 byteOffset 不对齐时 Float32Array 构造抛错。
 */
export function decodeVector(blob: unknown): Float32Array | null {
  if (!(blob instanceof Uint8Array) || blob.byteLength === 0 || blob.byteLength % 4 !== 0) {
    return null
  }
  const copy = new Uint8Array(blob.byteLength)
  copy.set(blob)
  return new Float32Array(copy.buffer, 0, copy.byteLength / 4)
}

/** 带分数的召回行（②.2.1 相关性门需要 score；⛔ 不再在返回时丢掉） */
export interface ScoredRecall {
  row: RecallRow
  score: number
}

/**
 * 余弦 top-k。
 * @param rows 带向量的记忆行（按 id 倒序或任意序均可）
 * @param query query 向量（维度须与入库向量一致）
 * @param limit 返回条数
 * @returns 按余弦得分降序的 {row, score}（不含 embedding 列）
 */
export function cosineTopK(rows: RecallVectorRow[], query: number[], limit: number): ScoredRecall[] {
  if (limit <= 0 || query.length === 0) return []
  const q = Float32Array.from(query)
  let qNormSq = 0
  for (let i = 0; i < q.length; i++) qNormSq += q[i] * q[i]
  const qNorm = Math.sqrt(qNormSq)
  if (!qNorm) return []

  const scored: Array<{ row: RecallRow; score: number }> = []
  for (const row of rows) {
    const v = decodeVector(row.embedding)
    if (!v || v.length !== q.length) continue
    let dot = 0
    let vNormSq = 0
    for (let i = 0; i < v.length; i++) {
      dot += v[i] * q[i]
      vNormSq += v[i] * v[i]
    }
    const vNorm = Math.sqrt(vNormSq)
    if (!vNorm) continue
    scored.push({
      row: { id: row.id, content: row.content, created_at: row.created_at, session_id: row.session_id },
      score: dot / (vNorm * qNorm),
    })
  }

  scored.sort((a, b) => (b.score - a.score) || (b.row.id - a.row.id))
  return scored.slice(0, limit)
}

/** 相对门的判定结果（不含内容，只留计数与分数，供日志使用） */
export interface RecallGateResult {
  /** 过门且未超上限的行（按分数降序） */
  kept: ScoredRecall[]
  /** 被相对门挡掉的条数（score < top1 - delta） */
  blockedCount: number
  /** 被挡条目里的最高分；无被挡项时为 null */
  blockedTop: number | null
  /** 本轮 top1 分数；无候选时为 null */
  top1: number | null
  /** 过门但被 k 上限截掉的条数（= 过门总数 − kept）；k 未截断时为 0 */
  truncatedCount: number
}

/**
 * ②.2.1 相关性门：只保留 score >= max(top1 - delta, minTop)，再截到 k。
 *
 * ⭐ k 是**上限不是目标**：门内不足 k 条就返回实际条数，⛔ 不拿低分条凑数。
 * ⭐ minTop（绝对下限，可选第 4 参）：仅当传入「有限且 > 0」时生效；
 *   缺省 / 0 / 非有限值 ⇒ 不设绝对下限，行为与旧版逐字一致（纯相对门）。
 *   生效时阈值 = max(top1 - delta, minTop)：
 *     - top1 >= minTop：相对门之外再兜一层绝对底——低于 minTop 的候选一律被挡；
 *     - top1 <  minTop：「全部被挡」⇒ kept=[]、blockedCount=候选数、truncatedCount=0。
 *       ⚠️ 相对门下这条不可达（top1 自身恒过门）；minTop 让它可达 —— 调用侧须按
 *       「整轮不注入」处理，⛔ 不可落回时间倒序兜底（否则等于把刚挡掉的又注回去）。
 */
export function applyRecallGate(scored: ScoredRecall[], delta: number, limit: number, minTop?: number): RecallGateResult {
  if (scored.length === 0) {
    return { kept: [], blockedCount: 0, blockedTop: null, top1: null, truncatedCount: 0 }
  }
  const top1 = scored[0].score
  const hasMinTop = typeof minTop === 'number' && Number.isFinite(minTop) && minTop > 0
  const threshold = hasMinTop ? Math.max(top1 - delta, minTop) : top1 - delta
  const blocked = scored.filter((entry) => entry.score < threshold)
  const passed = scored.filter((entry) => entry.score >= threshold)
  const kept = passed.slice(0, Math.max(0, limit))
  return {
    kept,
    blockedCount: blocked.length,
    blockedTop: blocked.length > 0 ? Math.max(...blocked.map((entry) => entry.score)) : null,
    top1,
    truncatedCount: passed.length - kept.length,
  }
}

/** 近似去重结果（只留计数，内容不外传——日志口径同 gate 行） */
export interface DedupeResult {
  /** 去重后保留的行（保持输入序＝分数降序） */
  kept: ScoredRecall[]
  /** 被判为近似重复而移除的条数 */
  removedCount: number
}

/** 两向量余弦；维度不符或零模长返回 null（调用方按「不可比」处理，⛔ 不当作相似） */
function cosineOf(a: Float32Array, b: Float32Array): number | null {
  if (a.length !== b.length || a.length === 0) return null
  let dot = 0
  let aNormSq = 0
  let bNormSq = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    aNormSq += a[i] * a[i]
    bNormSq += b[i] * b[i]
  }
  if (!aNormSq || !bNormSq) return null
  return dot / (Math.sqrt(aNormSq) * Math.sqrt(bNormSq))
}

/**
 * ②.2.3 近似去重：候选之间余弦 >= threshold 的只留一条（留先出现的＝score 高者）。
 *
 * 口径：
 *   - 输入 `scored` 必须已按 score 降序（cosineTopK 的返回值）⇒ 先出现的必是高分者；
 *   - ⭐ 只与**已保留**的条目比，不是任意两两：链式近似（A≈B、B≈C、A≉C）保留 A、删 B、留 C，
 *     避免把「传递重复」整簇压成一条；
 *   - 拿不到向量的条目一律保留（⛔ 不因缺向量误删）；
 *   - threshold 由调用方传，不与 recallDelta／recallMinTop 共用（那是 query 相关性口径）。
 */
export function dedupeNearDuplicates(
  scored: ScoredRecall[],
  rows: RecallVectorRow[],
  threshold: number,
): DedupeResult {
  if (scored.length <= 1) return { kept: scored, removedCount: 0 }
  const vectorById = new Map<number, Float32Array>()
  for (const row of rows) {
    const vector = decodeVector(row.embedding)
    if (vector) vectorById.set(row.id, vector)
  }
  const kept: ScoredRecall[] = []
  let removedCount = 0
  for (const entry of scored) {
    const vector = vectorById.get(entry.row.id)
    if (!vector) {
      kept.push(entry)
      continue
    }
    let duplicate = false
    for (const existing of kept) {
      const existingVector = vectorById.get(existing.row.id)
      if (!existingVector) continue
      const cosine = cosineOf(vector, existingVector)
      if (cosine !== null && cosine >= threshold) {
        duplicate = true
        break
      }
    }
    if (duplicate) removedCount++
    else kept.push(entry)
  }
  return { kept, removedCount }
}
