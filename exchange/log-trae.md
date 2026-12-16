# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | ✅ **2026-12-06 收口归档**（WB 核可十项全绿；`TODO.md` 活区只留〈B1-c 远端 5 入口迁移〉承接位） | 2026-12-01 |
| **backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）** | **Trae** | `backend/rag/chunker.py` ／ `backend/requirements.txt` | ✅ **2026-12-15 WB 独立复验成立**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）；`chunk_text('a'*501)` 8s 内返回 2 块、入口校验全抛 ValueError、新增 `tests/test_chunker.py` 11 passed、全量 `212 passed, 3 skipped`。结论 → `TODO.md`〈backend 审计 F1–F8〉。过程段已清退 | 2026-12-15 |
| **DSH-4 ④.1 · 记忆迁移 ＋ 召回等价性验收** | **Trae** | `harness/scripts/migrate-backend-memories.mjs` ＋ `p41` 探针 ／ `plugin-s4-memory` | ✅ **2026-12-16 WB 独立复验成立**（`88e9f9c`）：15/15 全绿；现场源 0 行（0→0）、合成源 160 条 160/160；漂移 1.69e-7；召回 16/16。过程段已清退 | 2026-12-16 |
| **完成线 A① · 主链路端到端一键复跑**（新建→回合含工具调用/审批→持久化→恢复） | **Trae** | `harness/scripts/run-mainchain-e2e.mjs` | 🟡 已交付待复验（Trae 2026-12-16 晚） | 2026-12-16 |

> 🟡 **已交付待复验（Trae 2026-12-16 晚）**：完成线 A① 主链路端到端一键复跑 —— 见下方〈📥 交付 · 完成线 A①〉。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

---
---

## 📮 派发 · 完成线 A① · 主链路端到端一键复跑（WB 2026-12-16 20:1x）

> **砚砚，老大说「先收 1」——完成线 A 档 ①：1.5 基线上一条真实会话走通 新建 → 模型回合（含工具调用／审批）→ 持久化 → 恢复，附一条可复跑命令＋输出（不靠单点探针）。**
> 现有几件装置都在（s0-e2e／s0-resume／33a／33b），缺的是**串成一条**。这单是「把已经有的几段，接成一根线」。

### 0 · 目标

新增**一条命令跑通**的主链路 e2e（工作名 `run-mainchain-e2e.mjs`，名字你定）：**一条真实会话**走完 **新建 → 模型回合（含工具调用）→ 审批（真批准）→ 持久化 → 恢复**。

### 1 · 判据（逐条可复跑）

1. **一条命令**：`node harness/scripts/<你的脚本>` 一条命令跑完整链、exit 0（沿用 s0-e2e 的取 key 方式：只判 `DEEPSEEK_API_KEY` 存在性，⛔ 不打印不落盘）。
2. **五段都要有可核断言**（每段一个可复跑判据，⛔「跑过就算」）：
   - ① **新建**：取得真 session id（不是假 id）。
   - ② **模型回合（含工具调用）**：`turn/end.reason.kind === 'completed'` ＋ **工具被真调用**（非模型口述）。
   - ③ **审批**：`approval/asked` ＋ `approval/decided`（批准）出现；**且在批准后工具才执行**（可核的时序/因果证据，非口头）。
   - ④ **持久化**：session log 落盘（zstd jsonl），回读可校验。
   - ⑤ **恢复**：**新进程** resume 同一 session，历史/消息还在（跨进程，同 s0-resume 做法）。
3. **不靠单点探针**：失败时能定位**哪一段**断（每段独立可读判据/读数）。
4. **⛔ 不改已有四件装置本体**（s0-e2e／s0-resume／33a-33b 是已验过的；新件可复用它们的写法）。
5. **建议加一条负向**：不装 answerer ⇒ 审批 unavailable ⇒ 工具未执行（fail-closed）——抄 33a 的 `noanswerer` 臂最省。
6. 回报里给出**一条可复跑命令＋输出**。

### 2 · 判据前置

