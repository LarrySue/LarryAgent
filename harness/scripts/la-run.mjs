#!/usr/bin/env node
/**
 * la-run —— 执行边界启动器（TODO · 执行边界 B1-a）
 *
 * 政策正本：`docs/ai-governance.md` §3.4。守卫实现：`embed-probe/probe-guard.mjs`（B1-b，沈知砚）。
 * ⛔ 本文件不碰守卫实现，只调 `createRepoGuard`。
 *
 * 一次做全（顺序不可调换）：
 *   1 建仓外执行根（默认 `D:\LA-runs\<task-id>`，一次一建，不复用）
 *   2 入口守卫快照
 *   3 注入 `LA_REPO_ROOT` / `PYTHONPATH=<仓根>/backend`
 *   4 以 `<根>\workspace` 为 cwd、`DSH_HOME=<根>\home` 起命令
 *   5 出口守卫判定
 *   6 红了 ⇒ kill 按执行根 → 根改名 `<根>.ABORT-<ts>`（⛔ 不删）→ 证据落盘
 *   7 回显五字段实际值 ＋ pwd -P
 *
 * 用法：
 *   node harness/scripts/la-run.mjs --task <id> --evidence <已登记证据目录> -- <命令> [参数...]
 *   harness/scripts/la-run.sh  ...        （bash 薄壳，同一份实现）
 *   harness/scripts/la-run.cmd ...        （cmd 薄壳，同一份实现）
 *   node harness/scripts/la-run.mjs --direct -- <命令>   # 直跑：打 UNGUARDED；⛔ 不是默认路径
 *
 * 选项：
 *   --task <id>        执行根名（同一 base 下不可重复；缺省 run-<时间>-<pid>）
 *   --base <dir>       执行根父目录（Windows 缺省 D:\LA-runs；其他平台必须显式给，启动器不猜）
 *   --repo-root <dir>  仓库读根（缺省取本文件所在仓的根）
 *   --evidence <dir>   产物落点：必须是已登记证据目录（见 exchange/asset-registry.md）；
 *                      ⛔ 不默认 <执行根>\evidence，缺了直接 fail
 *   --target <本机|WSL|CVM>  目标机（缺省 本机）
 *   --direct           直跑模式：不经执行根与守卫，打 UNGUARDED；仅显式绕过时用
 *   --json             结束时打印机器可读摘要
 *   -h, --help         帮助
 *
 * 退出码：子命令退出码（守卫绿时）｜2 用法错｜3 守卫变红已作废｜4 启动或守卫自身失败。
 */

import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { createRepoGuard, CONVENTION_TOP_LEVEL, CONVENTION_RELATIVE } from './embed-probe/probe-guard.mjs'

const NL = String.fromCharCode(10)
const IS_WIN = process.platform === 'win32'
const SCRIPT_DIR = import.meta.dirname
const DEFAULT_REPO = resolve(SCRIPT_DIR, '..', '..')
const DEFAULT_TARGET = '本机'
const TARGETS = new Set(['本机', 'WSL', 'CVM'])

class UsageError extends Error {}

// ── 通用小工具 ──────────────────────────────────────────────────────────────

function fail(message, code = 4) {
  process.stderr.write(`[la-run] ${message}${NL}`)
  process.exit(code)
}

/** 时间戳：用于缺省 task 名与 ABORT 后缀；不含冒号，Windows 文件名安全。 */
function tsTag(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-')
}

/**
 * 执行根名只允许 [A-Za-z0-9._-]；其余字符替换为 '-'。
 * ⚠️ 再剥掉首尾的 `.`／`-`：`.`／`..` 是父目录跳转（`--task ..` 会越出 base）。
 */
function sanitizeTaskId(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 80)
    .replace(/^[.-]+|[.-]+$/g, '')
}

function normPath(p) {
  const text = resolve(p)
  return IS_WIN ? text.toLowerCase() : text
}

function samePath(a, b) {
  return normPath(a) === normPath(b)
}

