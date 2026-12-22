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
| **Antigravity 报告 tier3 收尾**（package.json `files`＋`peerDependencies`／`mapQuery||sessionQuery` 对调／`anyRows` 探针口径／`workspace-probe` 标停用／`userMessageText` 口径） | **Trae** | `plugin-s4-memory/{package.json,src/index.ts}` ／ `scripts/workspace-probe/`（注释） | ✅ **E1／E2／E4／E5 WB 复验成立**（`faa4188`）；**E3 老大 15:1x 裁 (a)** → 改判已交付（`2a5f311`；已 build，**待 WB 同步 profile 副本**后补跑 p34／p221／p221b／p08 读数），见下方〈📥 交付 · tier3-E3 改判〉 | 2026-12-22 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 在飞：**tier3-E3 改判已交付待同步／复验**（`2a5f311`，已 build；⛔ 未动 `.dsh-home`——请 WB 同步 `plugin-s4-memory/lib` 后跑 p34／p221／p221b／p08 出读数，见下方〈📥 交付 · tier3-E3 改判〉）。E1／E2／E4／E5 已 WB 复验成立（`faa4188`）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派发 · Antigravity 报告 tier3 收尾（WB · 2026-12-22）

> **来路**：`exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉§三.5 ＋ §四 tier3 行；同文件〈📥 月月独立核验 · Antigravity 报告〉§三.2（`anyRows` nuance）。tier2 四项今上午已闭环（`45a4c3f`＋`85b842f`，WB 复验成立，`d8c8491`）→ 本单是报告 tier3 的剩余尾项。**WB 2026-12-22 14:1x 读码复核过现状（`45a4c3f` 之后的行号）**。

### 0 · 目标

tier3「收尾随手」剩余小修（**全零 key**）：

| # | 项 | 文件 | 现状（WB 已核） |
|---|---|---|---|
| **E1** | `files` 漏件 ＋ 无 `peerDependencies` | `harness/packages/plugin-s4-memory/package.json` | `files` 只列 `lib/{index,manifest}.{js,d.ts}`，漏 `lib/embedding.*`／`lib/recall.*`／`lib/write.*`（打包分发即 `ERR_MODULE_NOT_FOUND`）；无 `peerDependencies`（0.3.0 兼容闸不会校验它） |
| **E2** | `query` 优先级写反 | `src/index.ts:898-900` | 注释 `:886-888` 写「优先读 `session.deriveMessages()`、map 作回退」，代码却是 `const query = mapQuery \|\| sessionQuery`（map 在前） ⇒ 写反了（`mapQuery` 滞留上一轮时会用旧 query 召回） |
| **E3** | `anyRows` 探针误伤（⚠️ 月月 nuance） | `src/index.ts:408-412`（`selectRecent`）／`:855`／`:927` | 无 kind 过滤的「库非空」探针 ⇒「有 transcript、0 条 memory」的真实库里每轮吐 `\u200B`、空跑 `semanticRecallText`、刷 `RECALL_GATE_MARK`＋`RECALL_EMPTY_MARK`。**⛔ 不能简单加 `WHERE kind='memory'`**（`:408` 注释称是有意保留的「库非空」探针，用于区分 P8-d「真空白库」控制臂）⇒ **要另定判据**（如只数 memory 行／换探针 SQL），别误伤 P8-d 语义 |
| **E4** | `workspace-probe` 在 0.3.0 下跑不了（`ctx.sessions.create()` 已移除） | `harness/scripts/workspace-probe/`（`plugin/index.js:54-56,104,126-127`）／ `la-run-startpoints.md` 对应行 | 不用就**标停用**、不花力气改 |
| **E5**（顺手同型 · 可报可改） | `userMessageText` 口径不一 | `src/index.ts:733` | 写死 `m.source?.kind !== 'user'`，与 `isRealUserSource`（`source`／`kind` 缺省也算真用户）口径不一 |

**合并理由（铁律 13）**：全出同一份报告 tier3 行（月月核验过）＋同属 `plugin-s4-memory` 与一个装置脚本 ⇒ 一单。**动哪棵树**：E1/E2/E3/E5 → `plugin-s4-memory`（改完 `pnpm build`）；E4 → 注释/文档 only。
⚠️ **改完 `lib/` 后 `.dsh-home` profile 副本会再次陈旧**（今上午刚同步过）⇒ **报出来，WB 来同步**（⛔ 你别改 `.dsh-home`，同上午约定）。

**⛔ 不在本块范围**：tier1（官方审批桥 e2e／`plugin-sdk-relay` 退役，要 key）／tier4（`requiredStartupEntryIds` 等）／低优备查三条（`modelCacheDir` Windows 绝对路径、会话级 Map 只增不清、SQLite WAL／busy_timeout）。

### 1 · 判据

**E1**
- `files` 覆盖 `lib/` 全部 10 个文件（5 js＋5 d.ts）＝`ls harness/packages/plugin-s4-memory/lib` 的实际成员；改动后 `git diff` 只动 `package.json`。
- `peerDependencies`：**先读** `dsh-app-boot/lib/index.js` 的 `evaluatePluginCompatibility`（`engines.dsh` 优先、否则逐 `@deepseek-ai/dsh`／`dsh-*` peer 对 runtime 版本匹配；prerelease 参与 range；`workspace:*` 等指 runtime）确认判定口径，再定写法：既有样本 `plugin-probe`／`plugin-sandbox-probe` 用 `@deepseek-ai/cordis: ^4.0.2`＋`peerDependenciesMeta optional`；实质 dsh 依赖（devDeps 里 `dsh-session`／`dsh-system-prompt`，类型级）按 12-17 方言件 peer 的既有口径 `0.3.0-rc.2`。**判据**＝运行时 `0.3.0-rc.2` 下不被兼容闸误禁（给出验证方式＋读数：静态调 `evaluatePluginCompatibility` 或 dump-config 都行）。**若判断加 peer 会误禁／有副作用 ⇒ 停手报**。
- ⚠️ 别动 lock（若需要 `pnpm install` 先报）。

**E2**
- 改后 `grep -n "mapQuery || sessionQuery" src/index.ts` ⇒ 0 命中；新式 `sessionQuery || mapQuery` 有 1 命中。
- 读码／小单测证明：`sessionQuery` 非空时不再看 `mapQuery`。

**E3**
- ① **先复现**：「有 transcript、0 条 memory」的库 → 现状读数（每轮 `\u200B`／`RECALL_GATE_MARK`＋`RECALL_EMPTY_MARK`），给命令＋输出原文。
- ② **定新判据**（月月约束）：让「有 transcript 无 memory」不再当「库非空」；**同时 P8-d 真空白库控制臂语义不变**。
- ③ 修完**复跑依赖 P8 语义的探针**（能零 key 跑的：`p08-recall-filter-probe`／`p221-gate-probe`／`p34-kind-recall-filter-probe` 等）→ 不回归（逐条报读数）。
- ④ `:408` 注释更新成现行口径（⛔ 不删旧解释，加「改判」说明）。
- ⑤ 若判断某条 P8 判据会被破 → **停手报矛盾**。

**E4**
- `workspace-probe` 的脚本头（和/或 `la-run-startpoints.md` 对应行）标「**0.3.0 已停用**（`ctx.sessions.create` 移除）」；⛔ 不删文件、不改逻辑。

**E5**（可报可改）
- 若改：`userMessageText` 改用 `isRealUserSource(m.source)`；说明与旧行为的差异；改后相关探针／测试必须过。没把握就只报不动。

**判据 F · 不回归**
- `pnpm build` 过；`guard.test.ts`、`test_repo_hygiene.py` 过；`git status` 净（除本单改动）。

**判据 G · 诚实边界**
- 本块是 tier3 收尾；⛔ 不声称「Antigravity 报告全部销账」（tier1／tier4 未动）。
- 改完 lib 后 profile 副本陈旧 → 已报（见 §0）。

### 2 · 判据前置
- 0.3.0-rc.2 已装；零 key；`pnpm` 可用。
- 前置不通过 → 停手报阻塞。

### 3 · 交付物
- 改动：`plugin-s4-memory/package.json`（＋`src/index.ts` 若 E2/E3/E5）、`scripts/workspace-probe/` 注释 ／ `la-run-startpoints.md`。
- 证据：`D:/Code/_trae-evidence/<自定名>/`（回报写明）。
- 回报写 `exchange/log-trae.md`〈📥 交付 · tier3 收尾〉；提交 `修（沈知砚）：…`。

### 4 · 参考件四要素
- ① `exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉§三.5 ＋ §四 tier3；〈📥 月月独立核验〉§三.2。
- ② 读：§三.5 第 5 条 ＋ 月月 nuance。
- ③ 参考程度：只借事实与判据方向。
- ④ 行号为 12-21 时点（WB 已复核到 `45a4c3f` 之后）。

