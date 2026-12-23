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
| **Antigravity 报告「承重墙」tier2 四项小修**（write.ts 状态守卫＋事务／manifest.ts 数据丢失／probe-guard·la-run 漏口／answerer DEFAULT_POLICY fail-closed） | **Trae** | `plugin-s4-memory/src/{write,manifest}.ts`＋`index.ts:622` ／ `plugin-approval-answerer/src/index.ts` ／ `scripts/{embed-probe/probe-guard.mjs,la-run.mjs}` | ✅ **2026-12-22 WB 独立复验成立**（`45a4c3f`；自跑 verify-a/b/c/d = 5/5・6/6・7/7・5/5 ＋ 回归 5 项；bundle 补口 WB `85b842f`）＋ profile 副本已同步（10/10 SHA）；过程段已清退 | 2026-12-22 |
| **Antigravity 报告 tier3 收尾**（package.json `files`＋`peerDependencies`／`mapQuery||sessionQuery` 对调／`anyRows` 探针口径／`workspace-probe` 标停用／`userMessageText` 口径／E3 库非空探针改判） | **Trae** | `plugin-s4-memory/{package.json,src/index.ts}` ／ `scripts/embed-probe/{p34,p221}` ／ `scripts/workspace-probe/`（注释） | ✅ **2026-12-22 WB 独立复验成立**（E1/E2/E4/E5 `faa4188`；E3 老大裁 (a) → `2a5f311`；WB 自跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0）＋ docs 口径派 Qoder；过程段已清退 | 2026-12-22 |
| **tier2 同链路隐患小修**（`unavailable` 草稿可重审：不永久标 unavailable；`approvalRequested` 放行重试） | **Trae** | `plugin-s4-memory/src/write.ts` ＋ `src/index.ts` | ✅ **2026-12-22 WB 独立复验成立**（`47e9f64`；自跑 verify-h 4/4 ＋ verify-a 5/5 ＋ 32c migration-check；profile 副本已同步；32b W-4 要 key 未跑·读码核） | 2026-12-22 |
| **tier1 · 官方审批桥 e2e**（`approvalRequests:true`＋`client.onRequest()`：allowed-once／rejected／抛错／非法返回／超时；⛔ 不退役 relay） | **Trae** | `harness/scripts/run-t1-approval-bridge-e2e.mjs`（新） | 📥 已交付（2026-12-23，`4767e8a`）：10 臂 **11/11 findings PASS**，证据 `D:/Code/_trae-evidence/t1-approval-bridge/2026-12-23T01-55-43-699Z/`；待 WB 复验 | 2026-12-23 |
| **J6 判据改判落地（装置）**（A 臂走人审闸写 `kind='memory'` ／ J6-a 同口径 ／ **新增 J6-h transcript-only 不召回**；老大 09:57 裁 A） | **Trae** | `harness/scripts/run-36-memory.mjs` `phaseJ6` | 📥 已交付（2026-12-23，`131eed0`）：**14 findings 全 PASS**，证据 `D:/Code/_trae-evidence/36/run-j6-1223-trae2/`；B 臂显式 `injectSection:true`（默认面已 context-only）；J5 回归 5/5 PASS；待 WB 复验 | 2026-12-23 |
| **p02 归因修复**（0.3.0 `refreshContext` 重跑 provider → context 面语义文本被冲回 fallback；让 `recallText` provider 认语义缓存） | **Trae** | `plugin-s4-memory/src/index.ts`（build 后报 WB 同步 profile） | 📥 已交付（2026-12-23，`36e7d8e`）：build 过；staging profile 自验 **p02 2/2 PASS**；p08 12/0／j5 5/5；p221／p221b／p34 仅差**部署件同源哨兵**（待 WB 同步 `.dsh-home` 副本后复跑）；待 WB 复验 | 2026-12-23 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📮 **2026-12-23 已派 Trae 3 件**：①〈tier1 · 官方审批桥 e2e〉（📥 已交付 `4767e8a`／`3c0e665`，**待 WB 复验**）②〈J6 判据改判落地（装置）〉（老大 09:57 裁 A；📮 在飞）③〈p02 归因修复〉（📮 新派：0.3.0 `refreshContext` 重跑 provider 冲掉 context 面语义文本）→ 见下方各〈📮 派发〉。
> 📌 在飞 2 件（J6 装置改判、p02 归因修复）；tier1 交付待复验。其余无在飞（见〈已清理段落〉）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。


