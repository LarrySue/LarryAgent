#!/usr/bin/env node
/**
 * DSH-4 ④.1 · 老 backend 长期记忆摘要 → DSH 侧（plugin-s4-memory 的 memories 表，kind='memory'）
 *
 * 口径正本：docs/dsh/dsh-migration.md:1451〈记忆迁移（④.1）口径〉；archive/roadmap-history.md〈DSH-4 · ④.1 记忆迁移 ＋ 召回等价性验收〉。
 *
 * 字段映射（唯一定义，改之前先看这里）：
 *   content          ← 源 `memories.content` 逐字（不 strip、不改写）
 *   created_at       ← 源 `memories.created_at` 原样（旧库 DEFAULT 是 UTC；迁移不改写原值）
 *   session_id       ← 固定哨兵 `legacy-backend`（不是 DSH 会话；召回 SQL `session_id <> 当前会话` 不会排除它）
 *   source_event_seq ← 源 `memories.id`（溯源用；摘要行不受 `UNIQUE ... WHERE kind='transcript'` 约束）
 *   kind             ← `memory`
 *   embedding        ← 迁移时用 DSH 侧同一 embedder（plugin lib/embedding.js：lowercase / CLS / L2 / 512）现算
 *   ⛔ 不迁 ③.3 三字段：is_active / source_role / last_hit_at（已删不迁／待裁）
 *
 * 边界：
 *   - 只读打开源库，⛔ 不删、不改源库（requirements P2「新增＋切换，不删不覆盖既有记忆原文件」）
 *   - ⛔ 不引 Chroma（本文件零 chromadb 引用）
 *   - 目标库若还是 B 案前的老 schema（无 kind / embedding），按与插件启动同口径先做表迁移：
 *     embedding 缺 → ALTER ADD COLUMN；kind 缺 → 有数据走表重建（原行全部记 'transcript'），空库直接重建；
 *     旧的整表唯一索引 → DROP 后建部分索引 `WHERE kind='transcript'`。
 *     （DDL 与 harness/packages/plugin-s4-memory/src/index.ts 的 MEMORIES_TABLE_SQL 同字面）
 *   - 幂等：以 (kind='memory' AND session_id='legacy-backend' AND source_event_seq=源 id) 认已迁行。
 *     重跑：内容同且有向量 ⇒ skip；内容同但无向量 ⇒ 补向量；内容不同 ⇒ 记冲突（⛔ 不覆盖，exit 1）。
 *
 * 用法：
 *   node harness/scripts/migrate-backend-memories.mjs --target <DSH 库路径>
 *        [--source <老 backend larry.db>] [--model-cache-dir D:/Code/_models] [--dry-run] [--json]
 *   默认：source = <repo>/backend/data/larry.db
 *         target = ${DSH_HOME:-~/.dsh}/larry-memory.db
 * 退出码：0 成功且校验一致 ／ 1 冲突或校验不过 ／ 2 前置缺失（源库缺表、模型缓存不完整等）
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const HERE = import.meta.dirname
const REPO = resolve(HERE, '..', '..')
const PLUGIN_LIB = join(REPO, 'harness', 'packages', 'plugin-s4-memory', 'lib')
const MODEL_ID = 'Xenova/bge-small-zh-v1.5'
const DEFAULT_MODEL_DIR = 'D:/Code/_models'

/** 迁移行的来源会话哨兵；不是任何真实 DSH 会话 id */
export const LEGACY_SESSION_ID = 'legacy-backend'

// 与 plugin-s4-memory/src/index.ts 的 MEMORIES_TABLE_SQL 同字面（B 案：kind NOT NULL 无 DEFAULT）
const MEMORIES_TABLE_SQL = `
    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      source_event_seq INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      embedding BLOB,
      kind TEXT NOT NULL
    );`

const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex')
/** 逐行指纹：`id|content` 的 sha256（与 P8 的 rowHash 同口径） */
export const rowHash = (id, content) => sha256(`${id}|${content}`)

function parseArgs(argv) {
  const out = {
    source: join(REPO, 'backend', 'data', 'larry.db'),
    target: join((process.env.DSH_HOME ?? '').trim() || join(homedir(), '.dsh'), 'larry-memory.db'),
    modelCacheDir: DEFAULT_MODEL_DIR,
    dryRun: false,
    json: false,
    help: false,
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--source') out.source = resolve(argv[++i] ?? '')
    else if (arg === '--target') out.target = resolve(argv[++i] ?? '')
    else if (arg === '--model-cache-dir') out.modelCacheDir = resolve(argv[++i] ?? '')
    else if (arg === '--dry-run') out.dryRun = true
    else if (arg === '--json') out.json = true
    else if (arg === '--help' || arg === '-h') out.help = true
    else {
      console.error(`[migrate-41] 未知参数：${arg}`)
      process.exit(2)
    }
  }
  return out
}

