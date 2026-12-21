# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

> ✅ **WB 2026-12-17 10:2x 复验成立**：②.2.1 `recallMinTop` 绝对下限兜底（Trae `0cdf26f`）—— **WB 独立复跑 p221b → 12/12 PASS**、p221 → 13/13 PASS、backend 212 passed；默认 0（不生效·旧行为），阈值 `max(top1−recallDelta, recallMinTop)`；`noFallback` 拦掉时间倒序兜底。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | ✅ **2026-12-06 收口归档**（WB 核可十项全绿；`TODO.md` 活区只留〈B1-c 远端 5 入口迁移〉承接位） | 2026-12-01 |
| **backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）** | **Trae** | `backend/rag/chunker.py` ／ `backend/requirements.txt` | ✅ **2026-12-15 WB 独立复验成立**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）；`chunk_text('a'*501)` 8s 内返回 2 块、入口校验全抛 ValueError、新增 `tests/test_chunker.py` 11 passed、全量 `212 passed, 3 skipped`。结论 → `TODO.md`〈backend 审计 F1–F8〉。过程段已清退 | 2026-12-15 |
| **DSH-4 ④.1 · 记忆迁移 ＋ 召回等价性验收** | **Trae** | `harness/scripts/migrate-backend-memories.mjs` ＋ `p41` 探针 ／ `plugin-s4-memory` | ✅ **2026-12-16 WB 独立复验成立**（`88e9f9c`）：15/15 全绿；现场源 0 行（0→0）、合成源 160 条 160/160；漂移 1.69e-7；召回 16/16。过程段已清退 | 2026-12-16 |
| **完成线 A① · 主链路端到端一键复跑**（新建→回合含工具调用/审批→持久化→恢复） | **Trae** | `harness/scripts/run-mainchain-e2e.mjs` | ✅ **2026-12-16 21:0x WB 独立复验成立**（`1fe9f6a`）：**WB 带 key 独立跑 → 12/12 全 PASS**（两臂）；J5-A 同进程续轮＋J5-B 新进程读盘还原。过程段已清退 | 2026-12-16 |
| **②.2.1 `recallMinTop` 绝对下限兜底**（相对门 top1 恒过门 → 补绝对下限） | **Trae** | `harness/packages/plugin-s4-memory/src/recall.ts` ／ `index.ts` ＋ `p221b` 探针 | ✅ **2026-12-17 WB 独立复验成立**（`0cdf26f`）：WB 复跑 p221b 12/12、p221 13/13、backend 212 passed；默认 0 不生效。过程段已清退 | 2026-12-17 |
| **s0-resume 判据③ ＋ `clientPackage` 字段**（015 探针会话混入致假红／版本字段写死） | **Trae** | `harness/scripts/run-s0-resume.mjs` ＋ `harness/tests/s0-resume.test.ts` | 📮 **2026-12-21 16:5x 派发**，见下方〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉 | 2026-12-21 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派发 · s0-resume 判据③ 与 `clientPackage` 字段（WB · 2026-12-21）

> **来路**：WB 2026-12-21 用测试 key 实跑 `s0-e2e base`（**PASS**，195s）与 `s0-resume forward`（**FAIL**）。回源取证发现 **FAIL 是假红**——p1／p2 两 phase 均 `ok=true`、`turnEndKind: completed`、日志均为 v4 且 `lastEventType: turn/end`，**唯一红是判据③的日志条数**：`expect(logs.length, '③ 两次新会话应落成两条日志').toBe(2)`，实测 **4 条**。

### 0 · 目标

修两处**装置侧**问题（⛔ 都不是 0.3.0 产品问题）：

1. **判据③ 被 015 探针会话污染** —— 源 profile 挂载了 015 探针，它启动时在临时 home 里建自己的 session，混进了 `sessionLogs` 计数。
2. **`clientPackage` 证据字段写死陈旧值** —— 字段名标「实物」却写死 `0.1.5-rc.2`，**实物是 `0.3.0-rc.2`**（WB 已核 `harness/node_modules/@deepseek-ai/dsh-sdk-client/package.json`）。危害＝**误导复验方**（WB 差点据此判"跑的是 1.5"）。

