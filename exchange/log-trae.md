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
| **tier2 同链路隐患小修**（`unavailable` 草稿可重审：不永久标 unavailable；`approvalRequested` 放行重试） | **Trae** | `plugin-s4-memory/src/write.ts` ＋ `src/index.ts` | 📥 **2026-12-22 已交付**（H1–H5 成立 `47e9f64`；已 build，**待 WB 同步 profile 副本**），见下方〈📥 交付 · tier2 同链路隐患小修〉 | 2026-12-22 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 上表「tier2 同链路隐患小修」已交付待复验（`47e9f64`，2026-12-22；已 build，待 WB 同步 `.dsh-home` profile 副本——write.js＋index.js 变），见下方〈📥 交付 · tier2 同链路隐患小修〉。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。


## 📮 派发 · tier2 同链路隐患小修：`unavailable` 草稿可重审（WB · 2026-12-22）

> **来路**：Antigravity 报告 §三.2「同链路隐患」（🟡）第 2 句：`index.ts:558` `setTimeout(...,0)` 发审批，若跨出 turn 返回 `unavailable`，`write.ts:198` 会把草稿永久标成 `unavailable`、再无重审机会。tier2 四项当时划为「只记不改」；**月月销账意见**把它挂回账上（「tier2 同链路隐患（苏苏回复未覆盖）」）；**老大 2026-12-22 15:49 裁：「小修一下」**。

### 0 · 目标

**一句话**：`unavailable` 的草稿**不再被永久烧掉** —— 保持 pending，下一轮可重审。

现状（WB 已核）：
- `write.ts`：`requestApproval` 抛错 → catch `markStagedDecided(db, stageId, 'unavailable')`（`:203` 附近）；`outcome !== 'allowed-once'` 分支对着 `outcome === 'unavailable'` 也 `markStagedDecided(db, stageId, outcome)` → 永久 `unavailable`。
- `index.ts` `maybeRequestPendingApproval`（`:546+`）：`approvalRequested` Set 按 stageId 去重；`add(key)` 后 `setTimeout(0)` → `approveAndWrite`；unavailable 后**不 delete** ⇒ 即使状态回来也不会再触发。
- 语义（现有注释）：审批在**下一个 turn 内**发起（「turn 外 ask 直接 unavailable」）；`setTimeout(0)` 是跳出 `session/event` 发布栈。

### 1 · 判据（零 key，`:memory:` SQLite 直调即可）

- **H1 · unavailable 不标终态**：`requestApproval` 返回 `'unavailable'` ⇒ `approveAndWrite` 仍返回 `outcome:'unavailable'`，但 **staging.status 保持 `pending`**（不是 `unavailable`／`written`）；之后同 stageId 再以 `allowed-once` 调 ⇒ **能写入**（重审机会成立）。
- **H2 · 抛错也同**：`requestApproval` 抛错 ⇒ 同上（outcome `unavailable`、status 仍 `pending`）。
- **H3 · 终态不变**：`rejected` → `rejected`；`cancelled` → `cancelled`；`allowed-once` → `written` ＋ 写库（tier2-A 的守卫与事务规则照旧）。
- **H4 · 可重触发**：`index.ts` 的 `approvalRequested` 在 outcome=`unavailable` 时 **delete(stageId)**（或等价），使下一次 `user/message` 触发审批时还能捞回这条 pending 草稿。
- **H5 · 不回归**：`verify-a` **5/5**；`probe-32b` 的 `W-4:unavailable` 判据仍过（其 `decision` frame 取 `approveAndWrite` 返回值 ⇒ 仍 `unavailable`；W-4 断言只判 `memoryRowCount===0 && outcomeOf(r)===expected`，不含 staging 状态）；`probe-32c/migration-check.mjs` 4 条。
- **H6 · 诚实边界**：unavailable 重审 ＝ 每来一条真用户消息重试一次（答者一直不在时每轮一条 `draft not approved: unavailable` 降级日志）—— 这是取舍，回报里写明；⛔ 不要为此加退避／次数机制。

### 2 · 判据前置
- 0.3.0-rc.2 已装；零 key。

### 3 · 交付物
- 改动：`plugin-s4-memory/src/write.ts`、`src/index.ts`（＋ `pnpm build` 的 `lib/`）。
- 证据：`D:/Code/_trae-evidence/tier2-e6/`（或你的命名，回报里写明）。
- 回报 `exchange/log-trae.md`〈📥 交付 · tier2 同链路隐患小修〉；提交 `修（沈知砚）：…`。
- ⚠️ **build 后 profile 副本会再次陈旧 → 报 WB 同步**（⛔ 别改 `.dsh-home`）。