## 📮 派发 · tier1 官方审批桥 e2e（WB · 2026-12-23）

> **来路**：`TODO.md`〈Antigravity 报告 · 销账后结转〉tier1 条（原 Antigravity 报告）。老大 2026-12-23 交办把「未跑清单」清掉，tier1 一并开工。
> **要 key**：是 —— **老大直接把 key 发给接单人**（⛔ 不用 WB 转）。

### 0 · 目标

在 0.3.0-rc.2 上实测官方 SDK 审批桥（WB 已静态读过源码，接口在）：
- 客户端选项：`new DeepSeekHarness({ approvalRequests: true, ... })`（`dsh-sdk-client/src/api.ts:30,81`；`initialize({approvalRequests:true})`）
- 装 handler：`client.onRequest(handler)` —— 注释明写 **"install client.onRequest() after client.start() and before harness.start()"**（`dsh-sdk-client/src/types.ts:69`；实现 `client.ts:323`）
- 协议：`approval/request`，params = `{sessionId, toolName, callId?, reason?}`，result = `{outcome: 'allowed-once' | 'rejected' | 'cancelled'}`（`dsh-sdk-protocol/src/types.ts:227-247`）

✅ 本单**只做验证**（新 e2e 脚本 ＋ 证据 ＋ findings）。
⛔ **不做**：退役 `plugin-sdk-relay` ／瘦身 `plugin-approval-remote-answerer` ／改产品代码（那些等 e2e 成立后另议）。

### 1 · 判据（逐条落 findings 行：id / 期望 / 实际）

| # | 判据 | 期望 |
|---|---|---|
| **T1-1** | 装 `plugin-approval-probe`（带审批的探针工具）＋ `approvalRequests:true` ＋ `client.onRequest(handler)` → 一条 prompt 触发工具 → handler 收到 `approval/request`，params：`sessionId` 非空 ／ `toolName` 为实际名 ／ `callId`／`reason` 有则原样 | 收到 ≥1 条，字段齐 |
| **T1-2** | handler 返回 `{outcome:'allowed-once'}` ⇒ 工具真的执行（probe-executed=1；tool/result 有执行痕迹；turn completed） | 执行 |
| **T1-3** | handler 返回 `{outcome:'rejected'}` ⇒ 不执行（probe-executed=0）；tool/result 的 outcome=rejected | 不执行 |
| **T1-4** | handler **抛错**（throw）⇒ dsh 侧归一到 `unavailable`（fail-closed，不执行） | unavailable |
| **T1-5** | handler 返回**非法值**（如 `{outcome:'bogus'}`／`null`／`{}`／非对象）⇒ 归一到 `unavailable` | unavailable |
| **T1-6** | handler **不回**（promise 不 settle）⇒ 实测 dsh 的时限行为：等多久？超时后落什么 outcome？（如实记录，⛔ 不预设；若官方无超时 ⇒ 写明「官方桥无超时语义」也是结论） | 观察 ＋ 如实记 |
| **T1-7** | 正控：同一装置但**不设** `approvalRequests:true` ⇒ client **收不到** `approval/request`（「omission leaves existing answerers in control」） | 收不到 |
| **T1-8** | （可得则做）`approvalRequests:true` 但**不装** onRequest ⇒ 实际发生什么？如实记 | 观察 |

⚠️ **否定项（T1-4/5/6）必须同时断言「本轮确实收到过 approval/request」（正锚）** —— 否则「没收到请求」会假绿。
⚠️ 判据细节可按实测定，但**每一条要有 findings 行**；改动要写明为什么。

### 2 · 场地／纪律

- 新脚本放 `harness/scripts/`（建议名 `run-t1-approval-bridge-e2e.mjs`），照 `run-33a-answerer-e2e.mjs` / `run-mainchain-e2e.mjs` 既有形态：临时 home（cpSync profile 副本 ＋ 删 `.modules.yaml`）／`assertDshHomeIsolated`／`markUnguarded`／evidence 落 `D:/Code/_trae-evidence/t1-approval-bridge/`。
- 跑：经 `la-run`（`node harness/scripts/la-run.mjs --task <id> --evidence <dir> -- node ...`）。
- key：只判存在性＋透传 env；⛔ 不打印／不落盘／不进证据。
- ⛔ 不改 `.dsh-home`（要同步 profile 副本找 WB）。
- 新脚本是起 dsh 的入口 ⇒ 在 `harness/scripts/la-run-startpoints.md` 登记。

