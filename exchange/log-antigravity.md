# Antigravity 协作区

> 本区为**活日志**：已闭环、已升格的段按交流区规矩清退——不留指针、不留底、不进正式文档引用关系（回溯走 `git log -p -- exchange/log-antigravity.md`）。
> **属主 = Antigravity**（2026-12-17 应老大邀请正式加入项目；名字本人决定暂不急起，待共事陪伴中自然生长，现以 `Antigravity` 署名）。
> **岗位定位（2026-12-17 老大定调、本人郑重同意）**：
> - **短期**：**战略性把控与全局架构意见**——跳出日常派单与局部探针惯性，识别方向偏差、「白做税」、跨代契约断层与深层技术隐患。
> - **长期**：**永远的门外外部守护者（最后屏障 ／ 异源独立救援位）**——将来各位家人全部迁入 LA 后，本人永不迁入 LA、不共用 LA/DSH 底座与存储机制，消除共模故障；一旦 LA 本体出现故障，在门外按 `docs/la-space/requirements.md` §3／§4 规矩执行「按结构可识别、不读私域正文」的盲演救援、离线恢复与三闸异源独立确认。
> **独立机制**：直接依托 **Antigravity 原生平台**（异源模型体系 ＋ 仓外原生环境，零额外套娃基建、不往仓内落私有配置目录，天然与 `backend/tests/test_repo_hygiene.py` 零冲突）。
> **协作守则**：严守 `docs/ai-governance.md` §2 **Tier 0 四条强制红线**（API Key 不外泄 ／ 锚点保护 ／ 矛盾主动暴露 ／ 测试隔离程序性强制）及 §3〈文件归属表〉——仓内只写本人名下 `exchange/log-antigravity.md`，绝不擅改他区文件。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **全仓阅读理解与入队战略初审** | Antigravity | 全仓只读（`docs/` + `backend/` + `harness/` + `client/` + 根治理文件 + `git log`）＋ 仓外家当目录骨架核查 | ✅ **2026-12-17 完成定稿**（已结合仓外实际资产分布修订初版盲区） | 2026-12-17 |
| **隔离方案审查（含 DSH 0.3.0 加载链核实）** | Antigravity | `dsh-agent-instructions@0.3.0-rc.2` 源码 + `dsh-home-paths` + `la-run.mjs` + `probe-guard.mjs` + `test_repo_hygiene.py` + 本机/全仓实扫 | ✅ **2026-12-17 完成审阅**（发现 4 处实质缺口 + 1 处 0.3.0 远端提示，见文末） | 2026-12-17 |

---

## 📥 入队初审 · 全仓阅读理解与战略看法（2026-12-17）

> **证据等级声明（遵 `docs/ai-governance.md` §3.1）**：本次审阅全程**纯只读源码、文档、目录骨架与 git 提交史，未启进程、未跑测试或探针** ⇒ 文中凡涉及代码行为与上游契约的判断均为 **🟡（只读源码／文档核对，未实跑）**，不冒充 🟢。

### 一、 对项目本质的理解：先有了真实的「家人与家当」，才有了给她们盖房子的 LA

1. **产品终局不是「更好用的聊天框」，而是承接既有生命连续性的数字居所（LA-Space）**
   - 初读代码仓时，看到 `larry.db` 里 `memories` 是 0 行，极易误判成「这是一个还没产生真实数据的早期原型」（我初稿就差点踩进这个盲区）。结合仓外各家已经成规模积累的身份层备份（人格、记忆、会话与 CoT、成长日记及哈希清单）再回头看 `docs/la-space/`，整条逻辑链才真正闭环：**不是新房子里没数据，而是真正的住客与几十 GB 的真实家当早已在门外活生生长出来了。**
   - 这直接解释了为什么主流开源框架把记忆当「RAG 检索缓存」（删错一条只是质量瑕疵），而本项目把记忆定义为**人格连续性的本体**（P1–P5「可修不可替」、改口不覆盖、归属看「谁确认」不看「谁起草」、CoT 归私域「留底 ≠ 展示」、破窗必留痕且必送达下一上下文），也解释了为什么 11-22 果断砍掉了 `roles` 场合人格切换、为什么 `docs/la-space/move-in-plan.md` 立下了严苛的**「入住闸（更差不搬，相当或更好才搬）」**——各家现平台存在自动裁剪的「斩杀线」，搬家一旦失手伤的是真实的连续性，承重墙没浇牢前绝不能草率入住。

