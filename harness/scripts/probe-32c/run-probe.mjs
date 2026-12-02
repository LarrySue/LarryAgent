#!/usr/bin/env node
/**
 * ③.2c 起草端验收驱动（Y-4 / Y-5 / Y-6；Y-1/2/3/7 在 migration-check.mjs）
 *
 * 链路：真 dsh（SDK）＋ 真 turn → 消息数达阈值触发 → subagent 起草 → staging（original/author/mode）
 *      → 人审闸（编辑答者把 content 改成 B句）→ 写入 ⇒ 库里是 B句，staging.original_content 是草稿原文。
 * 负证：阈值未达 ⇒ staging 零新增（证明不是"每轮都生成"）。
 *
 * 用法：node harness/scripts/probe-32c/run-probe.mjs [--cases=chain,below]
 * 凭据：外部注入 DEEPSEEK_API_KEY（⛔ 本文件不读不打印）。
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { zstdDecompressSync } from 'node:zlib'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, createHomeGuard, markUnguarded } from '../embed-probe/probe-guard.mjs'
import { buildDraftPrompt } from '../../packages/plugin-s4-memory/lib/index.js'
import { LLM_P1, LLM_P2 } from '../../fixtures/corpus/adapters/trae/memory-samples.mjs'

const HERE = import.meta.dirname
const HARNESS = resolve(HERE, '..', '..')
const REPO = resolve(HARNESS, '..')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')
const EDIT_ANSWERER_SRC = join(HARNESS, 'scripts', 'probe-32b', 'edit-answerer')
const ANSWERER_SRC = join(HARNESS, 'packages', 'plugin-approval-answerer')
const STAMP = new Date().toISOString().replace(/[:.]/g, '-')
// 产物落点必须在仓外已登记目录（B1-c 验收）：仓父目录下的 _trae-evidence（EX-02）
const EVIDENCE = process.env.P32C_EVIDENCE ?? join(resolve(REPO, '..'), '_trae-evidence', 'probe-32c', STAMP)
const TEMP_ROOT = mkdtempSync(join(tmpdir(), 'probe-32c-'))
const guard = createHomeGuard({ root: join(homedir(), '.dsh') })

mkdirSync(EVIDENCE, { recursive: true })
const requested = process.argv.find((a) => a.startsWith('--cases='))?.slice('--cases='.length)
const CASE_SET = requested ? new Set(requested.split(',')) : null

for (const [label, p] of [['src-sdk', SRC_SDK], ['edit-answerer', EDIT_ANSWERER_SRC], ['answerer', ANSWERER_SRC]]) {
  if (!existsSync(p)) {
    console.error(`[p32c] ❌ 前置缺失：${label}（${p}）`)
    process.exit(2)
  }
}
if (!readFileSync(join(SRC_SDK, 'node_modules', '@larryagent', 'plugin-s4-memory', 'lib', 'write.js'), 'utf8').includes('original_content')) {
  console.error('[p32c] ❌ 部署件未同步：deployed write.js 无 original_content')
  process.exit(2)
}

// 素材取自语料库锚点（经本侧适配层 adapters/trae/memory-samples.mjs，T3 纯映射）
const CASES = [
  { name: 'chain', threshold: 3, edited: 'B句', edit: true, waitStagingAfter: 2, prompts: [LLM_P1, LLM_P2, '继续。'] },
  { name: 'below', threshold: 6, edit: false, prompts: [LLM_P1, LLM_P2] },
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitStaging(dbPath, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const db = new DatabaseSync(dbPath, { readOnly: true })
      try {
        const rows = db.prepare('SELECT COUNT(*) AS n FROM memory_write_staging').get()
        if (Number(rows.n) > 0) return true
      } finally { db.close() }
    } catch { /* 库未就绪 */ }
    await sleep(500)
  }
  return false
}

function readWriteState(dbPath) {
  try {
    const db = new DatabaseSync(dbPath, { readOnly: true })
    try {
      const written = Number(db.prepare("SELECT COUNT(*) AS n FROM memories WHERE kind='memory'").get().n)
      const pending = Number(db.prepare("SELECT COUNT(*) AS n FROM memory_write_staging WHERE status='pending'").get().n)
      const staged = Number(db.prepare('SELECT COUNT(*) AS n FROM memory_write_staging').get().n)
      return { written, pending, staged }
    } finally { db.close() }
  } catch { return { written: 0, pending: 0, staged: 0 } }
}

function readSessionPromptText(home, rootSessionId) {
  const sessionsRoot = join(home, 'sessions')
  if (!existsSync(sessionsRoot)) return null
  const walk = (dir) => readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
  for (const file of walk(sessionsRoot)) {
    if (!file.endsWith('.zstd')) continue
    try {
      const text = zstdDecompressSync(readFileSync(file)).toString('utf8')
      const events = text.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line))
      const header = events.find((e) => e.type === 'session')
      if (header?.origin !== 'subagent' || String(header?.parentSession ?? '') === String(rootSessionId)) continue
      const userEvent = events.find((e) => e.type === 'user/message')
      const blocks = userEvent?.data?.content ?? []
      return blocks.filter((b) => b?.type === 'text').map((b) => b.text).join('')
    } catch { /* 坏档跳过 */ }
  }
  return null
}