/**
 * 解析一个「可能还不存在」的路径：找到最近的已存在祖先做 realpath，再把剩余段接回去。
 * 用于在创建执行根之前判断它是否落在仓库内／祖先链是否干净。
 */
function canonicalTarget(p) {
  let current = resolve(p)
  const rest = []
  for (;;) {
    if (existsSync(current)) {
      let real
      try {
        real = realpathSync.native(current)
      } catch {
        real = current
      }
      return rest.length === 0 ? real : resolve(real, ...rest)
    }
    const parent = dirname(current)
    if (parent === current) return current
    rest.unshift(current.slice(parent.length).replace(/^[\\/]+/, ''))
    current = parent
  }
}

/** child 是否在 parent 之内（按 canonicalTarget ＋ 大小写归一）。 */
function isWithin(parent, child) {
  const p = normPath(parent)
  const c = normPath(child)
  return c === p || c.startsWith(p.endsWith('\\') || p.endsWith('/') ? p : p + (IS_WIN ? '\\' : '/'))
}

function assertOutsideRepo(target, repoRoot, what) {
  if (isWithin(repoRoot, target)) {
    throw new UsageError(`${what}落在仓库内：${target}（仓库读根 ${repoRoot}）——执行边界要求仓外`)
  }
}

/**
 * §3.4 硬约束 3：执行根的祖先链不得出现 `.git`／约定名文件（顶层名 ＋ 相对路径名）。
 * 只查已存在的祖先目录；根目录本体由入口守卫（③）扫描。
 */
function assertCleanAncestors(target) {
  const hits = []
  let current = dirname(resolve(target))
  for (;;) {
    if (existsSync(current)) {
      if (existsSync(join(current, '.git'))) hits.push(join(current, '.git'))
      for (const name of CONVENTION_TOP_LEVEL) {
        const full = join(current, name)
        if (existsSync(full)) hits.push(full)
      }
      for (const rel of CONVENTION_RELATIVE) {
        const full = join(current, ...rel.split('/'))
        if (existsSync(full)) hits.push(full)
      }
    }
    const parent = dirname(current)
    if (parent === current) break
    current = parent
  }
  if (hits.length > 0) {
    throw new UsageError(`执行根祖先链不干净（${hits.length} 项）：${hits.slice(0, 5).join('；')}`)
  }
}

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}${NL}`, 'utf8')
}

function appendLine(path, line) {
  appendFileSync(path, line.endsWith(NL) ? line : `${line}${NL}`, 'utf8')
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)
}

function renameWithRetry(from, to, attempts = 20) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      renameSync(from, to)
      return true
    } catch {
      sleepSync(100)
    }
  }
  return false
}

/**
 * 普通失败（子命令 exit≠0、守卫未红）时清执行根。
 * ⛔ 守卫变红走 `.ABORT-<ts>` 归档、永不调用本函数（现场必须保留）；
 * 清理失败只报数、⛔ 不改退出码（沿用 W-3 口径）。
 */
function cleanupExecRoot(root) {
  if (!existsSync(root)) return { ok: true, removed: 0, failed: 0, errors: [] }
  let entries = 0
  try {
    entries = readdirSync(root).length
  } catch (error) {
    return {
      ok: false,
      removed: 0,
      failed: 1,
      errors: [error instanceof Error ? error.message : String(error)],
    }
  }
  let lastError = null
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      rmSync(root, { recursive: true, force: true })
      lastError = null
      break
    } catch (error) {
      lastError = error
      sleepSync(100)
    }
  }
  if (lastError) {
    return {
      ok: false,
      removed: 0,
      failed: 1,
      errors: [lastError instanceof Error ? lastError.message : String(lastError)],
    }
  }
  return { ok: true, removed: entries + 1, failed: 0, errors: [] }
}

// ── 启动器自身参数 ──────────────────────────────────────────────────────────

function usage() {
  const text = `la-run —— 执行边界启动器（B1-a）

