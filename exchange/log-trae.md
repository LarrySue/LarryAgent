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
| **tier1 · 官方审批桥 e2e**（`approvalRequests:true`＋`client.onRequest()`：allowed-once／rejected／抛错／非法返回／超时；⛔ 不退役 relay） | **Trae** | `harness/scripts/run-t1-approval-bridge-e2e.mjs`（新） | ✅ **2026-12-23 WB 独立复验成立**（`4767e8a`；WB 自跑 10 臂 **11/11 PASS**，exit 0，guard green，证据 `D:/Code/_wb-verify/20261223-verify/t1/`） | 2026-12-23 |
| **J6 判据改判落地（装置）**（A 臂走人审闸写 `kind='memory'` ／ J6-a 同口径 ／ **新增 J6-h transcript-only 不召回**；老大 09:57 裁 A） | **Trae** | `harness/scripts/run-36-memory.mjs` `phaseJ6` | ✅ **2026-12-23 WB 独立复验成立**（`131eed0`；WB 带 key 自跑 **14 findings 全 PASS**（含 J6-h；真调用 4 次 ≤10）；j5 回归 5/5；证据 `_wb-verify/20261223-verify/36j6/`） | 2026-12-23 |
| **p02 归因修复**（0.3.0 `refreshContext` 重跑 provider → context 面语义文本被冲回 fallback；让 `recallText` provider 认语义缓存） | **Trae** | `plugin-s4-memory/src/index.ts`（build 后报 WB 同步 profile） | ✅ **2026-12-23 WB 独立复验成立**（`36e7d8e`；WB 同步 profile 10/10 SHA 后自跑 **p02 2/2 PASS**；回归 p34 12/0・p221 13/13・p221b 12/0・p08 12/0・j5 5/5・32b W-1～W-6 PASS） | 2026-12-23 |
| **tier1 收尾 · 退役评估**（`plugin-sdk-relay` 整包退役？＋`plugin-approval-remote-answerer` 瘦身：依赖面／差异／选项／代价——**只评估不改码**） | **Trae** | 评估报告 → `exchange/discussion-tier1-retire.md` | 📥 已交付（2026-12-23）：报告落 `exchange/discussion-tier1-retire.md`（§1 依赖面／§2 官方桥差距／§3 A·B·C 选项／§4 挂账三项）；**倾向 A（两包一并退役）**，⛔ 未改码，待老大拍 | 2026-12-23 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **2026-12-23 10:2x 复验成立 3 件（同日派 3 件全闭环）**：① tier1 官方审批桥 e2e（`4767e8a`）— WB 自跑 10 臂 **11/11 PASS**；② J6 判据改判（`131eed0`）— WB 带 key 自跑 **14 findings PASS** ＋ j5 5/5；③ p02 归因修复（`36e7d8e`）— WB 同步 profile（10/10 SHA）后 **p02 2/2** ＋ 回归 p34/p221/p221b/p08/j5/32b(W-1~6) 全过。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📮 **2026-12-23 16:1x 已派 Trae 1 件**：〈tier1 收尾 · 退役评估〉（官方审批桥 e2e 已成立 → 评估 `plugin-sdk-relay` 能否整包退役、`plugin-approval-remote-answerer` 如何瘦身；**只评估不改码**）→ 见下方〈📮 派发 · tier1 收尾 · 退役评估〉。
> 📌 在飞 1 件（tier1 退役评估）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。


## 📮 派发 · tier1 收尾 · 退役评估（WB · 2026-12-23）

> **来路**：tier1 官方审批桥 e2e 已复验成立（`4767e8a`；WB 自跑 10 臂 11/11 PASS，证据 `D:/Code/_wb-verify/20261223-verify/t1/`）→ 原阈值「实测通过后再评估整包退役 `plugin-sdk-relay` 并瘦身 `plugin-approval-remote-answerer`」到点。老大 16:09 同意先出评估。
> **要 key**：否（纯静态读码＋评估）。

### 要回答的（只评估；⛔ 不改代码／⛔ 不动 `.dsh-home`／⛔ 不派子任务）

回报写在本文件下方（或另起 `exchange/discussion-tier1-retire.md`，二选一，写明）：