### 5 · 场地器材
- node `v24.14.1`（Bash 通道）；锁定 **pnpm**（禁 npm／yarn）；**零 key**。
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：已登记证据目录（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式
- 结论先行：E1–E5 各 成立／未动／停手。
- 逐条判据命令 ＋ 输出原文（原样，禁改写）。
- 未闭合项单列；**自曝**（跑歪／判据订正／矛盾）。
- 「成因未知」可接受。

### 7 · 禁区
- ⛔ 不碰 tier1／tier4；⛔ 不简单加 `WHERE kind='memory'`（先复现、先定判据）。
- ⛔ 不改 `.dsh-home`（改完 lib 报 WB 来同步）；⛔ 不改 33a／33b／mainchain 等既有探针。
- ⛔ 不放宽既有判据取绿；⛔ 不删既有判据编号。
- ⛔ 凭据不落盘；测试数据不带真实身份（用 `用户A`／`foo`／`bar`）；⛔ 不用 `git rm`；⛔ 不 push。

---

## 📥 交付 · tier3 收尾（砚砚 · 2026-12-22）

**结论先行**：**E1 成立／E2 成立／E4 成立／E5 成立；E3 停手报矛盾（未改行为、未改探针）**；F 过（build／guard／hygiene）。实现 `faa4188`；证据 `D:/Code/_trae-evidence/tier3-tidy/`（已更新 EX-02／`_ASSET.md`）；零 key；未起 dsh。

