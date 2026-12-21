#!/usr/bin/env node
/**
 * P0② · 真实 dsh 装配面端到端验证（0 token）
 *
 * 目的：探针里的 fake ctx 只能验插件自己的监听器逻辑，不能证明
 * `ctx.on('system-prompt/assemble')` 这个 **全局** 监听器在真实 cordis 通道上会收到
 * scoped assembly。本脚本用实际 profile 副本 ＋ SDK 客户端跑一轮无 key 会话：
 *   - 预置 24 行（id=1 语义最相关、时间最早）＋ 已算好的向量；
 *   - prompt 作为 query；
 *   - 断言 system/message 帧与 context 面 synthetic 帧里出现「语义 top-」，
 *     且目标 id=1 的正文进入召回块。
 * ⛔ 无 key、0 token；临时 home，不碰真库。
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded } from './probe-guard.mjs'
import { TARGET, QUERY, UNRELATED } from '../../fixtures/corpus/adapters/trae/memory-samples.mjs'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')
const DEPLOYED = join(SRC_SDK, 'node_modules', '@larryagent', 'plugin-s4-memory')
const MODEL_ID = 'Xenova/bge-small-zh-v1.5'
const MODEL_DIR = 'D:/Code/_models'
const EVIDENCE = process.env.P02_EVIDENCE_DIR ?? 'D:/Code/_trae-evidence/p02-vector-recall'
const KEEP_HOME = (process.env.P02_KEEP_HOME ?? '0') === '1'

// 素材取自语料库锚点（经本侧适配层 adapters/trae/memory-samples.mjs，T3 纯映射）
const target = TARGET
const query = QUERY
const unrelated = UNRELATED
const contents = [target, ...unrelated]

const findings = []
const judge = (id, ok, detail) => {
  findings.push({ judge: id, ok, detail })
  console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} ${id}  ${detail}`)
}

mkdirSync(EVIDENCE, { recursive: true })
const home = mkdtempSync(join(tmpdir(), 'p02-dsh-'))
// a-1′（B1-c）：顶层小文件拷贝 ＋ `node_modules` junction，⛔ 不整拷 628 MB、⛔ 不碰源 profile
const profileDir = join(home, 'profiles', 'sdk')
mkdirSync(profileDir, { recursive: true })
for (const entry of readdirSync(SRC_SDK, { withFileTypes: true })) {
  if (entry.name === 'node_modules') continue
  cpSync(join(SRC_SDK, entry.name), join(profileDir, entry.name), { recursive: true })
}
const srcModules = join(SRC_SDK, 'node_modules')
if (existsSync(srcModules)) {
  symlinkSync(srcModules, join(profileDir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir')
}

const dbPath = join(home, 'memory.db')
const patchPath = join(home, 'profiles', 'sdk', 'cordis.patch.yml')
const patchText = readFileSync(patchPath, 'utf8')
const patched = patchText.replace(/dbPath:\s*'[^']*'/g, `dbPath: '${dbPath.replaceAll('\\', '/')}'`)
if (patched === patchText) {
  console.error('[P02-dsh] ❌ 前置：profile patch 里没找到 dbPath 可改')
  process.exit(2)
}
writeFileSync(patchPath, patched, 'utf8')

// 先算向量（父进程，部署件 embedding 模块；与插件同一预处理）
const embedding = await import(pathToFileURL(join(DEPLOYED, 'lib', 'embedding.js')))
const recall = await import(pathToFileURL(join(DEPLOYED, 'lib', 'recall.js')))
const embedder = embedding.createEmbedder({ modelId: MODEL_ID, cacheDir: MODEL_DIR })
const vectors = []
for (const content of contents) vectors.push(await embedder.encode(content))

const db = new DatabaseSync(dbPath)
try {
  db.exec(`CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    source_event_seq INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    embedding BLOB,
    kind TEXT NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS idx_memories_session_seq ON memories(session_id, source_event_seq);`)
  // ③.4 起召回只取 kind='memory' ⇒ 本臂种的 24 行是「长期记忆」夹具，不是流水。
  const insert = db.prepare("INSERT INTO memories(session_id, source_event_seq, content, embedding, kind) VALUES(?,?,?,?,'memory')")
  contents.forEach((content, i) => insert.run('seed-session', i + 1, content, recall.encodeVector(vectors[i])))
} finally {
  db.close()
}

const env = { ...process.env }
delete env.DEEPSEEK_API_KEY
env.CI = '1'

// B1-c：断言打在真正起 dsh 的那一刻
const unguarded = markUnguarded({ label: 'embed-probe/p02-dsh-integration' })
if (unguarded.unguarded) console.error(unguarded.line)
assertDshHomeIsolated({ dshHome: home, cwd: process.cwd(), repoRoot: REPO })

const harness = new DeepSeekHarness({
  profile: 'sdk',
  dshHome: home,
  env,
  provider: 'deepseek-official',
  model: 'deepseek-flash',
  initializeTimeoutMs: 60_000,
  requestTimeoutMs: 120_000,
})

let result
try {
  result = await harness.run(query)
} finally {
  try { await harness.close() } catch { /* 不掩盖主判定 */ }
}

const frameText = (type) => result.events
  .filter((e) => e.type === type)
  .map((e) => (e.data?.message?.content ?? []).map((b) => (b.type === 'text' ? b.text : '')).join(''))
  .join('\n')

const systemText = frameText('system/message')
const contextText = result.events
  // 0.1.5 `source.kind='plugin'` ／ 0.3.0 `'runtime-context'`：兼容两 kind
  .filter((e) => e.type === 'user/message' && (e.data?.source?.kind === 'plugin' || e.data?.source?.kind === 'runtime-context'))
  .map((e) => (e.data?.content ?? []).map((b) => (b.type === 'text' ? b.text : '')).join(''))
  .join('\n')

const evidence = {
  dbPath,
  prompt: query,
  targetId: 1,
  systemMessage: systemText,
  pluginContext: contextText,
  eventTypes: [...new Set(result.events.map((e) => e.type))],
}
writeFileSync(join(EVIDENCE, 'P4-dsh-integration.json'), `${JSON.stringify(evidence, null, 2)}\n`, 'utf8')

judge('P4-dsh-context-face-semantic', contextText.includes('语义 top-') && contextText.includes(target),
  `真实 dsh context 面（synthetic user/message）含「语义 top-」＋目标 id=1 正文（默认注入面）`)
const contextBlockCount = (contextText.match(/## LarryAgent 记忆召回/g) ?? []).length
judge('P4-dsh-single-block', contextBlockCount === 1,
  `context 面召回块标题出现 ${contextBlockCount} 次（替换而非追加）`)

if (!KEEP_HOME) rmSync(home, { recursive: true, force: true })
else console.log(`[P02-dsh] KEEP_HOME=1 ⇒ ${home}`)

const failed = findings.filter((f) => !f.ok).length
console.log(`\n[P02-dsh] ${findings.length} judgments, ${failed} FAIL`)
process.exit(failed ? 1 : 0)
