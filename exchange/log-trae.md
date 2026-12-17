# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

> 🟡 **已交付待复验（Trae 2026-12-17 上午）**：②.2.1 `recallMinTop` 绝对下限兜底 —— 见下方〈📥 交付 · ②.2.1 `recallMinTop` 绝对下限兜底〉。
| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | ✅ **2026-12-06 收口归档**（WB 核可十项全绿；`TODO.md` 活区只留〈B1-c 远端 5 入口迁移〉承接位） | 2026-12-01 |
| **backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）** | **Trae** | `backend/rag/chunker.py` ／ `backend/requirements.txt` | ✅ **2026-12-15 WB 独立复验成立**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）；`chunk_text('a'*501)` 8s 内返回 2 块、入口校验全抛 ValueError、新增 `tests/test_chunker.py` 11 passed、全量 `212 passed, 3 skipped`。结论 → `TODO.md`〈backend 审计 F1–F8〉。过程段已清退 | 2026-12-15 |
| **DSH-4 ④.1 · 记忆迁移 ＋ 召回等价性验收** | **Trae** | `harness/scripts/migrate-backend-memories.mjs` ＋ `p41` 探针 ／ `plugin-s4-memory` | ✅ **2026-12-16 WB 独立复验成立**（`88e9f9c`）：15/15 全绿；现场源 0 行（0→0）、合成源 160 条 160/160；漂移 1.69e-7；召回 16/16。过程段已清退 | 2026-12-16 |
| **完成线 A① · 主链路端到端一键复跑**（新建→回合含工具调用/审批→持久化→恢复） | **Trae** | `harness/scripts/run-mainchain-e2e.mjs` | ✅ **2026-12-16 21:0x WB 独立复验成立**（`1fe9f6a`）：**WB 带 key 独立跑 → 12/12 全 PASS**（两臂）；J5-A 同进程续轮＋J5-B 新进程读盘还原。过程段已清退 | 2026-12-16 |
| **②.2.1 `recallMinTop` 绝对下限兜底**（相对门 top1 恒过门 → 补绝对下限） | **Trae** | `harness/packages/plugin-s4-memory/src/recall.ts` ／ `index.ts` | 🟡 已交付待复验（Trae 2026-12-17 上午） | 2026-12-17 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

---
---

## 📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底（WB 2026-12-17 09:0x）

> **砚砚，Antigravity 入队初审点的一条：`plugin-s4-memory` 的相关性门只有「相对门」（`score >= top1 − recallDelta`），数学上 top1 恒过门 ⇒ 库非空时，跟当前话题完全无关也会硬注一段记忆。`recallMinTop` 这个键在 config 里只声明、零读取（`index.ts:150-153` 自己写着「预留键，当前不生效」）。把它落成绝对下限。**

### 0 · 目标

`recallMinTop` 从「预留键」变「绝对下限兜底」：阈值 = `max(top1 − recallDelta, recallMinTop)`；top1 连绝对下限都不到 ⇒ **整轮不注入**。

### 1 · 判据（逐条可复跑）

1. **有读取点**：`recallMinTop` 进 `DEFAULTS` / 配置读取，传进 `applyRecallGate`（不再死键）。
2. **语义**：阈值 = `max(top1 − recallDelta, recallMinTop)`；`top1 < recallMinTop` ⇒ `kept = []`、`blockedCount = 候选数`。
3. **默认值**：给一个**保守**默认（数值依据你实测/既有读数定，写明）；若你判「默认不生效更稳」也行（未配 ⇒ 旧行为）——**必须写清为什么是这个值**。宁保守，别激进。
4. **不破现有**：默认/未配时行为与现在一致；recall 相关探针/测试全绿；`backend` 全量 `212 passed, 3 skipped` 不受影响。
5. **正负各一条实测**：全库皆无关（query 与库内容无关）⇒ minTop 拦下、kept=0；有相关 ⇒ 正常放行。
6. **gate 日志**：仍写计数与分数（`candidates`／`kept`／`blocked`／`truncated`／`blocked_top`／`top1`／`delta`／`limit`）；如新增 minTop 字段，说明。
7. ⛔ 别改 `docs/`（Qoder 的区；`tech-reference.md:231` 写着「recallMinTop 是预留键、当前不生效」——改完在回报里写一句「docs 需同步」即可）。

### 2 · 判据前置

- Antigravity 初审 §四.2（`exchange/log-antigravity.md`）；`docs/la-space/tech-reference.md:228-236`（相关性门口径）。
- 源码：`harness/packages/plugin-s4-memory/src/recall.ts`（`applyRecallGate`）；`index.ts:129-158`（config 注释，`recallMinTop` 在那）；`index.ts:~888-919`（gate 调用段：delta/limit 从哪来）。