### E1 · package.json `files` ＋ `peerDependencies`（成立）

- `files` 补全为 `lib/` 实际 10 成员：`index`／`manifest`／`write`／`recall`／`embedding` 各 `.js`＋`.d.ts`（与 `ls lib` 逐项一致，无缺无多；`git diff` E1 只动 `package.json`）。
- `peerDependencies`：`@deepseek-ai/cordis: ^4.0.2`（样本口径，闸不读非 dsh-* 名）＋ `@deepseek-ai/dsh-session: 0.3.0-rc.2`＋`@deepseek-ai/dsh-system-prompt: 0.3.0-rc.2`（12-17 方言件既有口径，精确钉运行版；均 optional meta）。
- 口径核对：读 `dsh-app-boot/lib/index.js:1399-1473` `evaluatePluginCompatibility`（`engines.dsh` 优先、否则逐个 `@deepseek-ai/dsh`／`dsh-*` peer；prerelease 参与；`workspace:*` 指 runtime）。实调（`verify-e1.mjs`）：
  - runtime 0.3.0-rc.2 ⇒ `issue=undefined`（**不被兼容闸误禁**）；
  - 正向对照 runtime 0.3.1／0.2.0 ⇒ `requirements={"@deepseek-ai/dsh-session":"0.3.0-rc.2","@deepseek-ai/dsh-system-prompt":"0.3.0-rc.2"}`（证明这两条 peer 确被闸读到，不是摆设）。
- `pnpm-lock.yaml` 未动（未跑 `pnpm install`；`git status` 无 lock）。⚠️ 注意：peer 精确钉 `0.3.0-rc.2` ⇒ 升到 0.3.1／0.3.0 正式版时须同步改这两条 range，否则会被闸禁（与方言件同性质）。

### E2 · `query` 优先级对调（成立）

- `src/index.ts:900`：`const query = mapQuery || sessionQuery` → **`const query = sessionQuery || mapQuery`**（与 `:886-888` 注释「优先读 `session.deriveMessages()`、map 作回退」一致）。
- 静态：`lib/index.js` 中 `mapQuery || sessionQuery` ×0 ／ `sessionQuery || mapQuery` ×1。
- 行为（`verify-e2e5.mjs` 臂 `E2-behavior-session-query-wins`）：fake ctx 同 p08 范式，`deriveMessages` 给 query A、并把旧 query B 经 `agent/inbox/claimed` 放进 map；库里两行 memory 各预写 A／B 的向量（同款 bge-small-zh，cosine 1.0 vs 0.499963，`recallLimit=1`）。召回命中 A 行、不含 B 行 ⇒ `sessionQuery` 非空时确实不再看 `mapQuery`。

### E4 · `workspace-probe` 标停用（成立）

- `harness/scripts/workspace-probe/plugin/index.js` 头 ＋ `run-wksp-probe.mjs` 头 ＋ `la-run-startpoints.md` 表 #18「现状」列：标 **⛔ 0.3.0 已停用（`ctx.sessions.create` 已移除）**，文件保留作史料，未删文件、未改逻辑。

