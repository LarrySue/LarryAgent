/**
 * DSH SDK 通道能力边界探针（DSH-2.3 交付块 5 数据源）。
 *
 * 跑一次完整 prompt，统计事件流（events）与通知流（notifications）的
 * 类型/方法分布——回答选型问题"该通信面的能力边界（能做/明显做不了什么）"。
 *
 * Usage:
 *   node scripts/dsh-probe-capability.mjs "<message>"
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded } from './embed-probe/probe-guard.mjs'

const REPO = resolve(import.meta.dirname, '..', '..')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')

/** a-1′（B1-c）：隔离 home = 顶层小文件拷贝 ＋ `node_modules` junction；⛔ 不碰真实 `~/.dsh` */
function ensureIsolatedHome() {
  const provided = process.env.DSH_HOME
  const dshHome = provided && provided.trim() !== '' ? provided : mkdtempSync(join(tmpdir(), 'dsh-capability-'))
  const profileDir = join(dshHome, 'profiles', 'sdk')
  if (!existsSync(join(profileDir, 'package.json'))) {
    mkdirSync(profileDir, { recursive: true })
    for (const entry of readdirSync(SRC_SDK, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue
      cpSync(join(SRC_SDK, entry.name), join(profileDir, entry.name), { recursive: true })
    }
    const srcModules = join(SRC_SDK, 'node_modules')
    if (existsSync(srcModules)) {
      symlinkSync(srcModules, join(profileDir, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir')
    }
  }
  return dshHome
}

const message = process.argv[2] ?? 'Reply with exactly: probe ok'

// B1-c：断言打在真正起 dsh 的那一刻
const dshHome = ensureIsolatedHome()
process.env.DSH_HOME = dshHome
const unguarded = markUnguarded({ label: 'dsh-probe-capability' })
if (unguarded.unguarded) console.error(unguarded.line)
assertDshHomeIsolated({ dshHome, cwd: process.cwd(), repoRoot: REPO })

const harness = new DeepSeekHarness({
  profile: 'sdk',
  provider: 'deepseek-official',
  // 2026-09-10 由 'deepseek-v4-flash' 更名（DeepSeek API 文档变更，老大指示统一）
  model: 'deepseek-flash',
  initializeTimeoutMs: 20_000,
})

try {
  const result = await harness.run(message)
  const eventTypes = new Map()
  for (const ev of result.events) {
    const key = ev.type ?? '(none)'
    eventTypes.set(key, (eventTypes.get(key) ?? 0) + 1)
  }
  const notifMethods = new Map()
  for (const n of result.notifications) {
    notifMethods.set(n.method, (notifMethods.get(n.method) ?? 0) + 1)
  }
  const out = {
    finalResponse: result.finalResponse,
    sessionId: result.sessionId,
    eventCount: result.events.length,
    eventTypeDistribution: Object.fromEntries(eventTypes),
    notificationCount: result.notifications.length,
    notificationMethodDistribution: Object.fromEntries(notifMethods),
  }
  process.stdout.write(`${JSON.stringify(out, null, 2)}\n`)
} finally {
  await harness.close()
}