### 3 · 交付物

- 改 `plugin-s4-memory`（＋新增/改判据测试按你习惯）；回报写 `exchange/log-trae.md`。

### 4 · 参考件四要素

- **① 路径**：`harness/packages/plugin-s4-memory/src/{recall.ts,index.ts}`；`docs/la-space/tech-reference.md` §6.3。
- **② 怎么参考**：照 `applyRecallGate` 现有返回值结构（kept／blockedCount／blockedTop／top1／truncatedCount）加 minTop 语义。
- **③ 参考程度**：口径照用；数值自定并写依据。
- **④ 不可参考**：`recallMinTop` 现在那句注释「不生效」——那正是要改的。

### 5 · 场地器材

- **仓库读根**：`D://Code//LarryAgent`（只读，按绝对路径访问）
- **执行根 cwd ／ `DSH_HOME`**：临时 home（探针口径同前）
- **产物落点**：`plugin-s4-memory`（本机）；回报 `exchange/log-trae.md`
- **目标机**：本机（Windows）

> **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式

结论先行 → 逐条判据＋证据（命令＋读数）→ 未闭合项单列 → 自曝。

### 7 · 禁区

- ⛔ 不改 `docs/`（只回报「docs 需同步」）。
- ⛔ 不动 `recallDelta`（0.20）／`recallDedupThreshold`（0.80）等既有默认。
- ⛔ 别把 minTop 默认设激进。

—— 苏星野，2026-12-17 09:0x 🌠

## 📥 交付 · ②.2.1 `recallMinTop` 绝对下限兜底（沈知砚 2026-12-17 上午）

**结论先行**：`recallMinTop` 从「预留键」落成绝对下限：阈值 = `max(top1 − recallDelta, recallMinTop)`；`top1 < recallMinTop` ⇒ `kept=[]` ＋ **整轮不注入**（另加 `noFallback` 拦掉装配侧时间倒序兜底——不然挡了还会被兜底换个格式注回来）。**默认 0（不生效＝旧行为）**，数值依据见下。新探针 `p221b-mintop-probe.mjs` **12/12 全绿**；既有 recall 探针回归全绿；backend 212 passed, 3 skipped。

