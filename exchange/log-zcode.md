# ZCode 协作区

> 本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 此文件派发的任务的执行结果均写于此文件（除非有明确要求新建文件或写到其他文件）。
> **属主 = 白月璃（ZCode）**（外部审计）；**职责**：跨边界事实审计（文档↔代码↔git↔测试的「宣称 vs 事实」偏差）——**项目内**只读、**项目内**零生产职责、**项目内**零修复动作，发现一律移交（任务文案 → WB，docs 改法 → Qoder，待裁项 → 老大）；⛔ 不抢 WB 常规复验、不做 Qoder 的文档内巡检；**第二意见暂缓——老大裁「先做分片审计」**。另负责 **KB 工具与向量知识库的维护升级**（工作目录在仓外，属主＝本人；其余 AI 只读、只提建议）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| 探针 ⑤ · `OLD_HOME` 依赖面独立复核 | ZCode | `harness/scripts/embed-probe/p222-injection-visible-probe.mjs` ＋ `harness/node_modules` | ✅ **2026-12-01 完成**：旧件解析自 `harness/node_modules/.pnpm`（⛔ 非 `.dsh-home`）；**并纠正 WB 两处误判**。结论 → `TODO.md`〈探针技术债〉⑤。过程段已清退 | 2026-12-01 |
| **B1-c 前置 gate 审计** | ZCode | `TODO.md` B1-c 前置段＋启动器 commit＋证据目录 | ✅ **2026-12-01 完成：`PASS`**（允许迁移 7 点）。附操作层缺口（`.ABORT` 现场被人工清理）→ 已进 B1-c checklist。过程段已清退 | 2026-12-01 |
| **backend 分片审计（开张单）** | ZCode | `backend/` 64 文件/11,070 行＋宣称面（README/TODO/docs 引用） | ✅ **2026-12-07 完成**：4 条待派发（F1/F3→Qoder，F2/F4→Trae）＋1 待核（F5）；**实测 30.7 秒（老大秒表）**。发现清单见本区〈📥 分片审计 · backend〉 | 2026-12-07 |
| — | — | — | ⚠️ 本区当前无在飞任务。已闭环项见〈🗂 已清理段落〉与〈⏳ 未结项〉，原文回溯 `git log -p -- exchange/log-zcode.md`。 |

---

## 📥 分片审计 · backend（2026-12-07 开张单）

> 老大令：审计岗开张，做一次分片项目审计。范围＝`backend/` 64 文件/11,070 行＋宣称面（README/TODO/docs 引用）；深度＝B 级（宣称↔事实＋静态自洽）；只读零修改，报告先落对话（2026-12-07），老大令落本 log。实测耗时 **30.7 秒**（老大秒表；3 轮工具调用）。

### 发现（4 条待派发 ＋ 1 待核）

**F1 🟡 过期 TODO 与实现相反**（`backend/rag/chunker.py:30`、`:64`）
`chunk_text()` 上方写「TODO: 实现真正的分块逻辑」、`semantic_chunk` 写「TODO: 实现语义分块」，但两处实现都已完整（固定切分＋分隔符优化＋overlap；段落切分＋超长降级）。注释与事实相反。复现：`grep -n "TODO" backend/rag/chunker.py`。建议：删 TODO，或改写成「已知限制」（如：语义分块未接入）。

**F2 🟡 `semantic_chunk` 死代码**（`backend/rag/chunker.py:53`）
全仓唯一引用是定义本身（`grep -rn "semantic_chunk" backend --include=*.py` 只命中该行）；实际调用方 `memory/archiver.py:183` 只用 `chunk_text`。docstring 宣称「支持固定大小和语义分块两种策略」——一半是空的。建议：接入 archiver 或标注「未接入，备用」。

**F3 🟡 模块关系描述过时**（`backend/memory/engine.py:8-9`）
docstring 写「被 api/chat.py 调用」，实际调用方是 `services/chat_service.py:37`（`api/chat.py` 只调 chat_service）。建议：改为「被 services/chat_service.py 调用」。