1. **`plugin-sdk-relay` 是什么、谁在用它**：它的职责（SDK server 复制体？relay 什么？）、被谁依赖（profile `cordis.patch.yml` 条目？其他插件？探针／脚本 import？测试？文档？）——列清单（文件:行）。
2. **官方桥 vs 现状的差距**：tier1 e2e 只证了同进程 `client.onRequest`；**跨进程／远端**（remote-answerer 的场景）官方桥有没有对应面？如实说「已覆盖／未覆盖／部分」。
3. **选项与代价**：
   - A 整包退役 `plugin-sdk-relay`（删包＋删 patch 条目＋改依赖它的探针／脚本）；
   - B 保留但降级（deprecated／默认不装）；
   - C 不动（留作跨进程路径）。
   各给改动面（文件清单＋大致行数）、风险、推荐。
4. **挂账项继承**：`remote-answerer` 的 `setTimeout` 未 `unref`、`answerTimeoutMs` 默认 `0`、`markerPath` 未 `.trim()` —— 退役／瘦身之后还在不在。

⛔ 本单只出评估、不改任何代码；拍板归老大。

## 📥 交付 · tier1 收尾 · 退役评估（Trae · 2026-12-23）

**评估报告（正本）**：`exchange/discussion-tier1-retire.md`（⛔ 未改码）。要点：

1. **依赖面**：两包**未进任何产品 profile**（源 `.dsh-home/profiles/sdk/package.json` bundles 只有官方两包；`node_modules/@larryagent/` 仅 `plugin-s4-memory`）。`plugin-sdk-relay` 唯一机制增量 `ctx.provide('sdkTransport')`（`src/index.ts:111-112`），唯一消费者＝`plugin-approval-remote-answerer`（`src/index.ts:152-157`）。只在装置里装：`run-33b-remote-approval.mjs`（7 臂）＋ `run-381-driver.mjs` 的 J4-real／J5-b 段；`harness/tests` 零引用；docs 2 处（`dsh-migration.md:849`／`dsh-38-a-protocol-design.md:265`）；lock 2 处（`:56`／`:92`）。
2. **官方桥 vs 现状**：主形态**已覆盖（含跨进程**——wire 本就是 stdio 反向请求，薄客户端开 `approvalRequests:true`＋`client.onRequest` 即可）；**4 条差异**：协议形状（标准 params 无 requestId/case/agentId、结果须 `{outcome}` 对象）、**无 dsh 侧超时**（T1-6 已证，旧 `answerTimeoutMs` 默认 0 属自建）、取消不向 client 通知（业务结果等价 cancelled）、只接管 SDK-owned agent（当前 sdk profile 实际全由 SDK 创建 ⇒ 够用）。
3. **选项**：**A（推荐）** 两包一并退役：删 2 包（src ~482 行）＋lock 2 处＋删 33b 两脚本（~1022 行）＋381 删真 dsh 段（~−130 行）＋清单 3 行＋docs 2 文件（另派 Qoder）；风险低（产品不装、官方桥 11/11 已验），代价＝33b 的 pending/迟到观测判据随脚本进 git 历史。**B** 保留标 deprecated（0 改码，但背 relay 复制体漂移税）；**C** 不动（不建议）。
4. **挂账三项**：`setTimeout` 未 unref（`:222-226`、`:283-288`）、`answerTimeoutMs` 默认 0（`:145`＋patch `:20`）、`markerPath` 未 trim（`:102-107`）——**A 案下全部随包消失**；若保留则另修（同型 markerPath 还有 3 处在其他包：`plugin-approval-answerer:127`／`plugin-approval-probe:78`／`plugin-tool-readfile:84`）。

⚠️ 诚实边界：跨进程判断来自读官方源码＋tier1 实测，未另跑「薄客户端切 `approvalRequests:true`」e2e（要证据可另派小单）。

## 已清理段落（按交流区规矩）