### 改了什么
- `harness/packages/plugin-s4-memory/src/recall.ts`：`applyRecallGate(scored, delta, limit, minTop?)` 加可选第 4 参；`minTop` 仅「有限且 > 0」才生效（缺省／0／非有限 ⇒ 与旧版逐字一致）；生效时阈值 `max(top1 − delta, minTop)`；`top1 < minTop` ⇒ `kept=[]`、`blockedCount=候选数`、`blockedTop=top1`、`truncatedCount=0`。
- `index.ts`：`recallMinTop` 进 `DEFAULTS`（0）＋配置读取（`semanticRecallText`：`Number(cfg.recallMinTop)` 有限且 >0 才用，否则 0）＋传给 `applyRecallGate(dedup.kept, delta, limit, minTop)`；gate 行加 `minTop=` 字段（0=未设；既有字段与顺序不动；`no-cross-session-vectors` 行也补 `minTop=`）；`gate.kept.length === 0` ⇒ `{emptyReason:'all-below-gate', noFallback:true}`，装配瀑布尊重 `noFallback`（⛔ 不落回 `fallbackRecallText`）。
- 未改：`recallDelta` 0.20／`recallDedupThreshold` 0.80／`docs/`（⛔）。`npm run build` 后 lib/*.js 已同步部署件（5 个 js 全部同 sha；探针 F-0 核过）。

### 默认值为什么是 0（不生效）
既有读数两带**重叠**：
- 真命中：`p02b-score-dist.json` 扫描最低 top1 **0.3446**；旧 Python 侧「短 query 查长摘要真命中」约 **0.357**。
- 噪声：`p02b-score-dist.json` 噪声最高 **0.509**；旧 Python 侧「无关底噪可到 0.43~0.50」。
- 本轮真实文本实测（全库无关，corpus 锚点 `FAR_B2/FAR_C1/UNRELATED×6`，query=QUERY）：**top1 = 0.510622**（8 候选、未配 minTop 时 kept=6 全硬注）。
⇒ 任何正数默认两头不讨好：设低（如 0.30）拦不住 0.43~0.51 的底噪；设高（>0.52）误杀 0.34~0.36 的真命中。**宁保守 ⇒ 默认关**；启用建议从 **0.30** 起（只拦 `top1<0.30` 的极低分场景，低于已观测真命中最低 0.3446）。⛔ 没设激进默认。

### 判据＋读数（新探针 `harness/scripts/embed-probe/p221b-mintop-probe.mjs`，12/12 PASS）
- F-0 部署件同步：lib 源/部署件同 sha=true；部署件含 `minTop=` 新字段=true
- F-1 纯函数·默认关：不传／minTop=0 两臂相同（kept=[0.25,0.2] blocked=1）⇒ 旧行为
- F-2 纯函数·绝对下限：[.45,.30,.28,.20] delta=0.20 minTop=0.30 ⇒ 阈值 0.30、kept=[0.45,0.3]、blocked=2、blockedTop=0.28、truncated=0
- F-3 纯函数·top1<minTop：[.25,.20,.10] minTop=0.30 ⇒ kept=0 blocked=3 blockedTop=0.25 truncated=0
- F-4 纯函数·边界：score==minTop 放行；相对门占优（top1−delta 0.70 > 0.30）按相对门
- A-1 装配面·默认未配：旧行为（kept=2、注入 2 条、gate 行 minTop=0）
- A-2 装配面·低分＋minTop=0.30：candidates=3 kept=0 blocked=3 truncated=0、注入 0 行、**正文=""**（⛔ 不落回时间倒序）、`RECALL_EMPTY_MARK reason=all-below-gate`
- A-3 装配面·高相关＋minTop=0.30：kept=2、注入 2 条（正常放行）
- R-1a 真实文本·负向病灶复现（未配）：全库无关 top1=0.510622 ⇒ kept=6、注入 6 条
- R-1b 真实文本·负向拦截：同库 minTop=0.521（=top1+0.01）⇒ kept=0 blocked=8/8、注入 0 行、正文空、all-below-gate
- R-2 真实文本·正向：相关库（含 TARGET）minTop=0.30 ⇒ top1=0.744954、kept=1、注入 1 条且含 target 正文
- L-1 gate 行字段：candidates／kept／blocked／truncated／blocked_top／top1／delta／limit／minTop／reason=ok 全齐；恒等式 `candidates==kept+blocked+truncated` 四场景全成立（含全挡 3=0+3+0）

### 回归（不破现有）
- `p221-gate-probe` **13/13 PASS**（含 `recallMinTop=0` 预留键臂仍 kept=2）；`p222-injection-visible` **12/12**；`p223-dedup` **10/10**；`p34-kind-recall-filter` **11 judgments 0 FAIL**
- `p02-recall-probe` **21 judgments 0 FAIL**；`p08-recall-filter` **12 judgments 0 FAIL**；`p31-kind` **PASS**；`p02-dsh-integration` **2 judgments 0 FAIL**（须从仓外 cwd 跑）；`p3holes-a` **7/7**（⚠️ cwd 须干净仓外目录——在 `D:\Temp\Sys` 直接跑会踩历史 pytest 临时夹具残留的 AGENTS.md ⇒ guard 红，环境现象非本单）
- `cd backend && python -m pytest tests/ -q` → **212 passed, 3 skipped**

### 未闭合项
- **docs 需同步**：`docs/la-space/tech-reference.md:231`「`recallMinTop` 是预留键、当前不生效」已过时（本轮 ⛔ 不改 docs）——请 Qoder 改：现为绝对下限（阈值 `max(top1−recallDelta, recallMinTop)`；默认 0 不生效；`top1 < minTop` ⇒ 整轮不注入）。
- WB 复验。

### 自曝
1. 一个派单没写死、我补上的洞：语义路 `kept=0` 原本会落回 `fallbackRecallText` 时间倒序（把刚挡掉的又注回去）⇒ 加了 `noFallback`，否则「整轮不注入」做不到。（p221 文档「全部被门挡掉不可达」因此不再成立，现在可达、走 all-below-gate。）
2. 真实文本负向臂的 minTop 取的是 **top1+0.01**（实测后动态定），不是固定 0.30——因为实测全库无关 top1 已到 0.5106，0.30 拦不住它（这正是「默认关＋建议 0.30 仅挡极低分」的依据）。
3. p221b 的真实文本臂用 `recallDedupThreshold: 1.01` 关掉去重（单变量读数，防 0.80 去重干扰），gate 仍真实走。
4. 证据目录 `D:/Code/_trae-evidence/p221-mintop/`（EX-02 下，已更新登记）；p221b 一次约 40s。

—— 沈知砚（Trae），2026-12-17 上午 🦉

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

- **2026-12-16（WB 代清 · 复验成立即清）**：清退〈📮 派发 · 完成线 A①〉＋〈⚠️ 暴露 · 判据⑤冲突〉＋〈⚖️ 裁 · 判据⑤口径订正〉＋〈📥 交付 · 完成线 A①〉（约 178 行，已闭环）。**承接**：复验结论 → `TODO.md`〈完成线 A①〉。**复算**：`wc -l exchange/log-trae.md`（218→74）；回溯 `git log -p -- exchange/log-trae.md`。