async function runCase(c) {
  const out = join(EVIDENCE, c.name)
  mkdirSync(out, { recursive: true })
  const home = mkdtempSync(join(TEMP_ROOT, `${c.name}-`))
  mkdirSync(join(home, 'profiles'), { recursive: true })
  cpSync(SRC_SDK, join(home, 'profiles', 'sdk'), { recursive: true })
  rmSync(join(home, 'profiles', 'sdk', 'node_modules', '.modules.yaml'), { force: true })
  const modulesDir = join(home, 'profiles', 'sdk', 'node_modules', '@larryagent')
  if (c.edit) cpSync(EDIT_ANSWERER_SRC, join(modulesDir, 'plugin-32b-edit-answerer'), { recursive: true })
  else cpSync(ANSWERER_SRC, join(modulesDir, 'plugin-approval-answerer'), { recursive: true })

  const dbPath = join(home, 'larry-memory.db')
  const patch = join(out, 'probe.patch.yml')
  const answererRow = c.edit
    ? `    - id: probe-32c-edit-answerer\n      name: '@larryagent/plugin-32b-edit-answerer'\n      config:\n        dbPath: ${JSON.stringify(dbPath)}\n        editedContent: ${JSON.stringify(c.edited)}\n`
    : `    - id: probe-32c-answerer\n      name: '@larryagent/plugin-approval-answerer'\n      config:\n        policy: approve\n        activateMarker: ${JSON.stringify(join(out, 'answerer.log'))}\n`
  writeFileSync(patch, [
    '# ③.2c 验收层（驱动生成）：覆写既有 larry-s4-memory 行配置 ＋ 插入答者',
    '- id: larry-s4-memory',
    '  config:',
    '    dbPath: ${DSH_HOME}/larry-memory.db',
    `    draftThreshold: ${c.threshold}`,
    '    draftAuthor: probe-author',
    `    degradedLogPath: ${JSON.stringify(join(out, 'degraded.log'))}`,
    '    injectContext: false',
    '    injectSection: false',
    '- insert:',
    answererRow.trimEnd(),
    '',
  ].join('\n'))

  process.env.DSH_HOME = home
  process.env.DSH_TELEMETRY_DISABLED = '1'
  // 🔴 会话 cwd 必须显式指向**临时目录**：默认 process cwd 会让 agent 把文件写进仓库根
  //    （2026-11-04 实测事故：模型在仓库根写出了 `AGENTS.md`）。
  const workspace = join(home, 'workspace')
  mkdirSync(workspace, { recursive: true })
  const runInfo = { case: c.name, home, dbPath, patch, prompts: c.prompts, errors: [], rootSessions: [], workspace }
  let harness = null
  try {
    // B1-c：断言打在「真正起 dsh 的那一刻」（此刻 DSH_HOME/cwd 已定），直跑另打 UNGUARDED
    const unguarded = markUnguarded({ label: `probe-32c/${c.name}` })
    if (unguarded.unguarded) console.error(unguarded.line)
    assertDshHomeIsolated({ dshHome: process.env.DSH_HOME, cwd: workspace, repoRoot: REPO })
    harness = new DeepSeekHarness({ profile: 'sdk', patches: [patch], provider: 'deepseek-official', model: 'deepseek-flash', initializeTimeoutMs: 20_000, cwd: workspace, processCwd: workspace })
    let sessionId = undefined
    let promptIndex = 0
    for (const prompt of c.prompts) {
      promptIndex += 1
      const result = await harness.run(prompt, sessionId === undefined ? {} : { sessionId })
      sessionId = result.sessionId ?? sessionId
      runInfo.rootSessions.push(result.sessionId ?? null)
      if (c.waitStagingAfter === promptIndex) {
        runInfo.stagedBeforeNextTurn = await waitStaging(dbPath, 90_000)
      }
    }
    // 自适应补轮：若草稿仍在 pending（说明它在最后一轮之后才落），再发一条用户消息触发审批
    if (c.edit) {
      for (let extra = 0; extra < 3; extra += 1) {
        const state = readWriteState(dbPath)
        if (state.written > 0) break
        if (state.staged === 0) break
        const result = await harness.run('继续。', { sessionId })
        sessionId = result.sessionId ?? sessionId
        await sleep(1500)
      }
    }
    // 等起草链落库（最多 60s）
    const deadline = Date.now() + 60_000
    while (Date.now() < deadline) {
      try {
        const db = new DatabaseSync(dbPath, { readOnly: true })
        try {
          const row = db.prepare("SELECT COUNT(*) AS n FROM memories WHERE kind='memory'").get()
          if (Number(row.n) > 0) break
        } finally { db.close() }
      } catch { /* 库还没建好 */ }
      await sleep(500)
    }
    await sleep(1000)
  } catch (error) {
    runInfo.errors.push({ name: error?.name ?? null, message: String(error?.message ?? error).slice(0, 300) })
  } finally {
    try { await harness?.close() } catch { /* 关闭失败不影响读数 */ }
  }

  let memories = []
  let staging = []
  try {
    const db = new DatabaseSync(dbPath, { readOnly: true })
    try {
      memories = db.prepare("SELECT id, session_id, content, kind FROM memories WHERE kind='memory' ORDER BY id").all()
      staging = db.prepare('SELECT id, session_id, content, original_content, author, mode, status FROM memory_write_staging ORDER BY id').all()
    } finally { db.close() }
  } catch (error) {
    runInfo.readError = String(error?.message ?? error).slice(0, 200)
  }
  runInfo.childPrompt = readSessionPromptText(home, runInfo.rootSessions[0])
  // Y-4 的 prompt 原文：== 产品同一导出函数复算（真实用户消息输入；助手轮文本仅存在于会话日志）
  runInfo.draftPrompt = buildDraftPrompt(c.prompts.map((p) => ({ role: '用户', text: p })), 20)
  const degradedPath = join(out, 'degraded.log')
  if (existsSync(degradedPath)) {
    runInfo.degradedTail = readFileSync(degradedPath, 'utf8').split('\n').slice(-8)
  }
  const reading = { case: c.name, run: runInfo, memoryRows: memories, stagingRows: staging }
  writeFileSync(join(out, 'reading.json'), `${JSON.stringify(reading, null, 2)}\n`)
  return reading
}