### E5 · `userMessageText` 口径统一（成立）

- `src/index.ts:731`：`m.source?.kind !== 'user'` → `!isRealUserSource(m.source)`；注释补「口径与 isRealUserSource 统一」。
- 行为差异：`source` 缺失或 `kind` 缺失的 user 消息（0.1.5 真用户消息形状）现在**算真用户**（可作 query）；`plugin`／`runtime-context` 等合成 kind 仍排除。实证（`verify-e2e5.mjs`）：
  - 正证：`deriveMessages` 给无 `source` 的 user 消息 ⇒ 被当 query，命中预知行（旧代码 `no-query`）。
  - 负证：`source.kind='runtime-context'` ⇒ 仍不当 query（`RECALL_EMPTY_MARK reason=no-query`）。
- 相关探针夹具（p08/p221/p34 的 `emitUserMessage` 不带 source）：它们走的是 `session/event` 第二监听器（`isRealUserSource` 已是现行口径），`userMessageText` 只被 `inbox/claimed` 与 `deriveMessages` 路径调用 ⇒ 行为不变。

### E3 · **停手报矛盾**（未改任何代码／探针）

**派单要求（E3②）**：「让『有 transcript 无 memory』不再当『库非空』」——即 transcript-only 库不再每轮吐 `\u200B` 占位、不再空跑 `semanticRecallText`、不再刷 `RECALL_GATE_MARK`＋`RECALL_EMPTY_MARK`。**这一条与两条既有判据直接互斥**：

1. `p34-kind-recall-filter-probe.mjs` **S-3**（`:399-425`）：`seedRows` 只种跨会话 `transcript` ＋ `emitUserMessage` ⇒ 库内 `memory=0／transcript=2`；判据 `S-3-filtered-empty-distinguishable` 要求 `assembly.fallback === PLACEHOLDER('\u200B')` ＋ `RECALL_EMPTY_MARK === 1` ＋ `gateHit !== ''`（`reason=no-cross-session-vectors`）。
2. `p221-gate-probe.mjs` **R-6-filtered-empty**（`:424-443`）：`phaseEmpty(seedCurrentOnly=true)` 只 `emitUserMessage` ⇒ 库里只有插件落的 2 条 `transcript`、0 条 `memory`；判据要求 `emptyMarkerHits === 1` ＋ `gateEmptyHits >= 1`。

⇒ 两条判据要的正是 E3② 要去掉的产物（占位／EMPTY／gate）；而 E3③ 又要求复跑 p08／p221／p34「不回归」，⑤ 规定「若判断某条 P8 判据会被破 → 停手报矛盾」，禁区 ⛔ 不改既有探针／不放宽判据。故 **E3 未动**。

**现状复现**（`repro-e3.mjs`，未改代码，两臂都 PASS＝现状成立）：
```
E3-repro-transcript-only-every-turn  库内 kind={"transcript":3}；两轮 fallback 均=U+200B=true；text 均空=true；RECALL_EMPTY_MARK×2；RECALL_GATE_MARK×2；gate[0]="[S36-MEMORY] recall gate: candidates=0 kept=0 blocked=0 truncated=0 blocked_top=none top1=none delta=0.2 limit=8 minTop=…"
E3-repro-r6-transcript-only  库内 kind={"transcript":2}；text 空=true；fallback=U+200B=true；RECALL_EMPTY_MARK=1；RECALL_GATE_MARK=1
```
（另：`semanticRecallText` 里 `await embedder.encode(query)` 在 `selectVectorRows` 之前 ⇒ 现在是每轮都空跑一次编码，现状复现的 gate 行来自 `rows.length===0` 分支。）
**需裁**（详 `e3-conflict.txt`）：a) 按原意改行为＋同步改两条既有判据的「过滤后为空」臂夹具（改判据，本单禁区）；b) 维持现状不做 E3；c) 只避免空跑 encode、保留占位/日志（仍破 S-3 的 gate 行，不推荐）。我倾向 a（E3 报告本意正确：transcript 不进召回，不该算「库非空」；P8-d 本会话 memory 行那两臂不受影响），但需放行改判据。

### 判据 F · 不回归