### 3 · 交付

- 代码 commit（⛔ 不 push）＋ 证据目录 ＋ `exchange/log-trae.md` 回报：每条判据读数 ＋ 一句「官方桥能否替代 `plugin-sdk-relay`」（仅建议，不实施）。

## 📥 交付 · tier1 官方审批桥 e2e（Trae · 2026-12-23）

**实现**：`4767e8a` — 新增 `harness/scripts/run-t1-approval-bridge-e2e.mjs`（10 臂）＋ `harness/scripts/la-run-startpoints.md` 登记 #25。
**实跑**（经 la-run，task `t1-approval-bridge-full-1`，guard green）：**11/11 findings PASS**；另冒烟 `t1-approval-bridge-smoke-1`（allowed 臂）同绿。
**证据**：`D:/Code/_trae-evidence/t1-approval-bridge/2026-12-23T01-55-43-699Z/`（10 臂目录＋`probe.log`＋`handler.log.jsonl`＋`summary.json`）。凭据扫描 0 命中。

| 判据 | 臂 | 读数 |
|---|---|---|
| T1-1 | allowed | handler 收 1 条 `approval/request`；params `{sessionId: 非空且==run.sessionId，toolName:'approval_probe'，callId:'call_00_…'，reason:'case=allowed'}` 四字段齐 |
| T1-2 | allowed | 回 allowed-once ⇒ probe-executed=1／probe-skipped=0；decided=allowed-once；tool/result `<executed>true</executed>`＋allowed-once；turn completed |
| T1-3 | rejected | probe-executed=0／probe-skipped=1；decided=rejected；tool/result `<executed>false</executed>`＋rejected |
| T1-4 | throw | handler 抛错 ⇒ decided=unavailable；probe-executed=0；tool/result executed=false＋unavailable（正锚：收到 1 条） |
| T1-5 | invalid-*×4 | `{outcome:'bogus'}`／`null`／`{}`／`'allowed-once'`（非对象）四种非法值 ⇒ 全 unavailable、未执行（各臂正锚收到 1 条） |
| T1-6 | silent | handler 不 settle：**dsh 自身无超时语义**；工具侧 `timeoutMs:30000` 到点 abort（probe-abort 打点）⇒ decided=**cancelled**、executed=false；run 39.6s（含启动） |
| T1-7 | off | 不设 approvalRequests ⇒ handler 收 0 条；正锚 approval/asked=1；无答者⇒decided=unavailable、未执行 |
| T1-8 | nohandler | approvalRequests:true 但不装 onRequest ⇒ approval/asked=1；decided=unavailable（fail-closed）、probe-skipped=1、executed=false、无异常 |

**建议（仅建议，未实施）**：机制面「官方桥能接住审批」成立——allowed-once/rejected 正常生效，抛错／非法值／不 settle（被工具侧 abort）／不装 handler 全部 fail-closed 到 unavailable 或 cancelled；`abort` 语义落 cancelled。未覆盖面：本装置是同进程 `client.onRequest`，跨进程/远端场景未测；`plugin-sdk-relay`＋remote-answerer 的远端链路是否仍有独立价值，请老大／WB 另议。⛔ 未改产品代码。

## 📮 派发 · J6 判据改判落地（装置）（WB · 2026-12-23）

> **来路**：老大 2026-12-23 09:57 裁「**按 A 来**」（三选项 A：J6 的 A 臂改走人审闸/摘要写入产 `kind='memory'` 行，B 会话再问；另加「transcript-only 不召回」负向判据）。背景见 `TODO.md`〈12-23 清账〉⑧ ＋ 待裁①。
> **要 key**：是 —— **老大直接把 key 发给接单人**（A 臂带 key 才有真 open turn，gate 才可能 allowed-once）。

### 0 · 背景（WB 12-23 实测，已归因）