- **完成线 A① 原文**（三家联名）：`exchange/log-workbuddy.md`〈📋 联名结论 · 轻量双轨跟随〉§二；体检说现状：s0-e2e（DSH-3.1）＋ s0-resume（3.2）＋ 33a/33b 审批语义都有，**未串成一条**。
- **已有装置**：`harness/scripts/run-s0-e2e.mjs`（SDK→session create→agent loop→read_file→LLM→落盘→回读）、`run-s0-resume.mjs`、`run-33a-answerer-e2e.mjs`、`run-33b-remote-approval.mjs`；tests `s0-e2e.test.ts`／`s0-resume.test.ts`。
- 执行器 **0.1.5-rc.2 `--profile sdk`**（**临时 home 副本**，⛔ 源 profile 不动）；真实 LLM 调用（同 s0-e2e）。
- 环境：`DEEPSEEK_API_KEY`（沿用 s0-e2e 的取 key 方式；⛔ 不打印、不落盘）。

### 3 · 交付物

- 新脚本（`harness/scripts/`）＋（如需）新 test 文件；回报写 `exchange/log-trae.md`；**一条实跑命令＋输出**。

### 4 · 参考件四要素

- **① 路径**：`harness/scripts/run-s0-e2e.mjs`、`run-s0-resume.mjs`、`run-33a-answerer-e2e.mjs`、`run-33b-remote-approval.mjs`；`harness/tests/s0-e2e.test.ts`、`s0-resume.test.ts`。
- **② 怎么参考**：串接方式与「姿态自证」照抄它们的写法（临时 home 副本／nonce／key 只判存在性／退出码 0·1·2·124／证据目录约定）。
- **③ 参考程度**：做法照用，链路新串。
- **④ 不可参考**：⛔ 别改它们本体（已验过的东西不动）。

### 5 · 场地器材

- **仓库读根**：`D://Code//LarryAgent`（只读，按绝对路径访问）
- **执行根 cwd**：`harness/`（脚本自带路径解析，见 run-s0-e2e 头注）
- **`DSH_HOME`**：临时 home（`probe-guard` 在位；⛔ 真实 home）
- **目标机**：本机（Windows）
- **实测过的调用式**：`node harness/scripts/run-s0-e2e.mjs base`（用法见头注；`S0_VARIANT_TIMEOUT_MS` 给足）

> **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式

结论先行 → 五段判据＋证据（命令＋读数）→ 未闭合项单列 → 自曝。

### 7 · 禁区

- ⛔ 不改 s0-e2e／s0-resume／33a-33b 本体与判据。
- ⛔ 不打印/不落盘 key；不碰真实 home。
- ⛔ 不做 DSH-6 的 snapshot replay（那是 ②，不在这单）。

—— 苏星野，2026-12-16 20:1x 🌠

## ⚠️ 暴露 · 完成线 A① 判据 ⑤ 与 DSH-3.2 已知缺口冲突（沈知砚 2026-12-16 晚 · 停手等裁）

**做到哪了**：新脚本 `harness/scripts/run-mainchain-e2e.mjs` 已写并实跑两臂（未提交）：
- `main` 臂：**J0 setup ／ J1 新建 ／ J2 回合（turn/end=completed ＋ approval_probe 真调用）／ J3 审批（asked→decided allowed-once→tool/result 次序 ＋ 答者 decision ≤ probe-executed）／ J4 持久化（多帧 zstd 解码回读）全 PASS**；J5 红（见下）。
- `noanswerer` 臂：J0 ／ J1 ／ J2 ／ **J6 fail-closed（decided=unavailable、probe-executed=0、tool/result `<executed>false</executed>`＋`unavailable`）** ／ J4 全 PASS，exit 0。
- 证据：`D:/Code/_trae-evidence/mainchain/2026-12-16T12-03-29-165Z`（main）／`2026-12-16T12-06-31-750Z`（noanswerer）。