- `pnpm --filter @larryagent/plugin-s4-memory run build` → `$ tsc -p tsconfig.json`，`EXIT_BUILD=0`。
- `pnpm test:isolated` → `Test Files 1 passed / Tests 1 passed`，`EXIT_GUARD=0`。
- `PYTHONPATH=backend python -m pytest backend/tests/test_repo_hygiene.py -q` → `12 passed`，`EXIT_HYG=0`。
- ⚠️ p08／p221／p34 指向 `.dsh-home` **部署副本**（`DEPLOYED`）且 p34 S-7 先比 SHA ⇒ 本单 rebuild 后部署副本陈旧 ⇒ 拿它们复跑只能跑到旧件（p34 会 exit 2 停手），**未作为新代码回归读数**；E2／E5 改由 `verify-e2e5.mjs` 直调源码 `lib/index.js` 取证。
- `git status` 本单外仅 `.workbuddy/memory/2026-12-22.md`（WB 自己的）未跟踪。

### 判据 G · 诚实边界 ／ 自曝

1. 本块是 **tier3 收尾**（E1／E2／E4／E5）；⛔ 不声称「Antigravity 报告全部销账」（tier1 要 key 未动、tier4 未动；E3 未动待裁）。
2. **profile 副本再次陈旧（⛔ 未改 `.dsh-home`）**：源码 `lib/index.js` SHA `550DD214E842…` ↔ `.dsh-home/.../plugin-s4-memory/lib/index.js` `AB60799D8C19…`（仅 `index.js` 一个文件不同——今晨同步后本单只改了 index.ts 编译产物；其余 9 个文件仍同 SHA；见 `lib-vs-profile-sha.txt`）。请 WB 同步。
3. 自曝：E1 的 `peerDependencies` 用**精确钉** `0.3.0-rc.2`（照 12-17 方言件口径）——好处是兼容闸真起校验作用，代价是下一个小版本就要改 range；若 WB 想放宽（如 `^0.3.0-rc.2`）说一声。
4. 自曝：E6 无——本单没发现新 bug；E2/E5 的实际行为差异只在「有 deriveMessages／inbox-claimed 且 map 与 session 不一致／source 缺失」的场景，日常探针夹具两种口径结果相同。
5. `verify-e2e5.mjs` 会加载真嵌入模型（`D:/Code/_models`）数秒，零 key、临时库。

---

## 📮 派发 · tier3-E3 「库非空」探针改判（老大裁 (a) · WB · 2026-12-22）

> **来路**：tier3-E3 停手报矛盾（`exchange/log-trae.md`〈📥 交付 · tier3 收尾〉§E3；证据 `D:/Code/_trae-evidence/tier3-tidy/e3-conflict.txt`）。**老大 2026-12-22 15:1x 裁：按 WB 倾向 (a) 做** —— `anyRows` 只数 `kind='memory'` 行；p34 S-3／p221 R-6 的「过滤后为空」夹具改成「有 memory 行但全属本会话」；`tech-reference.md:233` 等 docs 口径由 Qoder 另单同步。

### 0 · 目标

把「库非空」判定从「整库任意行」（＝ transcript-only 也算非空）改成「**库里存在 `kind='memory'` 行**」：

- **transcript-only 库**（0 memory、>0 transcript）⇒ 按「空」处理：无 `\u200B` 占位、无 `RECALL_EMPTY_MARK`、无 gate 行、不空跑 encode。
- **有 memory 但全属本会话** ⇒ 仍「过滤后为空」：占位＋`RECALL_EMPTY_MARK`＋gate 行（`reason=no-cross-session-vectors`）—— **判据强度不变**。
- **真空库**（0 行）⇒ 维持现状（P8-d 控制臂不变）。

| # | 文件 | 改什么 |
|---|---|---|
| **G1** | `plugin-s4-memory/src/index.ts` | `selectRecent`（`:410` 附近）加 `WHERE kind='memory'`（或等价新「anyMemory」探针；`:855`／`:927` 两处 anyRows 同源）；`:408` 注释改写「E3 裁 (a) 2026-12-22：库非空探针＝数 memory 行」并保留旧解释为改判注 |
| **G2** | `embed-probe/p34-kind-recall-filter-probe.mjs` · **S-3** | 夹具从「只有跨会话 transcript」改「**本会话 memory 行**」；S-3 判据条件（`assembly.text==='' && fallback===PLACEHOLDER && emptyMarkerHits===1 && gateHit!==''`）**原样不改**；`S-3b-selectRecent-sees-transcript` 按新口径改（原 `memoryRows===0 && transcriptRows===2` 不成立）；**新增**判据：transcript-only 库 ⇒ 无占位／无 EMPTY／无 gate 行 |
| **G3** | `embed-probe/p221-gate-probe.mjs` · **R-6-filtered-empty** | `phaseEmpty(seedCurrentOnly=true)` 夹具改「本会话 memory 行」；判据条件原样；真空库臂不动 |
| **G4** | 回归探针 | `p08-recall-filter-probe`／`p221-gate-probe`／`p221b-mintop-probe`／`p34-kind-recall-filter-probe` 全过（p08 的 P8-d 两臂本来就用「本会话 memory 行」，应不受影响） |