### 4 · 参考件四要素
- ① `exchange/log-zcode.md`：Antigravity 报告 §三.2「同链路隐患」原句；〈📥 月月销账意见〉「tier2 同链路隐患（苏苏回复未覆盖）」条。现码：`plugin-s4-memory/src/write.ts`、`src/index.ts`。
- ② 读：相关段。
- ③ 参考程度：只借事实与判据方向。

### 5 · 场地器材
- node `v24.14.1`（Bash 通道）；锁定 **pnpm**；**零 key**。
- **执行场地**：纯源码改动＋`:memory:` 直调，不启 DSH ⇒ 仓库读根 `D://Code//LarryAgent`；执行根 `cwd`／`DSH_HOME`＝`N/A`；产物落点＝证据目录 `D:/Code/_trae-evidence/<自定名>/`；目标机：本机。如要跑 DSH 探针再走 la-run 五字段。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式
- 结论先行：H1–H5 各成立／未闭合；逐条命令＋输出原文；未闭合单列；自曝。

### 7 · 禁区
- ⛔ 不改 tier1／tier3 其它项；⛔ 不放宽既有判据；⛔ 不改 `.dsh-home`（build 后报 WB 同步）；⛔ 不动 `rejected`／`cancelled` 语义；⛔ 不加退避／重试次数机制；⛔ 凭据不落盘；⛔ 不用 `git rm`；⛔ 不 push。

---

## 📥 交付 · tier2 同链路隐患小修（砚砚 · 2026-12-22）

**结论先行**：**H1 成立／H2 成立／H3 成立／H4 成立／H5 成立**。实现 `47e9f64`；证据 `D:/Code/_trae-evidence/tier2-e6/`（已更新 EX-02／`_ASSET.md`）；零 key；已 build（⛔ 未动 `.dsh-home`，**profile 副本陈旧待 WB 同步**：`lib/write.js`＋`lib/index.js`）。

### 改动

- **`plugin-s4-memory/src/write.ts`**（`approveAndWrite`）
  - `catch`（`requestApproval` 抛错）：删掉 `markStagedDecided(db, stageId, 'unavailable')` ⇒ staging **保持 pending**，仍返回 `{ outcome:'unavailable', writtenId:null, error }`。
  - `outcome !== 'allowed-once'` 分支：仅当 `outcome !== 'unavailable'` 才 `markStagedDecided`（`rejected`／`cancelled` 等终态照旧落库）。
- **`plugin-s4-memory/src/index.ts`**（`maybeRequestPendingApproval`）
  - `decision.outcome === 'unavailable'` ⇒ `approvalRequested.delete(key)`（下一次真用户消息可再捞回同一条 pending 草稿重审）；终态不删。
  - `.catch`（闸内异常，未成终态）同样 `delete(key)` ⇒ 下一轮可重审。

### 逐条判据（`node D:\Code\_trae-evidence\tier2-e6\verify-h.mjs`，`EXIT_H=0`）

```
PASS  H1-unavailable-keeps-pending-and-retryable  d1.outcome=unavailable writtenId=null; statusAfterUnavailable=pending; d2.outcome=allowed-once d2.writtenId=1; memories=1; statusFinal=written
PASS  H2-throw-keeps-pending-and-retryable  d1.outcome=unavailable error="answerer gone (synthetic)"; statusAfterThrow=pending; d2.writtenId=1; memories=1; statusFinal=written
PASS  H3-terminal-states-unchanged  rejected=>rejected; cancelled=>cancelled; allowed-once=>written (writtenId=1); memories=1
PASS  H4-retry-reclaims-unavailable-draft  firstAsk=1 reason="memory-write:1"; afterUnavailable={"staging":"pending","memoryRows":0,"content":null}; log1=["[S36-MEMORY] draft not approved: unavailable error="]; askedTotal=2 reasons=["memory-write:1","memory-write:1"]; afterRetry={"staging":"written","memoryRows":1,"content":"H4 草稿：人工审后入长期记忆"}; stderr=["[S36-MEMORY] draft not approved: unavailable error=","[S36-MEMORY] draft wrote: staging=1 row=3"]; log2=["[S36-MEMORY] draft not approved: unavailable error="]
summary: 4/4 PASS
```
（H1–H3 走 `:memory:`＋`lib/write.js`；H4 走插件全路径：假 ctx ＋ 真 `approval` 服务替身 ＋ 临时库 `DSH_HOME`；两轮 `user/message` → 第一轮 `unavailable`（`staging=pending`、`memoryRows=0`、降级行 `draft not approved: unavailable`）→ 第二轮被重新捞回表决 `allowed-once` → `staging=written`、`memoryRows=1`、stderr `draft wrote: staging=1 row=3`；`askedTotal=2` 证明确实是第二次重新请求而不是走缓存。）