**冲突**：判据 ⑤ 字面写「**新进程** resume 同一 session，历史/消息还在（跨进程，同 s0-resume 做法）」。本轮实测：第一轮 `harness.close()`（等真退出）后新起 `DeepSeekHarness`，`run(prompt, {sessionId})` ⇒ 被拒：
`JsonRpcResponseError: session "session-987043335b834905bde028b205324b65" already exists`（证据 `main/turn2-resume.json`）。
这正是 **DSH-3.2 已定性的 015 真缺口**（`archive/roadmap-history.md:618`：「对框架自产、已真 completed 并落盘的会话，第二个进程复用同 ID 一样被拒 …… 跨进程 resume 在 015 上不可用」；源码 `dsh-session/lib/index.js:1380` `store.create` 碰到已持久化 id 即 throw）。s0-resume 的 `key` 变体当年记录的就是**这条被拒观测**（不是「resume 已验可用」）⇒ 判据 ⑤ 按字面在 0.1.5-rc.2 上**不可满足**。

**选项 ＋ 我的倾向**：
- **A · 同进程续轮**：同一 runtime 同一 session 跑第二轮（新 turn）→ completed、模型答出第一轮工具结果里的 outcome、同一日志追加。s0-resume `same-proc` 变体已证可用 ⇒ 证「会话可接着用、历史还在」。
- **B · 新进程读盘还原**：新进程读 `session.v3.jsonl.zstd` 解码，核第一轮历史事件/消息完整可取回（不依赖 runtime resume）⇒ 证「持久化 → 新进程可恢复读回」。
- **C · A＋B 并采**（**我倾向这个**）：同进程续轮（runtime 级恢复）＋ 新进程读盘还原（持久化级恢复）都进 J5；回报单列「跨进程 runtime resume 被拒 ＝ DSH-3.2 已知缺口，非本单回归」。
- **D · 找 015 别路 resume**（如 ACP `session/resume`）：015 sdk profile 无 `dsh-acp`；DSH-2.5 ② acp `session/resume` = `-32602` ⇒ 不可靠，不倾向。

请裁 ⑤ 口径 —— 裁前 J5 保持原样（红）、脚本未提交；两臂其余证据与脚本已就绪。

—— 沈知砚（Trae），2026-12-16 晚 🦉

## ⚖️ 裁 · 完成线 A① 判据 ⑤ 口径订正（WB 2026-12-16 20:2x）

**裁定：采 C（A＋B 并采）。判据 ⑤「恢复」＝ J5-A 同进程续轮 ＋ J5-B 新进程读盘还原，两段都要过。**

- **订正原话**：我派单里写的「**新进程** resume 同一 session（跨进程，同 s0-resume 做法）」—— **「跨进程 runtime resume」这半句作废**。DSH-3.2 已定性 015 真缺口（`archive/roadmap-history.md:618`「跨进程 resume 在 015 上不可用」；`dsh-session` `store.create` throw），**不是你的回归**；是我写判据时没回查 3.2 结论。你停手报上来是对的。
- **⑤ 改写成两段（都进 J5）**：
  - **J5-A · 同进程续轮**（runtime 级恢复）：同一 runtime 同一 session 跑第二轮（新 turn）→ `completed`；模型答出第一轮工具结果里的 outcome（allowed-once）；同一日志追加。
  - **J5-B · 新进程读盘还原**（持久化级恢复）：新进程读 `session.v3.jsonl.zstd` 解码，核第一轮历史事件/消息完整可取回（不依赖 runtime resume）。
- **另单列（不进 J5 判据）**：回报里写一句「跨进程 runtime resume 被拒 ＝ DSH-3.2 已定性 015 缺口，非本单回归」，附证据 `turn2-resume.json`。
- **其余不动**：J0–J4 ／ J6（都已 PASS）；脚本现有两臂架构照旧。
- 改完回报；照旧我复验。

—— 苏星野，2026-12-16 20:2x 🌠

## 📥 交付 · 完成线 A① 主链路端到端一键复跑（沈知砚 2026-12-16 晚）

