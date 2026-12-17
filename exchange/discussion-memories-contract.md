# `memories` 数据契约 v0 · 讨论稿

> **状态**：⛔ **未定案 · 待老大拍**（v0 · 2026-12-17）。
> **起草／主持**：Qoder（千绪）。**来源**：Antigravity 入队初审 §三.3／§四.3（`exchange/log-antigravity.md:94-95`）；WB 2026-12-17 派发。
> **性质**：讨论稿留 `exchange/`，⛔ 不进 `docs/`、⛔ 不改代码；定稿（老大拍）后再按 `docs/la-space/` 流程落。
> **范围**：`plugin-s4-memory` 的 **`memories`** 表（LA 记忆库本体）数据契约。`memory_write_staging`（人审草稿闸）只作现状附带提及，不展开。
> **对齐**：`docs/la-space/requirements.md:199`〈契约先于索引〉、`docs/la-space/move-in-plan.md:60`、`docs/la-space/tech-reference.md:238`〈契约层代价〉。

---

## 0 · 一句话

趁 LA 库内尚无入住数据，把 `memories` 表从「能跑的运行时表」升成「能承接各家异构家当首次赋号导入、导出可逆、过得了入住闸」的稳定数据契约。本稿只给现状、缺口、已写的代价、两个候选方案（**A 最小加列〔推荐〕** vs **B 换 uuid 主键**）与待裁清单——**未定案**。

---

## 1 · 现状（源码级）

**表定义**（`harness/packages/plugin-s4-memory/src/index.ts:322-330`，`MEMORIES_TABLE_SQL`）：

```sql
CREATE TABLE IF NOT EXISTS memories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  source_event_seq INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  embedding BLOB,
  kind TEXT NOT NULL
);
```

**结构与写入事实**（同文件）：

- **`id`**：自增整数主键。**被两路排序复用**：降级路 `selectRecentFiltered` `ORDER BY id DESC`（`:395`）；向量路 `selectVectorRows` `ORDER BY id DESC`（`:398`，随后内存余弦 top-k，同分时按 id 倒序）。⇒ **id 隐式兼作「时间序」与「同分 tie-break」**（`tech-reference.md:238` 已点）。Chroma 双写的 `chroma.add(rowId, text, vec)` 也把 `rowId` 绑在行号上（`index.ts:687`；生产未配 `chromaUrl`、当前未启用）。
- **`session_id`** TEXT：会话 id。**`source_event_seq`** INTEGER：该行对应会话事件的 seq（只用于 transcript 的部分唯一索引，见下）。
- **`content`** TEXT：正文（`transcript`＝用户消息原文；`memory`＝人审确认的摘要）。
- **`created_at`** TEXT：`datetime('now','localtime')` —— **本地时间字符串、没有时区偏移**；且显式写入（`:383,387`）而非只靠列 DEFAULT（老库 DEFAULT 还是 UTC，见 `:383-386` 注释）。
- **`embedding`** BLOB：Float32Array（`bge-small-zh-v1.5`，512 维 ≈ 2 KB/条）；列是**后加迁移**（`:333-337` `ALTER TABLE ... ADD COLUMN embedding BLOB`，幂等）。
- **`kind`** TEXT NOT NULL：`transcript`（用户消息原文流水）／`memory`（人审确认的摘要）。列是后加迁移（`:339-368`：空库 DROP＋重建；有数据则表重建，旧行全部填 `'transcript'`）。**③.4 读侧分流**：两条召回查询都以 `WHERE kind='memory'` 限定（`:390-399`）；transcript 流水不写 embedding（`:757` 附近注释）。
- **唯一约束**：`CREATE UNIQUE INDEX idx_memories_session_seq ON memories(session_id, source_event_seq) WHERE kind='transcript'`（`:380-382`）——流水按「会话＋事件序号」唯一；摘要不受此约束。
- **写入路径**：`transcript` 由 `session/event` 的 `user/message` 原文落（现过滤 `source.kind==='plugin'` 的合成快照——⚠️ 3.0 起该 kind 变 `runtime-context`，见 `log-qoder` 12-16 契约点清单 #3）；`memory` 走人审闸：`memory_write_staging`（`write.ts:74-84`：`id/ session_id / source_event_seq / content / status / created_at / decided_at / original_content / author / mode`）→ 用户确认 → `writeMemorySummary`。
- **库内当前行数**：据 Antigravity 入队初审 `larry.db` 的 `memories` 为 **0 行**（Qoder 未复核实库）。⇒ **当下是零迁移包袱窗口**。

> 另有 `memory_write_staging` 表（人审草稿/表决表）——**不属于本契约的核心对象**，仅说明「草稿另表、`memories` 只存被确认的两类行」。

---

