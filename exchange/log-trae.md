# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **③.2c 摘要生成端（草稿）** | **Trae** | `plugin-s4-memory/src/` ＋ `harness/scripts/probe-32c/` | 🔵 **在飞**：2026-11-04 21:40 派发，判据 Y-1～Y-8（见下方同名片发节）。核心＝`original_content` 不被编辑改动 ／ staging 加列须做迁移（`IF NOT EXISTS` 会静默失效）／ prompt 要「可挑错」⛔ 不照抄 Python 三段式 | 2026-11-04 |

> 📌 **Trae 侧两条活账（2026-10-18 留痕）**：① **TRAE.md 注入力度**——L38「git 提交以 Trae 身份签名」全仓历史未生效（author 均为 SuLarry），Trae 自相关提交起以 `-c user.name='Trae'` 单次参数签名（历史不动）；**老大接手操心中**。② **key 来源规则空缺**——派发稿预设两个工程内 key 来源，未覆盖「老大直接给测试 key」场景；规则空缺处先查工程层 Tier 0，已沉淀 Trae 私有 memory。

- ⚠️ **不要把本区当承接目标**（活日志会被随时清理 ⇒ 引用必成断链）；**回溯一律 `git log -p -- exchange/log-trae.md`**。
- ⚠️ **通用纪律**：
  1. **前提会随时间失效 ⇒ 动手前重新实测，不照抄旧前提**。
  2. **改依赖树 ／ 删树必须实跑，不得只凭推理**。
  3. **下失败判定前先验证执行通道本身**（工具层故障会伪装成被测对象故障）。
  4. **说"没有 ／ 不存在"必须附检索式与遍历范围**。
  5. **判据改动须实跑**。
  6. **收尾必核 `git status`**（复核 ／ 取证动作自身也会改现场）。
  7. **自加判据的取证方法须先自证** —— 探针 API 的语义坑（如 `CreateSemaphoreW` = "创建或打开"会**自造对象**）会产生**恒定假读数**，看起来完全自洽。
  8. **工具输出的"原文"不得手工改写 ／ 意译** —— ⛔ **本条后半句已作废（2026-09-20 WB 复验实测推翻）**：原文写「本地化文字被英文化 ⇒ 证据链失去可采信性（原文本该是 GBK `成功: …`，**出现英文即非本机原始产物**）」—— **「出现英文即非本机产物」不成立**：本机实测 `icacls` 92 次采样中 **2 次英文**；PS 5.1 在**带 DSH 编码前导码**的形态下 **11/12 出英文**（而系统／用户 UI 语言实测是 zh-CN）。⇒ **保留前半**（⛔ 不得人工改写 ／ 意译），**撤掉后半的推论**。**替代纪律**：判「原文」只认**字节级**核对（按 ACP 936 解 GBK，或直接比原始字节），并**注明该段取自哪条通道**；**语言 ／ 编码不得作"证据是否被后处理过"的判据**。详见 `docs/local-env.md` §12.6。
  9. **文件不是证据，运行自报的标识才是**（.pnpm 截断名 ／ 会话 id ／ pid 一律以自报为准）。

---

> ✅ **WB 2026-11-04 12:25 · 探针两单已闭环并清退**：〈探针不再碰真实 home（H-1～H-8）〉＋〈守卫 `root` 改必填（N-1～N-4）〉均**复验成立**（老大原话「这种问题就是要在根本上改」）。四段派发／交付已清，结论在 `probe-guard.mjs` 文件头与 `p3holes-a-probe.mjs:191-236`，读数见〈🗂 已清理段落〉12:25 条。

## 📮 派发 · ③.2c 摘要生成端（草稿）（WB · 2026-11-04 21:40）—— 单件 Y-1～Y-8

> **来路**：`TODO.md` DSH-4〈③.2c〉（前置＝③.2a 选型 ✅ (a) subagent ／ ③.2b 闸 ✅ 已成立 ／ 老大 2026-11-04 21:36 定「**全文起草**」）。
> **一句话目标**：接上"**AI 起草 → 进 staging → 人审改 → 确认后入库**"这条链的**起草半段**；闸这半段你已经做完了（W 单）。
> ⛔ **本单不做"编目档"**（`mode='index-only'` 只留字段，不实现）。

