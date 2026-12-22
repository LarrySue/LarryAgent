#!/usr/bin/env node
/**
 * 探针守卫（两类守卫 ＋ 一个构造器，全部并入本文件）
 *
 * | 导出 | 职责 |
 * |---|---|
 * | `createHomeGuard()` | **检测**：真实 home 的入口快照 / 出口比对（只读，不写不删） |
 * | `createRepoGuard()` | **检测**：仓库根四面包（仓根/祖先链、未跟踪 .md、执行根/DSH_HOME、私有目录） |
 * | `makeIsolatedTree()` | **构造**：造隔离树（`root`／`home`／`repo`／`workspace` ＋ 各层 `AGENTS.md` ＋ 可选 `.git` marker） |
 * | `assertDshHomeIsolated()` | **断言**：起 dsh 前的三条硬断言，不满足即 throw（B1-c） |
 * | `markUnguarded()` | **标记**：未走 `la-run` 时返回 `UNGUARDED` 行（不阻断，B1-c） |
 *
 * ⛔ 构造不代表合规、检测不代造树 —— 两条互不替代；也⛔ 不另起第二套 snapshot/diff。
 *
 * ── home 守卫 ────────────────────────────────────────────────────────────
 * 由来：p3holes-a 的 A-2 臂「不设 DSH_HOME ⇒ 落默认 home」把库真写进了
 * C:/Users/SuLarry/.dsh（11-01、11-03 各污染一轮）。A-2 改假 home 只治这一次；
 * 本模块是兜底层：探针入口记指纹、出口再取一次，任何臂想偷偷写真实 home 就变红。
 *
 * 用法：
 *   const guard = createHomeGuard({ root: REAL_HOME_ROOT })   // 入口，env 未改动之前
 *   ...探针主体...
 *   const result = guard.verify()                             // 出口，清理临时目录之前
 *   if (!result.ok) { 打印 result.diffs; process.exit(非零) }
 *
 * ⚠️ `root` 必填（不传即抛错，⛔ 无默认值），且必须在改动 USERPROFILE／HOME 之前算好：
 *    守卫要盯的是「真实 home」，而 os.homedir() 会被假 home 改掉；
 *    若在这里给默认值，忘传的新探针会盯着假 home 报全绿——瞄错靶还不报错。
 * ⚠️ 指纹必须能表达「不存在」：状态是三态 absent | present(size+mtime+sha256)，
 *    文件缺失不是「没法测」，而是一种必须保持的状态。
 *
 * ── repo 守卫（B1-b） ────────────────────────────────────────────────────
 * 用法：
 *   const guard = createRepoGuard({ repoRoot: REPO, execRoot: process.cwd(), dshHome })
 *   ...探针主体（⚠️ 出口 verify 必须在清理临时目录之前）...
 *   const r = guard.verify()
 *   if (r.level === 'red') { 打印 r.red; 作废会话（kill 执行根、改名 <根>.ABORT-<ts>、证据转存） }
 *
 * `verify()` 返回 `{ ok, level, red, yellow, diffs, ... }`：`level` 三值 `green`/`yellow`/`red`，
 * **红压黄**；`ok` 只在无红时为 true（黄灯只快照、不阻断，与派发验收 #3 一致）。
 *
 * 四面包：
 *   ① 仓根 ＋ 祖先链上的约定名文件/相对路径 ⇒ 红
 *   ② 仓根「未跟踪＋未被忽略」的顶层 `.md`/`.mdc`：约定名 ⇒ 红；非约定名 ⇒ 黄灯＋快照（⛔ 不阻断）
 *   ③ 执行根 ／ `DSH_HOME` 内部的约定名 ⇒ 红
 *   ④ 私有目录（`.claude`/`.trae`/`.zcode`/`.qoder` 等）出现在**执行上下文路径**上，
 *      或出现在仓外的执行根/DSH_HOME 顶层 ⇒ 红
 *      ⚠️ 仓根顶层的私有目录是各家正当工作区（本仓 `.claude` `.trae` … 均在用），**豁免**；
 *         用户 home 下的 `~/.claude` 属用户级加载面，本守卫**不覆盖**（诚实边界，见派发 §8）。
 *
 * 判定：一律 realpath ＋ 大小写归一（Windows 下 `D:\X` 与 `d:/x` 同一处；junction/symlink 解析到真身）。
 * 入口已存在的违规也会计红（标记 `preexisting`）—— 守卫拦不住「跑前已脏」，
 * 但也不会替你掩盖；`diffs` 只列入口→出口**新增**的红项。
 * 黄灯若给 `yellowLog`，出口按行追加 JSONL（谁/哪个文件/何时）。
 *
 * ⚠️ 新探针须自带 home 守卫（派发 H-4/H-6 口径）；本轮接入示范见 `p3holes-a-probe.mjs`。
 *
 * 负证（不碰真实 home、不碰真仓根，全部在临时目录）：
 *   node probe-guard.mjs --negtest
 *   期望：home 对照绿 ＋ 两处污染红；repo 对照绿 ＋ 四面包各一红 ＋ 黄灯不阻断 ＋ junction 仍红；
 *         退出码 1（守卫如预期变红）。
 */

import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

const NL = String.fromCharCode(10)
const IS_WIN = process.platform === 'win32'
const normalizeName = (name) => (IS_WIN ? name.toLowerCase() : name)

/** 默认盯防文件（相对 root）；其他探针可传自己的 watchFiles */
export const DEFAULT_WATCHED = ['larry-memory.db', join('sessions', 'archive-manifest.jsonl')]

/**
 * 约定名清单（🔴 非穷举 —— 只收录「工具会当项目级指令自动加载」的名字）。
 * 与 `backend/tests/test_repo_hygiene.py` 的 CONVENTION_TOP_LEVEL 同口径。
 */
export const CONVENTION_TOP_LEVEL = Object.freeze([
  'AGENTS.md',
  'AGENT.md',
  // Antigravity 2026-12-17 审：DSH 0.3.0 本地覆盖候选含 AGENTS.local.md，旧表漏了它
  'AGENTS.local.md',
  'CLAUDE.md',
  'CLAUDE.local.md',
  'GEMINI.md',
  'QWEN.md',
  '.cursorrules',
  '.windsurfrules',
  '.aider.conf.yml',
  '.aiderignore',
])

/** 相对路径级约定名（在子目录但同样作用于整个项目） */
export const CONVENTION_RELATIVE = Object.freeze([
  '.cursor/rules',
  '.github/copilot-instructions.md',
  // Antigravity 2026-12-17 审：其原生平台会在项目内从 cwd 向上到 .git 根自动发现这几个目录
  '.agents',
  '.agent',
  '_agents',
  '_agent',
])

