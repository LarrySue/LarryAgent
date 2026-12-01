#!/usr/bin/env node
/**
 * 探针守卫（两类守卫 ＋ 一个构造器，全部并入本文件）
 *
 * | 导出 | 职责 |
 * |---|---|
 * | `createHomeGuard()` | **检测**：真实 home 的入口快照 / 出口比对（只读，不写不删） |
 * | `createRepoGuard()` | **检测**：仓库根四面包（仓根/祖先链、未跟踪 .md、执行根/DSH_HOME、私有目录） |
 * | `makeIsolatedTree()` | **构造**：造隔离树（临时 home ＋ 可选空 `.git` marker ＋ 各层 `AGENTS.md`） |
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
 *   if (!r.ok) { 打印 r.red; 作废会话（kill 执行根、改名 <根>.ABORT-<ts>、证据转存） }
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

/** dir 内部任意层级的约定名（跳过点目录、node_modules、史料与构建产物） */
function scanConventionTree(dir) {
  const hits = []
  const walk = (cur, relDir) => {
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
        const lower = normalizeName(name)
        if (lower.startsWith('.') || DEEP_SKIP_DIRS.has(lower)) continue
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
      return {
        label,
        repoRoot: opts.repoRoot,
        canonicalRoot,
        ok: after.red.length === 0,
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
 * 造一棵仓库外隔离树，供探针测 `AGENTS.md` 加载链。
 * @param {object} opts
 * @param {string} [opts.baseDir] 父目录（默认 os.tmpdir()；⛔ 不要传仓库内路径）
 * @param {string} [opts.prefix] 目录名前缀
 * @param {boolean} [opts.gitMarker] 造一个空 `.git` 目录作 marker（默认 true）
 * @param {string[]} [opts.agentsLayers] 相对 root 的目录列表，每层写一个 `AGENTS.md`
 * @param {string[]} [opts.dshHomeLayers] 相对 dshHome 的目录列表，每层写一个 `AGENTS.md`
 * @param {string[]} [opts.homeLayers] 相对 home 的目录列表，每层写一个 `AGENTS.md`
 * @returns {{root:string, home:string, dshHome:string, cleanup:()=>void}}
 */
export function makeIsolatedTree({
  baseDir = tmpdir(),
  prefix = 'probe-tree-',
  gitMarker = true,
  agentsLayers = [],
  dshHomeLayers = [],
  homeLayers = [],
} = {}) {
  const root = mkdtempSync(join(baseDir, prefix))
  if (gitMarker) mkdirSync(join(root, '.git'), { recursive: true })
  const home = join(root, 'home')
  const dshHome = join(root, 'dsh-home')
  mkdirSync(home, { recursive: true })
  mkdirSync(dshHome, { recursive: true })
  const writeAgents = (base, layers, tag) => {
    for (const rel of layers) {
      const dir = rel === '.' || rel === '' ? base : join(base, rel)
      mkdirSync(dir, { recursive: true })
      writeFileSync(join(dir, 'AGENTS.md'), `# synthetic ${tag} fixture${NL}`, 'utf8')
    }
  }
  writeAgents(root, agentsLayers, 'repo')
  writeAgents(dshHome, dshHomeLayers, 'dsh-home')
  writeAgents(home, homeLayers, 'home')
  return {
    root,
    home,
    dshHome,
    cleanup() {
      rmSync(root, { recursive: true, force: true })
    },
  }
}

// ── 负证 CLI：全部在临时目录，⛔ 不碰真实 ~/.dsh、⛔ 不碰真仓根 ─────────────
function negtest() {
  const base = mkdtempSync(join(tmpdir(), 'probe-guard-negtest-'))
  const results = []
  const check = (name, pass, detail) => {
    results.push({ name, pass })
    console.log(`${pass ? 'OK  ' : 'FAIL'} ${name}  ${detail}`)
  }
  const makeGitRepo = (tag) => {
    // 借 makeIsolatedTree 造树（同时自测该导出）；gitMarker=false 是为了下面能真 `git init`
    const tree = makeIsolatedTree({ baseDir: base, prefix: `${tag}-`, gitMarker: false })
    execFileSync('git', ['init', '-q', tree.root], { stdio: 'ignore' })
    return tree.root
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
      baseDir: base,
      prefix: 'tree-demo-',
      agentsLayers: ['.', 'sub/deep'],
      dshHomeLayers: ['.'],
    })
    check(
      'tree/makeIsolatedTree',
      existsSync(join(treeDemo.root, '.git')) &&
        existsSync(join(treeDemo.root, 'AGENTS.md')) &&
        existsSync(join(treeDemo.root, 'sub', 'deep', 'AGENTS.md')) &&
        existsSync(join(treeDemo.dshHome, 'AGENTS.md')),
      `root=${treeDemo.root} home=${existsSync(treeDemo.home)} dshHome=${existsSync(treeDemo.dshHome)}`,
    )
    treeDemo.cleanup()

    // ══ repo 守卫 ══
    // 对照：干净临时仓 ⇒ 四面包全绿
    const controlRepo = makeGitRepo('repo-control')
    const gc = createRepoGuard({ repoRoot: controlRepo, execRoot: controlRepo, label: 'repo/control' })
    const rc = gc.verify()
    check(
      'repo/control-green',
      rc.ok && rc.red.length === 0 && rc.yellow.length === 0,
      `green=${rc.ok} red=${rc.red.length} yellow=${rc.yellow.length}`,
    )

    // ① 仓根约定名：入口后造 ⇒ 红
    const pkg1 = makeGitRepo('repo-pkg1')
    const g1r = createRepoGuard({ repoRoot: pkg1, execRoot: pkg1, label: 'repo/pkg1' })
    writeFileSync(join(pkg1, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r1r = g1r.verify()
    check(
      'repo/①仓根约定名红',
      !r1r.ok && r1r.red.some((item) => item.package === '①'),
      `red=${r1r.red.length} pkgs=${r1r.red.map((item) => item.package).join(',')}`,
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
    const g2y = createRepoGuard({ repoRoot: pkg2y, execRoot: pkg2y, label: 'repo/pkg2-yellow' })
    writeFileSync(join(pkg2y, 'NOTES.md'), `# synthetic fixture${NL}`, 'utf8')
    const r2y = g2y.verify()
    check(
      'repo/②非约定名黄灯不阻断',
      r2y.ok && r2y.yellow.length === 1 && r2y.yellow[0].path.endsWith('NOTES.md'),
      `green=${r2y.ok} yellow=${r2y.yellow.length}`,
    )

    // ② 仓根约定名 .md（未跟踪）⇒ 红
    const pkg2r = makeGitRepo('repo-pkg2-red')
    const g2r = createRepoGuard({ repoRoot: pkg2r, execRoot: pkg2r, label: 'repo/pkg2-red' })
    writeFileSync(join(pkg2r, 'CLAUDE.md'), `# synthetic fixture${NL}`, 'utf8')
    const r2r = g2r.verify()
    check(
      'repo/②约定名红',
      !r2r.ok && r2r.red.some((item) => item.package === '②'),
      `red=${r2r.red.length} pkgs=${r2r.red.map((item) => item.package).join(',')}`,
    )

    // ③ DSH_HOME 内部约定名 ⇒ 红
    const pkg3 = makeGitRepo('repo-pkg3')
    const dshHome = join(pkg3, 'dsh-home')
    mkdirSync(dshHome, { recursive: true })
    const g3 = createRepoGuard({ repoRoot: pkg3, execRoot: pkg3, dshHome, label: 'repo/pkg3' })
    writeFileSync(join(dshHome, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r3 = g3.verify()
    // ⚠️ dshHome 在仓内且 execRoot=仓根时，深层扫描会先经 exec-root 命中同一路径（按 canonical 去重），
    //    所以这里只断言「③ 抓到」，不钉死 where。
    check(
      'repo/③DSH_HOME约定名红',
      !r3.ok && r3.red.some((item) => item.package === '③'),
      `red=${r3.red.length} pkgs=${r3.red.map((item) => item.package).join(',')}`,
    )

    // ④ 仓外执行根顶层私有目录 ⇒ 红
    const pkg4 = makeGitRepo('repo-pkg4')
    const exec4 = join(base, 'exec-pkg4')
    mkdirSync(exec4, { recursive: true })
    const g4 = createRepoGuard({ repoRoot: pkg4, execRoot: exec4, label: 'repo/pkg4' })
    mkdirSync(join(exec4, '.claude'), { recursive: true })
    const r4 = g4.verify()
    check(
      'repo/④私有目录红',
      !r4.ok && r4.red.some((item) => item.package === '④'),
      `red=${r4.red.length} pkgs=${r4.red.map((item) => item.package).join(',')}`,
    )

    // ⑤ junction 绕进仓 ⇒ 仍红（realpath 归一）
    const pkg5 = makeGitRepo('repo-pkg5')
    const junction = join(base, 'repo-pkg5-link')
    symlinkSync(pkg5, junction, 'junction')
    const g5 = createRepoGuard({ repoRoot: pkg5, execRoot: junction, label: 'repo/pkg5' })
    writeFileSync(join(junction, 'AGENTS.md'), `# synthetic fixture${NL}`, 'utf8')
    const r5 = g5.verify()
    check(
      'repo/⑤junction绕过仍红',
      !r5.ok && r5.red.some((item) => item.package === '①') && r5.red.some((item) => item.canonical?.startsWith(g5.canonicalRoot)),
      `red=${r5.red.length} pkgs=${r5.red.map((item) => item.package).join(',')}`,
    )
  } finally {
    rmSync(base, { recursive: true, force: true })
  }

  const failed = results.filter((item) => !item.pass)
  if (failed.length > 0) {
    console.log(`${NL}negtest: FAIL ${failed.length}/${results.length} —— ${JSON.stringify(failed.map((item) => item.name))}`)
    process.exit(2)
  }
  console.log(`${NL}negtest: 负证全部成立（${results.length} 条；对照绿 ＋ 四面包各红 ＋ 黄灯不阻断 ＋ junction 仍红）；退出码 1＝守卫如预期变红`)
  process.exit(1)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.dirname, 'probe-guard.mjs') && process.argv.includes('--negtest')) {
  negtest()
}