### 0.5 · 合并理由与范围（同型项 · 铁律 13）

**为什么合并**：以下四项与本单**同一靶子**——「0.1.5 残留的硬编码／已移除 API」，与今天已修的 `32a`（`subagents.list()/start()`）、`33a/33b`（`session.v3`）**完全同型**。同批清掉比逐个派省往返，且能避免"修完一个、另一个继续假红"的连锁误判。

**来源**：`exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉§四「未跑脚本里的 0.1.5 残留」——**WB 2026-12-21 已逐条核实成立**（见判据 6）。

**哪件动哪棵树**（⚠️ 全部**只动装置脚本**，⛔ 不动产品包）：

| # | 文件 | 现状 | 目标 |
|---|---|---|---|
| A | `harness/scripts/run-s0-resume.mjs` ＋ `harness/tests/s0-resume.test.ts` | 判据③ 数全部 `sessionLogs`（015 探针混入）；`clientPackage` 写死 `0.1.5-rc.2` | 见判据 1–3 |
| B | `harness/scripts/archive-manifest/probe.mjs` | **4 处** v3 硬编码：`:38` `REAL_V3 = join(REAL_SESSIONS, 'session-a403f6ea86314681826ae6773f3b2eb7', 'session.v3.jsonl.zstd')`；`:130`／`:169`／`:174` 按 `endsWith('session.v3.jsonl.zstd')` 找条目 | 版本无关（同 33a/33b 的 `findSessionLog` 思路） |
| C | `harness/scripts/run-36-memory.mjs:656` ／ `harness/scripts/embed-probe/p02-dsh-integration.mjs:128` | `.filter((e) => e.type === 'user/message' && e.data?.source?.kind === 'plugin')` —— 0.3.0 该 kind 为 **`runtime-context`** ⇒ 过滤恒空 | 兼容两 kind（**须先核 0.3.0 实际取值**） |
| D | `harness/scripts/run-mainchain-e2e.mjs:463` | `cpSync(log1.path, join(rawDir, \`${sessionId1}.session.v3.jsonl.zstd\`))` —— 0.3.0 实际落 v4，**改名伪造 v3** 落盘取证 | 按原文件名拷（`basename`） |

**⛔ 明确不在本块范围**（Antigravity §三「承重墙」——性质不同、需老大拍板，**本块不得顺手改**）：`write.ts` 事务与 `status==='pending'` 守卫／`manifest.ts` 数据丢失／`probe-guard.mjs` 与 `la-run.mjs` 隔离漏口／`requiredStartupEntryIds`／`plugin-approval-answerer` 的 `DEFAULT_POLICY='approve'`／`plugin-sdk-relay` 退役评估。

**⚠️ B 项特殊**：`:38` 指向 **`REAL_SESSIONS`（真实 sessions，非临时 home）** 且写死具体 session id。**动它之前先报阻塞**——若真实 sessions 已是 v4，则该常量需老大确认取哪个 session（⛔ 不得自行挑一个）。

### 1 · 判据（逐条可复跑；缺任一条即未闭合）

**判据 0 · 已核事实（WB 2026-12-21 实测，Trae 复核即可）**

`s0-resume forward` 证据 `D:/Code/_wb-verify/s0r-030-20261221/forward.resume.json`：

- `phases`：`p1 ok=true`（`session-fb394a3d…`）／`p2 ok=true`（`session-ad8c6296…`），`turnEndKind: completed`。
- `sessionLogs` **4 条**：
  1. `…/--D-Code-LarryAgent-harness--/session-ad8c6296…/session.v4.jsonl.zstd`（`hasP2: true`，`lastEventType: turn/end`）
  2. `…/--D-Code-_trae-015--/trae-015-probe-1797841852188/session.v4.jsonl.zstd`（`bytes: 292`，`lastEventType: approval/policy`）**← 015 探针**
  3. `…/--D-Code-LarryAgent-harness--/session-fb394a3d…/session.v4.jsonl.zstd`（`hasP1: true`，`lastEventType: turn/end`）
  4. `…/--D-Code-_trae-015--/trae-015-probe-1797841844166/session.v4.jsonl.zstd` **← 015 探针**
- ⇒ **判据③ 的「2 条」期望与现场不匹配**：现场是「目标会话 2 条 ＋ 015 探针会话 2 条」。
- `triple.clientPackage` 字段原文：`"@deepseek-ai/dsh-sdk-client 0.1.5-rc.2（harness/node_modules，实物）"` ⇒ **与实物不符**。

**判据 1 · 静态：`clientPackage` 不再写死（不需 key）**

- `grep -n "0\.1\.5-rc\.2" harness/scripts/run-s0-resume.mjs` ⇒ **0 命中**（exit 1）；版本须**运行时读实物**（`require`/`readFileSync` `node_modules/@deepseek-ai/dsh-sdk-client/package.json` 的 `version`，或等价方式）。
- ⛔ **不得**改成硬编码 `0.3.0-rc.2` —— 那只是把同一个坑挪一格（下一版照样失真）。**要读实物**。

**判据 2 · 静态：判据③ 口径明确（不需 key）**

- 判据③ 须能区分**目标会话**与**015 探针会话**（`trae-015-probe-*` 前缀 / `--D-Code-_trae-015--` project 目录）。
- ⛔ **不得**简单改成 `toBe(4)` 或 `toBeGreaterThanOrEqual(2)` —— 那是**把判据放宽到失去判别力**。正确做法＝**只数目标会话**，并保留「目标会话恰 2 条」的严格性。
- ⛔ **不得**删掉或改号 015 探针（它是源 profile 的既有挂载，不在本块范围）。

**判据 3 · 实跑 `forward` 臂（需 key · 老大授权后跑）**

- `forward` 臂 **exit=0**，判据③ **PASS**（本轮为唯一 FAIL）。
- `sessionLogs` 里 015 探针会话**仍在**（证明没靠"把探针关掉"取绿）。
- 证据落 `S0_EVIDENCE_DIR`（见场地器材）。

**判据 4 · 不回归**

- `s0-resume` 其余判据（p1／p2 的 `ok`、`turnEndKind`、`hasP1`／`hasP2`、`lastEventType`）**一条不改语义**。
- `s0-e2e`（**本轮 base 已 PASS，195s**）**不得受影响** —— 若共用代码路径，改完须复跑 `s0-e2e base` 确认仍绿。

**判据 5 · 诚实边界（必写进回报）**

- ⚠️ **三个变体未跑**：`reverse`／`key`／`same-proc` 本轮**都没跑** ⇒ 本块**不得声称**「s0-resume 全臂绿」。
- ⚠️ **`s0-e2e` 的四条负向对照未跑**（`no-bundle`／`wrong-key`／`no-session-dir`／`kill-client`）⇒ 本轮只验了 `base`。
- ⛔ **不得声称**「0.3.0 主链路全绿」——本块只覆盖 `s0-e2e base` ＋ `s0-resume forward`。

**判据 6 · 同型项 B／C／D（对应 §0.5；WB 已核实现状）**

- **B · `archive-manifest/probe.mjs`**：`grep -n "session\.v3\.jsonl\.zstd" harness/scripts/archive-manifest/probe.mjs` ⇒ **0 命中**（现 4 处：`:38`／`:130`／`:169`／`:174`）。改法参照今天 `33a/33b` 的 `findSessionLog`（扫目录 ＋ 命中数≠1 报错中止，⛔ 不静默）。⚠️ **`:38` 的 `REAL_V3` 指向真实 `REAL_SESSIONS` 且写死 session id `session-a403f6ea…`** ⇒ **动它之前先报阻塞**，须老大确认取哪个 session（⛔ 不得自行挑）。
- **C · `run-36-memory.mjs:656` ／ `p02-dsh-integration.mjs:128`**：两处 `.filter(e => e.type === 'user/message' && e.data?.source?.kind === 'plugin')` ⇒ 0.3.0 该 kind 为 **`runtime-context`** ⇒ 过滤恒空。**判据**：① 先核 0.3.0 实际取值（**从本轮证据或实跑日志里读，⛔ 不凭 7 点清单的转述**）；② 改后须**兼容两 kind**（`plugin` 保留，勿删——1.5 回归要用），⛔ 不得只改成 `runtime-context`。
- **D · `run-mainchain-e2e.mjs:463`**：`grep -n "session\.v3\.jsonl\.zstd" harness/scripts/run-mainchain-e2e.mjs` ⇒ **0 命中**（现 1 处，`:463` 把 v4 **改名伪造**成 v3 落盘取证）⇒ 改按原文件名拷（`basename(log1.path)`）。⚠️ **`:25`／`:38` 是注释里的 v3 表述**，若一并改须保持与实际一致。
- **判据 6 的诚实边界**：B／C／D 三项**本轮未实跑验证**（B 涉真实 sessions、C／D 需 key）⇒ 回报须标「静态已改 · 运行时未验」，⛔ 不得声称「已验」。

### 2 · 判据前置
- **源 profile**：`D:\Code\LarryAgent\.dsh-home\profiles\sdk`（脚本 `cp -r` 真副本，源只读）。
- **0.3.0 已装**：`harness/node_modules/@deepseek-ai/dsh` ＋ `dsh-sdk-client` 均 `0.3.0-rc.2`（WB 已核）。
- **key**：判据 3 需要 `DEEPSEEK_API_KEY`。**取哪一层凭据由老大给，⛔ 值不落稿、不落任何受版本控制的文件／日志／工具输出。**
- ⚠️ **前置不通过怎么办**：源 profile 缺 → 停手报阻塞；0.3.0 未装 → 停手报阻塞；key 缺 → **判据 1＋2 做完即交付**，判据 3 标「未验」，⛔ 不得声称可跑。

### 3 · 交付物

- 改动文件（预期）：`harness/scripts/run-s0-resume.mjs`、`harness/tests/s0-resume.test.ts`。
- 证据落点：`S0_EVIDENCE_DIR`（WB 本轮用 `D:/Code/_wb-verify/s0r-030-20261221`；沿用或换新目录均可，**须在回报里写明实际值**）。
- 回报写 `exchange/log-trae.md`〈📥 交付 · s0-resume 判据③ 与 clientPackage 字段〉。
- 提交署名按项目规矩（`修（沈知砚）：…`）。

### 4 · 参考件四要素

**① 路径**
- 本轮证据（**读它即可复现判据 0**）：`D:/Code/_wb-verify/s0r-030-20261221/forward.resume.json`
- 实物版本源：`harness/node_modules/@deepseek-ai/dsh-sdk-client/package.json`
- 015 探针挂载：`harness/scripts/015-preset-probe/`（⛔ **只读参考，不改**）

**② 怎么参考**：读 `forward.resume.json` 的 `sessionLogs[].path` 与 `phases[]`，确认「4 条 = 目标 2 ＋ 015 探针 2」；读 `triple.clientPackage` 确认写死值。

**③ 参考程度**：**只借事实**，⛔ 不抄判据写法。

**④ 哪部分不可参考**
- ⛔ **不得**改 015 探针本身（源 profile 既有挂载，不在本块范围）。
- ⛔ **不得**为取绿而放宽判据（见判据 2）。
- ⚠️ 本轮证据的**路径含临时 home**（`D:\Temp\Sys\larry-s0-resume-5I2iRX`），复现时路径会变，**别把绝对路径写进判据**。

### 5 · 场地器材

- **调用式（WB 2026-12-21 实测跑通）**：`node` = `v24.14.1`（取自 Bash 通道，`D:\App\node\node.exe`）；`pnpm` = `11.7.0`。⛔ 锁定 **pnpm**，禁 `npm`／`yarn`。
- ⚠️ **`la-run` 的坑（WB 今天踩过两次）**：`la-run` 把 `cwd` 设为 `<执行根>\workspace` ⇒ **脚本路径必须给绝对路径**。
- ⚠️ **实测调用式**：
  ```
  DEEPSEEK_API_KEY=<key> S0_EVIDENCE_DIR=<dir> node harness/scripts/la-run.mjs --task <id> --evidence <已登记证据目录> -- node "D:/Code/LarryAgent/harness/scripts/run-s0-resume.mjs" forward
  ```
  变体走 `process.argv.slice(2)`（`run-s0-resume.mjs:32`），`ALL = ['forward','reverse','key','same-proc']`（`:31`）。
- ⚠️ **`DSH_REAL_API_PROFILE_HOME` 不要传** —— 脚本头注释建议传 `$HOME/.dsh/profiles`（指向**真实** profile），WB 本轮**未传**且跑通（p1／p2 均 ok）⇒ ⛔ 与 la-run 隔离原则冲突，**默认不传**；若你实测发现不传跑不起来，**先报阻塞**，⛔ 别自行改隔离口径。
- ⚠️ **已知坑（脚本头注明）**：真实调用冷跑可达 ~106s、pnpm 装插件后 node 不退出 ⇒ 给足时限（`S0_VARIANT_TIMEOUT_MS`）。WB 本轮 `forward` 用时 **160s**。
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：已登记证据目录（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式

- **结论先行**：`forward` 臂是否全绿（是／否／未验）。
- **逐条证据**：判据 0–5 各给命令 ＋ 实际输出原文（**原样落盘，禁人工改写／意译**；工具链自身的语言与编码差异原样保留，并注明取自哪条通道）。
- **未闭合项单列**（尤其无 key 时的判据 3、以及判据 5 的三条诚实边界）。
- **自曝**：跑歪了／判据要订正／发现矛盾，**直接写**。**「成因未知」是可接受的结论，别为叙事完整编一个。**
- ⛔ **诚实边界**：本块单独**不得声称**「s0-resume 全臂绿」／「0.3.0 主链路全绿」。

### 7 · 禁区

- ⛔ **不改** 015 探针本身（`harness/scripts/015-preset-probe/`，源 profile 既有挂载）。
- ⛔ **不放宽判据取绿**（不得 `toBe(4)`／`toBeGreaterThanOrEqual`）。
- ⛔ **不写死** 任何版本号到 `clientPackage`（含 `0.3.0-rc.2`）——**要读实物**。
- ⛔ **不改** `s0-resume` 其余判据语义；⛔ **不改** `s0-e2e` 判据（本轮 base 已 PASS）。
- ⛔ **不改** `.dsh-home/` 源 profile。
- ⛔ **不删** 既有判据编号。
- ⛔ **凭据值不落任何受版本控制的文件／日志／工具输出／回报**；只写「取哪一层」。
- ⛔ **测试数据不带真实身份**：现有 prompt／nonce 保持中性；若新增 fixture，用 `用户A`／`foo`／`bar`，⛔ 不许用任何真人名或六位 AI 的名字／昵称，⛔ 不许生成人设式内容，⛔ 输出路径显式指向临时目录。
- ⛔ **不用 `git rm`**（全局禁用）；⛔ **不 push**（通知老大）。

---

## 📥 交付 · s0-resume 判据③ 与 `clientPackage` 字段（沈知砚 · 2026-12-21）

**结论先行**：**`s0-resume forward` 臂 exit=0 全绿**（1 test passed）；`s0-e2e base` 复跑仍 **PASS exit=0**。判据 0–6 全过（B／C／D 按派单口径为「静态已改 · 运行时未验」）。改动共 5 文件：`harness/tests/s0-resume.test.ts`（A）＋ `archive-manifest/probe.mjs`（B）＋ `run-36-memory.mjs`／`p02-dsh-integration.mjs`（C）＋ `run-mainchain-e2e.mjs`（D）。

### 判据 0 · 已核事实复核
读 WB 证据 `D:/Code/_wb-verify/s0r-030-20261221/forward.resume.json`：`phases` p1／p2 均 `ok=true`、`turnEndKind=completed`；`sessionLogs` 4 条 ＝ 目标会话 2（`--D-Code-LarryAgent-harness--`，`lastEventType=turn/end`）＋ 015 探针 2（`--D-Code-_trae-015--/trae-015-probe-*`，`lastEventType=approval/policy`）；`triple.clientPackage` 为写死的 `0.1.5-rc.2（harness/node_modules，实物）`。成立。

### 判据 1 · 静态：`clientPackage` 不再写死
- `Select-String harness/scripts/run-s0-resume.mjs -Pattern "0\.1\.5-rc\.2"` ⇒ **hits=0**（测试文件里的陈旧注释也一并去掉）。
- 实现：`clientPackageLabel()` 运行时 `readFileSync(harness/node_modules/@deepseek-ai/dsh-sdk-client/package.json)` 读 `name`＋`version`。本轮实跑证据原文：`"clientPackage": "@deepseek-ai/dsh-sdk-client 0.3.0-rc.2（harness/node_modules，实物）"`（**不是**硬编码 0.3.0）。

### 判据 2 · 静态：判据③ 口径明确
- 新增 `is015ProbeLog(path)`：按 `/\/trae-015-probe-[^/]+\//` 或 `/\/--D-Code-_trae-015--\//` 排除 015 探针会话。
- `forward` 分支：`const logs = evidence.sessionLogs.filter((l) => !is015ProbeLog(l.path))` → 仍严格 `expect(logs.length, …).toBe(2)`（⛔ 未放宽成 4／≥2）；`evidence.sessionLogs` 本身不过滤（015 探针会话仍入证据）。015 探针本身未动。

### 判据 3 · 实跑 `forward` 臂（临时 key 经 env 注入）
- 调用：`la-run.mjs --task s0r-030-20261221b --evidence D:\Code\_trae-evidence\s0r -- node D:/Code/LarryAgent/harness/scripts/run-s0-resume.mjs forward`（未传 `DSH_REAL_API_PROFILE_HOME`）
- 原文：`✓ tests/s0-resume.test.ts (1 test) 1 passed`／`[s0r] forward exit=0 PASS 235s`／`[la-run] GUARD green exit=0`／`exit=0`。
- 证据 `D:\Code\_trae-evidence\s0r\forward.resume.json`：`clientPackage` 已读实物 `0.3.0-rc.2`；`sessionLogs` 仍 4 条，015 探针会话仍在（`trae-015-probe-1797843999317`／`trae-015-probe-1797843961991`，各 ~291/295 B，`approval/policy`）⇒ 没靠关探针取绿。

### 判据 4 · 不回归
- `s0-resume` 其余判据（p1／p2 `ok`、`turnEndKind`、`hasP1`／`hasP2`、`lastEventType`）一条未改语义。
- `s0-e2e base` 复跑：`la-run.mjs --task s0e-base-030-20261221 --evidence D:\Code\_trae-evidence\s0e -- node D:/Code/LarryAgent/harness/scripts/run-s0-e2e.mjs base` ⇒ `✓ tests/s0-e2e.test.ts 1 passed`／`[s0] base exit=0 PASS 305s`／`exit=0`，证据 `D:\Code\_trae-evidence\s0e\base.evidence.json`。

### 判据 5 · 诚实边界
- ⚠️ `reverse`／`key`／`same-proc` 三个变体**未跑**；`s0-e2e` 四条负向对照未跑 ⇒ **不声称**「s0-resume 全臂绿」／「0.3.0 主链路全绿」。
- 判据 3 首轮曾遇**装置侧 afterAll 清理超时**（见自曝 1），修后复跑才是上面读数。

### 判据 6 · 同型项 B／C／D（**静态已改 · 运行时未验**）
- **B · `archive-manifest/probe.mjs`**：`session.v3.jsonl.zstd` 命中 **0**（原 4 处：`:38`／`:130`／`:169`／`:174` 全改）。新增 `findSessionLog(dir)`：`readdirSync` 匹配 `/^session\..+\.jsonl\.zstd$/`，**命中数 ≠ 1 报前置缺失 exit=2**（不静默）；条目匹配改用 `basename(realLog)`。⚠️：核过真实 sessions —— `session-a403f6ea…` 目录里**仍是 `session.v3.jsonl.zstd`**（2026-12-21 实查），**未触发**「已是 v4 ⇒ 需老大确认取哪个 session」的条件；**沿用原 session id 未另挑**。`node --check` 过。未实跑（按派单不要求）。
- **C · `run-36-memory.mjs`／`p02-dsh-integration.mjs`**：0.3.0 实际 kind 从本轮实测证据读（`_trae-evidence/33a/main/sessionlogs/*.decoded.jsonl` 里 `"source":{"kind":…}` 分布含 `runtime-context` 出现 2 次，另有 user／system-prompt／skill-catalog／time-context／fallback／model／tool）；两处 filter 改 `kind === 'plugin' || kind === 'runtime-context'`（保留 `plugin`，未只改一种），`node --check` 过。未实跑。
- **D · `run-mainchain-e2e.mjs`**：`session.v3.jsonl.zstd` 命中 **0**（原 `:463` 改 `basename(log1.path)`）；头注释 `:25`／`:38` 的 v3 表述一并改为「`session.*.jsonl.zstd`（0.3.0 为 v4）」；`node --check` 过。未实跑。

### 自曝／观察
1. **afterAll 清理钩子默认 10 s 超时（装置侧）**：首轮 `forward` 的 test 判据本身已 `1 passed`（判据③ 绿），但套件 `exit=1` —— `afterAll` 里 `rmSync(home)` 删含 node_modules 副本的临时 home 实测耗时 ~153 s（75744 ms → 229447 ms），超 vitest 默认 hook 超时。给 `afterAll` 加显式超时 `300_000`（**不改任何判据语义**），复跑 exit=0。WB 轮可能没暴露这一层（当时 test 已红）。
2. **`run-s0-resume.mjs:72` 的默认 profile 源**：未传 `DSH_REAL_API_PROFILE_HOME` 时脚本默认填 `~/.dsh/profiles`（本轮打印 `[s0r] profiles=C:\Users\SuLarry\.dsh\profiles`），测试 `cp -r` 的源是**真实 `~/.dsh/profiles/sdk`**（只读复制，未改源）；而 `s0-e2e` 默认用仓库 `.dsh-home/profiles`（本轮打印 `profiles=D:\Code\LarryAgent\.dsh-home\profiles（来源：默认）`）。两条默认口径不同，按派单未改，供 WB 知悉。
3. **证据落点**：`S0_EVIDENCE_DIR` 用 `D:\Code\_trae-evidence\s0r`（forward）与 `D:\Code\_trae-evidence\s0e`（s0-e2e base），均在已登记 EX-02 下（已在 `_ASSET.md` 更新条目）。
4. 场地五字段实际值：仓库读根 `D:\Code\LarryAgent`；forward 执行根 `D:\LA-runs\s0r-030-20261221b`（`cwd=<根>\workspace`，`pwd -P` 同）、`DSH_HOME=D:\LA-runs\s0r-030-20261221b\home`（测试内在临时 home `D:\Temp\Sys\larry-s0-resume-*`，afterAll 已删）；s0-e2e 执行根 `D:\LA-runs\s0e-base-030-20261221`（`cwd=<根>\workspace`）、`DSH_HOME=<根>\home`；目标机 本机。首轮失败任务根 `D:\LA-runs\s0r-030-20261221` 由 la-run 普通失败清理（removed=4），无 `.ABORT-*`。凭据：老大临时测试 key，env 注入，未落稿。

---

## 已清理段落（按交流区规矩）

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
