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

> 老大令开张＋「做完善一些」：方案＝L0 宣称清点／L1 静态自洽／L2 动态验证／L3 白盒抽查／L4 治理漂移，共 19 项清单执行（执行中按情况裁剪并记录未跑项）。**只读零修改**；探针与读数落 `D:\Temp\zcode-audit-backend-20261207\`（不进仓）；证据分级照 `docs/ai-governance.md` §3.1。**动态实测**：pytest 全量 **201 passed / 3 skipped**（18.6s）；chunker 子进程探针 4 组（含 2 组死循环实锤）。总耗时约 6 轮工具调用（首轮静态版 30.7 秒为老大秒表读数）。

### 发现（P0 1 条 ＋ 🟡 6 条 ＋ 核销 1 条）

**F1 🟡 过期 TODO 与实现相反**（`backend/rag/chunker.py:30`、`:64`）
`chunk_text()` 上方写「TODO: 实现真正的分块逻辑」、`semantic_chunk` 写「TODO: 实现语义分块」，但两处实现都已完整（固定切分＋分隔符优化＋overlap；段落切分＋超长降级）。注释与事实相反。复现：`grep -n "TODO" backend/rag/chunker.py`。建议：删 TODO，或改写成「已知限制」（如：语义分块未接入）。

**F2 🟡 `semantic_chunk` 死代码**（`backend/rag/chunker.py:53`）
全仓唯一引用是定义本身（`grep -rn "semantic_chunk" backend --include=*.py` 只命中该行）；实际调用方 `memory/archiver.py:183` 只用 `chunk_text`。docstring 宣称「支持固定大小和语义分块两种策略」——一半是空的。建议：接入 archiver 或标注「未接入，备用」。

**F3 🟡 模块关系描述过时**（`backend/memory/engine.py:8-9`）
docstring 写「被 api/chat.py 调用」，实际调用方是 `services/chat_service.py:37`（`api/chat.py` 只调 chat_service）。建议：改为「被 services/chat_service.py 调用」。

**F4 🔴 P0 —— `chunk_text` 死循环实锤（升级自「潜在」）**（`backend/rag/chunker.py:46`）
**静态**：`start = end - chunk_overlap`——当 `end == len(text)`（最后一块）时 `start = len - overlap` 永远 `< len`，`while start < len(text)` 永不退出；**任何 `len(text) > chunk_size` 且 `overlap > 0` 的输入都会无限循环**（不是「overlap ≥ chunk_size」才触发——那是更早的死法）。
**动态证据（🟢 子进程实测）**：`chunk_text('a'*500)` 正常；`chunk_text('a'*501)` **5 秒超时挂死**；`chunk_text('a'*501, 500, 0)` 正常。
**生产触发链（🟢 静态全链）**：`backend/config.yaml` 实测 `vector_store.enabled: true` → `memory/archiver.py:183` `chunks = chunk_text(summary)`（**同步调用**，非 `to_thread`）→ `summary` 来自 LLM（`max_tokens=2048`，无长度限制）⇒ **归档确认（POST /api/memory/archive/confirm）遇到 >500 字符摘要即挂死整个 asyncio 事件循环**（不是单请求超时，是服务全局无响应）。
**测试盲区（🟢）**：`tests/` 无 chunker 边界测试；`test_chromadb_degradation` 还 mock 掉了 `chunk_text`（archiver.py 调用处 patch），把唯一可能踩雷的路径也遮住了。历史：`archive/qoder-work-historical-record.md:46` 8 月就建议给 chunker 补边界测试（「成本低收益高」），未落。
**修复建议**：① `while` 末尾钳制 `start = max(start + 1, end - chunk_overlap)`（保底前进）；② 入口校验 `0 <= chunk_overlap < chunk_size`；③ 补 3 个边界测试（恰好 size／size+1／overlap 等于 size）。**严重度：P0（服务级挂死，生产配置已启用该路径）**。

**F5 ✅ 核销（ZCode 自核完成，非偏差）**（`docs/product-positioning.md:280`）
「相邻 chunk 合并（避免 LLM 看到被截断片段）」位于 2.4.4〈记忆保鲜与代谢〉的「**计划**（长期、按使用体感调）」列表内——**明标计划**，代码零承接（`grep -rn "合并\|merge" backend/rag backend/memory` 只命中 engine.py 的记忆上下文合并）属正常，非「已实现宣称」。不派发。

**F6 🟡 requirements.txt 缺显式依赖**——代码直接 `import pydantic / starlette`（fastapi 的传递依赖），requirements.txt 未显式声明；当前可用，重装环境有版本漂移风险。建议补两行（或注明传递依赖约束）。交 Trae。

**F7 🟡 测试隔离红线落成「设置」而非「断言」**（`backend/tests/conftest.py:131`）——ZCODE.md 红线 4 要求「测试运行前自动断言 DB 路径为临时库，指向真实库直接 fail」；conftest 实际是**主动设置** `LARRY_CONFIG`（实践上等效），但没有「断言当前配置路径＝临时库」的守卫——若被测代码绕过环境变量直读真实 config，测试不会 fail。建议加一条 session 级断言 fixture（如 `assert "larry_test_" in str(engine.url)`）。**观察项，非事故**；要不要补，交老大裁。

**F8 🟡 迁移态说明（非缺陷，防误读）**：旧 backend 仍使用 `is_active` / `source_role` 字段（`db/memories.py`、`archiver.py` payload）——与 DSH 新口径（2.4.3「`is_active` 不迁」、2.4.5「`source_role` 裁删」）方向相反，但 `docs/product-positioning.md` 明写「旧接口代码本批未改，本条只记裁定方向」⇒ 属迁移边界内的历史态，**不派发**。登记防后人误判。

### ✅ 核销与一致项（抽验通过）

- 路由 18 条（chat×1、conversations×9、memory×4、roles×1、tools×2）与 5 个 API 模块一致，prefix 无冲突。
- 异常体系：`LarryException` 子类齐（400/401/404/500/502），无裸 `raise HTTPException`；`except Exception` 均为「转 LarryException／降级 warn／调试序列化兜底」，未见静默吞业务错误。
- token 截断＋累计告警（P3.3 系列）实现点齐全：`chat_service.py:146-200`、`token_counter.truncate_messages`。
- 工具调用轮次上限：`config.tools.function_calling_max_iterations` → `_get_max_rounds()` → `for round_num in range(1, max_rounds+1)` ✅。
- README:164「新增 provider 段零代码」属实：`config.py:148-150` 动态遍历 `raw["models"]` ✅。
- config 模板 53 个叶子键 ↔ config.py dataclass 字段一致（models×3 段／server 3／database 1／vector_store 3／cot_archive 2／logging 1／embedding 7／roles×4×3／tools 5／search 5／llm 4／machine_id 1）；TODO:244「69=69」为含中间节点的递归键口径，现行一致。
- CoT 归档已接线：`models/llm.py:34/403/509`（`start_call`／`archive_non_stream_call`）——docstring「被 llm.py 两处入口调用」属实 ✅（曾疑零接线，已证伪）。
- git 账实：`backend/` 工作区干净；61 个 .py 全部入库（磁盘=索引）；`config.yaml`、`data/*.db*`、`data/chroma/` 均被 .gitignore 正确覆盖（真实 key 零入库）✅。
- pytest 全量绿（201 passed / 3 skipped＝真实 API 集成显式开启项）✅。

### 未跑项（如实记录）

1. **端到端归档确认探针**——会挂死事件循环；最小复现已用子进程确认（`chunk_text('a'*501)` 超时），不再制造端到端事故。
2. **真实 API 冒烟（--real-api）**——需真实 key，未跑（属「复验成立」级，不在本次分片范围）。
3. **前端/客户端面**——不在 backend 分片。

### 移交建议（待老大签发）

- **F4 → Trae（P0，优先）**：三处修复＋边界测试（含一条在 `vector_store.enabled=true` 临时配置下走通 archiver 全链）。
- **F2/F6 → Trae**（代码层）。
- **F1/F3 → Qoder**（注释/docstring 层，改法行号已给；F3 含 engine.py:10 ＋ db/memories.py:11 两处）。
- **F7 → 老大裁**（红线 4 字面 vs 实践等效，要不要补断言）。
- **F5 核销；F8 不派发**（迁移态说明）。

---

## 📥 待升格的一条判据（WB 2026-11-18 记 · `docs/` 零命中故留）

> 原三条判据中 ①② 已升格进 `docs/doc-audit-criteria.md` §一 第 5、6 条（2026-11-23 复查命中）⇒ 按本区规矩清退。本条 `docs/` 零命中（WB 2026-11-04 实测，2026-11-23 复查仍无）⇒ 留在此，归 Qoder 决定是否升格。

1. **两个指纹在「同时变」那一格仍有歧义**（WB 2026-11-18 记）—— `sourceHash` 由脚本计算 ⇒ 改脚本时两条一起变，外部无法区分「源和产线都改了」与「只改产线、但算法口径也变了」（实测 v11.3：两者齐变，源一字未动）。彻底消除需让指纹自带算法版本（如 `fp-v2`）；**判断为一次性的 bug 修不划算，不处理**，仅留痕以免后人重推。

---

## ⏳ 未结项

- **backend 审计 F1–F8 派发挂账（2026-12-07）**：F4（P0）→ Trae 优先；F2/F6 → Trae；F1/F3 → Qoder；F7 → 老大裁；F5 核销、F8 登记不派发。**销账条件**：对应提交/改法落地，或老大裁「不作」。完整清单在本区〈📥 分片审计 · backend〉。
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