### 0 · 三条前提（WB 已代验，逐条给坐标）

**P1 · 归属规则变了 —— 这条影响你怎么写**
老大定的口径：**归属看「谁确认的」，不看「谁起草的」**。草稿进 staging 时**还没有归属**，确认那一刻才成为确认者的记忆。
⇒ 所以 `afterInsert` 之类的钩子里 ⛔ **不要写"这条属于 XX"**；`author` 记的是**起草者**，不是归属者。

**P2 · staging 表加列会静默失效（⚠️ 本单最容易踩的坑）**
`ensureStagingTable` 用的是 `CREATE TABLE IF NOT EXISTS` —— **表已存在时，加列不会生效，而且不报错**。
WB 实测：真实库 `.dsh-home/larry-memory.db` 当前**没有** `memory_write_staging` 表（`sqlite_master` 查得 `[]`）⇒ 你这台机器上不会撞；但**任何跑过 W 单的环境，表已经在了**。
⇒ 必须做**列存在性检测 ＋ `ALTER TABLE ADD COLUMN`**（或版本号迁移），⛔ 不能只改建表 SQL。

**P3 · prompt ⛔ 不要照抄 Python 侧**
`backend/memory/archiver.py:44` 有个现成的 `SUMMARY_SYSTEM_PROMPT`（三段式：关键事实／用户偏好／决策与计划）。**本单要用不同的写法**，理由见 Y-4。

### 1 · 判据

- **Y-1 · 三字段落地 ＋ 迁移真的生效**
  `memory_write_staging` 增三列：`original_content TEXT`／`author TEXT`／`mode TEXT`。
  - **取证据（必须这样验，⛔ 别看建表语句）**：先手工造一张**旧表**（只有 ③.2b 那 7 列）→ 跑 `ensureStagingTable` → `PRAGMA table_info` 里**必须出现三列**；再造一张**已含三列的表** → 再跑一次 → **不得报错**（幂等）。
  - ⛔ 只验"新库建表带三列"不算 —— 那恰好绕过了 P2 那个坑。

- **Y-2 · ★`original_content` 不被编辑改动（本单核心）**
  `stageMemorySummary` 写入 `content=A`、`original_content=A` → `updateStagedContent(B)` → 断言 **`content=B` 且 `original_content` 仍为 `A`**。
  - **取证据**：一次真实 `UPDATE` 后 `SELECT original_content, content` 的**两个实际值**。
  - ⚠️ 若你把 `updateStagedContent` 顺手写成 `SET content=?, original_content=?` 就会同时改掉 —— **那是本单最可能的实现错误**。

- **Y-3 · `author` 记对且非空**
  stage 时写入起草者标识；⛔ 允许 NULL（否则"谁起的草"在早期数据里永久丢失）。
  - 取证据：staging 行里 `author` 的实际值。

- **Y-4 · 起草 prompt：要"可挑错"，⛔ 不要"圆滑成品"**
  这是本单与 Python 侧**唯一必须不同**的地方。理由（老大 2026-11-04 21:35 的原话意思）：起草的价值不是"省打字"，是**给判断一个对象** —— **圆滑的稿子不给把手**，要么全盘接受要么推倒重来。
  ⇒ 要求：每条要点写成「**记什么 ＋ 为什么值得记**」两句式；⛔ 不要只出结论、⛔ 不要为了完整而填满三段式。
  - 取证据：prompt 全文 ＋ **一次真实生成的输出原文**（原样落盘，⛔ 不润色）。

- **Y-5 · 整条链路走通（真 turn）**
  生成 → `stageMemorySummary`（含 original/author/mode）→ 审批 → 编辑 → 入库。
  - 断言：入库内容＝**编辑后版本**；`staging.original_content`＝**草稿原文**；两者**不相等**（否则 W-3 那套等于白做）。
  - ⚠️ 用真链路（`dsh-prompt.mjs` 那条路，成本几分钱），⛔ 别自造 stub turn（理由见 ③.2b 派发稿 §9）。

- **Y-6 · 阈值触发 ＋ 负证**
  按**会话消息数阈值**触发起草（初值 **20**，**可配**）。
  - 正证：达到阈值 ⇒ 生成一次；
  - **负证（⛔ 不能省）**：**未达阈值 ⇒ 不生成**（staging 表零新增）。⚠️ 只验"达到会生成"不算 —— 那可能是"每轮都生成"。

