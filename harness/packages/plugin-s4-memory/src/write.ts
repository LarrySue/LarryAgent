/**
 * ③.1 / ③.2b · 长期记忆摘要写入（kind='memory'）＋ 人审闸
 *
 * ⛔ 本模块是**摘要写入的唯一落点**：
 *   `insertMemoryRow` / `writeMemorySummary` 的调用点只允许出现在本文件的
 *   `createMemoryWriteGate().approveAndWrite()` 内（闸之后）。任何"默认全入"的旁路
 *   都属于回归（W-5 的检索式会抓到）。
 *
 * 人审闸的形状（③.2b）：
 *   1. `stageMemorySummary(db, input)` —— 待审内容先进 **staging 表**（不碰 memories）；
 *   2. （可选）编辑通道 `updateStagedContent(db, id, content)` 改的是 staging；
 *   3. `approveAndWrite(stageId, …)` —— 调审批**表决**（只拿四态，接口不带内容）；
 *      仅 `allowed-once` 时**重读 staging 的最新内容**再落库 ⇒ 编辑后的版本才是入库版本。
 *      ⚠️ 状态守卫：入口与重读后都要求 `status === 'pending'`；UPDATE（`WHERE status='pending'`
 *      且 `changes===1`）＋ INSERT `memories` 同一事务提交 ⇒ 并发／重试／已 rejected 的 stage
 *      不重复入库、不把状态改回 written。
 *
 * WHY staging 表而不是内存：编辑通道必须能在"审批等待期间"被外部（编辑器／测试装置）
 * 修改，且进程重启后仍可核对；表也能被探针直接 SELECT 取证。
 *
 * WHY 与 transcript 分开：`kind` 无 DEFAULT ⇒ 任何漏写 kind 的 INSERT 都会响亮报错；
 * 摘要不是「某一条事件」，不受 `UNIQUE(session_id, source_event_seq) WHERE kind='transcript'`
 * 约束（`source_event_seq` 传来源事件序号仅作溯源，不参与唯一性）。
 */

import type { DatabaseSync } from 'node:sqlite'

export interface MemoryWriteInput {
  /** 来源会话 id（DSH session） */
  sessionId: string
  /** 来源事件序号（溯源用；不参与唯一约束） */
  sourceEventSeq: number
  /** 经人审确认／编辑后的摘要正文 */
  content: string
  /** 起草时的原文（③.2c）：编辑只改 content，本列保留草稿原样 */
  originalContent?: string
  /** 起草者标识（③.2c）：记"谁起的草"，不是归属者 */
  author?: string
  /** 写入模式（③.2c）：draft＝全文起草（index-only 未实现） */
  mode?: string
}

/** 插入一条 kind='memory' 摘要行，返回行 id。⛔ 仅供闸内调用。 */
export function insertMemoryRow(db: DatabaseSync, input: MemoryWriteInput): number {
  const info = db
    .prepare(
      "INSERT INTO memories(session_id, source_event_seq, content, kind, created_at) VALUES(?,?,?,'memory', datetime('now','localtime'))",
    )
    .run(input.sessionId, input.sourceEventSeq, input.content) as { lastInsertRowid: number | bigint }
  return Number(info.lastInsertRowid)
}

export interface MemoryWriteHooks {
  /** 行落库后的派生动作（向量／Chroma 双写）；失败不得反噬写入 */
  afterInsert?: (id: number, content: string) => void
}

/**
 * 摘要写入口（⛔ 仅由闸调用）：落库 → 可选派生动作。
 * `afterInsert` 由调用方注入（插件内为 `ingestEmbedding` ＋ `doubleWrite`），
 * 本模块不反向依赖插件主体，便于单测与探针直接调用。
 */
export function writeMemorySummary(
  db: DatabaseSync,
  input: MemoryWriteInput,
  hooks: MemoryWriteHooks = {},
): number {
  const id = insertMemoryRow(db, input)
  hooks.afterInsert?.(id, input.content)
  return id
}