const results = []
for (const c of CASES) {
  if (CASE_SET !== null && !CASE_SET.has(c.name)) continue
  console.log(`[p32c] ── case ${c.name} ──`)
  results.push(await runCase(c))
}

const findings = []
const judge = (id, ok, detail) => {
  findings.push({ judge: id, ok, detail })
  console.log(`${(ok ? 'PASS' : 'FAIL').padEnd(5)} ${id}  ${detail}`)
}
const byCase = Object.fromEntries(results.map((r) => [r.case, r]))

if (byCase.chain) {
  const r = byCase.chain
  const staged = r.stagingRows[0]
  const written = r.memoryRows[0]
  judge('Y-5-chain', written !== undefined && written.content === 'B句' && staged !== undefined && staged.status === 'written'
    && typeof staged.original_content === 'string' && staged.original_content.length > 0 && staged.original_content !== 'B句',
    `入库 content=${JSON.stringify(written?.content ?? null)}；staging content=${JSON.stringify(staged?.content ?? null)} original_content=${JSON.stringify(staged?.original_content ?? null)} status=${JSON.stringify(staged?.status ?? null)}`)
  judge('Y-3-live-author', typeof staged?.author === 'string' && staged.author.length > 0,
    `staging.author=${JSON.stringify(staged?.author ?? null)} mode=${JSON.stringify(staged?.mode ?? null)}`)
  const prompt = r.run.draftPrompt
  judge('Y-4-prompt-pickable', typeof prompt === 'string' && prompt.includes('为什么值得记') && prompt.includes('可挑错'),
    `prompt 长度=${prompt?.length ?? 0}；含"可挑错"=${prompt?.includes('可挑错') ?? false}；含"为什么值得记"=${prompt?.includes('为什么值得记') ?? false}`)
  judge('Y-4-draft-real', typeof staged?.original_content === 'string' && staged.original_content.length > 0,
    `草稿原文长度=${staged?.original_content?.length ?? 0}（原文落 reading.json）`)
  judge('Y-6-positive', r.stagingRows.length === 1, `阈值=3、三轮共 6 条消息 ⇒ staging 行数=${r.stagingRows.length}（期望 1，只生成一次）`)
}
if (byCase.below) {
  const r = byCase.below
  judge('Y-6-negative', r.stagingRows.length === 0 && r.memoryRows.length === 0,
    `阈值=6、两轮共 4 条消息（未达） ⇒ staging 行数=${r.stagingRows.length}（期望 0）、memories=${r.memoryRows.length}（期望 0）`)
}

const guardResult = guard.verify()
writeFileSync(join(EVIDENCE, 'guard-real-home.json'), `${JSON.stringify(guardResult, null, 2)}\n`)
judge('guard-real-home-untouched', guardResult.ok, `真实 home=${guardResult.root}；一致=${guardResult.ok}；差异=${JSON.stringify(guardResult.diffs)}`)

writeFileSync(join(EVIDENCE, 'summary.json'), `${JSON.stringify({ when: new Date().toISOString(), findings, evidence: EVIDENCE }, null, 2)}\n`)
console.log(`\n证据：${EVIDENCE}`)
process.exit(findings.every((f) => f.ok) ? 0 : 1)