/** 目标库 schema 迁移（与插件启动同口径、幂等） */
function ensureTargetSchema(db) {
  db.exec(MEMORIES_TABLE_SQL)
  const columns = db.prepare('PRAGMA table_info(memories)').all()
  const names = new Set(columns.map((column) => String(column.name ?? '')))
  if (!names.has('embedding')) {
    db.exec('ALTER TABLE memories ADD COLUMN embedding BLOB')
  }
  if (!names.has('kind')) {
    const rowCount = Number(db.prepare('SELECT COUNT(*) AS n FROM memories').get().n)
    if (rowCount === 0) {
      db.exec('DROP TABLE memories')
      db.exec(MEMORIES_TABLE_SQL)
    } else {
      db.exec('BEGIN IMMEDIATE')
      try {
        db.exec(`
          CREATE TABLE memories_new (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            source_event_seq INTEGER NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
            embedding BLOB,
            kind TEXT NOT NULL
          );
          INSERT INTO memories_new (id, session_id, source_event_seq, content, created_at, embedding, kind)
            SELECT id, session_id, source_event_seq, content, created_at, embedding, 'transcript' FROM memories;
          DROP TABLE memories;
          ALTER TABLE memories_new RENAME TO memories;
        `)
        db.exec('COMMIT')
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    }
  }
  const existingIndex = db
    .prepare("SELECT sql FROM sqlite_master WHERE type='index' AND name='idx_memories_session_seq'")
    .get()
  if (existingIndex?.sql && !/WHERE\s+kind\s*=\s*'transcript'/i.test(existingIndex.sql)) {
    db.exec('DROP INDEX idx_memories_session_seq')
  }
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_memories_session_seq
      ON memories(session_id, source_event_seq) WHERE kind='transcript';
  `)
}

function readSource(sourcePath) {
  if (!existsSync(sourcePath)) {
    console.error(`[migrate-41] 前置缺失：源库不存在 ${sourcePath}`)
    process.exit(2)
  }
  const db = new DatabaseSync(sourcePath, { readOnly: true })
  try {
    const table = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='memories'")
      .get()
    if (!table) {
      console.error(`[migrate-41] 前置缺失：源库没有 memories 表（${sourcePath}）`)
      process.exit(2)
    }
    return db
      .prepare('SELECT id, content, created_at FROM memories ORDER BY id ASC')
      .all()
      .map((row) => ({
        id: Number(row.id),
        content: String(row.content),
        createdAt: String(row.created_at ?? ''),
      }))
  } finally {
    db.close()
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log('用法：node harness/scripts/migrate-backend-memories.mjs --target <DSH larry-memory.db> [--source <backend larry.db>] [--dry-run] [--json]')
    return 0
  }
  if (!existsSync(dirname(args.target))) {
    console.error(`[migrate-41] 前置缺失：目标目录不存在 ${dirname(args.target)}`)
    return 2
  }

  const sourceRows = readSource(args.source)

  /** 已迁行索引：source_event_seq → 行数组（dry-run 只读；老 schema 无 kind 列 ⇒ 视作空） */
  function readExisting(db) {
    const existing = new Map()
    for (const row of db
      .prepare("SELECT id, source_event_seq, content, embedding IS NOT NULL AS has_embedding FROM memories WHERE kind='memory' AND session_id=?")
      .all(LEGACY_SESSION_ID)) {
      const key = Number(row.source_event_seq)
      const list = existing.get(key) ?? []
      list.push({ id: Number(row.id), content: String(row.content), hasEmbedding: Number(row.has_embedding) === 1 })
      existing.set(key, list)
    }
    return existing
  }

  function buildPlan(existing) {
    const plan = { insert: [], skip: [], repair: [], conflicts: [] }
    for (const row of sourceRows) {
      const hits = existing.get(row.id) ?? []
      if (hits.length === 0) plan.insert.push(row)
      else if (hits.length > 1) plan.conflicts.push({ sourceId: row.id, reason: `duplicate legacy rows=${hits.length}` })
      else if (hits[0].content !== row.content) plan.conflicts.push({ sourceId: row.id, reason: 'content differs from existing migrated row' })
      else if (!hits[0].hasEmbedding) plan.repair.push({ ...row, targetRowId: hits[0].id })
      else plan.skip.push(row)
    }
    return plan
  }

  if (args.dryRun) {
    // ⛔ dry-run 不建文件、不改 schema、不写任何东西（target 不存在或老 schema 都按「无已迁行」算）
    let existing = new Map()
    if (existsSync(args.target)) {
      const ro = new DatabaseSync(args.target, { readOnly: true })
      try {
        const cols = ro.prepare('PRAGMA table_info(memories)').all().map((column) => String(column.name ?? ''))
        if (cols.includes('kind')) existing = readExisting(ro)
      } finally {
        ro.close()
      }
    }
    const plan = buildPlan(existing)
    const summary = {
      ok: plan.conflicts.length === 0,
      dryRun: true,
      source: args.source,
      target: args.target,
      sourceRows: sourceRows.length,
      wouldInsert: plan.insert.length,
      wouldSkip: plan.skip.length,
      wouldRepairEmbedding: plan.repair.length,
      conflicts: plan.conflicts,
    }
    console.log(`[migrate-41] DRY-RUN source=${summary.sourceRows} insert=${summary.wouldInsert} skip=${summary.wouldSkip} repair=${summary.wouldRepairEmbedding} conflicts=${summary.conflicts.length}`)
    if (args.json) console.log(JSON.stringify(summary))
    return summary.ok ? 0 : 1
  }

  const targetDb = new DatabaseSync(args.target)
  try {
    ensureTargetSchema(targetDb)
    const plan = buildPlan(readExisting(targetDb))

    let inserted = 0
    let repaired = 0
    const toEmbed = [...plan.insert, ...plan.repair]
    if (toEmbed.length > 0) {
      const embedding = await import(pathToFileURL(join(PLUGIN_LIB, 'embedding.js')).href)
      const recall = await import(pathToFileURL(join(PLUGIN_LIB, 'recall.js')).href)
      if (!embedding.isModelReady(args.modelCacheDir, MODEL_ID)) {
        console.error(`[migrate-41] 前置缺失：模型缓存不完整 ${args.modelCacheDir}（不得联网下载）`)
        return 2
      }
      const embedder = embedding.createEmbedder({ modelId: MODEL_ID, cacheDir: args.modelCacheDir })
      const vectors = []
      for (const row of toEmbed) vectors.push(recall.encodeVector(await embedder.encode(row.content)))

      targetDb.exec('BEGIN IMMEDIATE')
      try {
        const insertStmt = targetDb.prepare(
          "INSERT INTO memories(session_id, source_event_seq, content, created_at, embedding, kind) VALUES(?,?,?,?,?,'memory')",
        )
        const updateStmt = targetDb.prepare('UPDATE memories SET embedding = ? WHERE id = ?')
        for (let i = 0; i < plan.insert.length; i++) {
          const row = plan.insert[i]
          insertStmt.run(LEGACY_SESSION_ID, row.id, row.content, row.createdAt, vectors[i])
          inserted++
        }
        for (let i = 0; i < plan.repair.length; i++) {
          const row = plan.repair[i]
          updateStmt.run(vectors[plan.insert.length + i], row.targetRowId)
          repaired++
        }
        targetDb.exec('COMMIT')
      } catch (err) {
        targetDb.exec('ROLLBACK')
        throw err
      }
    }

    // 迁后校验：源每行 ↔ 目标 kind='memory' 行（source_event_seq=源 id），逐行 id|content sha 对比
    const migrated = targetDb
      .prepare("SELECT id, source_event_seq, content, embedding IS NOT NULL AS has_embedding FROM memories WHERE kind='memory' AND session_id=? ORDER BY source_event_seq ASC")
      .all(LEGACY_SESSION_ID)
      .map((row) => ({
        rowId: Number(row.id),
        sourceId: Number(row.source_event_seq),
        content: String(row.content),
        hasEmbedding: Number(row.has_embedding) === 1,
      }))
    const bySourceId = new Map(migrated.map((row) => [row.sourceId, row]))
    let shaMatched = 0
    let contentMatched = 0
    let embeddingMissing = 0
    for (const row of sourceRows) {
      const hit = bySourceId.get(row.id)
      if (!hit) continue
      if (hit.content === row.content) contentMatched++
      if (rowHash(hit.sourceId, hit.content) === rowHash(row.id, row.content)) shaMatched++
      if (!hit.hasEmbedding) embeddingMissing++
    }
    const transcriptRows = Number(
      targetDb.prepare("SELECT COUNT(*) AS n FROM memories WHERE kind='transcript'").get().n,
    )

    const ok =
      plan.conflicts.length === 0 &&
      migrated.length === sourceRows.length &&
      shaMatched === sourceRows.length &&
      contentMatched === sourceRows.length &&
      embeddingMissing === 0
    const summary = {
      ok,
      source: args.source,
      target: args.target,
      sourceRows: sourceRows.length,
      migrated: inserted,
      skippedExisting: plan.skip.length,
      repairedEmbedding: repaired,
      legacyRows: migrated.length,
      shaMatched,
      contentMatched,
      embeddingMissing,
      transcriptRows,
      conflicts: plan.conflicts,
    }
    console.log(
      `[migrate-41] source=${summary.sourceRows} migrated=${summary.migrated} skipped=${summary.skippedExisting} repaired=${summary.repairedEmbedding} legacyRows=${summary.legacyRows} shaMatched=${summary.shaMatched}/${summary.sourceRows} transcriptRows=${summary.transcriptRows} conflicts=${summary.conflicts.length} ok=${summary.ok}`,
    )
    if (args.json) console.log(JSON.stringify(summary))
    return ok ? 0 : 1
  } finally {
    targetDb.close()
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  main().then(
    (code) => process.exit(code),
    (err) => {
      console.error('[migrate-41] 迁移失败：', err?.stack ?? err)
      process.exit(1)
    },
  )
}