// ── ③.2b 人审闸：staging ＋ 表决 ＋ 只进被批准的那一版 ─────────────────────

/** staging 表：待审内容只在这里等，⛔ 不进 memories */
export const STAGING_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS memory_write_staging (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    source_event_seq INTEGER NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    decided_at TEXT,
    original_content TEXT,
    author TEXT,
    mode TEXT
  );`

/**
 * 建表 ＋ **列级迁移**（⚠️ `CREATE TABLE IF NOT EXISTS` 对已存在的表不改列、也不报错）。
 * 逐列 `PRAGMA table_info` 检测，缺则 `ALTER TABLE ADD COLUMN`（幂等）。
 */
export function ensureStagingTable(db: DatabaseSync): void {
  db.exec(STAGING_TABLE_SQL)
  const columns = db.prepare('PRAGMA table_info(memory_write_staging)').all() as unknown as Array<{ name?: string }>
  const existing = new Set(columns.map((column) => String(column.name ?? '')))
  for (const column of ['original_content', 'author', 'mode']) {
    if (!existing.has(column)) {
      db.exec(`ALTER TABLE memory_write_staging ADD COLUMN ${column} TEXT`)
    }
  }
}

export interface StagedWrite {
  id: number
  session_id: string
  source_event_seq: number
  content: string
  original_content: string | null
  author: string | null
  mode: string | null
  status: string
}

/** 待审内容入 staging，返回 stage id（⛔ 不写 memories） */
export function stageMemorySummary(db: DatabaseSync, input: MemoryWriteInput): number {
  const info = db
    .prepare(
      "INSERT INTO memory_write_staging(session_id, source_event_seq, content, original_content, author, mode, status) VALUES(?,?,?,?,?,?,'pending')",
    )
    .run(
      input.sessionId,
      input.sourceEventSeq,
      input.content,
      input.originalContent ?? input.content,
      input.author ?? null,
      input.mode ?? 'draft',
    ) as { lastInsertRowid: number | bigint }
  return Number(info.lastInsertRowid)
}

export function readStaged(db: DatabaseSync, stageId: number): StagedWrite | undefined {
  return db.prepare('SELECT id, session_id, source_event_seq, content, original_content, author, mode, status FROM memory_write_staging WHERE id = ?')
    .get(stageId) as StagedWrite | undefined
}

/**
 * 编辑通道（产品侧编辑器／测试装置调用）：**只改 content**，⛔ 不动 `original_content`。
 * 草稿原文是"审改了多少"的唯一基线，改掉它等于抹掉审计依据（Y-2）。
 */
export function updateStagedContent(db: DatabaseSync, stageId: number, content: string): boolean {
  const info = db.prepare("UPDATE memory_write_staging SET content = ? WHERE id = ? AND status = 'pending'")
    .run(content, stageId) as { changes: number | bigint }
  return Number(info.changes) === 1
}

/** 只允许改写仍为 pending 的行（已决定的 stage 不覆盖）；返回是否真的改了一行。 */
function markStagedDecided(db: DatabaseSync, stageId: number, status: string): boolean {
  const info = db.prepare("UPDATE memory_write_staging SET status = ?, decided_at = datetime('now','localtime') WHERE id = ? AND status = 'pending'")
    .run(status, stageId) as { changes: number | bigint }
  return Number(info.changes) === 1
}

/** 审批通道的最小结构面（只表决，⛔ 接口不携带内容） */
export interface ApprovalRequestLike {
  agent: unknown
  toolName: string
  callId: string
  reason: string
  signal?: AbortSignal
}
export type ApprovalRequestFn = (req: ApprovalRequestLike) => Promise<string>

export interface GateDecision {
  outcome: string
  writtenId: number | null
  usedContent: string | null
  /** 诊断用：审批调用抛错时的原文（⛔ 不参与写入判定） */
  error?: string
}

/**
 * 创建人审闸。`requestApproval` 必须把结果原样返回（四态或异常）；
 * ⚠️ 判「是否写入」一律读库（W 判据），⛔ 不以 outcome 推断写入。
 */
export function createMemoryWriteGate(db: DatabaseSync, requestApproval: ApprovalRequestFn, hooks: MemoryWriteHooks = {}) {
  return {
    /** 落库前后唯一 INSERT 调用点 —— 只在 allowed-once 分支执行 */
    async approveAndWrite(
      stageId: number,
      params: { agent: unknown; callId: string; signal?: AbortSignal },
    ): Promise<GateDecision> {
      const staged = readStaged(db, stageId)
      if (staged === undefined) {
        return { outcome: 'unavailable', writtenId: null, usedContent: null }
      }
      // 状态守卫（入口）：已决定（written／rejected／…）的 stage 再调 ⇒ 不表决、不写、不改状态
      if (staged.status !== 'pending') {
        return { outcome: 'unavailable', writtenId: null, usedContent: null, error: `stage not pending (status=${staged.status})` }
      }
      let outcome: string
      try {
        outcome = await requestApproval({
          agent: params.agent,
          toolName: 'memory_write',
          callId: params.callId,
          reason: `memory-write:${stageId}`,
          signal: params.signal,
        })
      } catch (error) {
        // 答者抛错／服务异常 ⇒ fail closed（不写）。
        // tier2-H（2026-12-22）：unavailable **不是终态**——staging 保持 pending，下一轮可重审（⛔ 不永久标 unavailable）。
        return { outcome: 'unavailable', writtenId: null, usedContent: null, error: String((error as Error)?.message ?? error).slice(0, 300) }
      }
      if (outcome !== 'allowed-once') {
        // tier2-H（2026-12-22）：unavailable（答者不在／超时／异常）保持 pending 可重审；rejected／cancelled 仍落终态。
        if (outcome !== 'unavailable') markStagedDecided(db, stageId, outcome)
        return { outcome, writtenId: null, usedContent: null }
      }
      // ⚠️ 批准后**重读** staging：审批等待期间可能被编辑 ⇒ 入库的是编辑后的版本（W-3）；
      //    也可能已被并发／重试决定 ⇒ 状态守卫（重读后）不写。
      const current = readStaged(db, stageId)
      if (current === undefined) {
        return { outcome: 'unavailable', writtenId: null, usedContent: null }
      }
      if (current.status !== 'pending') {
        return { outcome: 'unavailable', writtenId: null, usedContent: null, error: `stage not pending (status=${current.status})` }
      }
      // 事务：UPDATE（仅 pending、changes===1）＋ INSERT memories 同进同退；
      // 并发两次只有一个事务能改成 written，另一个 changes=0 ⇒ 回滚、不落行。
      let writtenId: number | null = null
      db.exec('BEGIN IMMEDIATE')
      try {
        const info = db.prepare("UPDATE memory_write_staging SET status = 'written', decided_at = datetime('now','localtime') WHERE id = ? AND status = 'pending'")
          .run(stageId) as { changes: number | bigint }
        if (Number(info.changes) === 1) {
          writtenId = insertMemoryRow(db, {
            sessionId: current.session_id,
            sourceEventSeq: current.source_event_seq,
            content: current.content,
          })
          db.exec('COMMIT')
        } else {
          db.exec('ROLLBACK')
        }
      } catch (error) {
        try { db.exec('ROLLBACK') } catch { /* 事务未开启或已回滚 */ }
        throw error
      }
      if (writtenId === null) {
        return { outcome: 'unavailable', writtenId: null, usedContent: null, error: 'stage no longer pending (concurrent decision)' }
      }
      hooks.afterInsert?.(writtenId, current.content)
      return { outcome, writtenId, usedContent: current.content }
    },
  }
}