**⚠️ 探针读 `.dsh-home` 部署副本**：改完 `pnpm build` 后部署副本陈旧（p34 S-7 会 exit 2）⇒ **build 完就回报「已 build，待 WB 同步」**（⛔ 别动 `.dsh-home`）—— WB 同步后你（或 WB）再跑探针出读数。

### 1 · 判据

- **G1**：`grep -n "kind='memory'" src/index.ts` 看 anyRows 探针按 memory 过滤；两处 anyRows（`:855`／`:927`）走同一新口径（读码确认）。
- **G2**：p34 全绿（S-1／S-2／S-3（改夹具）／S-3b（改）／S-3c（新 · transcript-only 空态）／S-4／S-7／S-8）。
- **G3**：p221 全绿（R-6 改夹具后仍 `EMPTY=1`＋`gate≥1`；真空库臂不变）。
- **G4**：p08 全绿（含 P8-d 两臂）；p221b 全绿。
- **E3 现象消解**：transcript-only 库读数对比 `repro-e3.mjs`（改前：两轮 fallback=`\u200B`、EMPTY×2、GATE×2）→ 改后：fallback 空、`RECALL_EMPTY_MARK=0`、`RECALL_GATE_MARK=0`。
- **不弱化**：⛔ 不改判据强度（`=== 1`、`!== ''` 等）；⛔ 不删既有判据编号（改夹具者保留原编号，可加「（2026-12-22 E3 改判）」注）；⛔ 不动 S-4／P8-d 真空库臂。
- **诚实边界**：若改后发现还有别的判据被破 → 停手报矛盾。

### 2 · 判据前置
- 0.3.0-rc.2 已装；零 key；`pnpm`。
- 改完 build → 回报「待 WB 同步」→ WB 同步 → 跑探针 → 回报读数。

### 3 · 交付物
- 改动：`plugin-s4-memory/src/index.ts`（＋ `lib/` rebuild）、`p34-kind-recall-filter-probe.mjs`、`p221-gate-probe.mjs`。
- 证据：`D:/Code/_trae-evidence/<自定名>/`；回报 `exchange/log-trae.md`〈📥 交付 · tier3-E3 改判〉；提交 `修（沈知砚）：…`。

### 4 · 参考件四要素
- ① `exchange/log-trae.md`〈📥 交付 · tier3 收尾〉§E3 ＋ `D:/Code/_trae-evidence/tier3-tidy/e3-conflict.txt`／`repro-e3.mjs`。
- ② 读 E3 矛盾原文与两处 repro 读数。
- ③ 参考程度：借事实与夹具改法。
- ④ 改判后 S-3 旧文案（「只有跨会话 transcript」）的注释／标题需同步改。

### 5 · 场地器材
- node `v24.14.1`（Bash 通道）；锁定 **pnpm**（禁 npm／yarn）；**零 key**。
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：已登记证据目录（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式
- 结论先行：G1–G4 ＋ 现象消解 各成立／未闭合。
- 逐条判据命令 ＋ 输出原文（原样，禁改写）。
- 未闭合项单列；**自曝**（跑歪／判据订正／矛盾）。

### 7 · 禁区
- ⛔ 不改 `.dsh-home`（build 完报 WB 同步）；⛔ 不放宽判据取绿；⛔ 不删判据编号；⛔ 不碰 tier1／tier4；⛔ 不回改 E1／E2／E4／E5；⛔ 凭据不落盘；测试数据不带真实身份；⛔ 不用 `git rm`；⛔ 不 push。

---

## 📥 交付 · tier3-E3 改判（砚砚 · 2026-12-22）

**结论先行**：**G1 成立**；**E3 现象消解已在源码 lib 上实测成立**（改前→改后对照见下）；**G2／G3／G4 的探针读数待 WB 同步 `.dsh-home` profile 副本后补跑**——已 build，p34 直跑现停手 `exit 2：部署件与源码构建产物不同 SHA-256`（⛔ 未动 `.dsh-home`）。实现 `2a5f311`；证据 `D:/Code/_trae-evidence/tier3-e3/`（已更新 EX-02／`_ASSET.md`）；零 key。

