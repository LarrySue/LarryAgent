# `memories` 数据契约 v1（已定）

> **状态**：✅ **已定 · 2026-12-17 老大裁**（v1 定稿，2026-12-17；v0 讨论稿同日升格）。
> **正本**：`docs/la-space/tech-reference.md` §6.5「`memories` 数据契约 v1」；本稿留 `exchange/` 为过程稿。
> **沿革**：Antigravity 入队初审 §三.3／§四.3 → v0 讨论稿（`2327e2e`）→ 老大 2026-12-17 10:02 三句裁定 → 本 v1。
> **对齐**：`docs/la-space/requirements.md:198-199`（三条不变量／契约先于索引）、`docs/la-space/move-in-plan.md:60`、`docs/la-space/tech-reference.md:238`（契约层代价）。
> **范围**：`plugin-s4-memory` 的 **`memories`** 表（LA 记忆库本体）数据契约。`memory_write_staging` **不纳**（§1.4）。
> ⛔ 只定契约（字段／语义／不变量）；**不改代码** —— DDL 落地（含就地注释）、写入方、读侧过滤等实现另派。

---

## 0 · 老大裁定（原话照录 · 2026-12-17 10:02）

- 「①照你说的，**A**，但是**表内字段注释要写清楚（包括其他字段）**，避免后面搞不清了」
- 「②先按**最小三列**做」
- 「③**可以**」

**裁定落成**：

| 裁定 | 落成 |
|---|---|
| ① 方案 **A** ＋ 字段注释写清楚（含全部老字段） | §1.1（`id` 保留本地行号＋加 `uuid` 列）＋ §2 字段字典（全 10 列） |
| ② **最小三列** | §1.2：`uuid` ＋ `provenance` ＋ `deleted_at`；本轮**不加** `agent_id`／`valid_from`·`valid_to`／`domain`·`status` |
| ③ 其余按 v0 建议 | `uuid` 不透明·写入方生成；`created_at` 新行带偏移、不加新列、历史行「偏移未知」；`agent_id` 不加；staging 不纳（见 §1.3–§1.4） |

### 0.1 · v0 六问 → 裁定答案（逐问）

| # | v0 问 | 裁定 |
|---|---|---|
| 1 | 方案 A 还是 B | **A**（保留 `id` 本地行号；加 `uuid` 契约列；不换主键） |
| 2 | 若 A：加哪些列 | **最小三列**：`uuid`、`provenance`、`deleted_at`；其余不加 |
| 3 | `uuid` 生成规则与写入时机 | **契约不锁**（v4/v7 实现自定）；**写入方生成**；不透明 |
| 4 | `created_at` 偏移怎么处理 | 新行写**带偏移** ISO8601；**不加新列**；历史行「偏移未知」 |
| 5 | `agent_id` 是否与 11-22 归属裁定冲突 | **不加**（归属＝居住者独立库＋物理隔离，2026-11-22 裁） |
| 6 | 是否纳入 `memory_write_staging` 三字段 | **不纳**（流程表，非契约对象） |

---

## 1 · 契约 v1

### 1.1 标识与主键（方案 A）

- **`id INTEGER PRIMARY KEY AUTOINCREMENT` 保留** —— 定位＝**本地行号，非契约 ID**；既有排序用途（降级路 `ORDER BY id DESC` 兼作时间序、语义路同分 tie-break）照旧可用。
- **新增 `uuid TEXT NOT NULL UNIQUE`** —— **契约 ID**；**不透明**（v4/v7 实现自定，契约不锁）；**写入方生成**；写入后不变。
- 口径：**排序可以靠 `id`，契约只认 `uuid`**（跨库引用／导出对齐一律 `uuid`）。

### 1.2 最小三列（本轮唯一新增）

| 列 | 类型 | 定 | 空 |
|---|---|---|---|
| `uuid` | TEXT | 契约 ID（每行唯一、写入后不变、不透明） | `NOT NULL` ＋ `UNIQUE` |
| `provenance` | TEXT | 首次导入溯源（外部家当赋号导入时记来源；内部格式实现自定） | 可空 |
| `deleted_at` | TEXT | tombstone 时间（对应不变量「不物理删」；非 NULL＝已删） | 可空 |

### 1.3 `created_at`（改口径，不加列）

- **新行**写**带偏移** ISO8601，如 `2026-12-17T09:59:44+08:00`。
- **不加新列**；**历史行「偏移未知」**（导出规范化必须能表示该态，否则「导出→导入→再导出逐字节相等」在历史行上假红）。

### 1.4 已定不纳

- **`agent_id`** —— 不加（归属＝独立库＋物理隔离，2026-11-22 裁；归属不靠列）。
- **`valid_from`／`valid_to`、`domain`、`status`** —— 本轮不加。
- **`memory_write_staging`**（`original_content`／`author`／`mode` 等）—— 人审草稿／表决的**流程表**，非契约对象，不纳。

### 1.5 回扣不变量（`docs/la-space/requirements.md:198-199`）

**ID 不变**（`uuid`）＋ **导出可逆** ＋ **不物理删**（`deleted_at` tombstone）；**不冻 schema**。

---

## 2 · 字段字典（`memories` 全 10 列：是什么／谁写／谁读（消费者）／边界）

> 契约列（旧 7 `id`/`session_id`/`source_event_seq`/`content`/`created_at`/`embedding`/`kind` ＋ 新 3 `uuid`/`provenance`/`deleted_at`）**逐列写全**——老大特别强调：⛔ 只写新列、漏老列不行。实现时 **DDL 就地注释**（写进建表 SQL 注释）由实现方（Trae）承接。