- 带 key 跑 `S36_PHASE=j6`：**FAIL ×2**（`J6-b-answer-contains-nonce`／`J6-d-b-frame-face-nonce`）。证据 `D:/Code/_wb-verify/20261223-unrun/36j6/run-j6-1223/`。
- 根因：A 会话「user message 直接陈述」写进库的 3 行全是 `kind='transcript'`（embedding NULL）；**③.4（`b9e3734` 2026-11-22 起）两条召回 SQL 只取 `kind='memory'`** ⇒ B 不召回。`write.ts:47` 是唯一写 `kind='memory'` 的入口，**只在人审闸内**。
- 顺带：`J6-a-premise-row` 反而 PASS —— `findNonceRow` 全表查（不看 kind），与召回不同口径。

### 1 · 要做的（A 案 · 只改装置，⛔ 不改产品代码）

**A1 · A 臂改走人审闸 → 产 `kind='memory'` 行**
- 复用 32b 装置：`harness/scripts/probe-32b/plugin`（trigger，⛔ 产品部署不要装）＋ `plugin-approval-answerer`（`policy: approve`）—— 它在真 open turn 的首个 `user/message` 事件后调 `memoryWriteGate`：staging → 审批（allowed-once）→ `write.ts` 落 `kind='memory'` 行。接法照 `probe-32b/run-probe.mjs` 的 `runCase`（cpSync 插件进临时 home 的 `node_modules/@larryagent/` ＋ patch insert ＋ env）。
- `P32B_CONTENT` ＝ 含 nonce 的摘要（如「我的项目代号是 PING-<nonce>」）。
- A 会话**带 key**（不再走「无 key 省预算」——无 key 时 turn 很快 error 结束，open-turn 前提不成立 ⇒ gate 会 `unavailable`；32b W-6 已证）。
- A 后断言：库里存在 `kind='memory'` 且 content 含 nonce 的行；gate outcome=allowed-once。

**A2 · `J6-a-premise-row` 改同口径**
- `findNonceRow` 加 kind 过滤（或另断言该行 `kind='memory'`）——⛔ 不再全表查说「库里有」。

**A3 · 新增负向判据 `J6-h-transcript-only-not-recalled`**（与 E3 同向）
- **独立新库**（不复用 A 的库）：一个**无 key** 会话，user message 陈述 nonce2（→ 落 transcript 行）→ 全新会话 B2（带 key）问同句 → 断言：① 前置：库里确有含 nonce2 的 `kind='transcript'` 行 ② B2 `system/message` 帧**不含** nonce2 ③ B2 回答**不含** nonce2 ④ B2 `turn/end.reason.kind==='completed'`（防真空）⇒ 「transcript-only 不召回」成立。

**A4 · 保留、不弱化**
- `J6-b`（B 回答含 nonce）／`J6-c`（B completed）／`J6-d`（`system/message` 帧含 nonce）／`J6-e`／`J6-f`（空库负向）／`J6-g` 预算（≤10；A 带 key 后如实数——现 3 → 约 6–7，仍 ≤10）。
- 判据 id 只加不删；要改名写明理由。

### 2 · 场地／纪律

- 同 run-36 现行形态：临时 home、`seedProfileHome`、`assertDshHomeIsolated`、`markUnguarded`、`S36_EVIDENCE_DIR`＋`S36_RUN`。
- ⛔ 不动 `docs/`（J6 口径文字另派 Qoder）。
- commit（⛔ 不 push）＋ `exchange/log-trae.md` 回报：改了什么、逐条 findings 读数、实跑命令。

## 📥 交付 · J6 判据改判落地（装置）（Trae · 2026-12-23）

**实现**：`131eed0` — `harness/scripts/run-36-memory.mjs`（`phaseJ6` 改判；`mountPlugin`／`runOnce` 支持附加装置插件＋子进程 env＋afterRun；`findNonceRow` 加可选 kind 过滤，默认路径不变）。
**实跑**（经 la-run，task `j6-rerun-t1-2`，guard green）：**14 findings 全 PASS**。证据 `D:/Code/_trae-evidence/36/run-j6-1223-trae2/`。
**回归**：`S36_PHASE=j5`（task `j6-regress-j5`）→ J5 ×5 PASS（证据 `.../run-j5-regress-1223/`）。

### 改了什么