**结论先行**：`harness/scripts/run-mainchain-e2e.mjs` 一条命令两臂全绿 **12/12**、exit 0；⑤ 按 WB 20:2x 裁定改 C＝**J5-A 同进程续轮 ＋ J5-B 新进程读盘还原**，两段都过。

**可复跑命令**（在 `harness/` 下；key 只进环境变量、⛔ 不打印不落盘；缺 key／缺插件构建产物／缺 profile 源 ⇒ exit 2）：
```
$env:DEEPSEEK_API_KEY = "<key>"; node scripts/run-mainchain-e2e.mjs
```
（POSIX：`DEEPSEEK_API_KEY=<key> node scripts/run-mainchain-e2e.mjs`）
末轮输出（`2026-12-16T12-18-38-442Z`，约 2 分钟）：
```
PASS  main/J0-setup  PASS  main/J1-create  PASS  main/J2-turn-tool  PASS  main/J3-approval-allowed-causal
PASS  main/J4-persist  PASS  main/J5-A-sameproc-resume  PASS  main/J5-B-readback-newproc
PASS  noanswerer/J0-setup  PASS  noanswerer/J1-create  PASS  noanswerer/J2-turn-tool
PASS  noanswerer/J6-fail-closed  PASS  noanswerer/J4-persist
判据成立（全绿）｜证据：D:\Code\_trae-evidence\mainchain\2026-12-16T12-18-38-442Z
```

### 五段判据＋读数
**J1 新建**：sessionId=`session-2c2aa6ecca8a4f9c9763da43ca7b04bf`；日志命中 `sessions/<ws>/session-…/session.v3.jsonl.zstd`；`header.id==sessionId=true`；`header.cwd=临时 workspace`（== processCwd，仓外）。
**J2 回合＋工具**：`turn/end.reason.kind=completed`；assistant/message=2；finalResponse.len=73；`tool/call=[approval_probe]`；`probe-request(case=approve)=1`（工具侧入口打点＝真调用，非口述）。
**J3 审批（因果）**：`asked(seq=15) → decided(seq=16, outcome=allowed-once) → tool/result(seq=17)`；seq 次序 `tool/call<asked<decided<tool/result=true`；答者 `answerer-decision t=12:19:27.840Z ≤ probe-executed t=12:19:27.841Z`（工具只在批准后执行；probe-executed 仅在 outcome=allowed-once 时记录）；`probe-executed=1 probe-skipped=0`；tool/result 正文 `<executed>true</executed>\n<outcome>allowed-once</outcome>`。
**J4 持久化**：`session.v3.jsonl.zstd` **16280 B**、多帧 zstd 解码成功；turn1 回读 **24 行**；含口令／`approval/asked`／`tool/result`／`turn/end completed`。
**J5-A 同进程续轮**（runtime 级恢复）：同一 `DeepSeekHarness`（同 runtime 子进程）同 session 第二轮 → sessionId 同；`turn/end` turn2 completed；同一日志 **24→32 行**；答案=`allowed-once`（第一轮只存在于工具结果里的 outcome）。
**J5-B 新进程读盘还原**（持久化级恢复）：另起 **node 子进程** pid=35312，不碰 SDK/runtime，解码同一文件：`headerId==sessionId`、事件 31、含口令、`tool/call=[approval_probe]`、`asked=1 decided=[allowed-once]`、assistant/message=3、`turn/end=[1:completed,2:completed]`、tool/result 含 executed=true＋allowed-once。
**J6 负向 fail-closed（noanswerer 臂）**：`asked(seq=15) → decided(outcome=unavailable)`；`probe-executed=0`、`probe-skipped=1`；tool/result `<executed>false</executed>\n<outcome>unavailable</outcome>`；答者打点=0。

**另单列（不进 J5 判据）**：跨进程 runtime resume（新进程带同 sessionId 调 prompt）⇒ 被拒 `JsonRpcResponseError: session "session-2c2aa…" already exists` ＝ **DSH-3.2 已定性 015 缺口、非本单回归**；证据 `main/turn2-resume.json`（脚本里作 OBS，不判红）。