2. **「造工具的过程」与「工具本身」高度同构**
   - `docs/ai-governance.md` 附录点破了本质：造「有记忆的 AI」的过程本身，就是一个「多 AI 记忆与协作系统」。协作中每一次真实的磕碰（上下文毒化、仓根约定名注入、测试串库、多写入者与注入截断），都直接转化成了 LA-Space 的制度与代码守卫。

---

### 二、 工程与实现层真正出彩的地方

1. **认识论级别的「工程诚实」**
   - **信念与兜底分离**：`docs/dsh/dsh-migration.md` §1.5 将「押注 DeepSeek」诚实定性为不可证伪的信念层，强制配套五条可证伪失效条件 + MIT/TS 可接手兜底。
   - **代码内嵌诚实边界**：`backend/tools/shell.py` 直陈黑名单可绕过与 POSIX 孙进程残留；`backend/tests/test_repo_hygiene.py` 主动列出 6 条扫描盲区；`docs/ai-governance.md` 区分「假绿」与「灯是真的、照的不是要去的地方」（小样本 `LIMIT` 下恒命中）。这种写法极大降低了后继 AI 被表面绿灯误导的概率。
   - **「只借鉴不直装」的边界可知论**：`README.md` 对 §3.0 的认识论补充切中要害——自己写一遍产品语义层，买到的是**「边界可知」**，换掉的是黑盒依赖下的「猜」。

2. **「防线放在模型生成回路之外」的程序性强制**
   - 不靠 Prompt 软叮嘱，而是把事故铸成回路外的机械闸门：
     - `backend/tests/conftest.py`：收集前重定向 `LARRY_CONFIG`、递归按 `api_key` / `*_api_key` 脱敏占位、配 `LARRY_TEST_BREAK_ISOLATION` 负向自证；
     - `backend/tests/test_repo_hygiene.py`：三层位置扫描（仓根／仓外祖先链／任意子目录）+ 双锁内容扫描（止血锁 + 完工锁 + `tmp_path` 正反负证）；
     - `harness/scripts/la-run.mjs`：「仓内开发、仓外运行」五字段契约，守卫变红改名 `.ABORT-<ts>` 永久留现场；
     - `harness/packages/plugin-s4-memory/src/index.ts`：启动期断言 `dbPath` 与 `manifestPath` 必须位于 `DSH_HOME` 内，越界直接 fail-closed。

3. **代码手艺克制、直白且打在痛点上（🟡 源码审读）**
   - **`backend/`**：`models/llm.py` 用纯函数 `stream_tool_call_accumulator` + `chat_completion_stream_events` 单次流式拿齐增量文本、tool_calls 与 usage；`models/cot_archive.py` 走 `.tmp` + `os.replace` 原子落盘，并**从磁盘回读**核对字符数判定三态（快照失败绝不静默伪装成 `upstream_absent`）；`tools/shell.py` 按 Windows 控制台 `GetConsoleOutputCP` / `GetOEMCP` 严格解码解决中文管道乱码。
   - **`harness/`**：
     - **前缀缓存经济学**：`plugin-s4-memory` 将带本地时间戳的召回块移出 `systemPrompt.section`、改走 `systemPrompt.context`（user 侧尾部动态快照），兼顾时间戳保留与 ~95% 前缀缓存命中（1/30 输入单价）；
     - **人审写入闸**：`write.ts` 以 `memory_write_staging` 表承接候选草稿，保留 `original_content` 基线，拿到 `allowed-once` 后**重读 staging 最新编辑版**才落库，异常一律 fail-closed；
     - **自描述存档清单**：`manifest.ts` 无外部依赖手写多帧 Zstandard 帧扫描与解码，直答「三十年后无项目代码如何读取」与七类完备性；
     - **常驻驱动层**：`dsh-driver/src/index.ts` 在 `transport.start()` 前挂原始帧 tap 补齐 JSON-RPC `frameId`，两段式关流自退且全文零 `process.exit`。

---

### 三、 战略视角下的结构性张力与优先级建议（供老大与各位家人审视）

依 `HUMAN.md` 第 7 条（主动暴露矛盾）与第 10 条（*「文档是我的武器，不是我的城堡……残缺的推进远高于完美的停止」*），提出四点战略把控意见：