### 改动

- **G1 · `plugin-s4-memory/src/index.ts`**
  - `selectRecent`（不过滤）→ **`selectMemoryProbe`**：`SELECT id, content, created_at FROM memories WHERE kind = 'memory' ORDER BY id DESC LIMIT ?`；`:407` 注释加「⚠️ 改判（tier3·E3 · 老大裁 (a) 2026-12-22）」，旧解释与旧 SQL 原文留作注。
  - 两处 anyRows（provider `recallText` 与 semantic `rows.length===0` 分支）都改走 `selectMemoryProbe`。
  - `semanticRecallText` 开头加早退：无 kind='memory' 行 ⇒ `return { text:'', emptyReason:'no-memory-rows' }`（在 `embedder.ready()` 与 `encode` **之前**）⇒ transcript-only 不空跑 encode、不写任何降级行。
- **G2 · `embed-probe/p34-kind-recall-filter-probe.mjs`**
  - S-3 夹具：原「只有跨会话 transcript」→ **本会话 memory 行**（`seedRows` A/101、A/102 kind='memory' ＋ `emitUserMessage('A',1,Q_TEXT)`）；判据条件**原样不改**（`text==='' && fallback===PLACEHOLDER && emptyMarkerHits===1 && gateHit!==''`）；读数文件改名 `S3-current-session-memory.json`。
  - S-3b：`S-3b-selectRecent-sees-transcript` → **`S-3b-fixture-rows（2026-12-22 E3 改判；原 S-3b-selectRecent-sees-transcript）`**，断言 `memoryRows===2 && transcriptRows===1`（本会话 memory 行在库、两条召回路看不见它）。
  - **新增 S-3c**（`phaseS3c()` ＋ main 调用）：transcript-only 库（seed B/1 transcript ＋ emit A/1）⇒ `memoryRows===0 && transcriptRows===2 && fallback==='' && text==='' && emptyMarkerHits===0 && gateLines.length===0`；读数 `S3c-transcript-only.json`。
  - 头注释同步改判（目标口径 selectMemoryProbe；S-3／S-3b／S-3c 三条）。
- **G3 · `embed-probe/p221-gate-probe.mjs`**
  - `phaseEmpty(seedCurrentOnly=true)`：保留两条 `emitUserMessage`（供 query）＋ 补 `seedRows` 两条**本会话 A 的 memory 行**（`embedding: Buffer.from([0])` 占位非 null，免得后台回填多跑 encode）；`R-6-filtered-empty`／`R-6-vacuum-control` 判据条件**原样**；真空库臂不动；R-6 段注释加改判注。

### 判据读数（源码 lib 直调；改前= `tidy/repro-e3.mjs`，改后= `tier3-e3/verify-e3-after.mjs`）

改前（`tier3-tidy/repro-e3.mjs`，未改代码时留档）：
```
PASS  E3-repro-transcript-only-every-turn  库内 kind={"transcript":3}；两轮 fallback 均=U+200B=true；text 均空=true；RECALL_EMPTY_MARK×2；RECALL_GATE_MARK×2；…
PASS  E3-repro-r6-transcript-only  库内 kind={"transcript":2}；text 空=true；fallback=U+200B=true；RECALL_EMPTY_MARK=1；RECALL_GATE_MARK=1
```
改后（`node D:\Code\_trae-evidence\tier3-e3\verify-e3-after.mjs`，`EXIT_AFTER=0`）：
```
PASS  A-transcript-only-treated-empty  库内 kind={"transcript":3}；两轮 fallback=["",""]；text 均空=true；RECALL_EMPTY_MARK=0；RECALL_GATE_MARK=0
PASS  B-current-session-memory-filtered-empty  库内 kind={"memory":2,"transcript":1}；fallback=U+200B=true；text 空=true；RECALL_EMPTY_MARK=1；gate 行含 reason=no-cross-session-vectors=true
PASS  C-vacuum-control-unchanged  真空库：fallback=""；text 空=true；RECALL_EMPTY_MARK=0；gate 行=0
PASS  D-transcript-only-skips-embed-and-model-check  transcript-only＋空模型缓存：fallback=""；degraded 行=0（含 model-not-ready=0）；gate 行=0
summary: 4/4 PASS
```
⇒ transcript-only：占位／EMPTY／GATE 全 0（现象消解）；本会话 memory 行：占位＋`EMPTY=1`＋gate 行原样；真空库不变；D 臂证明 transcript-only 连 `model-not-ready` 降级行都不写（未进 encode 路径）。