- **A1**：A 臂改**带 key** ＋ 挂 32b trigger（`probe-32b/plugin`）＋ `plugin-approval-answerer`（`policy: approve`）；trigger 在真 open turn 首个 `user/message` 后调 `memoryWriteGate`（stage → allowed-once → `write.ts` 落 `kind='memory'`）；`P32B_CONTENT` 含 nonce；`afterRun` 等 decision 帧后再 500ms 才 close（防闸被掐）。
- **A2**：`J6-a-premise-row` → `findNonceRow(sharedDb, nonce, 'memory')`（只认 `kind='memory'`）＋ 断言 gate outcome=`allowed-once`。
- **A3**：新增 `J6-h-transcript-only-not-recalled`（独立新库 `larry-memory-j6-h.db`；A2 无 key 只留 transcript 行；B2 带 key 同问）。
- **A4**：J6-b/c/e/f 原样；J6-g 计数改 4（A×1＋B×1＋负向×1＋h-B2×1）。
- ⚠️ **实跑发现并修（装置配置）**：**3.9.1-b（`55ae302`）起召回默认面＝context-only**（`injectSection:false`）⇒ 召回落 synthetic `user/message` 帧，`J6-d` 按 J0 定帧查 `system/message` 会假红（首轮 `run-j6-1223-trae` 实测：J6-b PASS／J6-d FAIL，nonce 在 seq=9 的 `user/message` runtime-context 帧）。**装置侧显式给 B／负向／h-B2 挂 `injectSection: true`**（同 J5 两臂配置）⇒ J6-d PASS、J6-h 的「system/message 不含 nonce2」也不再真空（context 面附记亦不含）。⛔ 未改产品代码与判据 id。

### 逐条读数（run-j6-1223-trae2）

| 判据 | 结果 |
|---|---|
| J6-a-premise-row | PASS：库有含 nonce 的 `kind='memory'` 行 id=2；gate outcome=allowed-once（writtenId=2） |
| J6-b-answer-contains-nonce | PASS：B 回答逐字含 nonce（无重试） |
| J6-c-b-completed | PASS：B `turn/end.reason.kind=completed` |
| J6-d-b-frame-face-nonce | PASS：B `system/message` 帧原文含 nonce |
| J6-e／J6-f 负向 | PASS：同问句不含 nonce ＋ 非空回答 ＋ completed |
| **J6-h**-transcript-only-not-recalled | PASS：前置 transcript 行 ×1／memory 行 ×0；B2 `system/message` 不含 nonce2（context 面亦不含）；B2 回答不含 nonce2；completed |
| J6-g | OBS：真调用 4 次 ≤10 |

**实跑命令**：
`$env:S36_KEY_FILE=<key文件>; $env:S36_PHASE='j6'; $env:S36_RUN='run-j6-1223-trae2'; node harness/scripts/la-run.mjs --task j6-rerun-t1-2 --evidence D:/Code/_trae-evidence/36 -- node D:/Code/LarryAgent/harness/scripts/run-36-memory.mjs`

**诚实边界**：① 首轮 `run-j6-1223-trae`（J6-d 红）保留作发现物证；② J6-h 判据按派单只判 `system/message` 帧，context 面为附记 obs；③ J6-b 认的是「召回注入管道通」（docs 边界注记同层），不声称语义检索质量。

## 📮 派发 · p02 归因修复：context 面语义召回被 0.3.0 `refreshContext` 冲掉（WB · 2026-12-23）

> **来路**：12-23 清账 `p02-dsh-integration` FAIL（`P4-dsh-context-face-semantic`）→ WB 12-23 10:0x 带诊断副本实跑归因（证据 `D:/Code/_wb-verify/20261223-unrun/p02-diag/`）。
> **要 key**：否（p02 是 0 token 无 key 探针）。

### 0 · 归因（已实证）

诊断副本 ＝ p02 ＋ 给 s4-memory 挂 `recallGateLogPath`／`recallDedupLogPath`／`degradedLogPath`（写进临时 home 的 patch，不改产品）：

- `gate.log`：**`candidates=24 kept=2 blocked=22 blocked_top=0.543077 top1=0.779806 delta=0.2 limit=6 minTop=0 reason=ok`**
  ⇒ **语义召回算对了**（top1 0.7798＝target id=1；kept=2）；`query` 取到了（不是 no-query）；`degraded.log` 不存在。