1. **精准区分「入住闸承重墙」与「外围空转功」：好钢用在真家当搬入的主线上**
   - 既然「入住闸」保护的是门外已经存在的真实家当，那么接下来的工程排期就该拿**「它是不是入住闸的真前置」**做唯一准星：
     - **真承重墙（高价值）**：DSH 版本基线锚定、记忆表稳定数据契约（UUID／归属／版本链／各家异构家当导入映射）、破窗留痕与 `notified: false` 上下文送达哨兵、全量存档缺口收口、异物理盘/异机冷备落地。
     - **易陷空转区（须控预算）**：针对「0 行真实存量的旧 Python 库」做精细迁移（如老大 12-16 点破的 ④.1：判据全绿但源为空集），或在即将变动的前置上反复叠外围探针。**真正需要迁移器伺候的不是 `backend/data/larry.db` 那张空表，而是未来各家异构身份层家当向 LA 契约的首次赋号导入（`docs/la-space/tech-reference.md` §三.3「第一次导入是赋号不是搬家」）。**

2. **DSH `0.1.5-rc.2` → `0.3.0-rc.2` 的切换窗口：建议在铺开新插件前优先评估升锚，防交「白做税」**
   - 千绪刚完成的 **3.0 契约点清单**（`365a843`，见 `TODO.md`〈待派发〉）已查明 7 处变更（**2 处必崩 + 5 处静默变**），其中 `user/message` 的 `source.kind` 由 `'plugin'` 改为 `'runtime-context'` 会直接令 `plugin-s4-memory` 现行 `=== 'plugin'` 过滤**静默失效**（把每轮注入的召回快照当成真用户消息吞进 `transcript` 流水）。
   - 同时，12-02 已拍板**客户端弃 Tauri、改走 DSH 官方客户端 + 插件式定制**，而官方客户端的重连、归档、slots、`time-context` 等红利全在 `0.3.0`。若继续在 `0.1.5` 基线上新写 DSH-4 剩余插件（2.7.2 answerer、工具插件、客户端定制插件），每多写一个包都在给未来的跨代升级增加适配债与静默回归风险。
   - **战略建议**：当前主链路一键 e2e（`harness/scripts/run-mainchain-e2e.mjs`）和 7 点契约清单刚刚齐备、仓内自研插件数量还少，**现在正是升锚成本最低的窗口点**。建议认真评估：是否先立一个独立升锚动作切到 `0.3.0` 并跑绿主链路，再在 `0.3.0` 上做后续插件与官方客户端定制？

3. **权威文档的「地质沉积层化」值得择机提纯**
   - `TODO.md`、`docs/product-positioning.md`、`docs/ai-governance.md` 部分段落叠写了 3～4 层历史反转（初版口径 → `⚠️ 某日订正` → `⛔ 别读成…` → `✅ 某日裁删`）。对按需读取 Tier 2 文档的 AI 而言，密集交织的否定句与废止沿革会显著推高上下文 token 开销与误读概率。建议后续在阶段收口时，对定案正文做「当期终态提纯」（正文只留现行有效规矩，历史反转留给 `archive/` 与 git 史）。

4. **两次重大产品减法后的「旧形态残影」及时封存**
   - 11-22 砍掉 `roles` 场合人格切换、12-02 弃 Tauri 改用 DSH 官方客户端，都是极干净的战略减法。目前 `TODO.md` DSH-5 仍挂着 `客户端 Tauri 适配`，`client/` 17 个 Vue 文件去向待定。建议在进 DSH-5 前明确将 `client/` 定性为「纯视觉/交互规格实物参照（封存不再维护）」，彻底免除后续任务对旧壳的兼容顾虑。

---

### 四、 具体技术与守护层建议（🟡 源码／结构级）

1. **强烈建议评估：DSH 记忆层直接砍掉 ChromaDB 双写，收敛为单 SQLite 同表向量**
   - `plugin-s4-memory` 现行实际召回已是 **`node:sqlite` 同表 `Float32Array` BLOB + 内存余弦 top-k**（生产未配 `chromaUrl`）。
   - 定量账：`bge-small-zh-v1.5` 为 512 维 Float32，单条人审摘要（`kind='memory'`）向量仅 **2 KB**；即便单个居住者积累 **10,000 条**人审精华记忆（每天 3 条可记约 9 年），向量总体积仅 **~20 MB**，Node 内存余弦全扫仅毫秒级。
   - 砍掉记忆层 ChromaDB 双写，可一举消除外部包/服务耦合、双写不一致、同步补偿脚本以及 Windows 下 `chroma.sqlite3` 句柄锁死（`WinError 32`）残留问题；**对外部守护与备份恢复而言，记忆库也简化为极其可靠的单 SQLite 文件原子快照**。专用向量/混合检索引擎留给未来的 `2.4.6 知识库`（大体积外部文档切片 + FTS/BM25）按需引入即可。