/** 各家 AI 的私有工作目录（仓根顶层豁免；出现在执行上下文路径上则红） */
export const PRIVATE_DIRS = Object.freeze([
  '.claude',
  '.trae',
  '.zcode',
  '.qoder',
  '.workbuddy',
  '.codebuddy',
  '.cursor',
])

const CONVENTION_SET = new Set(CONVENTION_TOP_LEVEL.map(normalizeName))
const PRIVATE_SET = new Set(PRIVATE_DIRS.map(normalizeName))
const GUARDED_SUFFIXES = ['.md', '.mdc']
// 子目录深扫时跳过的重目录（第三方 / 史料 / 构建产物）；点目录另由 walk 跳过
const DEEP_SKIP_DIRS = new Set([
  'node_modules',
  '__pycache__',
  'target',
  'dist',
  'build',
  '.venv',
  'ref',
  'archive',
  '_trae-evidence',
  '.git',
])

function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

/**
 * 单个路径的指纹，三态：absent（不存在）| dir（目录）| present（文件：size+mtime+sha256）
 */
export function fingerprintPath(path) {
  if (!existsSync(path)) return { path, state: 'absent' }
  const stat = statSync(path)
  if (!stat.isFile()) return { path, state: 'dir', mtimeMs: stat.mtimeMs }
  return {
    path,
    state: 'present',
    size: stat.size,
    mtimeMs: stat.mtimeMs,
    mtime: stat.mtime.toISOString(),
    sha256: sha256File(path),
  }
}

/** root 的一份完整指纹：根自身状态 ＋ 顶层项清单 ＋ 逐个盯防文件指纹 */
export function snapshotHome(root, watchFiles = DEFAULT_WATCHED) {
  const rootExists = existsSync(root)
  return {
    root,
    state: rootExists ? 'present' : 'absent',
    topLevel: rootExists ? readdirSync(root).sort() : null,
    watched: watchFiles.map((rel) => fingerprintPath(join(root, rel))),
    takenAt: new Date().toISOString(),
  }
}

function describe(fp) {
  if (fp.state === 'absent') return '不存在'
  if (fp.state === 'dir') return '目录'
  return `存在 len=${fp.size} mtime=${fp.mtime} sha256=${fp.sha256}`
}

/** 两份指针对比 → 差异明细数组（空数组＝零变化） */
export function diffSnapshots(before, after) {
  const diffs = []
  if (before.state !== after.state) {
    diffs.push(`根 ${before.root}：${before.state} → ${after.state}`)
  }
  if (before.topLevel !== null && after.topLevel !== null) {
    for (const name of after.topLevel) {
      if (!before.topLevel.includes(name)) diffs.push(`顶层新增：${name}`)
    }
    for (const name of before.topLevel) {
      if (!after.topLevel.includes(name)) diffs.push(`顶层消失：${name}`)
    }
  }
  for (let i = 0; i < before.watched.length; i++) {
    const b = before.watched[i]
    const a = after.watched[i]
    if (b.state !== a.state) {
      diffs.push(`${b.path}：${describe(b)} → ${describe(a)}`)
      continue
    }
    if (b.state !== 'present') continue
    if (b.sha256 !== a.sha256) diffs.push(`${b.path}：sha256 ${b.sha256} → ${a.sha256}`)
    if (b.size !== a.size) diffs.push(`${b.path}：size ${b.size} → ${a.size}`)
    if (b.mtimeMs !== a.mtimeMs) diffs.push(`${b.path}：mtime ${b.mtime} → ${a.mtime}`)
  }
  return diffs
}

/**
 * 创建一个 home 守卫实例。
 * @param {object} opts
 * @param {string} opts.root 被盯的 home 根（必填，无默认值）；⚠️ 必须在改
 *   USERPROFILE／HOME 之前算好——默认取 homedir() 会在假 home 语境下瞄错靶。
 * @param {string[]} [opts.watchFiles] 相对 root 的盯防文件
 * @param {string} [opts.label] 输出标签
 */
export function createHomeGuard({ root, watchFiles = DEFAULT_WATCHED, label = 'real-home' } = {}) {
  if (typeof root !== 'string' || root.trim().length === 0) {
    throw new Error('[probe-guard] createHomeGuard: root 必填 —— 应传「真实 home 根」（如 join(homedir(), ".dsh")），且在改 USERPROFILE／HOME 之前算好')
  }
  const before = snapshotHome(root, watchFiles)
  return {
    label,
    root: before.root,
    before,
    /** 出口比对；ok=false 时 diffs 为差异明细 */
    verify() {
      const after = snapshotHome(root, watchFiles)
      const diffs = diffSnapshots(before, after)
      return { label, root: before.root, ok: diffs.length === 0, diffs, before, after }
    },
  }
}

// ── 路径归一（realpath ＋ 大小写） ──────────────────────────────────────────

/**
 * 把路径归一成「真身 + 平台大小写」。
 * 已存在的路径走 realpath（junction/symlink 解析到目标）；不存在的尾段挂在最近的真实祖先上。
 */
export function canonicalPath(path) {
  let abs
  try {
    abs = resolve(path)
  } catch {
    return null
  }
  let cur = abs
  const tail = []
  for (;;) {
    try {
      const real = realpathSync.native(cur)
      const full = tail.length > 0 ? join(real, ...tail.slice().reverse()) : real
      return normalizeName(full)
    } catch {
      const parent = dirname(cur)
      if (parent === cur) return normalizeName(abs)
      tail.push(basename(cur))
      cur = parent
    }
  }
}

function isWithin(parent, child) {
  const p = canonicalPath(parent)
  const c = canonicalPath(child)
  if (!p || !c) return false
  if (c === p) return true
  return c.startsWith(p.endsWith('\\') || p.endsWith('/') ? p : p + '\\') ||
    c.startsWith(p.endsWith('/') ? p : p + '/')
}