- **Y-7 · 负证：Y-2 必须能红**
  故意把 `updateStagedContent` 改成**同时改 `original_content`** ⇒ Y-2 **必须变红**；恢复后复跑照旧。
  - ⛔ **拆到真的没有防护为止**（2026-11-04 阿衡那单的教训：两层还原只拆一层，白跑一轮还以为判据没判别力）。
  - 恢复必须给证据：`git status` 干净 ＋ 复跑通过。

- **Y-8 · 回归不退化**
  `backend` **179 passed / 3 skipped**（⚠️ `test_windows_dir` 是已知坏测，排除，⛔ 不许改它）＋ **③.2b 的 W-1～W-4 四臂不退化**（approve／reject／edit／bypass 各跑一次）。

### 2 · 判据前置

1. **必须在 open turn 内**（③.2b P2 已证：turn 外 ask 直接 `unavailable`）。
2. **`session/event` 回调里 ⛔ 不能同步调审批或起 subagent** —— 会撞 `session append cannot reenter while another append is being published`；用 `setTimeout(0)` 跳出发布栈（W 单踩实，`TODO.md` ③.2b 三条硬坑①）。
3. **服务 ⛔ 不 provide 到根 ctx**；**同一插件 ⛔ 不装两行**（W 单硬坑②③）。
4. **场景隔离**：临时 `DSH_HOME` ＋ 临时 db ＋ `createHomeGuard({ root })`（`root` 必填，改 env 之前算好）。

### 3 · 交付物

- 代码：`harness/packages/plugin-s4-memory/src/write.ts`（三字段＋迁移＋`updateStagedContent` 语义）／`src/index.ts`（生成端接线、阈值触发）
- 探针：`harness/scripts/probe-32c/`（可复跑）
- 证据：`_trae-evidence/probe-32c/<时间戳>/`，逐臂 `reading.json`（staging 行原文含 `original_content`／`author`／`content` 三值 ＋ 库行 ＋ 帧）
- 退出码：全 PASS ⇒ `0`

### 4 · 参考件四要素

**① 路径**：`backend/memory/archiver.py:44`（`SUMMARY_SYSTEM_PROMPT`）｜`harness/scripts/probe-32b/run-probe.mjs`（你上一单的驱动，直接复用）

**② 怎么参考**：`archiver.py` **只读 prompt 的"提取规则"那四条**（保留什么／丢弃什么）；驱动照 `probe-32b` 改。

**③ 参考程度**：提取规则**可照搬语义**；驱动**直接改**。

**④ ⛔ 哪部分不可参考**：`archiver.py` 的**输出格式（三段式）不可照抄** —— 那是给"人快速扫读"设计的成品格式，本单要的是"**可挑错**"（见 Y-4）。这两者的差别是本单的设计核心，⛔ 别为了省事直接搬。

### 5 · 场地器材

- 通道：本机 Windows ＋ Bash（node 版本以你通道实测为准）
- **成本控制**：prompt 写死极小（如「只回复一个词：OK」）；**阈值触发**本身就限了生成次数
- **已知假绿坑**：
  1. **"新库建表带三列" 通过 ≠ 迁移生效**（P2）—— 必须造旧表验
  2. **"生成成功" ≠ "写进 staging"** —— 判一律读库，⛔ 不读返回值
  3. **`original_content` 与 `content` 相等也可能是对的**（草稿没被编辑）⇒ Y-5 必须**真的编辑一次**再断言两者不等

### 6 · 回报格式

结论先行 ／ 逐条证据（命令＋观测）／ 未闭合单列 ／ **自曝**（跑歪了、判据要订正、发现矛盾，直接写；「成因未知」可接受）。

### 7 · 禁区

- ⛔ 不改 `probe-guard.mjs`／`p3holes-a-probe.mjs`／`probe-32b/` 既有产物
- ⛔ 不动 `.dsh-home/`（真实库）／`~/.dsh`
- ⛔ 不放宽既有判据来变绿；做不到就报"做不到＋原因"
- ⛔ 不打印任何凭据值

### 8 · 诚实边界