用法：
  node harness/scripts/la-run.mjs --task <id> --evidence <已登记证据目录> -- <命令> [参数...]
  harness/scripts/la-run.sh  ... | harness/scripts/la-run.cmd ...
  node harness/scripts/la-run.mjs --direct -- <命令>     # 直跑：打 UNGUARDED，仅显式绕过

选项：
  --task <id>        执行根名（同一 base 下不可重复；缺省 run-<时间>-<pid>）
  --base <dir>       执行根父目录（Windows 缺省 D:\\LA-runs；其他平台必须显式给）
  --repo-root <dir>  仓库读根（缺省取本启动器所在仓根）
  --evidence <dir>   产物落点（必须是已登记证据目录；⛔ 无默认值，缺了直接 fail）
  --target <值>      目标机：本机（缺省）／WSL／CVM
  --direct           直跑模式（不经执行根与守卫）
  --json             结束打印机器可读摘要
  -h, --help         本帮助

退出码：子命令退出码（守卫绿时）｜2 用法错｜3 守卫变红已作废｜4 启动或守卫自身失败。`
  process.stdout.write(`${text}${NL}`)
}

function parseArgs(argv) {
  const opts = {
    task: null,
    base: null,
    repoRoot: null,
    evidence: null,
    target: DEFAULT_TARGET,
    direct: false,
    json: false,
    command: [],
  }
  for (let i = 0; i < argv.length; i += 1) {
    let arg = argv[i]
    if (arg === '--') {
      opts.command = argv.slice(i + 1)
      break
    }
    let inline = null
    if (arg.startsWith('--') && arg.includes('=')) {
      const at = arg.indexOf('=')
      inline = arg.slice(at + 1)
      arg = arg.slice(0, at)
    }
    const take = () => {
      if (inline !== null) return inline
      i += 1
      if (i >= argv.length) throw new UsageError(`${arg} 缺参数值`)
      return argv[i]
    }
    switch (arg) {
      case '--task':
        opts.task = take()
        break
      case '--base':
        opts.base = take()
        break
      case '--repo-root':
        opts.repoRoot = take()
        break
      case '--evidence':
        opts.evidence = take()
        break
      case '--target':
        opts.target = take()
        break
      case '--direct':
        opts.direct = true
        break
      case '--json':
        opts.json = true
        break
      case '-h':
      case '--help':
        usage()
        process.exit(0)
      default:
        throw new UsageError(`未知选项：${arg}（命令须放在 -- 之后）`)
    }
  }
  if (opts.command.length === 0) throw new UsageError('缺命令：请在 -- 之后给要跑的命令')
  if (!TARGETS.has(opts.target)) throw new UsageError(`--target 只接受 本机／WSL／CVM，收到：${opts.target}`)
  return opts
}

// ── 进程启动与终止 ──────────────────────────────────────────────────────────

/** Windows 下 .cmd/.bat 必须过 shell；其余一律 spawn 原样传参（不丢引号）。 */
function spawnCommand(command, args, options) {
  if (IS_WIN && /\.(cmd|bat)$/i.test(command)) {
    const quote = (s) => (/[\s"]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s)
    const line = [command, ...args].map(quote).join(' ')
    return spawn(line, { ...options, shell: true })
  }
  return spawn(command, args, options)
}

/**
 * 红了按执行根终止：先杀已知子进程树；再尽力扫「命令行里含执行根」的遗留进程。
 * ⚠️ 诚实边界：Windows 无法可靠枚举进程 cwd；扫命令行只能覆盖带根路径的进程。
 */
function killByExecRoot(child, root) {
  const actions = []
  if (child && child.exitCode === null && child.signalCode === null && typeof child.pid === 'number') {
    if (IS_WIN) {
      const r = spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], {
        encoding: 'utf8',
        windowsHide: true,
      })
      actions.push({ how: 'taskkill /T /F', pid: child.pid, status: r.status })
    } else {
      try {
        process.kill(-child.pid, 'SIGKILL')
        actions.push({ how: 'kill(-pid)', pid: child.pid, status: 0 })
      } catch {
        try {
          child.kill('SIGKILL')
          actions.push({ how: 'child.kill', pid: child.pid, status: 0 })
        } catch {
          actions.push({ how: 'child.kill', pid: child.pid, status: null })
        }
      }
    }
  }
  if (IS_WIN) {
    // PowerShell 双引号字符串不认 JSON 转义 —— 这里必须用单引号字面量（单引号本身翻倍）。
    const quoted = `'${root.replace(/'/g, "''")}'`
    const script = [
      `$root = ${quoted}`,
      '$needle = $root.ToLower()',
      `$self = ${process.pid}`,
      `$parent = ${process.ppid}`,
      // ⚠️ 必须先排除 $PID（PowerShell 自身）——脚本文本里就含执行根，不排除会自杀。
      '$victims = Get-CimInstance Win32_Process | Where-Object {',
      '  $_.ProcessId -ne $PID -and $_.ProcessId -ne $self -and $_.ProcessId -ne $parent -and',
      '  $_.CommandLine -and $_.CommandLine.ToLower().Contains($needle)',
      '} | Select-Object -ExpandProperty ProcessId',
      'foreach ($p in $victims) {',
      '  try { Stop-Process -Id $p -Force -ErrorAction Stop; Write-Output "killed $p" } catch {}',
      '}',
      'exit 0',
    ].join(NL)
    const r = spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', script], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: 15000,
    })
    actions.push({
      how: 'powershell CommandLine contains root',
      status: r.status,
      output: (r.stdout ?? '').trim().slice(0, 2000),
    })
  }
  return actions
}

