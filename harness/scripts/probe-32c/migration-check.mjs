#!/usr/bin/env node
/**
 * ③.2c · Y-1/Y-2/Y-3/Y-7 取证脚本（直接打函数，不起 dsh）
 *
 * 作用：造**旧表**（③.2b 那 7 列）验列级迁移真的生效；再验 staging 三字段语义
 * （`original_content` 不被编辑改动／`author` 有值）。
 * 目标库文件路径由 env `P32C_WRITE_LIB` 指定（默认源码 lib；Y-7 指向被短路的部署件）。
 *
 * 用法：node harness/scripts/probe-32c/migration-check.mjs
 * 退出码：0 全 PASS ／1 有 FAIL
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const LIB = process.env.P32C_WRITE_LIB ?? join(HARNESS, 'packages', 'plugin-s4-memory', 'lib', 'write.js')
const OUT = process.env.P32C_OUT ?? join(REPO, '_trae-evidence', 'probe-32c', 'migration')
mkdirSync(OUT, { recursive: true })
const write = await import(pathToFileURL(LIB).href)

const findings = []
const judge = (id, ok, detail) => {
  findings.push({ judge: id, ok, detail })
  console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} ${id}  ${detail}`)
}
const tmp = mkdtempSync(join(tmpdir(), 'p32c-migration-'))
const columnsOf = (db) => db.prepare('PRAGMA table_info(memory_write_staging)').all().map((c) => String(c.name))
const THREE = ['original_content', 'author', 'mode']

// Y-1a：旧表（7 列）→ ensureStagingTable → 三列必须出现
{
  const db = new DatabaseSync(join(tmp, 'old.db'))
  db.exec(`CREATE TABLE memory_write_staging (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    source_event_seq INTEGER NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    decided_at TEXT
  )`)
  const before = columnsOf(db)
  let error = null
  try { write.ensureStagingTable(db) } catch (e) { error = String(e?.message ?? e) }
  const after = columnsOf(db)
  judge('Y-1a-old-table-migration', error === null && THREE.every((c) => after.includes(c)),
    `旧表列=${JSON.stringify(before)}；迁移后=${JSON.stringify(after)}；error=${JSON.stringify(error)}`)
  // Y-1b：已含三列 → 再跑一次不得报错
  let idempotentError = null
  try { write.ensureStagingTable(db) } catch (e) { idempotentError = String(e?.message ?? e) }
  judge('Y-1b-idempotent', idempotentError === null && columnsOf(db).length === after.length,
    `二次执行 error=${JSON.stringify(idempotentError)}；列数=${columnsOf(db).length}`)

  // Y-2/Y-3：stage(A) → update(B) → content=B、original_content=A；author 有值
  const stageId = write.stageMemorySummary(db, {
    sessionId: 'p32c-y2',
    sourceEventSeq: 1,
    content: 'A句',
    originalContent: 'A句',
    author: 'probe-author',
    mode: 'draft',
  })
  const beforeUpdate = write.readStaged(db, stageId)
  write.updateStagedContent(db, stageId, 'B句')
  const afterUpdate = write.readStaged(db, stageId)
  judge('Y-2-original-immutable', afterUpdate.content === 'B句' && afterUpdate.original_content === 'A句',
    `stage 后 content=${JSON.stringify(beforeUpdate.content)} original=${JSON.stringify(beforeUpdate.original_content)}；update 后 content=${JSON.stringify(afterUpdate.content)} original=${JSON.stringify(afterUpdate.original_content)}`)
  judge('Y-3-author-recorded', typeof afterUpdate.author === 'string' && afterUpdate.author.length > 0,
    `author=${JSON.stringify(afterUpdate.author)} mode=${JSON.stringify(afterUpdate.mode)}`)
  db.close()
}

writeFileSync(join(OUT, 'migration-findings.json'), `${JSON.stringify({ lib: LIB, findings }, null, 2)}\n`)
console.log(`\n证据：${join(OUT, 'migration-findings.json')}`)
rmSync(tmp, { recursive: true, force: true })
process.exit(findings.every((f) => f.ok) ? 0 : 1)