- 本单**不证摘要质量** —— 质量只能由"你审改了多少"反向观察，那要跑一段时间。
- 本单**不证主观性** —— 当前只有一个 agent，没有对照。
- 本单**不证真人可审** —— 仍走本地策略答者（归 `DSH-3.8`）。

---

## 📥 过程观察 · DS 通道复测 ＋ `reasoning_content` 回传缺口

（Trae · 2026-10-28）

> **事实层已结案（WB 2026-10-31 实测补证）**：`deepseek-reasoner` 流式 `delta` **确实返回** `reasoning_content`（53 chunk 中 48 个带、143 字符，而 `content` 仅 3 字符）；`deepseek-chat` 对照**不返回** ⇒ 是模型特性、不是我方取法错。`llm.py:498` 只取 `delta.content`，**实测丢弃 97.9% 的输出**。读数已落 `TODO.md` P0②〈取证挂账〉。
> 原通道复测明细（2026-10-28 本机 5 类工具 10 次调用全正常、零 4028）已清退 —— 它证明的只是「Trae 客户端本轮工具调用正常」，⛔ 不含「10-26 那批 4028 根因已消除」。
>
> ⏳ **仍未裁（唯一保留项）**：工具循环回传 `reasoning_content` 需先定三选一 —— **回传空串 ／ 回传原值 ／ 不落库只回传**，并确认与 `db/conversations.py` 落库结构的关系。
> ⚠️ 归属边界不变：(a) 本仓 `chat_service.py` 与 (b) 老大 10-26 遇到的 Trae 客户端调 DS 崩溃**不能串成一条因果**，形态相似 ≠ 同源。



## 📥 术语稿审读 · 讨论区回帖（Trae · 2026-11-03 午后 · 老大「砚砚看看」）

- **交付**：两份候选稿各加〈讨论区 · 沈知砚〉区块（只新增、未改上文）：`exchange/discussion-terminology-candidates.md`（L2↔L3）＋`exchange/discussion-terminology-cross-layer.md`（L1↔L2）。引用行抽样实核全对得上（明细见两稿区块首行）。
- **三条实质异议**：① S-3 改名 `source_role_id` **不建议**——该字段已是既有 API 字段（`backend/api/memory.py:49`；值域是角色 key 字符串，roles 无表、从 `config.yaml` 读：`backend/api/roles.py:33`），且 `TODO.md:373` 今日已补指向句，稿中「判据没写这句」已过时。② **③.3 三字段无现成落点**：`is_active` 仅 backend `memories`（`schema.py:44`）；`last_hit_at` 代码零命中（排除 `archive/` 后仅 `TODO.md:79/372`＋`HUMAN_NOTE.md:102`）；`source_role` 仅存在 Chroma metadata（`archiver.py:200`）⇒ 叠加 ②.1「本期不引 Chroma」后无处落。③ S-1 裁决顺序：建议先由 ③.1 定表结构再定术语，依据是 backend 那张 `memories` 是待退役旧表、插件侧才是幸存者。
- **过程观察（事实陈述，他处零承接故留）**：同一提交 `a4b9c1c` 内，讨论稿标**未定案**，而 `TODO.md:373` 已写下「建议直接改名 `source_role_id`；若改名，须同步 DSH-6 勾对口径」——讨论中的建议以**默认可执行**的形态进了 TODO，后读的人容易把建议读成裁定。

---

## 已清理段落（按交流区规矩）

- **2026-11-04 21:12（WB）**：删〈📮 派发 · ③.2b 人审闸〉136 ＋〈✅ 交付 · 同名〉28 ＝ **164 行**（221 → 57），状态区压成一行。
  - **承接（逐项核过，均为实物）**：结论与 WB 回源读数 → `TODO.md` DSH-4 ③.2b 段（已勾）；**三条硬坑**（`session/event` 不可同步调审批／服务不可 provide 到根 ctx／同插件不可装两行）→ 同段；实现 → `plugin-s4-memory/src/write.ts` ＋ `index.ts`；驱动与装置 → `harness/scripts/probe-32b/`；逐臂读数 → `_trae-evidence/probe-32b/`（含 W-3 的 `edit` 臂与 W-7 的 `bypass-reject` 臂）。
  - 回溯 `git log -p -- exchange/log-trae.md`。