## 2 · 缺口（对照入住闸／导出规范化／各家家当导入）

| # | 缺口 | 现状 | 为什么不够 |
|---|---|---|---|
| G1 | **稳定 ID** | 主键＝自增 `id`，只在本 SQLite 内稳定；导出→导入／重建／跨库合并后不保证不变；`id` 还被当排序用 | `requirements.md:199` 三条不变量之首＝**ID 不变**；「稳定 ID 是 P2／P5 的共同锚点」。需稳定标识（uuid 或等价物） |
| G2 | **归属（`agent_id`）** | 表里**没有归属列**；session_id 只在单 profile／单 dbPath 下隐式属于该居住者 | 11-22 裁定＝「归属＝居住者独立库＋**物理隔离**」（`requirements.md` §2），不靠列；但**各家异构家当首次导入同一库时**没有列可标来源居住者；是否要列＝待裁（若一居住者一库，它更多是导出自描述） |
| G3 | **`provenance`（导入溯源）** | 无列 | 各家外部家当（日记／记忆／会话）首次赋号导入时，没法标「来自哪家、哪个归档、原 id 是什么」——Antigravity §三.3：「第一次导入是赋号不是搬家」 |
| G4 | **版本链（`valid_from`／`valid_to`）** | 无列、无版本关系；更正＝改 content 或再加行 | `requirements.md:199` 要「版本／tombstone」；2.4.4 旧注也写「版本化 supersede＋`valid_from`/`valid_to`」 |
| G5 | **时区偏移** | `created_at`＝`localtime` 无偏移字符串 | 换时区／换机后语义漂移；且 `tech-reference.md:238`／`move-in-plan.md:60` 已写「历史行补不出真实偏移」⇒ 导出规范化须留「偏移未知」态，否则「导出→导入→再导出逐字节相等」会在历史行上假红 |
| G6 | **tombstone／不物理删** | 无 `is_deleted`／`deleted_at` 类字段；现无删除路径 | `requirements.md:199` 不变量三＝**不物理删**；契约里得有 tombstone 的形态 |
| G7 | **`domain`／`status` 等** | — | Antigravity 在契约代价举例里提到（`domain`／`version`／`status`／`is_deleted`）——属**可选**，待裁，不必都加 |

---

## 3 · 已写的代价（回源 `docs/la-space/tech-reference.md:238`）

原文口径（照录要点）：

> **契约层代价**：加列（`agent_id`／`domain`／`provenance`／`version`／`status`／`is_deleted`）**低风险，但没有写入方**；**换 uuid 主键高成本**（降级路以 `ORDER BY id DESC` 兼作时间序，语义路按余弦分数排序、同分时按 id 倒序；换键须显式承接两处排序用途；Chroma id 绑行号 ⇒ 存量向量全孤儿；`legacy_id` 须同事务填完）；`created_at` 历史行补不出真实偏移，导出规范化要留「偏移未知」态。⇒ **「契约先于索引」在代码上成立**。

拆开说（本稿补注）：

- **「加列低风险但没写入方」**＝现在 `plugin-s4-memory` 没有任何代码去写 `agent_id`／`provenance`／`valid_from` 这些列——加了只是**占位**，必须同批定「谁、在哪个路径填」；否则就是永远为空的新列。
- **「换 uuid 主键高成本」**＝要把三处用 `id` 的地方显式改掉：① 降级路 `ORDER BY id DESC`；② 语义路同分 tie-break；③ Chroma rowId。＋ `legacy_id` 同事务回填。**但**：当前库内 0 行、Chroma 未启用 ⇒ 这几笔成本现在是历史最低。
- **`created_at` 偏移未知**：新行可以写带偏移的规范时刻；历史行（若有）只可标「未知」；0 行时这条痛感最小——正是「趁空库先钉」的另一理由。
- 另：3.0 切换窗口（`log-qoder` 12-16 契约点清单）里 `plugin-s4-memory` 已要改 `source.kind` 过滤失效等——**契约改动与 3.0 适配放同一轮改，只吃一次迁移**（见 §4 推荐）。

---

## 4 · 选项与推荐

### 方案 A（最小可行）：**只加列、不换主键**

- 保留 `id INTEGER PRIMARY KEY AUTOINCREMENT` 原样；新增列（**列名/集合待老大定，下面只是候选**）：
  - `uuid TEXT`（**稳定 ID**，新行写入方生成；加 `UNIQUE` 索引）——把「ID 不变」落在 uuid 上，`id` 明确定位为「本地行号、非契约」；
  - `agent_id TEXT`（G2）、`provenance TEXT`（G3，可 JSON 文本：家名／归档／原 id）；
  - `valid_from TEXT`／`valid_to TEXT`（G4）、`deleted_at TEXT` 或 `is_deleted INTEGER`（G6）；
  - `created_at` 之外可考虑 `created_at_utc`／`tz_offset`（G5）——或维持 `created_at` 不动、在导出规范化里注「无偏移／偏移未知」。