| 列 | 是什么 | 谁写 | 谁读（消费者） | 边界 |
|---|---|---|---|---|
| `id` | 本地自增行号（`INTEGER PRIMARY KEY AUTOINCREMENT`）；**非契约 ID** | SQLite 自增（INSERT 不显式写） | 插件 SQL 排序（`ORDER BY id DESC` 兼时间序／同分 tie-break，`:403,406`）、`UPDATE … WHERE id=?`（`:405`）、回填补向量 `ORDER BY id ASC`（`:402`）；Chroma 双写 rowId（`:687`，**未启用**） | 只在本 SQLite 内有效；导出／导入／合并后不保证不变 ⇒ 跨系统引用一律用 `uuid` |
| `uuid` | **契约 ID**；不透明字符串（v4/v7 实现自定，契约不锁）；写入后不变 | **写入方生成**（新行 INSERT 时） | 导出／导入对齐、跨库引用（**当前代码尚无读者**，实现另派） | 契约只承诺「不透明、每行唯一、写入后不变」；不承诺可排序、不承诺内含时间 |
| `session_id` | 产生该行的会话 id（transcript＝该用户消息所在会话；memory＝摘要所属／确认会话） | 写入方（transcript 落行取 `session.id`；摘要经人审闸 `insertMemoryRow`） | 唯一索引 `idx_memories_session_seq`（transcript 用）；召回查询 `session_id <> ?`（排除当前会话，`:403,406`） | 单库内 id，跨库合并可能撞（由 `uuid`／`provenance` 承担）；**不是归属列**（归属＝独立库） |
| `source_event_seq` | 对应会话事件的 seq（transcript＝那条 `user/message` 的 `event.seq`；memory＝来源事件序号，仅溯源） | transcript 落行；`insertMemoryRow`（`write.ts:44-46`） | 部分唯一索引 `(session_id, source_event_seq) WHERE kind='transcript'`（`:380-382`，流水去重） | 只有 transcript 受唯一约束；memory 行不参与唯一性 |
| `content` | 正文：transcript＝用户消息原文；memory＝人审确认的摘要 | transcript 写入方（`session/event` 的 `user/message`）；`writeMemorySummary`（人审确认后） | 召回（`selectRecentFiltered`／`selectVectorRows` → gate → 拼进 `systemPrompt.context` 召回块，`:807-811`） | 私域正文 —— gate 日志只写计数与分数、**不写正文**；原样保存、不脱敏 |
| `created_at` | 该行创建时刻 | 写入方：**新行写带偏移 ISO8601**（如 `2026-12-17T09:59:44+08:00`）；**不加新列**；历史行＝无偏移本地时间、**偏移未知** | 召回块时间标签 `- [${created_at}]`（`:807-811`）；导出规范化 | 旧列 DEFAULT `datetime('now','localtime')` 不得作为新行唯一来源（实现时由写入方显式写带偏移值）；历史行「偏移未知」须可表示 |
| `embedding` | `content` 的向量（Float32Array；`bge-small-zh-v1.5` 512 维 ≈ 2 KB/条） | 语义建向量路径（`embedding` 回填／写入；transcript 流水不写） | `selectVectorRows`（`kind='memory' AND embedding IS NOT NULL`）→ 内存余弦 top-k（`:406,900`） | 派生数据（非真相源、可重建）；可空 |
| `kind` | 行类别：`transcript`（用户消息原文流水）／`memory`（人审确认的摘要） | 写入方（transcript 添 `'transcript'`；人审确认写 `'memory'`） | 两条召回查询 `WHERE kind='memory'`（③.4 读侧分流，`:403,406`）；部分唯一索引 `WHERE kind='transcript'`；`selectRecent` 不加 kind（全库非空探针，`:400`） | 当前仅此二值；新增取值属契约变更 |
| `provenance` | **首次导入溯源**（外部家当赋号导入时记来源——哪家／哪个归档／原 id 等；内部格式实现自定，契约不锁） | 导入写入方（首次导入时填）；普通对话落行可空 | 导出／审计／排查（**当前代码无读者**，实现另派） | 可空；**非归属列**（归属仍＝独立库）；不替代 `uuid` |
| `deleted_at` | **tombstone 时间**（标记该行已删；对应不变量「不物理删」，⛔ DELETE） | 删除路径（逻辑删除时写带偏移 ISO8601 时间）；**当前无删除路径**（实现另派） | 召回／列表查询须把 `deleted_at IS NOT NULL` 视为已删（**实现须补过滤**） | 空＝未删；只做 tombstone、不物理删 |

**另**：`memory_write_staging`（人审草稿／表决表：`original_content`／`author`／`mode` 等，`write.ts:74-84`）**不纳**本契约 —— 流程表、非契约对象。

---

## 3 · 实现现状基线（只读参考；本轮不改代码）

当前 `memories` 七列 DDL（`harness/packages/plugin-s4-memory/src/index.ts:322-330`）：`id`／`session_id`／`source_event_seq`／`content`／`created_at`（DEFAULT `datetime('now','localtime')`）／`embedding`／`kind`；另有部分唯一索引 `idx_memories_session_seq (session_id, source_event_seq) WHERE kind='transcript'`（`:380-382`）。`uuid`／`provenance`／`deleted_at` 三列为契约新增、**代码尚未落** —— 实现（`ALTER TABLE ADD COLUMN`、唯一索引、写入方、带偏移 `created_at`、读侧 `deleted_at` 过滤）另派。

---

## 4 · 落点

- **正本**：`docs/la-space/tech-reference.md` §6.5（选 tech-reference 的理由：契约属数据／技术层，requirements.md 明写「⛔ 不谈存储选型／表结构」；tech-reference 的 §6.2／§6.3「契约层代价」已是该契约层讨论的落点，并入同节就近承接、不另立第二份正本）。
- 本稿（`exchange/` 过程稿）随交流区规矩可清退；结论以 docs 正本为准。