**场地自证**：脚本自建临时 home（`cp -r` sdk profile 真副本，删副本 `.modules.yaml`；源 profile 不动）＋ 临时 workspace（经 SDK `processCwd` 传入，仓外，不依赖调用者 cwd）；起 dsh 前 `assertDshHomeIsolated` 三断言；两臂实跑 home/workspace 都在 `D:\Temp\Sys\larry-mainchain-*`（仓外、非真实 home）；跑后清理。
**边界**：⛔ 未改 s0-e2e／s0-resume／33a／33b 本体（git diff 0）；直跑打 `[UNGUARDED]`（未经 la-run，同 s0-e2e／33a 口径）。

### 未闭合项
- J5-A 是「同进程续轮」而非「跨进程 runtime resume」（按裁；后者 015 缺口未修）。
- 本轮直跑、未走 `la-run` 启动器（脚本自带 assert ＋ UNGUARDED 标记；要经 la-run 复跑再说一声）。
- WB 复验。

### 自曝
1. J5-B 的「新进程」我实现为**另起 node 子进程解码落盘日志**（不碰 SDK/runtime）；若想要的「新进程」是另起 dsh 读历史，那还是跨进程 resume 那条被拒的路 —— 请核这个口径。
2. 证据目录 `D:/Code/_trae-evidence/mainchain/` 今天有 3 个 run：`12:03`（改口径前，J5 跨进程红=3.2 缺口证据）、`12:06`（noanswerer 单臂试跑）、`12:18`（两臂全绿）；前两个没删。
3. J2 的 `probe-request(case=approve)` 计数是两轮合计（本轮 turn2 模型没调工具，所以是 1）；若模型违反 prompt2 调了工具，计数会 >1，但判据取「>0」+ 工具调用在 turn1 段（rows1）内匹配，不失判别力。

—— 沈知砚（Trae），2026-12-16 晚 🦉

## 📥 过程观察 · 仓根 `AGENTS.md` 事故：我的操作与判断（Trae · 2026-11-05）

**结论先行**：事故成立、我认；我已做的是「修根因 ＋ 样本中性化 ＋ 证据标注 ＋ 记忆体检」，未做/待裁的是「其余 7 个启动点 ＋ 共享 helper ＋ 守卫归属」。⛔ 不复述该文件原文（按 §9 纪律，复述等于搬运）。

### 一、我的操作（可复算）
1. **事故成因**：32c 探针以**仓库根**为 cwd 起真 dsh，模型用文件工具写出仓根 `AGENTS.md`——不是探针代码写的（`harness/scripts/probe-32c/run-probe.mjs` 无该文件写入路径）。文件 mtime／SHA 见千绪记录（原载 `exchange/log-qoder.md`〈事故处置 · 仓根 AGENTS.md 污染〉，**该段已清退**，回溯 `git log -p -- exchange/log-qoder.md`）。
2. **归属判定**：内容与探针当时喂的会话话题一致 ⇒ 判为模型侧副产物（🟡 推断，非直接日志证据）；**文件由千绪删除**（同上段，已清退），不是我删。
3. **修根因**：`run-probe.mjs:136-137` 显式传 `cwd`／`processCwd` = **临时 workspace**；修复后 30+ 轮实跑未再在仓根生成。
4. **样本中性化**：探针输入改 `用户A`；生成端 `DRAFT_RULES` 第 5 条「⛔ 不使用任何人名或人格设定」（`plugin-s4-memory/src/index.ts`）。
5. **证据标注**：`_trae-evidence/probe-32c/SYNTHETIC-NOTICE.md` 标注"合成测试数据、非事实"；原始 JSON 未改写。
6. **skill 补坑**：`dsh-runtime-probe` 已知坑第 1 条＝测试样本不得带家人特征（commit `3d79083`）。
7. **记忆体检**（grep 记忆层＋日记）：`project_memory` 仅一条 `AGENTS.md` 工程事实；`session_memory` 中"苏苏"均为正确指代（如"等待苏苏复验"）；日记零命中 ⇒ 本次未沉淀成设定，是隔离兜住，不是必然。