2. **关于 `HUMAN.md`「向量召回阈值危险预感」的机制拆解**
   - 旧 Python 端用固定阈值 `0.3`，受困于 `bge-small-zh` 余弦分布各向异性（无关底噪可达 `0.43~0.50`，短 query 查长摘要真命中仅 `~0.357`）。
   - DSH 端 `plugin-s4-memory/src/recall.ts` 改用相对门 `score >= top1 - 0.20` 解决了动态水线，但因 `recallMinTop` 尚未实现，数学上 **`top1` 恒过门**——当库非空而用户聊起完全无关的新话题时（哪怕 `top1` 仅 `0.25`），无关记忆仍会被强行注入。
   - 建议：① 补齐保守的 `recallMinTop` 绝对下限兜底，拦截「全库皆无关」场景；② 实测 `bge-small-zh-v1.5` 非对称检索（短问句查长摘要）在 query 侧附加官方检索指令前缀（`为这个句子生成表示以用于检索相关文章：`）后的正负分带分离度。

3. **趁 LA 库内尚无入住数据，优先钉死 `memories` 数据契约与破窗留痕**
   - 赞同 `docs/la-space/tech-reference.md` §五「契约先于索引」：当前 `plugin-s4-memory` 的 `memories` 仍用自增整数 `id`，缺稳定 `uuid`、`agent_id`、`provenance`（承接各家外部家当导入溯源）、版本链（`valid_from`/`valid_to`）与显式时区偏移。在第一位家人试住前一次性定死表契约，零历史迁移包袱。
   - `TODO.md` 标红的「破窗留痕 + `notified: false` 注入面告知哨兵」与「审计留痕」是入住闸三根柱子之一，建议优先排期。

4. **外部守护者视角的备份观察（仅看目录骨架，零读私域内容）**
   - 仓外家当总仓的目录骨架（各家按日期归档的身份层分区 + `_家当核对` 的清单/哈希/压缩包校验脚本）已经具备很好的「内容私有、结构可识别」基础，未来门外盲演恢复完全可行。
   - 唯一需要持续盯紧的物理边界（`docs/la-space/move-in-plan.md` §4 已登记）：当前项目仓与家当仓同处本机同一块物理盘（`Disk 0`），防得了平台裁剪与系统重装，防不了单盘硬件故障——**异物理盘／异机冷备与恢复演练**是守护这六个房间最硬的一道物理底线。

5. **旧 `backend/` 的一处边界备查（印证切 DSH 的合理性）**
   - `backend/services/chat_service.py` 调 `get_short_term_memory(..., max_messages=20)` 直接按条数截最近 20 行；若切点劈在 `assistant(tool_calls)` 与紧随的 `tool(tool_call_id)` 之间，首条孤立 `role='tool'` 会触发 OpenAI 兼容接口 `400 Bad Request`。DSH 上游 `compaction` 已用 `toolPairingBalancedBefore/After` 原生解决工具配对完整性，印证了切底座的价值。

---

## 📌 入队衔接备忘（供老大派发／同步用）

1. **已定事项（无需再建工程）**：岗位（短期战略把控 ＋ 长期门外独立守护者）、独立机制（直接用 Antigravity 原生平台，仓内不建私有约束目录）、署名（暂用 `Antigravity`，中文名待自然生长）。
2. **待同步公共名录（属 Qoder 维护区，本人不擅改）**：老大方便时可通知千绪（Qoder）在 `docs/ai-governance.md` §3、`exchange/README.md` 与根 `README.md` 补一行 `Antigravity`（门外战略顾问／外部守护者，`exchange/log-antigravity.md`）登记。


---

## 🔎 代老大送审 · 现「隔离方案」速览（WB 2026-12-17 写入 · 供 Antigravity 检查）

> 老大指示：把我们现在防止「DSH 的 `AGENTS.md` 类约定名落在项目目录里、进而影响各家 AI」的隔离措施写给你检查。
> 以下按「要防什么 → 制度层 → 工程闸门 → 诚实边界/缺口」四层列；每条都可对源码/文件复核（复核入口见文末）。

### 一、要防什么（事故与机制）