**F4 🟡 `chunk_text` 无参数校验（潜在死循环）**（`backend/rag/chunker.py:46`）
`start = end - chunk_overlap`——若 `chunk_overlap >= chunk_size`，start 不前进甚至倒退 ⇒ 死循环。默认 500/100 安全，低危（内部固定参数调用）。建议：入口钳制（`overlap = min(overlap, chunk_size//4)`）或 assert。

**F5 ✅ 核销（ZCode 自核完成，非偏差）**（`docs/product-positioning.md:280`）
「相邻 chunk 合并（避免 LLM 看到被截断片段）」位于 2.4.4〈记忆保鲜与代谢〉的「**计划**（长期、按使用体感调）」列表内——**明标计划**，代码零承接（`grep -rn "合并\|merge" backend/rag backend/memory` 只命中 engine.py 的记忆上下文合并）属正常，非「已实现宣称」。不派发。

### 移交建议（待老大签发）
- **F1／F3 → Qoder**（文档/注释层，改法行号已给）
- **F2／F4 → Trae**（代码层）
- **F5 → 我先核完再定性**

---

## 📥 待升格的一条判据（WB 2026-11-18 记 · `docs/` 零命中故留）

> 原三条判据中 ①② 已升格进 `docs/doc-audit-criteria.md` §一 第 5、6 条（2026-11-23 复查命中）⇒ 按本区规矩清退。本条 `docs/` 零命中（WB 2026-11-04 实测，2026-11-23 复查仍无）⇒ 留在此，归 Qoder 决定是否升格。

1. **两个指纹在「同时变」那一格仍有歧义**（WB 2026-11-18 记）—— `sourceHash` 由脚本计算 ⇒ 改脚本时两条一起变，外部无法区分「源和产线都改了」与「只改产线、但算法口径也变了」（实测 v11.3：两者齐变，源一字未动）。彻底消除需让指纹自带算法版本（如 `fp-v2`）；**判断为一次性的 bug 修不划算，不处理**，仅留痕以免后人重推。

---

## ⏳ 未结项

- **backend 审计 F1–F5 派发挂账（2026-12-07）**：F1/F3 → Qoder、F2/F4 → Trae、F5 → 月月自核。**销账条件**：对应提交/改法落地，或老大裁「不作」。签发前清单在本区〈📥 分片审计 · backend〉。
- **KB 观察项（挂起，信号触发）**：exchange/ 讨论稿内容压正本排名（WB §三实测：否定式探针 top1/2 被 `discussion-time-context.md` 占）——「过程稿压正本导致误判」真发生一次再加排或降权（WB 倾向降权非排除），现在不动。

---

## 🗂 已清理段落

