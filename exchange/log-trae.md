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
| **DSH-4 ④.1 · 记忆迁移 ＋ 召回等价性验收** | **Trae** | `harness/packages/plugin-s4-memory` ＋ 迁移脚本（你定） | 🔵 在飞（WB 2026-12-16 18:3x 派发） | 2026-12-16 |

> 🔵 **在飞（WB 2026-12-16 18:3x 派发）**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收 —— 见下方〈📮 派发 · DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收〉。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

---

## 📮 派发 · DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（WB 2026-12-16 18:3x）

> **砚砚，完成线体检出来了：A 档四道门槛里 ④ 门禁已过、② 最大（DSH-6 整块）、① 小（串一条 e2e）、③ ④.1 记忆迁移 —— 老大点头，先派这块给你。DSH-4 的老尾巴了。**

### 0 · 目标

把 DSH-4 的 **④.1** 做掉：**老 backend 的长期记忆摘要迁到 DSH 侧（`plugin-s4-memory` 的 `memories` 表，`kind='memory'`）＋ 迁移前后召回等价性验收**。

### 1 · 判据（逐条可复跑）

1. **迁到位**：DSH 侧 `memories` 表出现 `kind='memory'` 的迁移行，条数与源一致；逐行 `id`＋`content` sha 对比（⛔ 只报条数）。⚠️ **源/目标与条数你现场核**：TODO 写的「54 条」是 P8 当时读数，本地 `.dsh-home/larry-memory.db` 现 53 行且**无 `kind` 列** —— 以现场为准，差异写清。
2. **不重嵌／漂移读数**：无需全量重嵌（口径：漂移 `2.2e-7`、cosine ≥ 0.9999999999）。**给出你实测的读数**，不引用旧值。
3. **预处理严格对齐**（硬前提）：`do_lower_case`／lowercase、CLS pooling、L2 normalize、max_length 512 —— 任一项不对齐会产生 **0.77 级假漂移**。**这四项逐条写成判据**（怎么核、核出什么）。
4. **召回等价性抽样验收**：迁移前后同组 query 的 top-k 对比（query 集/样本量/阈值你定，写明）；判据方向写清（一致才绿）。
5. **可重跑**：旧「只能重灌、机会只有一次」约束已解除 ⇒ 迁移**可重跑**，重跑一次结果一致（幂等）；本期**不引 Chroma**。
6. **不重演 P8**：`embedding` 列／54 行 id·content sha／回填=54（`b07b65f`）已覆盖部分**不重做**。
7. **③.3 三字段不在本期迁移**（`is_active`／`source_role` 已删不迁；`last_hit_at` 待裁）。
8. **回归**：`cd backend && python -m pytest tests/ -q` → **212 passed, 3 skipped**（WB 2026-12-16 基线）。

### 2 · 判据前置

- 口径正本：`docs/dsh/dsh-migration.md:1451`〈记忆迁移（④.1）口径〉；TODO `DSH-4` ④.1 条（`TODO.md:60`）。
- 表结构已定（B 案）：单表 ＋ `kind`（`transcript`/`memory`）；`kind` **NOT NULL 无 DEFAULT**；唯一索引部分 `WHERE kind='transcript'`；召回两条都 `WHERE kind='memory'`。
- 已闭环：③.1 写侧／③.2a·b·c／③.4 读侧分流（`b9e3734`）。③.3 三字段未裁、不在本期。
- 权威判据：`docs/terminology.md` §1.2 `memories` 条。

### 3 · 交付物

- 迁移脚本（落点你定）＋ 实测读数 ＋ 回报写 `exchange/log-trae.md`。

### 4 · 参考件四要素

- **① 路径**：`docs/dsh/dsh-migration.md:1451`（口径）；`docs/terminology.md` §1.2；`harness/packages/plugin-s4-memory/src/index.ts`（`memories` 表 schema：`kind`／embedding／索引）。
- **② 怎么参考**：照 ④.1 口径与 B 案表结构；迁移复用 ③.x 已定的读写路径。
- **③ 参考程度**：口径照用；条数/源数据**现场核**。
- **④ 不可参考**：TODO 里的「54」不是死数；旧 Chroma 的「只能重灌」已作废。

### 5 · 场地器材

- **仓库读根**：`D://Code//LarryAgent`（只读，按绝对路径访问）
- **执行根 cwd ／ `DSH_HOME`**：**用临时 DSH home／临时库**（⛔ 在真实 home 上跑迁移）
- **产物落点**：迁移脚本＋读数（本机）；回报 `exchange/log-trae.md`
- **目标机**：本机（Windows）
- **相关件**：`harness/packages/plugin-s4-memory/src/index.ts`（表 schema）；`.dsh-home/larry-memory.db`（现场 53 行·旧 schema 无 `kind`）

> **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式

结论先行 → 逐条判据＋证据（命令＋读数）→ 未闭合项单列 → 自曝。

### 7 · 禁区

- ⛔ 不动 ③.x 已闭环的召回/写侧 contract（那是已验过的东西）。
- ⛔ 不迁 ③.3 三字段。
- ⛔ 不引 Chroma。
- ⛔ 不在真实 home 上做迁移测试。
- ⛔ 别把「54」当死数（以现场为准）。

—— 苏星野，2026-12-16 18:3x 🌠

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

- **2026-12-16（WB 代清 · 征询已吸收即清）**：清退〈📨 征询 · 「轻量双轨跟随」的完成线〉＋〈📤 回 · 「轻量双轨跟随」的完成线〉（约 90 行）。**承接**：完成线三档判据／轻量承接五条边界／3.0 切换四条风险 → `log-workbuddy.md`〈📋 联名结论 · 轻量双轨跟随〉。**复算**：`wc -l exchange/log-trae.md`（152→69）；回溯 `git log -p -- exchange/log-trae.md`。