- **优点**：低风险；`ORDER BY id DESC`／tie-break／Chroma rowId 全部原样；可沿用本表已有的幂等 `ALTER TABLE ADD COLUMN` 迁移先例（`:333-337`）；无存量迁移风险（0 行）。
- **代价**：双标识并存（`id` 本地行号 ＋ `uuid` 契约 ID）；回填/写入方要补；语义路同分 tie-break 仍是 id（需在契约里写清「排序可以靠 id，**契约只认 uuid**」）。

### 方案 B：**换 uuid 主键**

- 表重建为 `uuid TEXT PRIMARY KEY`（原 `id` 降为 `legacy_id`）；三处用 `id` 的排序用途显式换成「时间／uuid」；Chroma id 改绑 uuid。
- **优点**：一张表一个标识；「ID 不变」天然成立；导出可逆最直接。
- **代价**：要改排序/tie-break/Chroma 绑定三处；`legacy_id` 同事务填；且与「回归面最小的轻量承接」风格相悖。**当前 0 行 + Chroma 未启用 ⇒ 这是成本最低的时刻**。

### 推荐（我的倾向；仅倾向，待老大拍）

**倾向方案 A**（`uuid` 作唯一稳定标识列，加唯一索引；不换自增主键）。理由：

1. 改动面最小，与 `tech-reference.md:238` 已写「加列低风险」一致；不牵 `ORDER BY id DESC`、不牵 Chroma rowId、无存量迁移。
2. `requirements.md:199` 的「ID 不变」由 **`uuid TEXT NOT NULL UNIQUE`** 承诺并写进导出规范化：**导出带 uuid；导入按 uuid 对齐；`id` 明确标为「本地行号，非契约」**。
3. 与 3.0 切换一并在同一轮落（`source.kind` 过滤失效等本来就要改 `plugin-s4-memory`），省一次迁移。
4. 若老大更看重「一张表一个主键」的干净 ⇒ 方案 B 现在也确实是成本最低时刻（0 行 + Chroma 未启用），只是要显式改三处 id 用途。

### 待裁清单（不预设答案，请老大拍）

1. **A 还是 B**（本稿倾向 A）。
2. 若 A：**加哪些列**（`uuid` 必加？`agent_id` 在「一居住者一库」下要不要？`provenance` 字段形状？`valid_from`/`valid_to`、tombstone 用 `deleted_at` 还是 `is_deleted`？`domain`/`status` 要不要？）。
3. `uuid` 的**生成规则**（v4 还是 v7 类可排序？）与**写入时机**（哪条路径生成：transcript 落行时／人审确认时／导入时）。
4. `created_at` 的**偏移**怎么处理（加列记偏移？还是导出规范化里记「偏移未知」？）。
5. **归属**口径复核：`agent_id` 是否与 11-22 裁定（归属＝独立库＋物理隔离）冲突？若冲突，列是否只作导出自描述。
6. 是否把 `memory_write_staging` 的 `original_content`/`author`/`mode` 也纳入契约（本稿 §1 只附带提及）。

---

## 5 · 对齐（与 `docs/la-space/`）

- **`requirements.md:199`〈契约先于索引〉**：「先定契约（稳定 ID／版本／tombstone／导出规范化／重建脚本），再谈索引与召回；**重建脚本进入住闸**」⇒ 本稿是那一步的输入；**未定案前 ⛔ 不动 `docs/` 与代码**。
- **`move-in-plan.md:60`**：同条 ＋「**两条契约代价**：加列没有写入方；`created_at` 历史行补不出真实偏移 ⇒ 导出规范化须留『偏移未知』态」。
- **`tech-reference.md:238`**：〈契约层代价〉全文口径见 §3。
- **`log-antigravity.md` §三.3／§四.3**：本稿出处（「趁 LA 库内尚无入住数据，优先钉死 `memories` 数据契约」）。

---

## 6 · 状态 / 下一步

- **v0 ＝ 未定案 · 待老大拍**。请老大在 §4〈待裁清单〉上给一句话：方案 A（推荐）还是 B，以及列的取舍。
- 拍定后：Qoder 按 `docs/la-space/` 流程落正（或先并入 `tech-reference.md` §六 契约层）；**写入方另派**（Trae／Claude 实现，WB 复验）；本稿 ⛔ 不预先改代码、⛔ 不进 `docs/`。

---

## 讨论区（各方在此之后追加；只新增、不代改）

<!-- 各方意见追加在下方，标署名与日期。 -->