// ── 五字段回显 ──────────────────────────────────────────────────────────────

function printFiveFields(fields, pwdPath) {
  process.stdout.write(`[la-run] 五字段（实际值）：${NL}`)
  for (const [label, value] of fields) process.stdout.write(`  ${label}：${value}${NL}`)
  process.stdout.write(`  pwd -P：${pwdPath}${NL}`)
}

// ── 守卫绿/黄/红的展示口径 ──────────────────────────────────────────────────

function guardLevel(result) {
  // 前瞻兼容：WB 复验已要求守卫补 level；有合规值就直接用，没有就按 ok/yellow 派生。
  if (result && typeof result.level === 'string' && ['green', 'yellow', 'red'].includes(result.level)) {
    return result.level
  }
  if (!result || result.ok !== true) return 'red'
  if (Array.isArray(result.yellow) && result.yellow.length > 0) return 'yellow'
  return 'green'
}

function describeRed(result) {
  const red = Array.isArray(result?.red) ? result.red : []
  if (red.length === 0) {
    return [`[la-run] 守卫未通过：${result?.verifyError ?? 'ok=false（无法证明合规）'}`]
  }
  return red.slice(0, 30).map((item) => `  RED ${item.package} ${item.kind} ${item.canonical ?? item.path}`)
}

// ── 主流程：守卫模式 ────────────────────────────────────────────────────────

