/**
 * DSH prompt driver (SDK 通道复跑路径).
 *
 * Uses the official TS SDK (@deepseek-ai/dsh-sdk-client) to spawn the dsh
 * runtime (`--profile sdk`, stdio JSON-RPC), run one prompt, print the final
 * response, and shut down. This is the GUI-free reproducible path for
 * DSH-2.3: the Tauri client runs exactly this script under the hood.
 *
 * Env:
 *   DSH_HOME          Harness home (inherited by the spawned runtime)
 *   DEEPSEEK_API_KEY  model credential (passed through to the runtime)
 *
 * Usage:
 *   node scripts/dsh-prompt.mjs "your message"
 */
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { DeepSeekHarness } from '@deepseek-ai/dsh-sdk-client'
import { assertDshHomeIsolated, markUnguarded } from './embed-probe/probe-guard.mjs'

const REPO = resolve(import.meta.dirname, '..', '..')
const SRC_SDK = join(REPO, '.dsh-home', 'profiles', 'sdk')

/**
 * a-1′（B1-c）：为本次运行准备隔离 home。
 * 顶层小文件拷贝 ＋ `node_modules` 做 junction —— ⛔ 不碰真实 `~/.dsh`，也⛔ 不整目录拷 628 MB。
 * 未给 DSH_HOME 时自建临时 home（脚本仍可独立运行）。
 */
function ensureIsolatedHome() {
  const provided = process.env.DSH_HOME
  const dshHome = provided && provided.trim() !== '' ? provided : mkdtempSync(join(tmpdir(), 'dsh-prompt-'))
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

const message = process.argv[2]
if (!message) {
  console.error('usage: node scripts/dsh-prompt.mjs "<message>"')
  process.exit(2)
}

// B1-c：断言打在真正起 dsh 的那一刻（此刻 DSH_HOME/cwd 已定）
const dshHome = ensureIsolatedHome()
process.env.DSH_HOME = dshHome
const unguarded = markUnguarded({ label: 'dsh-prompt' })
if (unguarded.unguarded) console.error(unguarded.line)
assertDshHomeIsolated({ dshHome, cwd: process.cwd(), repoRoot: REPO })

const harness = new DeepSeekHarness({
  profile: 'sdk',
  provider: 'deepseek-official',
  // 2026-09-10 由 'deepseek-v4-flash' 更名（DeepSeek API 文档变更，老大指示统一）；
  model: 'deepseek-flash',
  initializeTimeoutMs: 20_000,
})

try {
  const result = await harness.run(message)
  process.stdout.write(`${result.finalResponse}\n`)
  process.stderr.write(`[dsh-prompt] session=${result.sessionId} events=${result.events.length} notifications=${result.notifications.length}\n`)
} finally {
  await harness.close()
}