/** 从 start 的父目录一路上溯到盘符根（含）；⛔ 别写成死循环（Windows 盘符根 parent 是自己） */
function ancestorDirs(start) {
  let real
  try {
    real = realpathSync.native(resolve(start))
  } catch {
    real = resolve(start)
  }
  const dirs = []
  let cur = dirname(real)
  for (;;) {
    dirs.push(cur)
    const parent = dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  return dirs
}

// ── repo 守卫：扫描 ────────────────────────────────────────────────────────

/** dir 顶层的约定名 ＋ 相对路径级约定名 */
function scanConventionDir(dir) {
  const hits = []
  let names
  try {
    names = readdirSync(dir)
  } catch {
    return hits
  }
  for (const name of names) {
    if (CONVENTION_SET.has(normalizeName(name))) {
      hits.push({ kind: 'convention', rel: name, path: join(dir, name) })
    }
  }
  for (const rel of CONVENTION_RELATIVE) {
    const full = join(dir, ...rel.split('/'))
    if (existsSync(full)) hits.push({ kind: 'convention', rel, path: full })
  }
  return hits
}

/**
 * dir 内部任意层级的约定名（跳过 node_modules、史料与构建产物）。
 * ⚠️ 不跳点目录：`.agents` 等本就以点开头，且要在任意层级的子目录下判 `CONVENTION_RELATIVE` 命中。
 */
function scanConventionTree(dir) {
  const hits = []
  const walk = (cur, relDir) => {
    for (const rel of CONVENTION_RELATIVE) {
      const full = join(cur, ...rel.split('/'))
      if (existsSync(full)) hits.push({ kind: 'convention', rel: relDir ? `${relDir}/${rel}` : rel, path: full })
    }
    let entries
    try {
      entries = readdirSync(cur, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const name = entry.name
      const full = join(cur, name)
      const rel = relDir ? `${relDir}/${name}` : name
      if (entry.isDirectory()) {
        if (DEEP_SKIP_DIRS.has(normalizeName(name))) continue
        walk(full, rel)
      } else if (entry.isFile() && CONVENTION_SET.has(normalizeName(name))) {
        hits.push({ kind: 'convention', rel, path: full })
      }
    }
  }
  walk(dir, '')
  return hits
}

/**
 * 仓根「未跟踪 ＋ 未被忽略」的顶层条目（`git status --porcelain` 的 `??`）。
 * ⚠️ 对未跟踪的单个文件 git 输出完整相对路径、对目录才输出 `dir/` ⇒ 必须再收窄顶层。
 */
function gitUntrackedTopLevel(root) {
  let stdout
  try {
    stdout = execFileSync('git', ['-C', root, 'status', '--porcelain'], {
      encoding: 'utf8',
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err), entries: [] }
  }
  const top = []
  for (const line of stdout.split(/\r?\n/)) {
    if (!line.startsWith('?? ')) continue
    const entry = line.slice(3).trim().replace(/[\\/]+$/, '')
    if (entry.length === 0) continue
    if (/[\\/]/.test(entry)) continue // 子路径，不属仓根顶层
    top.push(entry)
  }
  return { ok: true, entries: top }
}

/**
 * 四面包扫描结果：{ red, yellow, notes }
 * red 项：{ package:'①'|'②'|'③'|'④', kind, path, canonical, where, detail? }
 * yellow 项：{ package:'②', kind:'untracked-md', path, size, mtime, sha256 }
 */
function scanRepoState({ repoRoot, execRoot, dshHome }) {
  const red = []
  const yellow = []
  const notes = []
  const seen = new Set()
  const pushRed = (item) => {
    const canonical = canonicalPath(item.path)
    const key = `${item.package}|${item.kind}|${canonical}`
    if (seen.has(key)) return
    seen.add(key)
    red.push({ ...item, canonical })
  }

  // ① 仓根 ＋ 祖先链
  for (const hit of scanConventionDir(repoRoot)) {
    pushRed({ package: '①', kind: hit.kind, path: hit.path, where: 'repo-root' })
  }
  for (const ancestor of ancestorDirs(repoRoot)) {
    for (const hit of scanConventionDir(ancestor)) {
      pushRed({ package: '①', kind: hit.kind, path: hit.path, where: 'ancestor', detail: ancestor })
    }
  }

  // ② 仓根未跟踪 .md/.mdc
  const git = gitUntrackedTopLevel(repoRoot)
  if (!git.ok) {
    notes.push(`② 未扫：git status 在仓根不可用（${git.error}）`)
  } else {
    for (const name of git.entries) {
      const lower = name.toLowerCase()
      if (!GUARDED_SUFFIXES.some((suffix) => lower.endsWith(suffix))) continue
      const full = join(repoRoot, name)
      if (CONVENTION_SET.has(normalizeName(name))) {
        pushRed({ package: '②', kind: 'untracked-convention-md', path: full, where: 'repo-root' })
      } else {
        const fp = fingerprintPath(full)
        yellow.push({
          package: '②',
          kind: 'untracked-md',
          path: full,
          state: fp.state,
          size: fp.size,
          mtime: fp.mtime,
          sha256: fp.sha256,
        })
      }
    }
  }

  // ③ 执行根 / DSH_HOME 内部
  for (const [where, dir] of [['exec-root', execRoot], ['dsh-home', dshHome]]) {
    if (!dir) {
      notes.push(`③ ${where} 未提供，跳过`)
      continue
    }
    if (!existsSync(dir)) {
      notes.push(`③ ${where} 不存在（${dir}），跳过`)
      continue
    }
    for (const hit of scanConventionTree(dir)) {
      pushRed({ package: '③', kind: hit.kind, path: hit.path, where })
    }
  }

  // ④ 私有目录：执行上下文路径上 / 仓外执行根与 DSH_HOME 顶层
  for (const [where, dir] of [['repo-root', repoRoot], ['exec-root', execRoot], ['dsh-home', dshHome]]) {
    if (!dir) continue
    const parts = (canonicalPath(dir) ?? '').split(/[\\/]+/).filter((part) => part.length > 0)
    const hit = parts.find((part) => PRIVATE_SET.has(part))
    if (hit) {
      pushRed({ package: '④', kind: 'private-dir-in-path', path: dir, where, detail: hit })
    }
  }
  const privateRoots = []
  if (execRoot && !isWithin(repoRoot, execRoot)) privateRoots.push(['exec-root', execRoot])
  if (dshHome) privateRoots.push(['dsh-home', dshHome])
  for (const [where, dir] of privateRoots) {
    if (!existsSync(dir)) continue
    let names
    try {
      names = readdirSync(dir)
    } catch {
      continue
    }
    for (const name of names) {
      if (!PRIVATE_SET.has(normalizeName(name))) continue
      const full = join(dir, name)
      let isDir = false
      try {
        isDir = statSync(full).isDirectory()
      } catch {
        /* 读不到就按非命中处理 */
      }
      if (isDir) pushRed({ package: '④', kind: 'private-dir', path: full, where })
    }
  }

  return { red, yellow, notes }
}

function redKey(item) {
  return `${item.package}|${item.kind}|${item.canonical}`
}

function appendYellowLog(logPath, label, yellow) {
  try {
    mkdirSync(dirname(logPath), { recursive: true })
    const at = new Date().toISOString()
    for (const item of yellow) {
      appendFileSync(
        logPath,
        `${JSON.stringify({
          label,
          who: label,
          at,
          file: item.path,
          size: item.size ?? null,
          mtime: item.mtime ?? null,
          sha256: item.sha256 ?? null,
        })}${NL}`,
        'utf8',
      )
    }
  } catch {
    /* 黄灯快照失败不阻断（黄灯本来就不阻断） */
  }
}

/**
 * 创建仓库根守卫（检测）。
 * @param {object} opts
 * @param {string} opts.repoRoot 仓库根（必填，无默认值）；⛔ 别给默认值——默认值永远指向错方向
 * @param {string} [opts.execRoot] 探针执行根，默认 process.cwd()
 * @param {string} [opts.dshHome] 本次探针使用的 DSH_HOME（可稍后才被创建；未提供则 ③ 只扫执行根）
 * @param {string} [opts.label] 输出/快照标签
 * @param {string} [opts.yellowLog] 黄灯快照落点（JSONL，按行追加；不提供则只从结果返回）
 */
export function createRepoGuard({
  repoRoot,
  execRoot = process.cwd(),
  dshHome,
  label = 'repo-guard',
  yellowLog,
} = {}) {
  if (typeof repoRoot !== 'string' || repoRoot.trim().length === 0) {
    throw new Error('[probe-guard] createRepoGuard: repoRoot 必填 —— 应传仓库根绝对路径（⛔ 无默认值）')
  }
  const opts = {
    repoRoot: resolve(repoRoot),
    execRoot: execRoot ? resolve(execRoot) : undefined,
    dshHome: dshHome ? resolve(dshHome) : undefined,
  }
  if (!existsSync(opts.repoRoot)) {
    throw new Error(`[probe-guard] createRepoGuard: repoRoot 不存在（${opts.repoRoot}）`)
  }
  const before = scanRepoState(opts)
  const canonicalRoot = canonicalPath(opts.repoRoot)
  return {
    label,
    repoRoot: opts.repoRoot,
    canonicalRoot,
    execRoot: opts.execRoot,
    dshHome: opts.dshHome,
    before,
    verify() {
      const after = scanRepoState(opts)
      const beforeKeys = new Set(before.red.map(redKey))
      const preexistingRed = after.red.filter((item) => beforeKeys.has(redKey(item)))
      const newRed = after.red.filter((item) => !beforeKeys.has(redKey(item)))
      const diffs = newRed.map((item) => `${item.package} ${item.kind}（新增）：${item.canonical}`)
      if (yellowLog && after.yellow.length > 0) appendYellowLog(yellowLog, label, after.yellow)
      const level = after.red.length > 0 ? 'red' : after.yellow.length > 0 ? 'yellow' : 'green'
      return {
        label,
        repoRoot: opts.repoRoot,
        canonicalRoot,
        ok: after.red.length === 0,
        level,
        red: after.red,
        newRed,
        preexistingRed,
        yellow: after.yellow,
        notes: after.notes,
        diffs,
        before,
        after,
      }
    },
  }
}

// ── 隔离树构造器（只造环境，不判合规） ─────────────────────────────────────

/**
 * 造一棵仓库外隔离树（接口见 B1-a／B1-b 约定 §四）。
 * @param {object} opts
 * @param {{home?:string, repo?:string, workspace?:string}} [opts.layers]
 *   各层 `AGENTS.md` 的内容；缺省则不建该层文件
 * @param {boolean} [opts.withGitMarker] 是否在 `repo/` 下建空 `.git` 作 marker（默认 false）
 * @param {string} [opts.prefix] 临时目录前缀（默认 `'isolated-tree-'`）
 * @returns {{root:string, home:string, repo:string, workspace:string, dispose:()=>void, disposeFailed:boolean}}
 */
export function makeIsolatedTree({ layers = {}, withGitMarker = false, prefix = 'isolated-tree-' } = {}) {
  const tmpRoot = tmpdir()
  // 隔离前提：root 必须落在 os.tmpdir() 下，且祖先链上没有 .git（否则会向上锚到真仓）
  let cur = resolve(tmpRoot)
  for (;;) {
    if (existsSync(join(cur, '.git'))) {
      throw new Error(`[probe-guard] makeIsolatedTree: os.tmpdir() 的祖先链上有 .git（${cur}）—— 隔离前提不成立`)
    }
    const parent = dirname(cur)
    if (parent === cur) break
    cur = parent
  }

  const root = mkdtempSync(join(tmpRoot, prefix))
  const home = join(root, 'home')
  const repo = join(root, 'repo')
  const workspace = join(root, 'workspace')
  mkdirSync(home, { recursive: true })
  mkdirSync(repo, { recursive: true })
  mkdirSync(workspace, { recursive: true })
  if (withGitMarker) mkdirSync(join(repo, '.git'), { recursive: true })

  for (const [layer, dir] of [['home', home], ['repo', repo], ['workspace', workspace]]) {
    const content = layers[layer]
    if (typeof content === 'string') writeFileSync(join(dir, 'AGENTS.md'), content, 'utf8')
  }

  const tree = {
    root,
    home,
    repo,
    workspace,
    disposeFailed: false,
    /** 删 root；失败只置 disposeFailed=true 并打印，⛔ 不抛、⛔ 不判红 */
    dispose() {
      try {
        rmSync(root, { recursive: true, force: true })
      } catch (err) {
        tree.disposeFailed = true
        console.error(`[probe-guard] makeIsolatedTree.dispose 失败（环境问题，不判红）：${err instanceof Error ? err.message : String(err)}`)
      }
    },
  }
  return tree
}

// ── a-1″ 播种（B1-c；WB 2026-12-03 核验通过） ──────────────────────────────

/**
 * a-1″：把源 profile 播进目标 home（`<dshHome>/profiles/sdk`）。
 *
 * - 顶层小文件实拷（`node_modules` 除外）；
 * - `node_modules`：**白名单 junction**——白名单来自源 profile 自带安装清单
 *   `.modules.yaml` 的 `hoistedLocations`（显式列出的包路径）；**清单外条目默认实拷**
 *   （未知 ⇒ 保守，⛔ 不是「除 X 外全 junction」的黑名单）；
 * - `@larryagent` **永远实拷**（唯一已知写点，插件装这里）；
 * - `.modules.yaml` 不同步（与既有探针行为一致：副本不保留，避免 pnpm 绝对路径不匹配）；
 * - `.bin`／`.pnpm` 固定 junction（profile 自带、只读）。
 *
 * @param {object} opts
 * @param {string} opts.dshHome        目标 home（启动器给的执行根 home，或临时 home）
 * @param {string} opts.sourceProfile  源 profile 绝对路径（缺 `.modules.yaml` 即 throw）
 * @returns {void}
 */
/** 最近一次 `seedProfileHome` 的元数据（未调用过则为 null）。 */
let lastSeed = null

/**
 * 播种「临时 DSH_HOME 的 profiles/sdk」：白名单 junction ＋ `@larryagent` 实拷（a-1″）。
 * ⚠️ 返回播种元数据（`seed_mode`／`seed_ms`／`seed_at`），供 P1 证据元数据使用。
 * @returns {{seed_mode:string, seed_ms:number, seed_at:string, source_profile:string, dsh_home:string}}
 */
export function seedProfileHome({ dshHome, sourceProfile } = {}) {
  if (typeof dshHome !== 'string' || dshHome.trim() === '') {
    throw new Error('【参数】seedProfileHome: dshHome 必填（绝对值）')
  }
  if (typeof sourceProfile !== 'string' || sourceProfile.trim() === '') {
    throw new Error('【参数】seedProfileHome: sourceProfile 必填（绝对值）')
  }
  const srcModules = join(sourceProfile, 'node_modules')
  const manifestPath = join(srcModules, '.modules.yaml')
  if (!existsSync(manifestPath)) {
    throw new Error(`【前置】seedProfileHome: 源 profile 缺 ${manifestPath}`)
  }

  // ⭐ P1 证据元数据（B1-c · WB 2026-12-05）：播种耗时在这里量，因为它就在现场。
  //    调用方可直接用返回值，也可事后读 `lastSeedProfileHome()`。
  const startedAt = Date.now()

  const profileDir = join(dshHome, 'profiles', 'sdk')
  mkdirSync(profileDir, { recursive: true })
  for (const entry of readdirSync(sourceProfile, { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue
    cpSync(join(sourceProfile, entry.name), join(profileDir, entry.name), { recursive: true })
  }

  const dstModules = join(profileDir, 'node_modules')
  mkdirSync(dstModules, { recursive: true })
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const hoisted = new Set()
  for (const locations of Object.values(manifest.hoistedLocations ?? {})) {
    for (const loc of locations) {
      const parts = String(loc).replace(/\\/g, '/').split('/').filter(Boolean)
      if (parts[0] !== 'node_modules' || parts.length < 2) continue
      hoisted.add(parts.length >= 3 ? `${parts[1]}/${parts[2]}` : parts[1])
    }
  }
  const junctionDir = (src, dst) => symlinkSync(src, dst, process.platform === 'win32' ? 'junction' : 'dir')
  for (const entry of readdirSync(srcModules, { withFileTypes: true })) {
    const name = entry.name
    // 与旧行为一致：副本不保留 .modules.yaml；⛔ 不 junction 它（junction 会在 rmSync 时删到源）
    if (name === '.modules.yaml') continue
    const src = join(srcModules, name)
    const dst = join(dstModules, name)
    if (name === '@larryagent') {
      cpSync(src, dst, { recursive: true })
      continue
    }
    if (name.startsWith('@') && entry.isDirectory()) {
      const children = readdirSync(src, { withFileTypes: true })
      if (children.every((child) => hoisted.has(`${name}/${child.name}`))) junctionDir(src, dst)
      else cpSync(src, dst, { recursive: true })
      continue
    }
    if (entry.isDirectory() && (name === '.bin' || name === '.pnpm' || hoisted.has(name))) {
      junctionDir(src, dst)
      continue
    }
    cpSync(src, dst, { recursive: entry.isDirectory() })
  }

  const meta = Object.freeze({
    seed_mode: 'a-1″',
    seed_ms: Date.now() - startedAt,
    seed_at: new Date().toISOString(),
    source_profile: sourceProfile,
    dsh_home: dshHome,
  })
  lastSeed = meta
  return meta
}

export function lastSeedProfileHome() {
  return lastSeed
}

/**
 * 写证据 `summary.json`，**强制带上 P1 元数据**（`seed_mode`／`elapsed_s`）。
 *
 * ⭐ 为什么要有这个函数（B1-c · WB 2026-12-05）：本轮 20 轮往来里约七成源于
 *    「分不清哪轮是新版哪轮是旧版」—— 证据目录只带时间戳、不带播种模式与耗时。
 *    实测代价：WB 误判「32b 只有 1 轮」、砚砚回执只能靠拷贝改名补救、
 *    月月 v1 内部报告也误判过一次（未注意「目录名时间 → when 的间隔」这个时长线索）。
 *
 * ⚠️ **不靠调用方自觉**：这里直接合并 `seed_mode` / `elapsed_s` / `elapsed`，
 *    调用方即便漏传也会被补上（未播种过则显式写 `null`，⛔ 不留「键不存在」的歧义）。
 *
 * @param {string} evidenceDir  证据目录（绝对值）
 * @param {object} [payload]    原有字段（`when` / `findings` / `evidence` …）
 * @param {object} [opts]
 * @param {string} [opts.seedMode]  覆盖种子模式（默认取 `lastSeedProfileHome()`）
 * @param {number} [opts.startedAt] 起始毫秒时间戳（给了才算 `elapsed_s`）
 * @returns {object} 实际写入的对象
 */
export function writeSummary(evidenceDir, payload = {}, { seedMode, startedAt } = {}) {
  if (typeof evidenceDir !== 'string' || evidenceDir.trim() === '') {
    throw new Error('【参数】writeSummary: evidenceDir 必填（绝对值）')
  }
  const seed = lastSeed
  const elapsedMs = typeof startedAt === 'number' ? Date.now() - startedAt : null
  const out = {
    ...payload,
    // ⬇ P1：这三项必须存在
    seed_mode: seedMode ?? seed?.seed_mode ?? null,
    seed_ms: seed?.seed_ms ?? null,
    elapsed_s: elapsedMs === null ? null : Math.round(elapsedMs / 100) / 10,
    elapsed: elapsedMs, // ⚠️ 毫秒；保留该键是为兼容既有读法（此前恒缺，本次起有值）
    when: payload.when ?? new Date().toISOString(),
  }
  writeFileSync(join(evidenceDir, 'summary.json'), `${JSON.stringify(out, null, 2)}\n`)
  return out
}

// ── 运行面硬断言 / 直跑标记（B1-c；WB 2026-12-02 定死签名） ──────────────

/**
 * 起 dsh 前的硬断言。⚠️ 任一不满足即 throw，⛔ 返回布尔。
 *
 * ⭐ 调用点必须在「真正起 dsh 的那一刻」，⛔ 不是脚本开头 ——
 *    开头通过、中途被覆盖（如探针改 `process.env.DSH_HOME`）就失去意义。
 *
 * ⚠️ 「真实用户目录」取调用时 `process.env.USERPROFILE ?? process.env.HOME`
 *    （原始值先快照；⛔ 不用 `os.homedir()`，它会受假 home 环境影响 —— 11-04 老坑）。
 *    两变量都缺失 ⇒ 无法证明合规 ⇒ 同样 throw（fail closed）。
 *
 * @param {object} opts
 * @param {string} opts.dshHome   即将注入 dsh 的 DSH_HOME（绝对值）
 * @param {string} opts.cwd       即将作为 dsh 工作目录的路径（绝对值）
 * @param {string} opts.repoRoot  仓库根（绝对值，用于「不得在仓内」判定）
 * @returns {void}  通过则静默返回；不通过 throw Error，message 含【哪一条不满足】
 */
export function assertDshHomeIsolated({ dshHome, cwd, repoRoot } = {}) {
  const realHomeRaw = process.env.USERPROFILE ?? process.env.HOME ?? ''
  for (const [name, value] of [['dshHome', dshHome], ['cwd', cwd], ['repoRoot', repoRoot]]) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error(`【参数】assertDshHomeIsolated: ${name} 必填（绝对值）`)
    }
  }
  const canonicalRepo = canonicalPath(repoRoot)
  const canonicalDshHome = canonicalPath(dshHome)
  const canonicalCwd = canonicalPath(cwd)
  if (!canonicalRepo || !canonicalDshHome || !canonicalCwd) {
    throw new Error(`【参数】assertDshHomeIsolated: 路径无法归一（repoRoot=${repoRoot} dshHome=${dshHome} cwd=${cwd}）`)
  }

  // ① DSH_HOME 不在仓库根之下
  if (isWithin(canonicalRepo, canonicalDshHome)) {
    throw new Error(`【第1条】dshHome 落在仓库根之下：${canonicalDshHome}（repoRoot=${canonicalRepo}）`)
  }

  // ② DSH_HOME 不在真实用户目录之下
  if (realHomeRaw === '') {
    throw new Error('【第2条】无法确定真实用户目录（USERPROFILE／HOME 均未设置）——不能证明 DSH_HOME 合规')
  }
  const canonicalRealHome = canonicalPath(realHomeRaw)
  if (!canonicalRealHome) {
    throw new Error(`【第2条】真实用户目录无法归一：${realHomeRaw}`)
  }
  if (isWithin(canonicalRealHome, canonicalDshHome)) {
    throw new Error(`【第2条】dshHome 落在真实用户目录之下：${canonicalDshHome}（realHome=${canonicalRealHome}）`)
  }

  // ③ cwd 在仓库根之外
  if (isWithin(canonicalRepo, canonicalCwd)) {
    throw new Error(`【第3条】cwd 落在仓库根之下：${canonicalCwd}（repoRoot=${canonicalRepo}）`)
  }

  // ④ DSH_AGENTS_HOME（dsh 0.3.0 起 user-global 的第二加载根：`$DSH_AGENTS_HOME/AGENTS.md`；
  //    未设置 ⇒ 静默回落真实 `~/.agents/AGENTS.md`）。只隔离 DSH_HOME 不再够 —— Antigravity 2026-12-17 审。
  //    未设置 ⇒ 视作回落 ~/.agents（在真实用户目录下）⇒ fail-closed。
  const rawAgentsHome = (typeof process.env.DSH_AGENTS_HOME === 'string' && process.env.DSH_AGENTS_HOME.trim() !== '')
    ? process.env.DSH_AGENTS_HOME.trim()
    : join(realHomeRaw, '.agents')
  const canonicalAgentsHome = canonicalPath(rawAgentsHome)
  if (!canonicalAgentsHome) {
    throw new Error(`【第4条】DSH_AGENTS_HOME 无法归一：${rawAgentsHome}`)
  }
  if (isWithin(canonicalRepo, canonicalAgentsHome)) {
    throw new Error(`【第4条】DSH_AGENTS_HOME 落在仓库根之下：${canonicalAgentsHome}（repoRoot=${canonicalRepo}）`)
  }
  if (isWithin(canonicalRealHome, canonicalAgentsHome)) {
    throw new Error(
      `【第4条】DSH_AGENTS_HOME ${process.env.DSH_AGENTS_HOME && process.env.DSH_AGENTS_HOME.trim() !== '' ? '指向' : '未设置 ⇒ 回落'}真实用户目录之下：${canonicalAgentsHome}（realHome=${canonicalRealHome}）`
      + ' —— dsh 0.3.0 会读 $DSH_AGENTS_HOME/AGENTS.md 作全局指令；请走 la-run（会注入隔离的 DSH_AGENTS_HOME）或显式设为仓外独立目录',
    )
  }
}

/**
 * 标注「本次未走启动器」。⛔ 不判红、⛔ 不改退出码、⛔ 不抛错。
 * @param {object} [opts]
 * @param {string} [opts.label]  入口名，默认 'unknown'
 * @param {boolean} [opts.guarded]  是否已经过启动器；由 LA_RUN_GUARDED=1 判定
 * @returns {{ unguarded: boolean, line: string }}
 */
export function markUnguarded({ label = 'unknown', guarded = false } = {}) {
  const effective = guarded === true || process.env.LA_RUN_GUARDED === '1'
  if (effective) return { unguarded: false, line: '' }
  const line = `[UNGUARDED] ${label}：未经 la-run（LA_RUN_GUARDED≠1），执行边界未启用`
  return { unguarded: true, line }
}

// ── 负证 CLI：全部在临时目录，⛔ 不碰真实 ~/.dsh、⛔ 不碰真仓根 ─────────────
function negtest() {
  const base = mkdtempSync(join(tmpdir(), 'probe-guard-negtest-'))
  const trees = []
  const results = []
  const check = (name, pass, detail) => {
    results.push({ name, pass })
    console.log(`${pass ? 'OK  ' : 'FAIL'} ${name}  ${detail}`)
  }
  const newTree = (prefix) => {
    const tree = makeIsolatedTree({ prefix })
    trees.push(tree)
    return tree
  }
  const makeGitRepo = (tag) => {
    // 借 makeIsolatedTree 造树（同时自测该导出）；git 仓建在 repo/，home/ 与 workspace/ 作陪层
    const tree = newTree(`${tag}-`)
    execFileSync('git', ['init', '-q', tree.repo], { stdio: 'ignore' })
    return tree
  }

  try {
    // ══ home 守卫：原有两红 ＋ 对照（不变） ══
    const homeRoot = join(base, 'home')
    mkdirSync(join(homeRoot, 'sessions'), { recursive: true })
    const watchFiles = DEFAULT_WATCHED

    const g0 = createHomeGuard({ root: homeRoot, watchFiles, label: 'control' })
    const r0 = g0.verify()
    check('home/control-no-change', r0.ok, `green=${r0.ok} diffs=${r0.diffs.length}`)

    const g1 = createHomeGuard({ root: homeRoot, watchFiles, label: 'absent-to-present' })
    writeFileSync(join(homeRoot, 'larry-memory.db'), 'seed-row')
    const r1 = g1.verify()
    check('home/absent-to-present', !r1.ok, `red=${!r1.ok} diffs=${r1.diffs.length}`)

    const manifest = join(homeRoot, join('sessions', 'archive-manifest.jsonl'))
    writeFileSync(manifest, `{"seed":1}${NL}`)
    const g2 = createHomeGuard({ root: homeRoot, watchFiles, label: 'byte-mutated' })
    appendFileSync(manifest, `{"x":1}${NL}`)
    const r2 = g2.verify()
    check('home/byte-mutated', !r2.ok, `red=${!r2.ok} diffs=${r2.diffs.length}`)

    // ══ makeIsolatedTree 自测（构造器单独一条，⛔ 不参与合规判定） ══
    const treeDemo = makeIsolatedTree({
      prefix: 'tree-demo-',
      withGitMarker: true,
      layers: { home: '# home fixture\n', repo: '# repo fixture\n', workspace: '# workspace fixture\n' },
    })
    check(
      'tree/makeIsolatedTree',
      !existsSync(join(treeDemo.root, '.git')) &&
        existsSync(join(treeDemo.repo, '.git')) &&
        existsSync(join(treeDemo.home, 'AGENTS.md')) &&
        existsSync(join(treeDemo.repo, 'AGENTS.md')) &&
        existsSync(join(treeDemo.workspace, 'AGENTS.md')) &&
        treeDemo.disposeFailed === false,
      `root=${treeDemo.root} repo=${treeDemo.repo} workspace=${treeDemo.workspace}`,
    )
    treeDemo.dispose()
    check(
      'tree/dispose',
      !existsSync(treeDemo.root) && treeDemo.disposeFailed === false,
      `rootGone=${!existsSync(treeDemo.root)} disposeFailed=${treeDemo.disposeFailed}`,
    )

    // ══ repo 守卫 ══
    // 对照：干净临时仓 ⇒ 四面包全绿
    const control = makeGitRepo('repo-control')
    const gc = createRepoGuard({ repoRoot: control.repo, execRoot: control.workspace, label: 'repo/control' })
    const rc = gc.verify()
    check(
      'repo/control-green',
      rc.ok && rc.level === 'green' && rc.red.length === 0 && rc.yellow.length === 0,
      `level=${rc.level} red=${rc.red.length} yellow=${rc.yellow.length}`,
    )

    // ① 仓根约定名：入口后造 ⇒ 红
    const pkg1 = makeGitRepo('repo-pkg1')
    const g1r = createRepoGuard({ repoRoot: pkg1.repo, execRoot: pkg1.workspace, label: 'repo/pkg1' })
    writeFileSync(join(pkg1.repo, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r1r = g1r.verify()
    check(
      'repo/①仓根约定名红',
      r1r.ok === false && r1r.level === 'red' && r1r.red.some((item) => item.package === '①'),
      `level=${r1r.level} red=${r1r.red.length} pkgs=${r1r.red.map((item) => item.package).join(',')}`,
    )

    // ① 祖先链约定名：仓库外一层 ⇒ 红
    const ancestorRepo = join(base, 'repo-ancestor', 'repo')
    mkdirSync(ancestorRepo, { recursive: true })
    const g1a = createRepoGuard({ repoRoot: ancestorRepo, execRoot: ancestorRepo, label: 'repo/pkg1-ancestor' })
    writeFileSync(join(base, 'repo-ancestor', 'GEMINI.md'), `# synthetic fixture${NL}`, 'utf8')
    const r1a = g1a.verify()
    check(
      'repo/①祖先链约定名红',
      !r1a.ok && r1a.red.some((item) => item.package === '①' && item.where === 'ancestor'),
      `red=${r1a.red.length} where=${r1a.red.map((item) => item.where).join(',')}`,
    )

    // ② 仓根非约定名 .md ⇒ 黄灯、不阻断
    const pkg2y = makeGitRepo('repo-pkg2-yellow')
    const g2y = createRepoGuard({ repoRoot: pkg2y.repo, execRoot: pkg2y.workspace, label: 'repo/pkg2-yellow' })
    writeFileSync(join(pkg2y.repo, 'NOTES.md'), `# synthetic fixture${NL}`, 'utf8')
    const r2y = g2y.verify()
    check(
      'repo/②非约定名黄灯不阻断',
      r2y.ok === true && r2y.level === 'yellow' && r2y.yellow.length === 1 && r2y.yellow[0].path.endsWith('NOTES.md'),
      `level=${r2y.level} ok=${r2y.ok} yellow=${r2y.yellow.length}`,
    )

    // ② 仓根约定名 .md（未跟踪）⇒ 红
    const pkg2r = makeGitRepo('repo-pkg2-red')
    const g2r = createRepoGuard({ repoRoot: pkg2r.repo, execRoot: pkg2r.workspace, label: 'repo/pkg2-red' })
    writeFileSync(join(pkg2r.repo, 'CLAUDE.md'), `# synthetic fixture${NL}`, 'utf8')
    const r2r = g2r.verify()
    check(
      'repo/②约定名红',
      r2r.ok === false && r2r.level === 'red' && r2r.red.some((item) => item.package === '②'),
      `level=${r2r.level} red=${r2r.red.length} pkgs=${r2r.red.map((item) => item.package).join(',')}`,
    )

    // ③ DSH_HOME 内部约定名 ⇒ 红
    const pkg3 = makeGitRepo('repo-pkg3')
    const g3 = createRepoGuard({ repoRoot: pkg3.repo, execRoot: pkg3.workspace, dshHome: pkg3.home, label: 'repo/pkg3' })
    writeFileSync(join(pkg3.home, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r3 = g3.verify()
    check(
      'repo/③DSH_HOME约定名红',
      r3.ok === false && r3.level === 'red' && r3.red.some((item) => item.package === '③' && item.where === 'dsh-home'),
      `level=${r3.level} red=${r3.red.length} pkgs=${r3.red.map((item) => item.package).join(',')}`,
    )

    // ④ 仓外执行根顶层私有目录 ⇒ 红
    const pkg4 = makeGitRepo('repo-pkg4')
    const exec4 = join(base, 'exec-pkg4')
    mkdirSync(exec4, { recursive: true })
    const g4 = createRepoGuard({ repoRoot: pkg4.repo, execRoot: exec4, label: 'repo/pkg4' })
    mkdirSync(join(exec4, '.claude'), { recursive: true })
    const r4 = g4.verify()
    check(
      'repo/④私有目录红',
      r4.ok === false && r4.level === 'red' && r4.red.some((item) => item.package === '④'),
      `level=${r4.level} red=${r4.red.length} pkgs=${r4.red.map((item) => item.package).join(',')}`,
    )

    // ⑤ junction 绕进仓 ⇒ 仍红（realpath 归一）
    const pkg5 = makeGitRepo('repo-pkg5')
    const junction = join(base, 'repo-pkg5-link')
    symlinkSync(pkg5.repo, junction, 'junction')
    const g5 = createRepoGuard({ repoRoot: pkg5.repo, execRoot: junction, label: 'repo/pkg5' })
    writeFileSync(join(junction, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r5 = g5.verify()
    check(
      'repo/⑤junction绕过仍红',
      r5.ok === false && r5.level === 'red' && r5.red.some((item) => item.package === '①') && r5.red.some((item) => item.canonical?.startsWith(g5.canonicalRoot)),
      `level=${r5.level} red=${r5.red.length} pkgs=${r5.red.map((item) => item.package).join(',')}`,
    )

    // ══ B1-c 运行面断言 / 直跑标记（WB 2026-12-02 定死签名） ══
    const assertTree = newTree('assert-')
    // 对照臂必须同时隔离 DSH_AGENTS_HOME（第4条）：直跑环境未注入时它会回落真实 ~/.agents ⇒ 天然不满足
    const savedAgentsHomeForControl = process.env.DSH_AGENTS_HOME
    process.env.DSH_AGENTS_HOME = join(assertTree.root, 'agents-home')
    let assertControl = true
    try {
      assertDshHomeIsolated({ dshHome: assertTree.home, cwd: assertTree.workspace, repoRoot: assertTree.repo })
    } catch {
      assertControl = false
    }
    check(
      'assert/对照通过',
      assertControl,
      `home=${assertTree.home} cwd=${assertTree.workspace} repo=${assertTree.repo} DSH_AGENTS_HOME=${process.env.DSH_AGENTS_HOME}`,
    )

    const expectThrow = (name, fn, needle) => {
      let err = null
      try {
        fn()
      } catch (error) {
        err = error
      }
      check(name, Boolean(err) && String(err.message).includes(needle), err ? err.message : '未抛错')
    }
    expectThrow(
      'assert/①dshHome在仓内',
      () => assertDshHomeIsolated({ dshHome: join(assertTree.repo, '.tmp-home'), cwd: assertTree.workspace, repoRoot: assertTree.repo }),
      '第1条',
    )
    const realHomeRaw = process.env.USERPROFILE ?? process.env.HOME ?? ''
    expectThrow(
      'assert/②dshHome在真实home',
      () => assertDshHomeIsolated({ dshHome: join(realHomeRaw, '.dsh-boundary-negtest'), cwd: assertTree.workspace, repoRoot: assertTree.repo }),
      '第2条',
    )
    expectThrow(
      'assert/③cwd在仓内',
      () => assertDshHomeIsolated({ dshHome: assertTree.home, cwd: assertTree.repo, repoRoot: assertTree.repo }),
      '第3条',
    )
    expectThrow(
      'assert/参数缺失',
      () => assertDshHomeIsolated({ dshHome: '', cwd: assertTree.workspace, repoRoot: assertTree.repo }),
      '参数',
    )
    // ④ DSH_AGENTS_HOME 负证：指向真实用户目录之下 ⇒ 第4条；
    //    未设置 ⇒ 回落真实 ~/.agents ⇒ 同样第4条（fail-closed）
    process.env.DSH_AGENTS_HOME = join(realHomeRaw, '.agents-boundary-negtest')
    expectThrow(
      'assert/④DSH_AGENTS_HOME在真实home',
      () => assertDshHomeIsolated({ dshHome: assertTree.home, cwd: assertTree.workspace, repoRoot: assertTree.repo }),
      '第4条',
    )
    delete process.env.DSH_AGENTS_HOME
    expectThrow(
      'assert/④DSH_AGENTS_HOME未设置回落真实home',
      () => assertDshHomeIsolated({ dshHome: assertTree.home, cwd: assertTree.workspace, repoRoot: assertTree.repo }),
      '第4条',
    )
    if (savedAgentsHomeForControl === undefined) delete process.env.DSH_AGENTS_HOME
    else process.env.DSH_AGENTS_HOME = savedAgentsHomeForControl

    const savedFlag = process.env.LA_RUN_GUARDED
    delete process.env.LA_RUN_GUARDED
    const mUnguarded = markUnguarded({ label: 'negtest' })
    if (savedFlag !== undefined) process.env.LA_RUN_GUARDED = savedFlag
    const mGuarded = markUnguarded({ label: 'negtest', guarded: true })
    check(
      'mark/直跑有UNGUARDED',
      mUnguarded.unguarded === true && mUnguarded.line.includes('UNGUARDED'),
      mUnguarded.line,
    )
    check(
      'mark/已走启动器不标记',
      mGuarded.unguarded === false && mGuarded.line === '',
      `line=${JSON.stringify(mGuarded.line)}`,
    )
  } finally {
    for (const tree of trees) {
      try {
        tree.dispose()
      } catch {
        /* dispose 自己不抛；这里只兜意外 */
      }
    }
    rmSync(base, { recursive: true, force: true })
  }

  const failed = results.filter((item) => !item.pass)
  if (failed.length > 0) {
    console.log(`${NL}negtest: FAIL ${failed.length}/${results.length} —— ${JSON.stringify(failed.map((item) => item.name))}`)
    process.exit(2)
  }
  console.log(`${NL}negtest: 负证全部成立（${results.length} 条；对照绿 ＋ 四面包各红 ＋ 黄灯不阻断 ＋ junction 仍红 ＋ 运行面断言四条＋参数缺失 ＋ 直跑标记）；退出码 1＝守卫如预期变红`)
  process.exit(1)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.dirname, 'probe-guard.mjs') && process.argv.includes('--negtest')) {
  negtest()
}
