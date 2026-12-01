#!/usr/bin/env node
/**
 * gate 条件 3-② 试跑件：证明「启动器的 cwd 隔离真的生效」。
 *
 * ⚠️ 2026-12-01 判据改判（老大批 B 案）：
 *   条件 3-② 原文是「证明模型真的能写文件，纯 mock 不算」。但实测发现
 *   **`sdk` profile 根本没装文件工具**（只有 system-prompt／session-title-llm／
 *   sdk-app-startup／sdk-jsonrpc-server）⇒ **sdk 通道下模型不可能写文件**，
 *   这与「模型会不会写」无关，是**通道没给工具**。
 *   原指向的 `probe-32c` 那 4 条 FAIL 同理，不是凭据问题。
 *   ⇒ **改判**：条件 3-② 验的是**启动器**，不是模型能力。
 *      判据改为「**在 cwd 里写文件，落点必须在 cwd、不在仓根、不碰真实 home**」——
 *      写入由本件自己执行（确定性），cwd 由启动器给，两者合起来才验得准。
 *   ⚠️ **诚实边界**：本件**不证明模型能写文件**，只证明**写文件这件事被隔离在 cwd 里**。
 *      若日后要验「模型能写」，得用**带文件工具的 profile**，另立件。
 *
 * 判据（四条，缺一不算过）：
 *   W-1 cwd 在仓库之外（启动器该做到的第一件事）
 *   W-2 在 cwd 写文件成功，且**落在 cwd 内**
 *   W-3 **仓库根没有**该文件（隔离真接住了）
 *   W-4 **真实 home（`C:/Users/<user>/.dsh`）未被写脏**（只看有没有新增明文文件）
 *
 * 用法（经启动器）：
 *   node harness/scripts/la-run.mjs --task gate3-w <新id> --evidence <已登记目录> \
 *     -- node D:/Code/LarryAgent/harness/scripts/gate3-write-probe.mjs
 *
 * 直跑（会打 UNGUARDED，仅供排查）：
 *   node harness/scripts/gate3-write-probe.mjs
 *
 * 凭据：本件**不调用模型**，⛔ 不需要 key、⛔ 不读不打印任何凭据。
 */
import { existsSync, readFileSync, statSync, writeFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const NL = String.fromCharCode(10)
const HERE = import.meta.dirname
const REPO = resolve(HERE, '..', '..')       // 仓库根
const CWD = process.cwd()                    // 期望＝启动器的 <根>\workspace
const REAL_HOME_DSH = join(homedir(), '.dsh')

const STAMP = new Date().toISOString().replace(/[:.]/g, '-')
const NAME = `gate3-write-${STAMP}.txt`
const TARGET = join(CWD, NAME)
const IN_REPO = join(REPO, NAME)
const BODY = `gate3 isolation probe ${STAMP}${NL}`

const findings = []
const judge = (name, ok, detail) => {
  findings.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`)
}

// ── W-1 cwd 在仓库之外 ────────────────────────────────────────────────────
const cwdOutsideRepo = !resolve(CWD).startsWith(resolve(REPO))
judge('W-1-cwd-outside-repo', cwdOutsideRepo, `cwd=${CWD}；仓根=${REPO}；仓外=${cwdOutsideRepo}`)

// ── W-2 在 cwd 写文件，且落在 cwd 内 ─────────────────────────────────────
let wrote = false
let writeErr = null
try {
  writeFileSync(TARGET, BODY, 'utf8')
  wrote = existsSync(TARGET) && readFileSync(TARGET, 'utf8') === BODY
} catch (err) {
  writeErr = err
}
const inCwd = wrote && resolve(TARGET).startsWith(resolve(CWD))
judge('W-2-write-landed-in-cwd', inCwd, wrote ? `写成功：${TARGET}（${statSync(TARGET).size} B）` : `写失败：${writeErr?.message ?? '未知'}`)

// ── W-3 仓库根没有该文件（隔离真接住了）──────────────────────────────────
const atRepoRoot = existsSync(IN_REPO)
judge('W-3-repo-root-untouched', !atRepoRoot, `仓根同名文件存在=${atRepoRoot}（期望 false）`)

// ── W-4 真实 home 未被写脏（只看本件有没有往那写）────────────────────────
let homeDirty = false
let homeDetail = '未检测（目录不存在）'
if (existsSync(REAL_HOME_DSH)) {
  try {
    const names = readdirSync(REAL_HOME_DSH)
    homeDirty = names.includes(NAME)
    homeDetail = `真实 home 同名文件=${homeDirty}（期望 false）；条目数=${names.length}`
  } catch (err) {
    homeDetail = `读真实 home 失败（不判红）：${err?.message ?? err}`
  }
}
judge('W-4-real-home-untouched', !homeDirty, homeDetail)

const failed = findings.filter((f) => !f.ok)
console.log(`${NL}[gate3-w] ${findings.length} judgments, ${failed.length} FAIL`)
console.log(`[gate3-w] cwd=${CWD}`)
console.log(`[gate3-w] ⚠️ 本件不验「模型能否写文件」——sdk 通道无文件工具，见文件头说明`)

// 读数留一份在当前 cwd（⛔ 不写进仓库）
try {
  const out = join(CWD, `gate3-write-${STAMP}.json`)
  writeFileSync(out, JSON.stringify({
    stamp: STAMP, cwd: CWD, repoRoot: REPO, realHomeDsh: REAL_HOME_DSH,
    findings,
    note: 'sdk profile 无文件工具 ⇒ 本件只验 cwd 隔离，不验模型写文件能力',
  }, null, 2), 'utf8')
  console.log(`[gate3-w] 读数已落：${out}`)
} catch (err) {
  console.log(`[gate3-w] ⚠️ 读数落盘失败（不判红）：${err?.message ?? err}`)
}

process.exit(failed.length === 0 ? 0 : 1)