async function mainGuarded(opts) {
  if (!IS_WIN && !opts.base) {
    throw new UsageError('非 Windows 平台必须显式 --base（启动器不猜 WSL／CVM 路径，见 docs/test-env.md）')
  }
  const repoRoot = canonicalTarget(opts.repoRoot ?? DEFAULT_REPO)
  if (!existsSync(repoRoot) || !statSync(repoRoot).isDirectory()) {
    throw new UsageError(`仓库读根不存在或不是目录：${repoRoot}`)
  }
  const base = resolve(opts.base ?? 'D:\\LA-runs')
  const taskId = sanitizeTaskId(opts.task) || `run-${tsTag()}-${process.pid}`
  const root = resolve(base, taskId)
  const workspace = join(root, 'workspace')
  const home = join(root, 'home')
  // dsh 0.3.0 起 user-global 第二加载根 = `$DSH_AGENTS_HOME/AGENTS.md`（未设 ⇒ 回落真实 ~/.agents）
  // ⇒ 执行根内单给一个隔离目录并注入（Antigravity 2026-12-17 审出）
  const agentsHome = join(root, 'agents-home')

  assertOutsideRepo(root, repoRoot, '执行根')
  assertCleanAncestors(root)

  if (!opts.evidence) {
    throw new UsageError(
      '缺 --evidence：产物落点必须显式指定为已登记证据目录（docs/ai-governance.md §3.4；⛔ 不默认 <执行根>\\evidence）',
    )
  }
  const evidence = canonicalTarget(opts.evidence)
  if (!existsSync(evidence) || !statSync(evidence).isDirectory()) {
    throw new UsageError(`--evidence 不存在或不是目录：${evidence}（须为已登记证据目录）`)
  }
  assertOutsideRepo(evidence, repoRoot, '产物落点')

  if (existsSync(root)) {
    throw new UsageError(`执行根已存在：${root}（执行根一次一建、⛔ 不复用；换一个 --task）`)
  }

  mkdirSync(workspace, { recursive: true })
  mkdirSync(home, { recursive: true })
  mkdirSync(agentsHome, { recursive: true })

  const canonicalRepo = canonicalTarget(repoRoot)
  const canonicalWorkspace = canonicalTarget(workspace)
  const canonicalHome = canonicalTarget(home)
  const canonicalAgentsHome = canonicalTarget(agentsHome)
  const canonicalEvidence = canonicalTarget(evidence)
  const startedAt = new Date()

  const fields = [
    ['1 仓库读根', canonicalRepo],
    ['2 执行根 cwd', canonicalWorkspace],
    ['3 DSH_HOME', canonicalHome],
    ['4 产物落点', canonicalEvidence],
    ['5 目标机', opts.target],
  ]

  const consoleLog = join(canonicalEvidence, 'console.log')
  const metaPath = join(canonicalEvidence, 'meta.json')
  const entryGuardPath = join(canonicalEvidence, 'guard-entry.json')
  const exitGuardPath = join(canonicalEvidence, 'guard-exit.json')
  const eventsPath = join(canonicalEvidence, 'events.jsonl')

  // 入口守卫：把快照耗时算进「入口开销」，但⛔ 不含子命令运行时间。
  const entryStart = performance.now()
  let guard
  try {
    guard = createRepoGuard({
      repoRoot: canonicalRepo,
      execRoot: root,
      dshHome: home,
      label: `la-run:${taskId}`,
      yellowLog: join(canonicalEvidence, 'repo-guard-yellow.jsonl'),
    })
  } catch (error) {
    // 前置错误发生在建根之后 ⇒ 清掉空根（还不算一次运行，更不是安全事件）。
    const cleanup = cleanupExecRoot(root)
    const cleanupNote = cleanup.ok
      ? `已清理执行根（removed=${cleanup.removed}）`
      : `清理执行根失败（failed=${cleanup.failed}：${cleanup.errors.join('；')}）`
    throw new UsageError(
      `入口守卫创建失败：${error instanceof Error ? error.message : String(error)}；${cleanupNote}`,
    )
  }
  const entryMs = Math.round((performance.now() - entryStart) * 1000) / 1000

  writeJson(entryGuardPath, guard.before)
  writeJson(join(canonicalEvidence, 'five-fields.json'), Object.fromEntries(fields))

  process.stdout.write(`[la-run] GUARDED  task=${taskId}  entry_ms=${entryMs}${NL}`)
  printFiveFields(fields, realpathSync.native(canonicalWorkspace))

  const env = {
    ...process.env,
    LA_REPO_ROOT: canonicalRepo,
    PYTHONPATH: join(canonicalRepo, 'backend'),
    DSH_HOME: canonicalHome,
    DSH_AGENTS_HOME: canonicalAgentsHome,
    LA_RUN_ROOT: root,
    LA_RUN_TASK: taskId,
    LA_RUN_GUARDED: '1',
  }

  writeJson(metaPath, {
    task: taskId,
    command: opts.command,
    startedAt: startedAt.toISOString(),
    entryMs,
    fields: Object.fromEntries(fields),
    env: {
      LA_REPO_ROOT: env.LA_REPO_ROOT,
      PYTHONPATH: env.PYTHONPATH,
      DSH_HOME: env.DSH_HOME,
      DSH_AGENTS_HOME: env.DSH_AGENTS_HOME,
    },
  })

  process.stdout.write(`[la-run] RUN  ${opts.command.join(' ')}${NL}`)
  const child = spawnCommand(opts.command[0], opts.command.slice(1), {
    cwd: canonicalWorkspace,
    env,
    stdio: ['inherit', 'pipe', 'pipe'],
    windowsHide: true,
    detached: !IS_WIN,
  })
  child.stdout?.on('data', (chunk) => {
    process.stdout.write(chunk)
    appendFileSync(consoleLog, chunk)
  })
  child.stderr?.on('data', (chunk) => {
    process.stderr.write(chunk)
    appendFileSync(consoleLog, chunk)
  })

  const forward = (signal) => {
    try {
      child.kill(signal)
    } catch {
      /* 子进程已退出时忽略 */
    }
  }
  const onSigint = () => forward('SIGINT')
  const onSigterm = () => forward('SIGTERM')
  process.once('SIGINT', onSigint)
  process.once('SIGTERM', onSigterm)

  const closed = await new Promise((resolveClose) => {
    let settled = false
    const done = (value) => {
      if (settled) return
      settled = true
      resolveClose(value)
    }
    child.once('close', (code, signal) => done({ code, signal }))
    child.once('error', (error) => done({ error }))
  })

  process.removeListener('SIGINT', onSigint)
  process.removeListener('SIGTERM', onSigterm)

  // 出口守卫：在清理任何东西之前取判定。
  let result
  let verifyError = null
  try {
    result = guard.verify()
  } catch (error) {
    verifyError = error instanceof Error ? error.message : String(error)
    result = { ok: false, red: [], yellow: [], diffs: [`守卫 verify 抛错：${verifyError}`], verifyError }
  }
  const level = guardLevel(result)
  writeJson(exitGuardPath, { ...result, level, verifyError })

  const elapsedMs = Math.round((performance.now() - entryStart) * 1000) / 1000
  const childExit = closed.error ? null : closed.code

  if (closed.error) {
    process.stderr.write(`[la-run] 子命令启动失败：${closed.error.message}${NL}`)
  }
  process.stdout.write(
    `[la-run] GUARD ${level}  exit=${childExit ?? 'spawn-error'}  elapsed_ms=${elapsedMs}${NL}`,
  )
  if (level === 'yellow') {
    const yellow = Array.isArray(result.yellow) ? result.yellow : []
    process.stdout.write(
      `[la-run] 黄灯 ${yellow.length} 项（B1-b 口径：只快照、不阻断）：${NL}`,
    )
    for (const item of yellow.slice(0, 20)) process.stdout.write(`  YELLOW ${item.path}${NL}`)
  }

  if (!result.ok || verifyError) {
    for (const line of describeRed(result)) process.stderr.write(`${line}${NL}`)
    process.stderr.write(`[la-run] 守卫变红 ⇒ 作废本次执行：kill 按执行根 → 根改名归档（⛔ 不删）${NL}`)
    const killActions = killByExecRoot(child, root)
    const abortedRoot = `${root}.ABORT-${tsTag()}`
    const renamed = renameWithRetry(root, abortedRoot)
    const hits = (Array.isArray(result.red) ? result.red : []).map(
      (item) => `${item.package} ${item.kind} ${item.canonical ?? item.path}`,
    )
    appendLine(
      eventsPath,
      JSON.stringify({
        task: taskId,
        at: new Date().toISOString(),
        reason: verifyError ? `verify_error: ${verifyError}` : 'guard_red',
        hits: hits.slice(0, 50),
        action: '作废；执行根改名归档；durable 层复核待人工（启动器无法读会话日志）',
        kill: killActions,
        root,
        abortedRoot: renamed ? abortedRoot : null,
        evidence: canonicalEvidence,
      }),
    )
    writeJson(join(canonicalEvidence, 'abort.json'), {
      task: taskId,
      at: new Date().toISOString(),
      hits,
      kill: killActions,
      root,
      abortedRoot: renamed ? abortedRoot : null,
    })
    if (renamed) {
      process.stderr.write(`[la-run] 已归档：${abortedRoot}${NL}`)
    } else {
      process.stderr.write(`[la-run] ⚠️ 改名失败（进程占用？）——原根保留：${root}${NL}`)
    }
    process.stderr.write(`[la-run] 证据：${canonicalEvidence}${NL}`)
    process.exitCode = 3
    return
  }

  // 普通失败（guard 未红、子命令 exit≠0）⇒ 清执行根；成功（exit 0）才留容器。
  // ⛔ 守卫变红已在上面走 .ABORT 归档，绝不进这里。
  const childFailed = Boolean(closed.error) || childExit === null || childExit !== 0
  let cleanup = null
  if (childFailed) {
    cleanup = cleanupExecRoot(root)
    if (cleanup.ok) {
      process.stdout.write(
        `[la-run] 普通失败（exit=${childExit ?? 'spawn-error'}，守卫 ${level}）⇒ 执行根已清理：${root}（removed=${cleanup.removed}）${NL}`,
      )
    } else {
      process.stderr.write(
        `[la-run] ⚠️ 普通失败但执行根清理失败（退出码不变）：${root}（failed=${cleanup.failed}：${cleanup.errors.join('；')}）${NL}`,
      )
    }
  }
  process.stdout.write(`[la-run] 证据：${canonicalEvidence}${NL}`)
  if (opts.json) {
    process.stdout.write(
      `${JSON.stringify(
        {
          task: taskId,
          ok: true,
          level,
          entryMs,
          elapsedMs,
          childExit,
          root,
          rootCleaned: cleanup ? cleanup.ok : null,
          workspace: canonicalWorkspace,
          home: canonicalHome,
          evidence: canonicalEvidence,
          target: opts.target,
        },
        null,
        2,
      )}${NL}`,
    )
  }
  process.exitCode = closed.error ? 4 : (childExit ?? 1)
}