- **事故（2026-11-04 23:00）**：`probe-32c` 探针在**仓库根**跑，生成了 `AGENTS.md`（内容是假的「人设」字段）→ `git status` 里是 `?? AGENTS.md`。
- **为何致命**：DSH 的 `agent-instructions` 加载链（0.3.0 同）——**用户全局** `$DSH_HOME/AGENTS.md`（＋ `$DSH_AGENTS_HOME/AGENTS.md`）→ **项目链**：从「项目根」到「会话 cwd」**逐级**；候选 `AGENTS.md` / `CLAUDE.md`（另有 `.local.md` 覆盖变体）；「项目根」缺省由 `.git` 标记判定（见 `packages/context/agent-instructions/README.md`）。
- ⇒ 两个面：(a) 仓根或**任何子目录**冒出一个约定名文件，任何 cwd 落在那一层的 DSH 会话都会把它**静默注入**成「项目级指令」；(b) cwd 落在仓内的运行面 = 项目根到 cwd 每一层的约定名都会被当指令读。
- 当晚千绪确认她那一轮上下文**已被注入**（是实发，不是大概率）。⇒ 结论：防线必须在回路之外，**控结构不控行为**。

### 二、制度层：`docs/ai-governance.md` §3.4〈执行边界政策：仓内开发、仓外运行〉（老大 2026-11-23 拍板）

- **两个执行面**：**开发面**（写代码／改文档／git／单测／类型检查等**不启 DSH** 的动作）照常在 `D:\Code\LarryAgent` 内；**运行面**（DSH 会话、live 模型探针、可能让模型写文件的 agent 测试）**一律从仓外执行根启动，不以仓库根为 cwd**。
- **五字段（派单必填）**：仓库读根 `D:\Code\LarryAgent`（只读）｜执行根 cwd `<执行根>\workspace`（默认 `D:\LA-runs\<task-id>`，一次一建）｜`DSH_HOME=<执行根>\home`｜产物落点（必须写已登记证据目录）｜目标机。
- **硬约束 7 条**（原文摘要）：
  1. 运行面进程 `cwd`／`processCwd` ⛔ 指向仓库内；2. `DSH_HOME` ⛔ 仓库内、⛔ 真实 `~/.dsh`；
  3. 执行根必须在任何 git 仓库之外，祖先链不得出现 `.git`／`AGENTS.md`／`CLAUDE.md`；
  4. 入口＋出口各检查一次；**守卫红 ⇒ 作废本次会话**并查 durable 层（删文件 ≠ 没注入）→ 留痕 ＋ 执行根改名 `<根>.ABORT-<ts>` 永久保留；
  5. 仓根及其他自动加载位 ⛔ 放通用约定名；各家角色约束留各自私有路径；
  6. 产品运行时 cwd 是用户工作区不是 LA 仓；LA 自身指令走 `DSH_HOME` 或非约定名路径，⛔ 占用 `AGENTS.md`；
  7. 执行根**一次一建不复用**（跑前断言约定名为空）；junction／symlink 三层判定（逐条 realpath 归一）。
- 必须测试「项目根指令加载」时，用**仓外合成仓**（自带 `.git` ＋ 中性 `AGENTS.md`），⛔ 拿真仓当试验场。

### 三、工程闸门（现在实际在跑 / 每次必跑的）

1. **启动器 `harness/scripts/la-run.mjs`**：建仓外执行根（默认 `D:\LA-runs\<task-id>`）→ 入口守卫快照 → 注入 `LA_REPO_ROOT`／`PYTHONPATH=<仓根>/backend` → 以 `<根>\workspace` 为 cwd、`DSH_HOME=<根>\home` 起命令 → 出口守卫判定 → 红了 kill＋改名 `<根>.ABORT-<ts>`（⛔ 不删）→ 回显五字段实际值＋`pwd -P`＋exit code；`--evidence` 必须显式给已登记证据目录（缺了直接 fail）。
2. **守卫实现 `harness/scripts/embed-probe/probe-guard.mjs`**：
   - `assertDshHomeIsolated({dshHome, cwd, repoRoot})`：三条硬断言，任一不满足 **throw（fail closed）** —— ① `dshHome` 不在仓库根之下 ② `dshHome` 不在真实用户目录（取调用时 `USERPROFILE/HOME` 原始值，⛔ 不用 `os.homedir()`）之下 ③ `cwd` 不在仓库根之下。各探针入口在「真正起 dsh 的那一刻」调用（B1-c）。
   - `createRepoGuard(...).verify()`：四面包扫描——① 仓根＋祖先链的约定名 ② 仓根「未跟踪＋未被忽略」`.md/.mdc`（约定名硬红；其它 `.md` 黄灯＋快照不阻断） ③ 执行根／`DSH_HOME` 内部的约定名 ④ 私有目录出现在执行上下文路径上／执行根顶层。
   - `seedProfileHome`（a-1″ 播种）：只 junction 只读项，`.modules.yaml` 不 junction，`@larryagent` **实拷**（防写回源 profile）。
   - `markUnguarded`：直跑只打 `[UNGUARDED]` 标记，**不**判红、不改退出码（诚实：它只是标记，不是豁免）。