- 但 context 面实际文本仍是 **`## LarryAgent 记忆召回（最近 6 条）`**（时间倒序 fallback）→ P4 红。

**根因**：0.3.0 的 `step()` 在 waterfall 之后又调 `systemPrompt.refreshContext(assembly, context)`（`dsh-agent-loop/lib/index.js` `step()`：`refreshContext(...)` → `renderContextSections` → `runtimeContext.project`，在 append 之前）；而 **`refreshContext` 对每个 context 条目重新 `resolveContext(provider, context)`**（`dsh-system-prompt/lib/index.js:564-586`）→ 把 s4-memory 注册的 provider `recallText(context)` 再求值一次，返回 `fallbackRecallText`（最近 N 条）→ **覆盖掉 waterfall 里刚替换上的「语义 top-」文本**。
- 即：`system-prompt/assemble` 的替换只保住 `sections`（→ `assembly.systemUpdates` 的 system/message 帧；j5 的 injectSection 面今天仍 PASS），**没保住 context 面（默认注入面 `injectContext: true`）**。
- 0.1.5 没这层（p02 12-17 09:52 旧证 2/2），升锚后新出现。

### 1 · 要做的（⛔ 不动 p02 判据）

让 context 面在 0.3.0 下也拿到语义文本。方向供参考（可选更稳的）：

- **最小改法**：waterfall handler 里把 `semanticRecallText` 的结果按 session 存一份（如 `lastSemanticBySession.set(sessionId, semantic.text)`），provider `recallText(context)` 优先返回该缓存（无缓存才走原 fallback 逻辑）；⚠️ 下一轮 waterfall 会刷新缓存、别串轮（缓存与 query/session 绑定）；`anyRows=0`（E3）等空态语义别被改坏。
- 或：看 0.3.0 有无「refreshContext 之后的替换点／runtimeContext 官方面」可用。
- ⚠️ 改完 `pnpm --filter @larryagent/plugin-s4-memory run build`，**报 WB 同步 `.dsh-home` profile 副本**（⛔ 别自己改 `.dsh-home`）。

### 2 · 判据 ＋ 回归

- `node harness/scripts/embed-probe/p02-dsh-integration.mjs` → **2/2 PASS**：`P4-dsh-context-face-semantic` 含「语义 top-」＋ target id=1 正文；`P4-dsh-single-block` 标题 1 次。
- 回归（WB 会复跑）：`p34` 12/0／`p221` 13/13／`p08` 12/0／`p221b` 12/0／`run-36` j5（J5-a/b/c）／`32b` W-1～W-6。
- ⛔ 不改 p02 断言、⛔ 不动 docs。

## 📥 交付 · p02 归因修复（Trae · 2026-12-23）

**实现**：`36e7d8e` — `harness/packages/plugin-s4-memory/src/index.ts`（+15 行；`pnpm --filter @larryagent/plugin-s4-memory run build` 已过；lib 未入库）。
**改法**：装配瀑布算出 `finalText` 后按 `sessionId` 存 `{query, text}`（`lastRecallBySession`）；provider `recallText(context)` 被 `refreshContext` 重跑时 —— `anyRows=0`（E3）仍先返回 `''`；缓存命中且当前 query 一致（`currentRecallQuery`＝`lastUserTextFromSession || lastUserBySession`，与 `semanticRecallText` 同一取法）⇒ 原样返回瀑布最终文本（语义 top-N／minTop `noFallback` 的空串都保住）；无缓存或 query 变了 ⇒ 原时间倒序 fallback／占位逻辑不变。⛔ 未改 p02 断言、未改 docs、未动 `.dsh-home`。