// ── 主流程：直跑模式（显式绕过） ────────────────────────────────────────────

async function mainDirect(opts) {
  process.stdout.write(
    `[la-run] UNGUARDED —— 直跑模式：未经执行根与守卫；仅 --direct 显式绕过时可用，⛔ 不得成为默认路径${NL}`,
  )
  process.stdout.write(`[la-run] 五字段（直跑不适用）：N/A${NL}`)
  const child = spawnCommand(opts.command[0], opts.command.slice(1), {
    stdio: 'inherit',
    windowsHide: true,
  })
  const closed = await new Promise((resolveClose) => {
    let settled = false
    const done = (value) => {
      if (settled) return
      settled = true
      resolveClose(value)
    }
    child.once('close', (code, signal) => done({ code, signal }))
    child.once('error', (error) => done({ error }))
  })
  if (closed.error) {
    fail(`子命令启动失败：${closed.error.message}`, 4)
    return
  }
  process.exitCode = closed.code ?? 1
}

// ── 入口 ────────────────────────────────────────────────────────────────────

async function main() {
  const argv = process.argv.slice(2)
  if (argv.length === 0) {
    usage()
    process.exit(2)
  }
  let opts
  try {
    opts = parseArgs(argv)
  } catch (error) {
    if (error instanceof UsageError) {
      process.stderr.write(`[la-run] ${error.message}${NL}`)
      usage()
      process.exit(2)
    }
    throw error
  }
  try {
    if (opts.direct) await mainDirect(opts)
    else await mainGuarded(opts)
  } catch (error) {
    if (error instanceof UsageError) {
      fail(error.message, 2)
    }
    fail(`启动器内部错误：${error instanceof Error ? error.stack ?? error.message : String(error)}`, 4)
  }
}

await main()
