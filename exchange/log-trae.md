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
| **Antigravity 报告「承重墙」tier2 四项小修**（write.ts 状态守卫＋事务／manifest.ts 数据丢失／probe-guard·la-run 漏口／answerer DEFAULT_POLICY fail-closed） | **Trae** | `plugin-s4-memory/src/{write,manifest}.ts`＋`index.ts:622` ／ `plugin-approval-answerer/src/index.ts` ／ `scripts/{embed-probe/probe-guard.mjs,la-run.mjs}` | 📥 **2026-12-22 已交付**（实现 `45a4c3f`，待 WB 复验），见下方〈📥 交付 · 承重墙 tier2 四项小修〉 | 2026-12-22 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 上表「承重墙 tier2 四项小修」已交付待复验（实现 `45a4c3f`，2026-12-22，见下方〈📥 交付 · 承重墙 tier2 四项小修〉）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派发 · Antigravity 报告「承重墙」tier2 四项小修（WB · 2026-12-22）

> **来路**：`exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉§三「真正的承重墙」＋§四 tier2；同文件〈📥 月月独立核验 · Antigravity 报告〉**复算级 3 项全复现、判读级 9 项全对上**，月月给苏苏的排序建议「**tier2 先做** → write.ts → manifest.ts → probe-guard／la-run → answerer fail-closed → tier3 → tier4 封存不修」。**老大 2026-12-22 08:5x 交办：苏苏处理报告，做完在报告里回复 → Antigravity／月月独立验证销账。**
> **WB 2026-12-22 已逐条回源读码复核**：下述行号与病灶现状与两份报告一致。

### 0 · 目标

「承重墙」tier2 **四项小修**（几十行级；四块互不依赖，按 A → B → C → D 顺序做）：

| # | 子块 | 文件 | 病灶（已复现） | 修法方向 |
|---|---|---|---|---|
| **A** | 人审闸状态守卫＋事务 | `harness/packages/plugin-s4-memory/src/write.ts`（＋`src/index.ts:622` 顺修） | `approveAndWrite`（`:175`）调审批前（`:179`）与 allowed-once 重读后（`:202`）只判 `!== undefined`、**不判 `status === 'pending'`**；`writeMemorySummary`（`:206` INSERT）与 `markStagedDecided`（`:211` UPDATE，函数 `:145-148` 不带 status 条件）**不在同一事务** ⇒ 并发／重试／已 rejected 的 stage 会重复入库或把状态改回 written | 两读点都校验 `status === 'pending'`；INSERT ＋ UPDATE（`WHERE id=? AND status='pending'`，**changes===1** 才提交）同一事务；已决定的 stage 再调 ⇒ 不写、不改状态 |
| **B** | 存档清单数据丢失 | `harness/packages/plugin-s4-memory/src/manifest.ts` | ① `missingEntry`（`:811-823`）`last_known` 只认 `prev.checksum`（`:817`）⇒ checksum 已 null 时丢成 null（对照 `unreadableEntry` 的 `:859-861` 是保留的）；② `readExistingEntries`（`:773-801`）遇**未知 manifest_version** 或**损坏行**静默丢弃 ⇒ `writeManifestAtomic`（`:803`）覆写即永久删；③ `unreadableEntry` 的 `reason` 参数（`:829`）收了没用 | ① `missingEntry` 无 checksum 时回退 `prev.last_known`；② 未知版本行／损坏行**保留**＋记 errors；③ `reason` 写进条目 |
| **C** | 隔离守卫漏口 | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `harness/scripts/la-run.mjs` | ① `scanConventionTree`（`probe-guard.mjs:323-347`）跳过**点目录**（`:338` `lower.startsWith('.')`）且**不查 `CONVENTION_RELATIVE`** ⇒ `execRoot/sub/.agents/AGENTS.md`、`dshHome/.agents/AGENTS.md` 包③ 0 命中；② `--negtest`（`:855` `negtest()`）未覆盖第 4 条 `DSH_AGENTS_HOME`；③ `la-run.mjs` `assertCleanAncestors`（`:133-151`）只查 `CONVENTION_TOP_LEVEL`＋`.git`，漏 `CONVENTION_RELATIVE`；④ `la-run.mjs:75-81` `sanitizeTaskId` 保留 `.`，`--task ..`／`.` 能过 | 逐条补齐（见判据 C） |
| **D** | 默认全放行 | `harness/packages/plugin-approval-answerer/src/index.ts:97` | `DEFAULT_POLICY = 'approve'` —— `remote-answerer` 晚加载／未挂载／被静默禁用时，防线从 fail-closed 静默翻成**全部自动放行**；`test/smoke.mjs:103,109` 只测显式 `policy:'from-request'`＋`case=approve`，未测默认值 | 改 fail-closed：`'delegate'` 或 `'reject'`（**二选一，回报写理由**） |

**合并理由（铁律 13）**：四件同出一份报告 tier2 行 ＋ 同批月月复核 ⇒ 合一单走一轮复验。**哪件动哪棵树**：
- A／B → `harness/packages/plugin-s4-memory/{src/*.ts → pnpm build → lib/*.js}`；
- D → `harness/packages/plugin-approval-answerer/{src/index.ts → lib}`；
- C → `harness/scripts/embed-probe/probe-guard.mjs`、`harness/scripts/la-run.mjs`（无 build）。
- ⚠️ **`.dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory/lib/`** 与包 `lib/` 12-17 曾 5/5 同 SHA；改了 `lib/` 若发现探针走的是 profile 副本 ⇒ **先回报**，⛔ 不静默改 `.dsh-home`。

**⛔ 不在本块范围**（⛔ 别顺手做）：
- **tier1**：官方审批桥 e2e ／ `plugin-sdk-relay` 退役评估（月月：三端源码对上 ≠ e2e 过）；
- **tier3**：`package.json` `files`／`peerDependencies`、`mapQuery || sessionQuery` 对调、`anyRows`（⚠️ 月月注：`index.ts:408` 注释称 `selectRecent` 不加 kind 过滤是有意「库非空」探针（区分 P8-d 控制臂）⇒ ⛔ **不能简单加 `WHERE kind='memory'`**，另定判据）、`workspace-probe` 标停用；
- **tier4**：`requiredStartupEntryIds`（不改上游）、manifest 异步读盘／Map 清理／WAL（低优）；
- 同链路**只记不改**：`index.ts:558` `setTimeout(..., 0)` 发审批；`write.ts:198` 的 unavailable 永久标记。

### 1 · 判据（逐条可复跑；缺任一条即未闭合）

**判据 A · write.ts**（`:memory:` SQLite 最小复现即可，零 key）
- **A1**：已 `written` 的 stage 再调 `approveAndWrite` ⇒ ⛔ 不新增 memories 行（现状会再写一行）。
- **A2**：`rejected` 的 stage 再以 `allowed-once` 过闸 ⇒ ⛔ 不写入，**status 保持 `rejected`**（现状被改回 `written` 并写入）。
- **A3**：并发两次同一 pending stage（`Promise.all`）⇒ memories **恰 1 行**（现状两行）。
- **A4**：INSERT memories ＋ UPDATE staging 同一事务、UPDATE 带 `status='pending'` 且 `changes===1` 才提交（否则回滚）。写法由实现方定。
- **A5 顺修**：`index.ts:622` 的 `maybeRequestPendingApproval` 调用加 `isRealUserSource` 过滤（对照 `:595`／`:615`／`:767`）。
- **A6 不回归**：`pnpm build` 通过；`probe-32c/migration-check.mjs`（无 key）复跑通过；需 key 的 `probe-32b`／`probe-32c/run-probe.mjs` 没 key 就标「未跑」并写明。

**判据 B · manifest.ts**（临时目录，零 key）
- **B0 先复现**（Antigravity／月月已复算）：3 行清单（1 有效 checksum=`850c6ba3cb7c`／`manifest_version:2` 行／`{broken-json` 行）→ 第 1 次 refresh：lines 3→1、`last_known=850c6ba3cb7c`；第 2 次：`last_known=null`。
- **B1**：修后连续 2 次 refresh，`last_known` **不丢**。
- **B2**：修后 refresh 后，原 `manifest_version:2` 行与 `{broken-json` 行**仍在**（不静默丢；连续 2 次仍在）。
- **B3**：`unreadableEntry` 的条目能看到 `reason`。
- **B4 不回归**：manifest 新增／更新／missing 既有语义不变；`archive-manifest` 相关无 key 探针能跑就复跑。

**判据 C · probe-guard／la-run**（临时树，零 key）
- **C1**：`scanConventionTree` 补 `CONVENTION_RELATIVE` ＋ 不跳点目录（⚠️ 月月注：两件**一起**改——「跳过点目录」会先把 `.agents` 剪掉）。修后复现：`execRoot/sub/.agents/AGENTS.md`、`dshHome/.agents/AGENTS.md` 命中；对照 `home2/AGENTS.md` 仍命中。
- **C2**：`--negtest` 补第 4 条 `DSH_AGENTS_HOME` 负证；`node harness/scripts/embed-probe/probe-guard.mjs --negtest` 仍全过、条数**增加**（非替换）。
- **C3**：`la-run.mjs` `assertCleanAncestors` 补 `CONVENTION_RELATIVE` 检查（与 probe-guard 包①同口径）。
- **C4**：`sanitizeTaskId` 不产出 `.`／`..`（`--task ..` 不得越出 `D:\LA-runs`）。
- **C5 不回归**：`--negtest` 全过；`harness/tests/guard.test.ts` 无新增红；`backend/tests/test_repo_hygiene.py` 不受影响。

**判据 D · answerer**（零 key）
- **D1**：`grep -n DEFAULT_POLICY harness/packages/plugin-approval-answerer/src/index.ts` ⇒ 非 `'approve'`。
- **D2**：不显式配 policy 时 `decide()` 不再返回 `'allowed-once'`。
- **D3**：说明 `from-request` 缺省分支 `caseOfRequest(req) || DEFAULT_POLICY`（`:153`）会跟着变；`test/smoke.mjs` 仍过。
- **D4**：回报说明 33a／33b／mainchain 等既有探针是否依赖旧默认策略（若依赖，**报出来**，⛔ 别默默改探针）。

**判据 E · 诚实边界（必写进回报）**
- 本块只覆盖 tier2 四项；⛔ **不得声称**「Antigravity 报告全部销账」或「承重墙清完」。
- tier1／tier3／tier4 未动。
- 临时复现脚本不留在仓内；留下的仓外资产按 `exchange/asset-registry.md` 登记。

### 2 · 判据前置
- 0.3.0 已装（`harness/node_modules/@deepseek-ai/dsh` = `0.3.0-rc.2`，WB 12-21 核）；`pnpm` 可用；**本单零 key**（全部 :memory:／临时目录复跑）。
- 动手前读 `exchange/log-zcode.md` 的 Antigravity 报告 §三·§四 tier2 与月月核验 §一／§三 nuance。
- 前置不通过 → 停手报阻塞。

### 3 · 交付物
- 改动：`plugin-s4-memory/src/{write.ts,manifest.ts}`（＋`index.ts` 顺修）、`plugin-approval-answerer/src/index.ts`、`harness/scripts/embed-probe/probe-guard.mjs`、`harness/scripts/la-run.mjs` 及 rebuild 的 `lib/`。
- 证据：`D:/Code/_trae-evidence/<自定名>/`（回报里写明）。
- 回报写 `exchange/log-trae.md`〈📥 交付 · 承重墙 tier2 四项小修〉；提交署名 `修（沈知砚）：…`。

### 4 · 参考件四要素
- ① 路径：`exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉＋〈📥 月月独立核验 · Antigravity 报告〉。
- ② 怎么参考：读 §三「真正的承重墙」1–5 与 §四 tier2 行；月月 §一 复现读数表、§三 nuance。
- ③ 参考程度：只借**事实与判据方向**。
- ④ 不可参考：行号是 12-21 时点（WB 12-22 复核主要行号一致）；对不上以实物为准并回报。

### 5 · 场地器材
- node `v24.14.1`（Bash 通道，`D:\App\node\node.exe`）；⛔ 锁定 **pnpm**（禁 npm／yarn）。
- 本单**零 key**；如需跑 DSH 探针，走 la-run 五字段：
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：已登记证据目录（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式
- 结论先行：A／B／C／D 各 成立／部分／未闭合。
- 逐条判据：命令 ＋ 输出原文（原样，禁人工改写／意译）。
- 未闭合项单列；**自曝**（跑歪／判据要订正／矛盾）。
- 「成因未知」是可接受结论，⛔ 别为叙事完整编一个。

### 7 · 禁区
- ⛔ 不碰 tier1／tier3／tier4（见 §0）；⛔ 不简单加 `WHERE kind='memory'`。
- ⛔ 不改 `.dsh-home`（如需先报）；⛔ 不改 33a／33b／mainchain 等既有探针（如发现依赖旧 DEFAULT_POLICY，报出来）。
- ⛔ 不放宽既有判据取绿；⛔ 不删既有判据编号。
- ⛔ 凭据不落盘；测试数据不带真实身份（用 `用户A`／`foo`／`bar`，⛔ 六位 AI 的名字／昵称）；⛔ 不用 `git rm`；⛔ 不 push。

---

## 📥 交付 · 承重墙 tier2 四项小修（砚砚 · 2026-12-22）

**结论先行**：**A 成立／B 成立／C 成立／D 成立**（D 缺省选 `'reject'`，理由见 D）。
实现 `45a4c3f`；证据 `D:/Code/_trae-evidence/tier2-four-fixes/`（verify-a/b/c/d.mjs ＋ findings ＋ 原始输出；已更新登记表 EX-02 与 `_ASSET.md`）；**零 key**（全部 `:memory:`／临时目录，未起 dsh）；`probe-32b`／`probe-32c/run-probe.mjs` 需 key ⇒ **未跑**。

### 改动（按块）

- **A · `plugin-s4-memory/src/write.ts` ＋ `index.ts:622`**
  - 状态守卫（两处）：入口 `readStaged` 后与 `allowed-once` 重读后都要求 `status === 'pending'`；非 pending ⇒ 不表决／不写／不改状态，返回 `outcome:'unavailable'` ＋ `error:"stage not pending (status=…)"`。
  - `markStagedDecided` 改 `WHERE id = ? AND status = 'pending'`（返回是否命中）。
  - 写路径同一事务：`BEGIN IMMEDIATE` → `UPDATE … SET status='written' … WHERE id=? AND status='pending'`，**`changes===1`** 才 `INSERT memories` → `COMMIT`；否则 `ROLLBACK`（返回 unavailable）；异常 `ROLLBACK` 后 rethrow；`hooks.afterInsert` 改在 COMMIT 之后调。
  - `index.ts:622` `maybeRequestPendingApproval` 调用加 `isRealUserSource` 过滤（现 :622-624）。
- **B · `plugin-s4-memory/src/manifest.ts`**
  - `readExistingEntries` 返回 `{entries, preserved}`：坏 JSON／未知 `manifest_version`／形状不符的行**原样留进 preserved** 并记 errors（如 `manifest line preserved (unsupported shape/version=2)`）。
  - `writeManifestAtomic(path, entries, preserved)`：写 entries ＋ preserved 原文行（不再覆写即删）。
  - `missingEntry`：无 `checksum` 时回退 `prev.last_known`（对齐 `unreadableEntry` 口径）。
  - `unreadableEntry`：把 `reason` 写进条目 `unreadable_reason`（`ManifestEntry` 加 optional 字段）。
- **C · `scripts/embed-probe/probe-guard.mjs` ＋ `scripts/la-run.mjs`**
  - `scanConventionTree`：**不跳点目录**（只跳 `DEEP_SKIP_DIRS`），每层检查 `CONVENTION_RELATIVE`。
  - `negtest`：对照臂临时注入隔离 `DSH_AGENTS_HOME`（见自曝①）；**新增**两条第 4 条负证：`④在真实home`／`④未设置回落真实home`（20→22 条）。
  - `la-run.mjs`：`assertCleanAncestors` 补 `CONVENTION_RELATIVE`；`sanitizeTaskId` 剥首尾 `.`／`-`（`--task ..`／`.` ⇒ `''` ⇒ 走缺省 `run-<ts>-<pid>`）。
- **D · `plugin-approval-answerer/src/index.ts`**
  - `DEFAULT_POLICY = 'reject'`（原 `'approve'`）。**选 reject 不选 delegate 的理由**：显式拒绝是确定结果，不依赖下游 waterfall 有没有别的答者、不指望超时兜底；官方桥／远端真人要接时由部署方显式配 `policy: delegate`（或 `from-request`）。
  - D3：`from-request` 的 `caseOfRequest(req) || DEFAULT_POLICY` 无 `case=` 时跟着变 `'rejected'`；`case=approve/reject/delegate` 显式选择不变。

### 逐条判据（命令 ＋ 输出原文）

**构建**：`pnpm --filter @larryagent/plugin-s4-memory run build` → `$ tsc -p tsconfig.json` `EXIT1=0`；`pnpm --filter @larryagent/plugin-approval-answerer run build` → `$ tsc -p tsconfig.json` `EXIT2=0`。

**A**：`node D:\Code\_trae-evidence\tier2-four-fixes\verify-a.mjs`
```
PASS  A1-written-retry-no-new-row  first.writtenId=1 second.writtenId=null second.outcome=unavailable second.error="stage not pending (status=written)" memories=1 status=written
PASS  A2-rejected-stays-rejected  reject.outcome=rejected statusAfterReject=rejected again.outcome=unavailable again.writtenId=null again.error="stage not pending (status=rejected)" memories=0 statusFinal=rejected
PASS  A3-concurrent-exactly-one-row  outcomes=["allowed-once","unavailable"] writtenIds=[1,null] errors=[null,"stage not pending (status=written)"] memories=1 hookCalls=1 status=written
PASS  A4-transaction-and-status-guard  {"beginImmediate":true,"commit":true,"rollback":true,"updateGuard":true,"entryGuard":true,"insertInsideTx":true}
PASS  A5-index-622-isRealUserSource  callLine=623; stmt=maybeDraft(session, event, sid, count) } if (type === 'user/message' && isRealUserSource((event as unknown as UserMessageLike).data?.source)) { maybeRequestPendingApproval(sid, parentOfCurrentTurn())
summary: 5/5 PASS
```

**B**：`node D:\Code\_trae-evidence\tier2-four-fixes\verify-b.mjs`
```
PASS  B0/B1-refresh1-last_known  missing=1 archive_state=missing last_known="850c6ba3cb7c" errors=["manifest line preserved (unsupported shape/version=2)","manifest line parse failed: Expected property name or '}' in JSON at position 1 (line 1 column 2)"]
PASS  B1-refresh2-last_known-kept  lines=3->3 last_known="850c6ba3cb7c" missing=1
PASS  B2-unknown-version-and-broken-preserved  lines=3 v2Kept=true brokenKept=true errors=["manifest line preserved (unsupported shape/version=2)","manifest line parse failed: Expected property name or '}' in JSON at position 1 (line 1 column 2)"]
PASS  B2b-third-refresh-stable  lines=3 errors=["manifest line preserved (unsupported shape/version=2)","manifest line parse failed: Expected property name or '}' in JSON at position 1 (line 1 column 2)"]
PASS  B4-present-update-missing-semantics  added=1 updated=1 missing=1 state=present->present->missing hashChanged=true lastKnownKept=true
PASS  B3-unreadable-reason-visible  denyExit=0 unreadable=1 state=unreadable reason="sessions/ws3/sess3/session.v4.jsonl.zstd: read failed: EPERM: operation not permitted, open 'D:\\Temp\\Sys\\tier2-b-uQCs0F\\home-c\\sessions\\ws3\\sess3\\session.v4.jsonl.zstd'"
summary: 6/6 PASS
```
（B3 用 Windows ACL 拒读同一文件后 `icacls /remove:d` 复原，临时目录 finally 删除。）

**C**：`node D:\Code\_trae-evidence\tier2-four-fixes\verify-c.mjs`
```
PASS  C1-execRoot-sub-agents  red=6 pkgs=③:exec-root:…\exec-root\sub\.agents | ③:exec-root:…\exec-root\sub\.agents\AGENTS.md | ③:dsh-home:…\.cursor\rules | ③:dsh-home:…\.agents | ③:dsh-home:…\.agents\AGENTS.md | ④:dsh-home:…\.cursor
PASS  C1-dshHome-agents-and-cursor-rules  agentsHit=true cursorRulesHit=true
PASS  C1-control-home2-AGENTS  red=1 where=③:dsh-home
PASS  C2-negtest-all-green-and-fourth  exit=1 OK=22 FAIL=0 fourthNeg=true
PASS  C3-ancestor-relative-rejected  exit=2 msg=[la-run] 执行根祖先链不干净（1 项）：D:\Temp\Sys\tier2-c-31YjHb\anc\x\.agents
PASS  C3-clean-ancestors-pass  exit=0 guardLine=[la-run] GUARD green  exit=0  elapsed_ms=699.376
PASS  C4-dotdot-taskid-stays-in-base  exit=0 baseEntries=["run-2026-12-22T02-19-34-486Z-21572"] rootLine=2 执行根 cwd：D:\Temp\Sys\tier2-c-31YjHb\c4base\run-2026-12-22T02-19-34-486Z-21572\workspace
summary: 7/7 PASS
```
（C2 退出码 1 是 negtest 既有设计「守卫如预期变红」；完整输出见 `c2-negtest-output.txt`。C3/C4 的 `c3-*`／`c4-dotdot` 跑场均用临时 base，临时目录 finally 删除。）

**D**：`node D:\Code\_trae-evidence\tier2-four-fixes\verify-d.mjs`
```
PASS  D1-default-policy-not-approve  srcLine=const DEFAULT_POLICY: NonNullable<Config['policy']> = 'reject'
PASS  D2-default-decide-not-allowed  source=local-policy:reject decide={}=>"rejected" decide(undefined policy)=>"rejected"
PASS  D3-from-request-fallback-and-explicit  noCase=>"rejected" case=approve=>"allowed-once" case=reject=>"rejected" case=delegate=>"delegate"
PASS  D3-smoke-still-passes  exit=0 tail=… | [plugin-approval-answerer] activate pid=7512 scope=first source=local-policy:reject injected=false config=given
PASS  D4-existing-probes-not-on-default  files=6 relyOnDefault=(none) bundleCordisPatch=["policy: approve"]
summary: 5/5 PASS
```

**不回归**
- `P32C_OUT=… node harness/scripts/probe-32c/migration-check.mjs` → `PASS Y-1a-old-table-migration`／`Y-1b-idempotent`／`Y-2-original-immutable`／`Y-3-author-recorded`，`EXIT_MIG=0`（A6）。
- `node harness/scripts/archive-manifest/probe.mjs` → `summary: 10/10 PASS`，`EXIT_AM=0`（B4）。
- `pnpm test:isolated`（harness）→ `tests/guard.test.ts (1 test) 1 passed`，`EXIT_GUARD=0`（C5）。
- `PYTHONPATH=backend python -m pytest backend/tests/test_repo_hygiene.py -q` → `12 passed`，`EXIT_HYG=0`（C5）。

### 未闭合项／未跑
- `probe-32b/run-probe.mjs`、`probe-32c/run-probe.mjs`：需 key ⇒ **未跑**（A6 已声明）。
- 未起 dsh（本单判据不需要；无 live 探针）。

### 自曝
1. **negtest 改前基线是红的**：直跑 `node harness/scripts/embed-probe/probe-guard.mjs --negtest` ⇒ `FAIL 1/20 —— ["assert/对照通过"]`。原因：12-17 加第 4 条后，`DSH_AGENTS_HOME` 未设时回落真实 `~/.agents` ⇒ 对照臂自己 fail-closed（与 WB 12-17 记的「未设时直跑 assert 第4条抛错」同源，属 **stale 前提**）。修法：对照臂临时注入隔离 `DSH_AGENTS_HOME`（不动断言），另加两条第 4 条负证 ⇒ 现 **22 OK / 0 FAIL**（条数增加非替换）。
2. **`.dsh-home` profile 副本已陈旧（⛔ 未改）**：重建后源码 `lib/{index,manifest,write}.js` 与 `.dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory/lib/` 不再同 SHA（3 js ＋ 3 d.ts 不同；`index.js AB60799D8C19↔1EECECBADB03`／`manifest.js 7F6559117A0A↔AF63C2F4BDD3`／`write.js D53684FA47AF↔DFD9C1214D8E`；证据 `lib-vs-profile-sha.txt`）。`la-run` 的 `seedProfileHome` 从源 profile 拷贝 ⇒ **经 la-run 播种的 DSH 探针仍会拿到旧版插件**。是否同步 profile 副本请老大／WB 拍（按派单 ⛔ 不静默改）。
3. **answerer bundle 显式写 `policy: approve`**：`harness/packages/plugin-approval-answerer/cordis.patch.yml:14` 显式 `policy: approve`（`:6` 注释也写「缺省 approve」）⇒ `DEFAULT_POLICY` 改动只影响「未显式配 policy」路径；按该 bundle 行加载的部署仍显式 approve。bundle 行／注释要不要改不在本单判据，**未动，报出来**。
4. D4 读法：既有 6 个探针（33a／33b／mainchain／381／32b／32c）都**显式**配了 `policy`（`from-request` 或 `approve`），无依赖旧默认者；`.dsh-home` profile 本身未挂 answerer（证据 `d4-probe-policy-scan.json`）。
5. A3 并发在单线程事件循环下是「第二臂在批准后重读处被状态守卫拦下」（`outcome=unavailable`）；事务里的 `changes===1` 是 **SQL 级第二道防线**，本次没构造出越过重读守卫的交错，如实说明。
6. A1／A2 非 pending 时返回 `outcome:'unavailable'`（沿用原 `staged===undefined` 的返回形），区别放 `error` 串；若上游想要单独词汇，说一声。
7. manifest 里「有效 JSON 但形状不符」的现行也被 `preserved`（与未知版本同路），`errors` 串为 `manifest line preserved (unsupported shape/version=…)`；`archive-manifest/probe.mjs` 的 `readManifest` 是逐行 `JSON.parse`——若真清单混入坏行，该探针会在读清单处抛错（既有行为，未改探针）。

### E · 诚实边界
- 本块只覆盖 **tier2 四项**；⛔ 不声称「Antigravity 报告全部销账」或「承重墙清完」；**tier1／tier3／tier4 未动**。
- 临时复现脚本在仓外 `D:/Code/_trae-evidence/tier2-four-fixes/`（保留，已按 `exchange/asset-registry.md` 更新 EX-02 条目）。
- 无凭据落盘；测试数据为 synthetic fixture／`probe-author`／`s-tier2-a` 等中性内容。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 已清理段落（按交流区规矩）

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉＋〈📥 交付 · 同题〉（193 行，已闭环）。**承接**：结论与 WB 七项独立复核读数（clientPackage grep exit=1 且证据已读实物 0.3.0-rc.2／is015ProbeLog 过滤＋仍严格 toBe(2)＋多加 Set(ids).size 判不同 session id／sessionLogs 仍 4 条证未靠关探针取绿／s0-e2e base 复跑落 v4 且 containsNonce:true／B·C·D 硬编码 grep 全 0／Tier0 干净）＋ Trae 两条自曝（afterAll 清理 ~153s 超 vitest 默认 10s；s0-resume 与 s0-e2e 默认 profile 源口径不同）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉⑤。实现 `02640db`；证据 `D:/Code/_trae-evidence/{s0r,s0e}/`（保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