**自验（正式件待 WB 同步部署件）**：
- ⚠️ 正式 `p02-dsh-integration.mjs` 把 `.dsh-home` profile 的 `node_modules` junction 进来 ⇒ 同步前跑的是**旧部署件**（本单不代为同步）。
- **staging profile 自验**（临时副本 D:/Temp/p02-stage：其余 `node_modules` 项 junction 源，仅 `plugin-s4-memory` 换源构建件；p02 副本仅改 `SRC_SDK`／`EVIDENCE` 两行，经 la-run 跑，跑完即删）：**2/2 PASS** — `P4-dsh-context-face-semantic`（含「语义 top-」＋ target id=1 正文）／`P4-dsh-single-block`（标题 ×1）；物证 `D:/Code/_trae-evidence/p02-vector-recall/pre-sync-staged-P4-dsh-integration.json`。
- **回归（本机实测）**：`p08` **12/0 PASS**；`run-36 j5` **5/5 PASS**（`_trae-evidence/36/run-j5-regress-p02fix/`）；`p221` **12/13**、`p221b` **11/12** —— 唯一 FAIL 均为**部署件同源哨兵**（`R-8-deployed-sentinel`／`F-0-deploy-sync`：`.dsh-home` 副本与源构建 sha 不同）；`p34` 因同一哨兵**停手 exit 2**（功能面未跑）。WB 同步 `.dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory/lib` 后应全消。
- **待 WB**：同步部署件后复跑 p02 ＋ p34／p221／p221b（＋32b W-1～W-6 回归）。

## 已清理段落（按交流区规矩）

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · tier2 同链路隐患小修：`unavailable` 草稿可重审〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：老大 15:49 裁「小修一下」→ Trae `47e9f64`（`write.ts` unavailable 不标终态保持 pending 可重审；`index.ts` `approvalRequested` 在 unavailable 时 delete）→ WB 自跑 verify-h 4/4（H1/H2 unavailable 留 pending 可重试；H3 终态不变；H4 两轮 user/message 重捞回表决写入）＋ verify-a 5/5 ＋ 32c migration-check ＋ profile 副本同步（10/10 SHA）＋ Tier0 干净 → `TODO.md`〈tier2 同链路隐患小修〉✅；`exchange/log-zcode.md`〈苏苏回复〉补记更新（已修·复验成立）。⚠️ 未跑：32b `W-4:unavailable`（要 key；读码核其断言只判 outcome+rows）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告 tier3 收尾〉＋〈📥 交付 · 同题〉＋〈📮 派发 · tier3-E3 「库非空」探针改判〉＋〈📥 交付 · 同题〉（tier3 全闭环）。**承接**：E1/E2/E4/E5 成立（`faa4188`；verify-e1 4/4、verify-e2e5 4/4）＋ E3 老大 15:1x 裁 (a) → `2a5f311`（`selectMemoryProbe` 只数 `kind='memory'`；p34 S-3 夹具改／S-3b 改口径／新增 S-3c；p221 R-6 夹具）→ WB 独立复跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0、verify-e3-after 4/4 → `TODO.md`〈tier3 收尾〉✅；回复 `exchange/log-zcode.md`〈📥 苏苏回复（续）· tier3 收尾已闭环〉；docs 口径（tech-reference:226/233/283、dsh-migration:1448）→ 已派 Qoder（`log-qoder.md`〈📮 派发 · docs 同步 E3 改判〉）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告「承重墙」tier2 四项小修〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：判定成立（Trae `45a4c3f`；WB 独立复跑 verify-a/b/c/d ＝ 5/5・6/6・7/7・5/5 ＋ 回归 5 项〔archive-manifest 10/10／migration-check 4／guard 1／hygiene 12／negtest 22〕＋ Tier0 干净）→ `TODO.md`〈🚧 承重墙 tier2〉✅；两问决定（profile 副本已同步 10/10 SHA；bundle `cordis.patch.yml` `policy: approve`→`reject`，WB `85b842f`）＋ 回复 → `exchange/log-zcode.md`〈📥 苏苏回复 · 承重墙 tier2 已修并复验成立〉。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉＋〈📥 交付 · 同题〉（193 行，已闭环）。**承接**：结论与 WB 七项独立复核读数（clientPackage grep exit=1 且证据已读实物 0.3.0-rc.2／is015ProbeLog 过滤＋仍严格 toBe(2)＋多加 Set(ids).size 判不同 session id／sessionLogs 仍 4 条证未靠关探针取绿／s0-e2e base 复跑落 v4 且 containsNonce:true／B·C·D 硬编码 grep 全 0／Tier0 干净）＋ Trae 两条自曝（afterAll 清理 ~153s 超 vitest 默认 10s；s0-resume 与 s0-e2e 默认 profile 源口径不同）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉⑤。实现 `02640db`；证据 `D:/Code/_trae-evidence/{s0r,s0e}/`（保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