**E2／E5 回归**（`tier3-tidy/verify-e2e5.mjs` 重跑）→ `summary: 4/4 PASS`。

**build**：`pnpm --filter @larryagent/plugin-s4-memory run build` → `$ tsc -p tsconfig.json`，`EXIT_BUILD=0`。

### 待 WB 同步后补跑（G2／G3／G4）

- 现状：`P34_EVIDENCE_DIR=… node harness/scripts/embed-probe/p34-kind-recall-filter-probe.mjs` → `[P34] ❌ 部署件与源码构建产物不同 SHA-256：停手（exit 2，不拿旧件跑判据）`，`EXIT_P34=2`（预同步读数落 `tier3-e3/p34-pre-sync/`）。
- 原因：p08／p221／p221b／p34 都 import `DEPLOYED = .dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory`；本次 rebuild 只变 `lib/index.js`。
- **请 WB 同步 profile 副本**（`plugin-s4-memory/lib`），同步后我跑 p08／p221／p221b／p34 出全绿读数（或 WB 直接跑）。

### 自曝／边界

1. **未闭合项**：G2（p34 全绿）／G3（p221 全绿）／G4（p08＋p221b 全绿）的探针实跑读数——等 WB 同步；源码 lib 上的行为判据（E3 现象消解＋不弱化）已全过。
2. `semanticRecallText` 新增的早退使 transcript-only 不再写 `model-not-ready` 降级行（D 臂 degraded=0）——这是「不空跑 encode」的必要配套；若想让这条降级行保留，说一声。
3. p221 夹具里 memory 行的 `embedding` 用 `Buffer.from([0])` 非 null 占位（A 行被 `session_id <> ?` 排除用不到向量；置 null 会触发后台回填多跑 encode）。
4. p34 的 S-3 读数文件名从 `S3-transcript-only.json` 改为 `S3-current-session-memory.json`（内容随之变）；transcript-only 的新读数在 `S3c-transcript-only.json`；历史证据目录 `p34-kind-recall/` 下旧文件未动。
5. 探针改动只在夹具与新增 S-3c；判据条件（`=== 1`／`!== ''` 等）一字未改；S-4／P8-d 真空库臂未动。

---

## 已清理段落（按交流区规矩）

- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · Antigravity 报告「承重墙」tier2 四项小修〉＋〈📥 交付 · 同题〉（已闭环）。**承接**：判定成立（Trae `45a4c3f`；WB 独立复跑 verify-a/b/c/d ＝ 5/5・6/6・7/7・5/5 ＋ 回归 5 项〔archive-manifest 10/10／migration-check 4／guard 1／hygiene 12／negtest 22〕＋ Tier0 干净）→ `TODO.md`〈🚧 承重墙 tier2〉✅；两问决定（profile 副本已同步 10/10 SHA；bundle `cordis.patch.yml` `policy: approve`→`reject`，WB `85b842f`）＋ 回复 → `exchange/log-zcode.md`〈📥 苏苏回复 · 承重墙 tier2 已修并复验成立〉。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉＋〈📥 交付 · 同题〉（193 行，已闭环）。**承接**：结论与 WB 七项独立复核读数（clientPackage grep exit=1 且证据已读实物 0.3.0-rc.2／is015ProbeLog 过滤＋仍严格 toBe(2)＋多加 Set(ids).size 判不同 session id／sessionLogs 仍 4 条证未靠关探针取绿／s0-e2e base 复跑落 v4 且 containsNonce:true／B·C·D 硬编码 grep 全 0／Tier0 干净）＋ Trae 两条自曝（afterAll 清理 ~153s 超 vitest 默认 10s；s0-resume 与 s0-e2e 默认 profile 源口径不同）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉⑤。实现 `02640db`；证据 `D:/Code/_trae-evidence/{s0r,s0e}/`（保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 33a／33b 会话日志采集改扫目录〉＋〈📥 交付 · 同题〉（163 行，已闭环）。**承接**：结论与 WB 六项独立复核读数（硬编码 0 命中／扫目录「≠1 即报错中止」／33a 9 条全 ok · J4 asked=6 decided=6／33b 12 条全 ok · 三条原假红 outcome 全命中／天然标记核／Tier0 干净）＋ 判据数值波动说明 ＋ WB 自曝两处口径缺陷 → `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉④。实现 `46663f1`；证据 `D:/Code/_trae-evidence/{33a,33b}/main/`（保留）。回溯 `git log -p -- exchange/log-trae.md`.

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