- **2026-12-23（WB 复验成立即清）**：清退〈📮 派发 ＋ 📥 交付 · tier1 官方审批桥 e2e〉（已闭环）。**承接**：判据 T1-1～T1-8 全成立（WB 独立复跑 10 臂 **11/11 PASS**，exit 0，guard green，证据 `D:/Code/_wb-verify/20261223-verify/t1/`）：allowed-once→执行／rejected→不执行／throw／四种非法值→unavailable／silent→cancelled（**dsh 自身无超时语义**，工具侧 timeoutMs=30000 到点 abort）／off→收不到＋unavailable／nohandler→unavailable；⇒ 官方桥机制成立，**是否整包退役 `plugin-sdk-relay` ／瘦身 remote-answerer 待老大裁**（未动）。实现 `4767e8a`。
- **2026-12-23（WB 复验成立即清）**：清退〈📮 派发 ＋ 📥 交付 · J6 判据改判落地（装置）〉（已闭环）。**承接**：老大 09:57 裁 A → Trae `131eed0`（A 臂带 key＋32b trigger＋answerer(approve) 走人审闸写 `kind='memory'`；J6-a `findNonceRow(…,'memory')`；新增 `J6-h-transcript-only-not-recalled`；B／负向／h-B2 显式 `injectSection:true` 守 J0 定帧）→ WB 带 key 自跑 `S36_PHASE=j6` **14 findings 全 PASS**（真调用 4 次 ≤10）＋ j5 回归 5/5 → `TODO.md`〈12-23 清账〉⑧ ✅。
- **2026-12-23（WB 复验成立即清）**：清退〈📮 派发 ＋ 📥 交付 · p02 归因修复〉（已闭环）。**承接**：WB 归因（0.3.0 `refreshContext` 重跑 provider 冲掉 context 面语义文本）→ Trae `36e7d8e`（`lastRecallBySession` session＋query 缓存；`recallText` 命中即原样返瀑布最终文本）→ **WB 同步 `.dsh-home` profile 副本（10/10 SHA）** → 自跑 p02 **2/2 PASS**（P4-dsh-context-face-semantic 含「语义 top-」＋ target id=1 正文）；回归 p34 12/0・p221 13/13・p221b 12/0・p08 12/0・j5 5/5・32b W-1～W-6（W-7 历史既红不变）。证据 `D:/Code/_wb-verify/20261223-verify/`。
- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · tier2 同链路隐患小修：`unavailable` 草稿可重审〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：老大 15:49 裁「小修一下」→ Trae `47e9f64`（`write.ts` unavailable 不标终态保持 pending 可重审；`index.ts` `approvalRequested` 在 unavailable 时 delete）→ WB 自跑 verify-h 4/4（H1/H2 unavailable 留 pending 可重试；H3 终态不变；H4 两轮 user/message 重捞回表决写入）＋ verify-a 5/5 ＋ 32c migration-check ＋ profile 副本同步（10/10 SHA）＋ Tier0 干净 → `TODO.md`〈tier2 同链路隐患小修〉✅；`exchange/log-zcode.md`〈苏苏回复〉补记更新（已修·复验成立）。⚠️ 未跑：32b `W-4:unavailable`（要 key；读码核其断言只判 outcome+rows）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告 tier3 收尾〉＋〈📥 交付 · 同题〉＋〈📮 派发 · tier3-E3 「库非空」探针改判〉＋〈📥 交付 · 同题〉（tier3 全闭环）。**承接**：E1/E2/E4/E5 成立（`faa4188`；verify-e1 4/4、verify-e2e5 4/4）＋ E3 老大 15:1x 裁 (a) → `2a5f311`（`selectMemoryProbe` 只数 `kind='memory'`；p34 S-3 夹具改／S-3b 改口径／新增 S-3c；p221 R-6 夹具）→ WB 独立复跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0、verify-e3-after 4/4 → `TODO.md`〈tier3 收尾〉✅；回复 `exchange/log-zcode.md`〈📥 苏苏回复（续）· tier3 收尾已闭环〉；docs 口径（tech-reference:226/233/283、dsh-migration:1448）→ 已派 Qoder（`log-qoder.md`〈📮 派发 · docs 同步 E3 改判〉）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告「承重墙」tier2 四项小修〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：判定成立（Trae `45a4c3f`；WB 独立复跑 verify-a/b/c/d ＝ 5/5・6/6・7/7・5/5 ＋ 回归 5 项〔archive-manifest 10/10／migration-check 4／guard 1／hygiene 12／negtest 22〕＋ Tier0 干净）→ `TODO.md`〈🚧 承重墙 tier2〉✅；两问决定（profile 副本已同步 10/10 SHA；bundle `cordis.patch.yml` `policy: approve`→`reject`，WB `85b842f`）＋ 回复 → `exchange/log-zcode.md`〈📥 苏苏回复 · 承重墙 tier2 已修并复验成立〉。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉＋〈📥 交付 · 同题〉（193 行，已闭环）。**承接**：结论与 WB 七项独立复核读数（clientPackage grep exit=1 且证据已读实物 0.3.0-rc.2／is015ProbeLog 过滤＋仍严格 toBe(2)＋多加 Set(ids).size 判不同 session id／sessionLogs 仍 4 条证未靠关探针取绿／s0-e2e base 复跑落 v4 且 containsNonce:true／B·C·D 硬编码 grep 全 0／Tier0 干净）＋ Trae 两条自曝（afterAll 清理 ~153s 超 vitest 默认 10s；s0-resume 与 s0-e2e 默认 profile 源口径不同）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉⑤。实现 `02640db`；证据 `D:/Code/_trae-evidence/{s0r,s0e}/`（保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