**H5 · 不回归**
- `node D:\Code\_trae-evidence\tier2-four-fixes\verify-a.mjs` → **`summary: 5/5 PASS`**，`EXIT_VERIFY_A=0`（A1 written 不重写／A2 rejected 保持／A3 并发恰 1 行／A4 事务与守卫／A5 :632 isRealUserSource——行号因 H 改动后移）。
- `P32C_OUT=… node harness/scripts/probe-32c/migration-check.mjs` → `PASS Y-1a-old-table-migration`／`Y-1b-idempotent`／`Y-2-original-immutable`／`Y-3-author-recorded`，`EXIT_MIG=0`。
- `probe-32b` 的 **W-4:unavailable**：需 key ⇒ **未跑**（按派单）；读码核：`harness/scripts/probe-32b/run-probe.mjs:209-210` `judge(\`W-4:${expected}\`, r.memoryRowCount === 0 && outcomeOf(r) === expected, …)` —— staging 只进 detail 字符串不断言；现码 unavailable 仍返回 `outcome:'unavailable'`、`writtenId:null`、memories 0 行（H1/H2 实测同形）；引文存 `tier2-e6/w4-judge-quote.txt`。
- `pnpm --filter @larryagent/plugin-s4-memory run build` → `$ tsc -p tsconfig.json`，`EXIT_BUILD=0`。

### 自曝／边界

1. **profile 副本陈旧（⛔ 未改 `.dsh-home`）**：源码 `lib/write.js` `54781492020A…` ↔ 副本 `D53684FA47AF…`；`lib/index.js` `7BC0392A6A9D…` ↔ 副本 `6084CC1C387C…`；其余 8 文件同 SHA（`tier2-e6/lib-vs-profile-sha.txt`）。请 WB 同步。
2. **H6 取舍**：unavailable 重审＝**每来一条真用户消息重试一次**——答者一直不在时每轮一条 `draft not approved: unavailable` 降级日志、每轮一次审批请求（H4 实测 `askedTotal=2`）；⛔ 未加退避／次数机制（按派单）。终态（rejected／cancelled）不重试。
3. 入口守卫「stage not pending」也返回 `outcome:'unavailable'` ⇒ index 侧会 `delete(key)`；无害（pending 查询也捞不到已终态行）。
4. `.catch` 分支（闸内异常，如事务抛错）同样 `delete(key)`——属「未成终态」同类，若返工请说一声。

---

## 已清理段落（按交流区规矩）

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告 tier3 收尾〉＋〈📥 交付 · 同题〉＋〈📮 派发 · tier3-E3 「库非空」探针改判〉＋〈📥 交付 · 同题〉（tier3 全闭环）。**承接**：E1/E2/E4/E5 成立（`faa4188`；verify-e1 4/4、verify-e2e5 4/4）＋ E3 老大 15:1x 裁 (a) → `2a5f311`（`selectMemoryProbe` 只数 `kind='memory'`；p34 S-3 夹具改／S-3b 改口径／新增 S-3c；p221 R-6 夹具）→ WB 独立复跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0、verify-e3-after 4/4 → `TODO.md`〈tier3 收尾〉✅；回复 `exchange/log-zcode.md`〈📥 苏苏回复（续）· tier3 收尾已闭环〉；docs 口径（tech-reference:226/233/283、dsh-migration:1448）→ 已派 Qoder（`log-qoder.md`〈📮 派发 · docs 同步 E3 改判〉）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告「承重墙」tier2 四项小修〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：判定成立（Trae `45a4c3f`；WB 独立复跑 verify-a/b/c/d ＝ 5/5・6/6・7/7・5/5 ＋ 回归 5 项〔archive-manifest 10/10／migration-check 4／guard 1／hygiene 12／negtest 22〕＋ Tier0 干净）→ `TODO.md`〈🚧 承重墙 tier2〉✅；两问决定（profile 副本已同步 10/10 SHA；bundle `cordis.patch.yml` `policy: approve`→`reject`，WB `85b842f`）＋ 回复 → `exchange/log-zcode.md`〈📥 苏苏回复 · 承重墙 tier2 已修并复验成立〉。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉＋〈📥 交付 · 同题〉（193 行，已闭环）。**承接**：结论与 WB 七项独立复核读数（clientPackage grep exit=1 且证据已读实物 0.3.0-rc.2／is015ProbeLog 过滤＋仍严格 toBe(2)＋多加 Set(ids).size 判不同 session id／sessionLogs 仍 4 条证未靠关探针取绿／s0-e2e base 复跑落 v4 且 containsNonce:true／B·C·D 硬编码 grep 全 0／Tier0 干净）＋ Trae 两条自曝（afterAll 清理 ~153s 超 vitest 默认 10s；s0-resume 与 s0-e2e 默认 profile 源口径不同）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉⑤。实现 `02640db`；证据 `D:/Code/_trae-evidence/{s0r,s0e}/`（保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