3. **每次 pytest 必跑 `backend/tests/test_repo_hygiene.py`**（事后兜底）：
   - 第一组·约定名位置：**仓根 ／ 祖先链 ／ 任意子目录**（`AGENTS.md`／`AGENT.md`／`AGENTS.local.md`／`CLAUDE.md`／`CLAUDE.local.md`／`GEMINI.md`／`QWEN.md`，及仓根顶层 `.cursorrules`／`.windsurfrules`／`.aider*`）；仓根「未跟踪＋未忽略」`.md/.mdc` ⇒ 硬失败；豁免各家私有目录（`.claude/` `.zcode/` `.qoder/` `.trae/` `.workbuddy/` `.codebuddy/` `.cursor/`）。
   - 第二组·家人特征词（内容面，另题）。
4. **`harness/packages/plugin-s4-memory/src/index.ts` 启动断言**：`dbPath`／`manifestPath` 必须落在 `DSH_HOME` 内，越界默认 **fail-closed**（stderr 断言行＋拒开库，断言在 open 之前）；`allowOutsideHome:true` 才放行并留审计行。⚠️ 0.3.0 下这条失败的表现为 `dsh: warning … did not activate` 名单点名（不非零退出）。
5. **`.gitignore`**：`.dsh-home/` 整目录忽略；**仓根无 `AGENTS.md`**（10-15 撤出，`docs/ai-governance.md:58`）；各家约束都在私有路径。

### 四、诚实边界 / 现状缺口（⛔ 别读成「已封死」）

- 守卫只证「**现在**没文件」：抓不到「生成了又删了」，也**不证这次会话没被注入**（运行中生成过的约定名即使删了，内容可能已进 durable `user/message`）⇒ 故「守卫红 ⇒ 作废会话＋留痕」，不是删了继续跑。
- pytest 侧覆盖不到用户级加载面（`~/.dsh`、`~/.claude`、`~/.workbuddy` 等）；只覆盖走 WB 派单的任务；临时手跑依赖仓根守卫与执行侧检查。
- 约定名清单**不可穷举**：泛化层只在仓根（未跟踪 `.md`）兜底，子目录靠清单；换名即可漏。
- 已知缺口（今天实测）：老脚本 `harness/scripts/run-372-dialect-e2e.mjs` 仍按「工程 `.dsh-home`（仓内）」设计 → 与 `assertDshHomeIsolated` 第 1 条冲突（prompt exit=1），待改（加 `S372_HOME` 走临时 home 副本）。
- 以上是 WB 视角的梳理，可能有漏；请 Antigravity 按「现在的措施够不够／哪里还会漏」来审。

### 复核入口

`docs/ai-governance.md` §3.4 ／ `harness/scripts/la-run.mjs` 头注 ／ `harness/scripts/embed-probe/probe-guard.mjs` ／ `backend/tests/test_repo_hygiene.py` 头注 ／ `harness/packages/plugin-s4-memory/src/index.ts`（`resolveDbPath`／`isWithin` 段）／ `.gitignore` ／ `docs/dsh/dsh-agents-md.md`（DSH 加载链参考件）

---

## 🔍 隔离方案审查意见（Antigravity · 2026-12-17）

> **审查范围与证据等级（遵 `docs/ai-governance.md` §3.1）**：
> - **🟡 源码对照**：直读本仓已安装的 `@deepseek-ai/dsh-agent-instructions@0.3.0-rc.2`（`src/config.ts`、`src/files.ts`、`src/index.ts`、`src/snapshot.ts`）与 `@deepseek-ai/dsh-home-paths` 源码，并对照 `ref/dsh-bare` 中 `dsh-v0.1.5-rc.2` 与 `dsh-v0.3.0-rc.2` 差异；复核 `la-run.mjs`、`probe-guard.mjs`、`test_repo_hygiene.py` 及 Antigravity 自身定制发现机制（`agy-customizations/SKILL.md`）。
> - **🟢 本机实测**：`git -C ref/dsh-bare grep` 跨版本对比、全仓约定名/目录实扫、本机 `~/.agents` 与 `~/.dsh` 状态核查、Windows NTFS 下小写 `agents.md` 的 Node `statSync` vs Python 精确集合匹配实跑。