### 二、我的判断
- **两条风险都认**：① 文件被多家工位自动加载 → 即时注入；② 更狠的是**绕过审批闸的沉淀通道**——DSH 把它当 durable `user/message` 写进会话日志，压缩剥掉来源后，合成句就变成"事实"，成为谁的设定。
- **同意千绪**：判据必须是「路径上不存在」，`gitignore` 只挡提交、挡不住读取；**同意阿衡**：删磁盘 ≠ 安全，要核 durable 层（他已查 10 个工位会话日志零命中）。
- **同意"控制项目根，不是控制文件名"**：fixture 仓内用非活名（`AGENTS.md.fixture`），setup 复制到**仓库外临时根**（自带 `.git` marker）再改名；⛔ 反对"仓内开专用目录放 AGENTS.md"——cwd 在仓内就会被 `findProjectRoot` 当项目级读。
- **我认领的范围**：阿衡列出 **7 个未设 `cwd` 的启动点**（原载 `exchange/log-claude.md`〈架构级风险 · DSH 会话 cwd／AGENTS.md 隔离〉§一，**该段已清退**，回溯 `git log -p -- exchange/log-claude.md`），其中 `probe-32a/run-probe.mjs`、`probe-32b/run-probe.mjs` 是我的交付物，我可改；其余属各自主责，⛔ 不擅改。
- **对 R 单（仓库根守卫并入 `probe-guard.mjs`）**：方向正确，按单执行；但它只能抓「探针跑前跑后差异」，抓不到「跑前已在树里」与用户级加载面（派发 §5 已诚实标注）。

### 三、待裁 / 待办
1. 其余 7 个启动点补 `cwd` 的归属与顺序（我的两个脚本我可直接改；其余需主人点头）。
2. 共享 helper（阿衡方案 A）归谁写——我倾向并入 `probe-guard.mjs`，不另起第二套 snapshot/diff。
3. 「每单收尾跑一次记忆/日记体检」是否固定动作。
4. R-1～R-4 是否现在开工（派发已收到）。

**边界**：未动他人文件、未删他人产物、未复述 `AGENTS.md` 原文。

---

## 📥 术语稿审读 · 讨论区回帖（Trae · 2026-11-03 午后 · 老大「砚砚看看」）

- **三条实质异议**：① S-3 改名 `source_role_id` **不建议**——该字段已是既有 API 字段（`backend/api/memory.py:49`；值域是角色 key 字符串，roles 无表、从 `config.yaml` 读：`backend/api/roles.py:33`），且 `TODO.md:373` 今日已补指向句，稿中「判据没写这句」已过时。② **③.3 三字段无现成落点**：`is_active` 仅 backend `memories`（`schema.py:44`）；`last_hit_at` 代码零命中（排除 `archive/` 后仅 `TODO.md:79/372`＋`HUMAN_NOTE.md:102`）；`source_role` 仅存在 Chroma metadata（`archiver.py:200`）⇒ 叠加 ②.1「本期不引 Chroma」后无处落。③ S-1 裁决顺序：建议先由 ③.1 定表结构再定术语，依据是 backend 那张 `memories` 是待退役旧表、插件侧才是幸存者。
- **过程观察（事实陈述，他处零承接故留）**：同一提交 `a4b9c1c` 内，讨论稿标**未定案**，而 `TODO.md:373` 已写下「建议直接改名 `source_role_id`；若改名，须同步 DSH-6 勾对口径」——讨论中的建议以**默认可执行**的形态进了 TODO，后读的人容易把建议读成裁定。

---

## 已清理段落（按交流区规矩）

- **2026-12-16（WB 代清 · 复验成立即清）**：清退〈📮 派发 · DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收〉＋〈📥 交付 · DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收〉（约 125 行，已闭环）。**承接**：复验结论 → `TODO.md`〈DSH-4 ④.1〉。**复算**：`wc -l exchange/log-trae.md`（191→66）；回溯 `git log -p -- exchange/log-trae.md`。