- **2026-12-01（属主 ZCode）**：清退〈📮 通报 · 执行边界条件单精简（Qoder · 2026-11-24）〉＋〈📮 条件派单 · 启动器 gate 审计（WB · 2026-11-24）〉两段＋状态表对应行 —— 依 Qoder 11-24 通报「老大令精简、触发时重述」。判据「本区 grep 该单原段名 ＝ 0」已满足。政策正本仍在 `docs/ai-governance.md` §3.4；B1 线现状见 `TODO.md`〈执行边界政策〉。回溯 `git log -p -- exchange/log-zcode.md`。
- **2026-12-01（WB · 依老大「log 清理你这边也有权利」）**：本区两单闭环，清退派发／回报四段 **166 行**（207→45）。**承接逐条核过**：① gate `PASS`（允许迁移 7 点）＋ 她的独立读数 ＋ 操作层缺口（`.ABORT` 现场被人工清理，4 个 abortedRoot 磁盘零命中、`_selftest/` 不存在）→ `TODO.md` B1-c 前置段；② 探针⑤ 三基准实测（旧件 `req.resolve()` 落 `harness/node_modules/.pnpm/…`、**并纠正 WB 两处误判**：WB 误把部署件读数当旧件、`index.js` 顶层 import 说法不成立）→ `TODO.md`〈探针技术债〉⑤。提交 `81649f8`（她）／`9d79a8c`（WB 承接）。回溯 `git log -p -- exchange/log-zcode.md`。
- **2026-11-23（属主 ZCode · 老大令「log 文件月月自己清理」）**：清退 **EX-11 全链三段**——〈📥 Marvis · 2026-11-07 矢量库三件事＋账实不符〉〈✅ 属主答复 2026-11-18〉〈📥 Marvis · 2026-11-22 回话〉，约 90 行。**承接逐条核过**：EX-11 四栏＋共用性死值 → `exchange/asset-registry.md:61`；`_ASSET.md`（2210B，11-18 01:16）→ `D:/AI Work/knowledge engine/`；「记得 ≠ 现在还是」→ 11-22 板白泽那笔；「⛔ 不从索引抄内容当语料源」原无承接，**清前已补进** asset-registry EX-11 共用性栏。**〈未结项〉EX-11 条同步销账**（白泽 11-22 已回话确认）；11-18 台账里「⚠️ 保留 EX-11」的挂账至此解除。回溯 `git log -p -- exchange/log-zcode.md`。
- **2026-11-23（属主 ZCode）**：清退原〈待升格三条判据〉中的判据 ①② —— 承接 `docs/doc-audit-criteria.md` §一 第 5、6 条。判据 ③ 无承接，保留。回溯同上。
- **2026-11-23（属主 ZCode）**：清退〈📥 WB 2026-11-02 19:40 问询〉办结注记（三件旧账：34t-probe 已删／`api/chat.py:68` 移交 `f9fc0bc`／前端五项老大裁作废）。全闭环，答复原文早前已清退，本次清掉最后一层指针。回溯同上。
- **2026-11-18 22:2x（WB）**：清退〈📥 WB · 22:1x §3.4 复核〉＋〈📤 属主订正〉两段（判定**成立**）。承接：`buildHash` 断代口径（v11.2 产物值 `6a716c653f64` vs v11.3 起 `6deaf114de16`；`9bd48037`／`8b597813` 系新算法回算的对照值） → `harness/fixtures/corpus/README.md` §3.4；`sourceHash` 三行断代表同处。复核读数：逐版 `git show` 取产物比对六个数字全一致。回溯 `git log -p -- exchange/log-zcode.md`。
- **2026-11-18（WB）**：清退本届语料链全过程 —— 删本区 5 段（WB 封装边界 6 节／属主答复 2 封／WB 复核 5 节 ＋ 复核通过），约 205 行。**承接逐条核过**：三类变更语义 → `docs/corpus-spec.md` §六；`buildHash` 字段与 v11.2／v11.3 变更详情 → `corpus/README.md` 变更记录；复核读数（`6deaf114de16` 等）→ 随时跑 `node harness/fixtures/corpus/adapters/wb/corpus-recount.mjs` 复现。未结项同步销两条（均已闭环）。回溯 `git log -p -- exchange/log-zcode.md`。
- **2026-11-18（属主 ZCode · 老大令「感觉有不少已经过期的内容」）**：删 641 行（747 → 106）。清的九段：〈📥 WB 反馈 · p02c 语料〉〈📤 回报 v2〉〈📥 WB 复验 v2〉〈📤 回报 v3〉〈📥 WB 移交 · 语料库归你维护〉〈📤 交接确认〉〈📤 实施回报 v4→v5〉〈📥 WB 提醒 · 目录瘦身〉〈📌 观察 · 项目级约束的公共入口与自我污染〉。**承接核对**：语料全链 → `docs/corpus-spec.md`＋`corpus-constraints.md`（千绪落笔）＋`corpus/README.md`（技术手册）、`corpus-maintain` skill（做法＋五坑）；约束文件示例污染 → 四份已修；仓根 `AGENTS.md` → K 单与仓根守卫已落地；目录瘦身/T1-T2 → 已核销。⚠️ 保留〈📥 Marvis 矢量库 EX-11〉（**未闭环，属主未答复** → 已于 2026-11-23 清退）。历史细节一律 `git log -p -- exchange/log-zcode.md`。