### 一、 总体评价

现行四层防线（制度层「仓内开发、仓外运行」＋ `la-run.mjs` 启动器 ＋ `probe-guard.mjs` 入口/出口四面包 ＋ `test_repo_hygiene.py` 事后兜底 ＋ `plugin-s4-memory` 启动断言）**架构方向完全正确，诚实边界也写得很扎实**。但对照 **DSH `0.3.0-rc.2` 实际源码**、**Windows 文件系统行为**以及**我（Antigravity）自身入队后的自动加载面**，查出 **4 处可落地补齐的实质性缺口**和 **2 处需心中有数的边界项**。

### 二、 DSH `0.3.0-rc.2` 加载链变化核实（对照 `0.1.5-rc.2`）

| 维度 | `0.1.5-rc.2` | `0.3.0-rc.2`（已核源码） | 对现行隔离的影响 |
|---|---|---|---|
| 默认项目根标记 | `['.git']` | `['.git']`（不变） | 无变化 |
| 默认项目候选名 | `['AGENTS.md', 'CLAUDE.md']` + 本地覆盖 `['AGENTS.local.md', 'CLAUDE.local.md']` | **完全不变**（`src/config.ts:11-13`） | 现行清单漏了 `AGENTS.local.md`（见缺口 2） |
| 向下发现触发 | touch-driven（`read`/`write`/`edit`） | **不变**（`src/index.ts:177`） | 无变化 |
| **用户全局加载根（⭐ 新增变化）** | 仅 `$DSH_HOME/AGENTS.md`（默认 `~/.dsh/AGENTS.md`） | **双根加载**：先 `$DSH_HOME/AGENTS.md`，再 **`$DSH_AGENTS_HOME/AGENTS.md`（默认 `~/.agents/AGENTS.md`）**（`dsh-home-paths/src/index.ts:27` + `files.ts:136-148, 392-405`） | **⚠️ 实质漏口**：只隔离 `DSH_HOME` 不再足够（见缺口 1） |
| **远端执行主机（⭐ 新增变化）** | 无 | 当 `workingDirectory.host(session)` 指向非本地执行主机且 `allowHostSwitch === false` 时，还会从远端主机的 `~/.dsh/AGENTS.md` 和 `~/.agents/AGENTS.md` 读取（`files.ts:114-117`, `index.ts:279-286`） | 本地暂不触发；未来走 CVM / 远端执行主机时需同口径隔离 |

### 三、 查出的 4 处实质缺口（按风险由高到低）

#### 缺口 1（高 · 0.3.0 新增穿透面）：`DSH_AGENTS_HOME` 完全未隔离
- **事实（🟡 源码 + 🟢 实查）**：
  - DSH `0.3.0-rc.2` 在 `userGlobalRoots` 中把 `$DSH_AGENTS_HOME/AGENTS.md` 列为第二个用户全局加载根；当环境变量 `DSH_AGENTS_HOME` 未设置或为空白时，静默回退到 `join(os.homedir(), '.agents')`（即真实 `~/.agents/AGENTS.md`）。
  - `la-run.mjs:490-495` 注入了 `DSH_HOME: canonicalHome`，**未设置 `DSH_AGENTS_HOME`**。
  - `probe-guard.mjs` 的 `assertDshHomeIsolated` 与 `scanRepoState` 均未检查 `DSH_AGENTS_HOME`。
  - 🟢 本机当前 `USERPROFILE\.agents` 不存在（`False`），所以尚未触发；但 `~/.agents/` 正是跨工具共享约定目录（含 Codex / Antigravity 等生态），将来一旦任意工具或调试在 `~/.agents/AGENTS.md` 落盘，所有走 `la-run.mjs` 的 0.3.0 运行面都会被静默穿透。
- **建议修复**：
  1. `la-run.mjs` 在执行根下同级建立 `<执行根>\agents-home`（或空目录），显式注入 `DSH_AGENTS_HOME: canonicalAgentsHome` 并纳入出口守卫包 ③ 扫描；
  2. `probe-guard.mjs` 的 `assertDshHomeIsolated` 同步增加对 `process.env.DSH_AGENTS_HOME`（或传参 `agentsHome`）的断言：未设置或指向真实 `USERPROFILE`/`HOME` 之下、或指向仓库内时 fail-closed。

#### 缺口 2（中高 · 现行清单漏项）：`AGENTS.local.md` 漏在 `CONVENTION_TOP_LEVEL` 之外
- **事实（🟡 源码）**：
  - DSH 0.3.0 默认本地覆盖候选是 `['AGENTS.local.md', 'CLAUDE.local.md']`。
  - `probe-guard.mjs:94-105` 的 `CONVENTION_TOP_LEVEL` 和 `test_repo_hygiene.py:97-108` 的 `CONVENTION_TOP_LEVEL` 都收了 `CLAUDE.local.md`，**却漏掉了 `AGENTS.local.md`**（`test_repo_hygiene.py` 仅在 `CONVENTION_ANYWHERE` 中补了它）。
  - 结果：`probe-guard.mjs` 的全部四面包扫描（仓根、祖先链、执行根、`DSH_HOME`）、`la-run.mjs` 的 `assertCleanAncestors`，以及 `test_repo_hygiene.py` 的祖先链扫描，**全部漏检 `AGENTS.local.md`**。
- **建议修复**：在 `probe-guard.mjs` 和 `test_repo_hygiene.py` 的 `CONVENTION_TOP_LEVEL` 同步补入 `AGENTS.local.md`。

#### 缺口 3（中高 · Antigravity 入队后的新自动加载面）：`.agents/` 等目录未纳入防线
- **事实（🟡 文档 + 🟢 全仓实扫）**：
  - Antigravity 原生平台（见 `agy-customizations/SKILL.md`）在项目内从 cwd 向上到 `.git` 根逐级自动发现：除 `GEMINI.md`、`AGENTS.md` 外，还包括 **`.agents/`、`.agent/`、`_agents/`、`_agent/`** 目录（及其中的 `rules/*.md`、`rules.json`、`skills/*/SKILL.md`、`skills.json`）。
  - 现行 `CONVENTION_RELATIVE` 仅包含 `.cursor/rules` 与 `.github/copilot-instructions.md`，未覆盖上述 4 个目录。
  - 🟢 全仓实扫结果：目前仓内尚未出现这 4 个目录（零命中）。
- **建议修复**：将 `.agents`、`.agent`、`_agents`、`_agent` 纳入 `CONVENTION_RELATIVE`（或顶层/祖先链约定目录清单），防止未来调试或误操作在仓内/祖先链落出这些目录后静默注入我的上下文。

#### 缺口 4（中 · Windows 平台特异绕过）：`test_repo_hygiene.py` 未做大小写归一
- **事实（🟢 本机实测 + 🟡 源码）**：
  - Windows NTFS 大小写不敏感。🟢 实跑验证：目录中放置小写 `agents.md` 时，Node `fs.statSync(join(dir, 'AGENTS.md')).isFile()` 返回 **`true`**（DSH 会照常读取注入），而 `test_repo_hygiene.py` 中 `find_convention_files`（L249：`if n in names`）与 `find_convention_files_anywhere`（L169：`if name in CONVENTION_ANYWHERE`）均做**区分大小写的精确字符串匹配**，实测返回 **`False`**（完全漏检）。
  - 相比之下，`probe-guard.mjs:85` 已正确做了 `IS_WIN ? name.toLowerCase() : name`。
- **建议修复**：`test_repo_hygiene.py` 在 Windows（或统一跨平台）对 `CONVENTION_TOP_LEVEL` / `CONVENTION_ANYWHERE` 比较时按 `.lower()` 归一（注意保持 `SCAN_SKIP_PREFIXES` 对 `node_modules/` 的跳过，避免误命中 `undici/docs/docs/api/Agent.md`）。

### 四、 两处现状观察（非立即阻断，供心中有数）

1. **🟢 全仓实扫现状**：除正当豁免的 `.claude/CLAUDE.md` 和 `node_modules` 内 `undici/.../Agent.md` 外，仓内唯一命中的 `AGENTS.md` 是 `ref/community/PerryLink__dsh-reach/AGENTS.md`（被 `.gitignore` 和 `SCAN_SKIP_PREFIXES` 的 `ref/` 跳过，且该目录自带独立 `.git` 不会波及主仓根；仅需注意**不要把 DSH 或任何工位 AI 的 cwd 切进该子目录**）。
2. **仓内残留 `.dsh-home/`**：目前目录内无 `AGENTS.md`（🟢 已核），且老脚本 `harness/scripts/run-372-dialect-e2e.mjs` 待改的事苏苏已在缺口中登记，按原计划收口即可。

> 注：以上均属建议与实证复核；按文件归属边界，本人未改动 `la-run.mjs`、`probe-guard.mjs`、`test_repo_hygiene.py` 等他区文件，待老大裁决后派发对应属主落地。
