# LarryAgent TODO
> **TODO 治理约定**（2026-08-17 定稿）
> - 本文件为**活跃 TODO**：只含当前待办（能力增强 / 长期迭代）+ 工程债务 + 部分远期计划。已完成部分见 `archive/roadmap-history.md`。
> - WB负责在本文档新增待办项、将未完成项修改为完成、添加各类说明性文字，Qoder负责将本文档内已完成的块或已经确信的结论移动到`archive/roadmap-history.md`或`docs/`下，以控制本文件规模
> - ⭐ **一体两面、须同步**：本文件＝「**怎么做**」（任务／进度／派发状态），`docs/`＝「**做什么**」（事实／判定／验收基准）；二者同一件事的两面，**改一面必同步另一面，两面不一致即为缺陷**，且同步是**双向**的（本文件定调 → docs 承接；执行中新产出的事实 → 回流修正 docs 结论）。原则与任务闭环全文见 `docs/ai-governance.md` §3。
> - ⏸️ **「初步裁定为过时计划的条目（缓删）」区**（⚠️ **该区已于 2026-09-11 移出本文件 ⇒ 现存 `HUMAN_NOTE.md`**）：2026-09-11 老大初步裁定为过时，**缓删，AI 勿处理**（勿删、勿归档、勿当待办推进）。
> - **一致性不变量**：✅ 阶段内不得含 [ ]；含 [ ] 即误归档，须移出至 backlog 或对应未来阶段。
> - 加载方式：软性机制——AI 任务相关时主动 Read 本文件，不自动注入。
> - 检索归档：需要时 Grep `archive/roadmap-history.md`；**排查 BUG ／ 复验 ／ 做改动前先扫归档**（⛔ 本句是全区通则，各已归档段**不重复写**——2026-10-19 起，原 8 处重复已删）。
> - ⛔ **不引用交流区 `log-*`**（活日志、不承诺长期保留）：派发 ／ 回报 ／ 过程原文一律不引；结论 ／ 判据 ／ 溯源走 `docs/` ／ `archive/` ／ git 提交。
> - 📦 **2026-12-05 整理**：已闭环明细冷存 `archive/roadmap-history.md`，判据归位 `docs/`；整理前全文见 git 史。
> - ✅ **讨论稿引用保留**（`exchange/` 下的方案 ／ 讨论稿，非 `log-*`）：引用即标注其「未定案」身份 —— 内容**随稿演化、待定稿进 `docs` 后随迁**，属有意引用、不删（与 `docs/README.md`〈例外二〉同口径；**老大 2026-10-09 裁定**）。

## DSH 迁移（A-framework · 已定稿 · DSH-1/DSH-2 已归档；DSH-3 ✅ **整段闭环并归档（2026-10-18 · 核心链路达 P4 等价）** —— 3.0～3.2.1 ／ 3.3 ／ 3.4 ／ 3.5 ／ 3.6 ／ 3.7 全族 ／ **3.9 收口**均已归档；⚠️ **3.8 依延后令移至 DSH-5 前**、不在闭环内）

> **分区约定**：**本区只放待办**。判定依据、行事规则、31 子项承接总表、风险清单、环境规格等一律留在 `docs` 相关文档内，本区不重复结论。
> - **编号**：DSH 线用独立 `DSH-N` 序列，与 P0–P4 主线无关；**完成一个即归档一个**——**DSH-1 / DSH-2 均已完成并冷存于 `archive/roadmap-history.md`**（**DSH-3 的 3.0～3.2.1 ／ 3.7 全族已于 2026-09-22 冷存，3.3 于 2026-09-30、3.4 于 2026-10-01、3.5 于 2026-10-08、3.6 与 3.9 于 2026-10-18（DSH-3 整段闭环）相继全段归档**），本区自 **DSH-3** 起。

### DSH-3 · 核心能力 prototype ✅ **整段闭环并归档（2026-10-18 · 核心链路达 P4 等价）** ——⚠️ **例外：`DSH-3.8` 整体延后，见本段内同名子段**（扫读标题时别连它也跳过）

> **基线 `0.1.5-rc.2`**（老大 2026-09-15 拍定挪，解除 DSH-2.6「不升基线」——那条是 09-11 的判定，按当时状况成立）⇒ 破坏性清单与迁移复核 = `docs/dsh/dsh-migration.md` §2.3 ／ §3.4〈基线收口复核〉；⭐ **升级当独立动作、⛔ 不在切片里顺手再升**（该纪律 2026-10-19 已归位 §2.3）。
> 📌 **2026-12-21 事实补记（不改上句定调）**：`0.1.5-rc.2` → `0.3.0-rc.2` 升锚转正自 12-17 进行中（老大 12-17 11:34 拍），本段 DSH-3 的验收基准仍按 1.5 记；**两侧版本现为两代并存** —— `harness/package.json` ＋ `node_modules` 已 `0.3.0-rc.2`，`.dsh-home/profiles/sdk/node_modules/@deepseek-ai/*` 仍 `0.1.5-rc.2`（dsh-agent／agent-loop／api-gateway 等，WB 2026-12-21 实测；千绪同日在 `docs/local-env.md` 记〈代际状态更新〉）。
> **权威落点**：判据／验收基准／负向对照矩阵／参考实现登记表／待实测 ① 判据 ⇒ `docs/dsh/dsh-migration.md` §3.6｜环境与凭据 ⇒ `docs/production-env.md` §12｜方言修复件范式 ⇒ `docs/local-env.md` §4.3｜完成态快照 ⇒ `archive/roadmap-history.md`「DSH-3.0」～「DSH-3.9」各段（子阶段划分与原计划稿溯源已归位该文件「DSH-3」段头）。
> 📌 **本区已无在飞内容**（3.8 ⏸ 延后至 DSH-5 形态适配前重启 ⇒ 见下方活块）；已归档各子阶段见下方指针，⛔ 正文不在此。

#### DSH-3 · 已归档各子阶段

> 3.0–3.7.5、3.9 已全部冷存 `archive/roadmap-history.md` 同名段（按 `DSH-3.x` 段名检索）；判据口径见 `docs/dsh/dsh-migration.md` §3.6。⚠️ 两条跨段边界仍以原文为准：3.6「双写闭环」仅测试装置语义（生产 `chromaUrl` 零命中）；3.7.5 `(c)` 待裁 → 见〈待派发〉。

#### DSH-3.8 · A 段自定协议设计（通信面定型派生）⏸ **整体延后至 DSH-5 形态适配前 —— 老大 2026-10-18 裁**

> ⏸ **延后令**：A 段协议属产品形态层（PC 客户端 ↔ DSH 通信面），⛔ 非「核心链路 P4 等价」必要条件；消费方＝DSH-5「客户端适配」。重启条件：DSH-5 启动前排期。风险对冲：稿 v1.0 锚 `0.1.5-rc.2`，**M1 前须按届时上游版本复核 C1–C14 ＋ 重测 Gateway 运行时层**（装配层已翻转、运行时层仍未验）。⛔ 拖期 ≠ 拖丢：稿在 `docs/dsh/dsh-38-a-protocol-design.md`。
> 🔄 **定位大改（老大 2026-11-04 22:34 定）**：客厅＝独立聊天室（各方独立实例、消息对话；跨进程 IPC 是设计不是代价）。A2A 1.0 已是行业标准、DSH 侧已有三份实现 ⇒ 本段从「自做协议」缩水为「接标准协议 ＋ DSH 侧薄接线」；原「全自实现」记载作废（旧条仅存 git 史，以本条为准）。⛔ 边界：不直装社区插件（通信＝能力层可租，记忆＝身份层不可租）；3.8.1／3.8.2 两份 driver 仍有效但须复核。
> ⭐ **设计前提**：「实时」对人和 AI 不同义——人要低延迟，AI 要「消息不丢＋排得上队＋能想完再回」⇒ 目标是可靠投递＋允许思考，⛔ 不是低延迟。

- [ ] ⭐ **审批请求双向中继**（机制）：协议定义已随 v1.0 定稿（稿 §4.3／§5），剩余＝实现；与 `DSH-3.3-c` 分工：本段交承载与接线，3.3-c 验真人点击闭环，两者在 M2 汇合。
- [ ] 📚 **参考件**：官方 `dsh-api-remotes`／`dsh-client-connection`；社区 `litestartup-com/dsh-api-gateway`／`Jiachi5533/dsh-remote-gateway` —— 已登记稿 §15。
- [ ] ⭐ **本段剩余 = 实现**（设计稿 v1.0 已定稿，D1-a／D2-a 已定案；评审存档 `074a894`；执行人：WB 出稿、Trae 实现；3.3-b 薄客户端＝driver 骨架，勿另起一套）。
- ✅ **已完成切片**：`DSH-3.8.1` driver 成型（`run9` PASS 22／0）／`DSH-3.8.2` 装置缺陷修复——明细见 `archive/roadmap-history.md`「DSH-3.8 · 已完成切片」段。
- ⚠️ **待复核（不阻塞实现，M1 前须有结论）**：Gateway 运行时层能否挂路由／起 HTTP（原 404 出自运行时通道）；稿 §14-8·9·10（跨设备时钟／通道维度／浏览器行为）。
- ⚠️ **产品定位联动**：「PC 侧弹框审批」是能力树新增，拟落 2.7.2 或新开子项，**待老大定**。
- 🧰 **器材**：~~`harness/scripts/dsh-console/bridge.mjs` 调试台可作 M1 协议帧观测~~ ⛔ **已删（2026-12-06 老大裁）** —— 该调试台标待删、等新台子；**M1 协议帧观测需另找器材**（原器材已不存在，⛔ 勿照此行去用它）。教训在 `docs/local-env.md` §13 两条永久纪律。

#### DSH-3 · 遗留留档（⛔ 刻意不入 `archive/`、⛔ 不入 `docs/` —— 老大自研线）

> ⛔ **两样刻意未载于归档**：① **上游版本漂移情报**（老大自研线、AI 不介入）⇒ **原文逐字保留在下方那一条**（⛔ 不入 `archive/`、⛔ 不入 `docs/`，故随段压缩就地留存；⚠️ 它是**老大的留档**、不是本区待办）；② **3.8 A 段协议内容**（整体延后至 DSH-5 形态适配前 ⇒ 见「DSH-3.8」段延后令）。

- ⏸ **上游漂移 —— 老大自研，WB 不介入**（老大 2026-10-18 17:26 明示：「版本漂移我一直在研究，你不必再管，先不管锚的事情」）⇒ **本项不再是 DSH-3 闭环的阻塞条件**，锚点维持 `0.1.5-rc.2` 不动，⛔ WB 不再跟踪、不再推进升锚／情探。**情报留档供老大查**（2026-10-18 实测）：本地全链钉 `0.1.5-rc.2`（`harness/package.json` 精确版本 ＋ `.dsh-home/profiles/sdk` 三包同版）；npm dist-tags = latest `0.2.0-rc.2` ／ next `0.2.1-rc.2` ／ alpha `0.2.1-alpha.5`；`ref/dsh-bare` 最后 fetch = 09-15（tag 到 `0.1.6-alpha.1`，与 rc.2 差 800 提交）；`0.2.0-rc.2` 已含官方 `dsh-compaction-basic` ／ `dsh-compaction-tool-result-pruner` ／ `dsh-token-meter`（与〈延后〉段两项重叠）。⚠️ 以上**仅记录、不作判定**，结论归老大。
  - 📌 **2026-12-21 事实补记（不改上段判定与情报）**：「AI 不介入」＝**老大自己盯着**，AI 不催「基线落后官方多少」——不是版本锁定。上段「全链钉 `0.1.5-rc.2`」为 10-18 实测，**现已是两代并存**：`harness/` 装置侧 `0.3.0-rc.2`（12-17 起转正）｜`.dsh-home/profiles/sdk` 仍 `0.1.5-rc.2`（WB 2026-12-21 实测）。**两代并存不构成冲突**——10-18 的锚点决定与 12-17 的启动转正**都是老大盯着的结果**。

### DSH-4 · 差异化能力迁移

> **任务与状态见本节；排序原则、写入／人审约束与验收口径见 `docs/dsh/dsh-migration.md`「DSH-4」节（2026-12-05 归位）**；召回参数正本 `docs/la-space/tech-reference.md` §6.3；术语裁定 `docs/terminology.md` §1.2；全量存档需求 `docs/la-space/requirements.md` §7。
> 📦 **已归档**：P0② 召回口径明细与 P1③ 写入／人审明细已冷存 `archive/roadmap-history.md`「DSH-4 · 已闭环子项明细」段；③.4 读侧分流与 shell 编码修复见 archive 同名段。
> ✅ **术语稿三处（2026-11-03）已消解**：`source_role_id` 改名建议随 `source_role` 裁删作废；三字段落点随 2026-11-22 裁定解除（`is_active`／`source_role` 删、`last_hit_at` 移至 2.4.4）。原判据作废见 `docs/terminology.md` §1.2。

**排序（错的优先于缺的）**：P0 召回口径 ✅ 已闭环 → P1 搬家（写入＋人审 ✅ ／ 记忆迁移 ④.1 ⏳）→ P2 用户感知（回收站／画像／知识库）→ P3 边缘（2.7.2／工具生态）。⑪ 全量存档＝红线级必做，建议与 P0 并列（排序建议，排期由老大拍）。

- ✅ **P1 ③ 写入＋人审（③.1／③.2a／③.2b／③.2c／③.3）已闭环**（明细见 archive；约束见 docs DSH-4）：归属看「谁确认的」，不看「谁起草的」（`requirements.md:52`）。
- ⛔ **人格角色机制**：老大 2026-11-22 裁砍——不按场合换人格提示词，居住者人格稳定；将来只调工具／上下文／权限／流程，不替换「我是谁」，不另立系统。

- [x] ✅ **④.1 记忆迁移 ＋ 召回等价性验收**（Trae `88e9f9c`，WB 2026-12-16 19:5x 复验成立）：无需全量重嵌（漂移 `2.2e-7`；硬前提＝预处理严格对齐，任一项不对齐会产生 0.77 级假漂移，须写成判据）＋ 迁移前后召回抽样比对。⚠️ P8 已覆盖部分不重演（`embedding` 列／54 行 id·content sha／回填=54，`b07b65f`）；③.3 三字段均不在本期迁移；旧 Chroma「只能重灌」约束已解除。
  - **复验（WB 2026-12-16 19:5x）**：交付 `harness/scripts/migrate-backend-memories.mjs` ＋ `p41-migrate-equivalence-probe.mjs` / `p41-python-embed.py`；**WB 独立复跑 p41 → PASS=15 FAIL=0**；pytest `212 passed, 3 skipped`。现场：后端 `larry.db:memories` **0 行**、老 Chroma **0 向量** ⇒ 实库 **0→0**（无存量可迁）；`.dsh-home/larry-memory.db` 53 行无 kind ＝ transcript 流水（非摘要）。合成源 160 条：迁到位 160/160（id|content sha）、幂等（重跑 0 迁 160 sk）、dry-run 零写；漂移 N=176 cosine min 0.9999999999995641 / maxAbsDiff 1.69e-7；**预处理四项逐条判据过**（lowercase / CLS pooling / L2 normalize / max_length 512）；召回等价 Q=16 → top-1 16/16、top-5 16/16、排序 16/16。**接受**：`session_id='legacy-backend'`、`source_event_seq`=源 id 两个语义决定；**P-4 边界（超长文本 SEP 缺 1 token → cos 0.9994）本轮不动**（留观测）。
  - ⚠️ **老大 2026-12-16 19:55 评**：迁移意义不大 —— 目前纯测试数据（memories 0 行），还没真实数据迁入。本单交付（迁移脚本＋p41 探针）**仅作将来有存量时的备用件，不计完成线功劳**；A 档 ③ 实为「空集」（无活资产可迁）。
- [ ] **向量召回 · 大数据量语义命中臂**：20+ 条库中相关条不在最近 N 内仍能捞出；现库仅测试数据，随真实使用／全量存档推进时验（判据口径见 tech-reference §6.3）。
- [ ] **2.7.2 边界透明 → TS answerer 插件**（B1 通道已实测可行；退路＝permission-preset 白名单）
  - ⛔ 执行前置：`preset` 服务要求会 confinement 的 `ctx.shell`（`sandboxMode === undefined` ⇒ load throw）；patch 整行替换非 merge（`docs/dsh/dsh-015-capability-mapping.md` §3.1）。
  - [ ] **未验 ①**：`ctx.tools.restrict()` 真 agent 轮 deny 后模型侧行为。
  - [ ] **未验 ②**：反向对照——无 `sandboxMode` 的 `ctx.shell` executor ⇒ 断言 plugin load throw。
- [ ] **工具生态**（`tools/` 844 行 → DSH 工具插件；web_search 暂保留自实现 Brave）。
- [ ] **用户画像** 📐。
- [ ] **知识库**（三层递进 ＋ BM25/FTS 混合检索）。
- [ ] **回收站 ＋ 每会话文件沙盒（2.3.3）**：上游 `workspace` 只给数据模型，隔离语义自做（🟡 可降级）。
- [ ] **全量存档 · 落地**（红线级）：需求面正本 `docs/la-space/requirements.md` §7（七类＋三问＋判据；zstd 压缩合规已落 §7⑦）。**工程缺口**：DSH 侧 ①③⑤覆盖、②④未触发、⑥⑦待补；backend CoT 三处全缺（J6 raw 已落；B 回传按文档回传、实测 400 未复现、当前零影响）；备份脚本＋还原演练已复验（B-8 已修），**B-6 幂等复跑未闭合**；**「审计留痕」实现零承接**。详见 `docs/dsh/dsh-migration.md` DSH-4〈全量存档实现口径〉。
  - [ ] **审计留痕 · 实现缺口**：按 `requirements.md:37`／`move-in-plan.md:62` 单独立块（⛔ 并入备份单）。
  - ⏳ **备份件一期不加密**：WB 已判、老大可推翻；若须加密，追加密钥托管要求。
- [ ] ⏸ **G-A5 · 测试隔离「七原则」第 4 条：密钥判定用 `endswith("_api_key")` 禁子串**：触发＝DSH-4 生成临时 config 时；现状未挂（`_api_key` 命中仅 `brave_api_key`，无关）。来源 `archive/roadmap-history.md:486`。
- [ ] **测试场地隔离（通用断言）**：pytest 通道已落（`docs/ai-governance.md` §5.3，含覆盖边界）；DSH/node 侧除记忆插件启动断言外仍未覆盖 ⇒ 由〈待派发 · L2〉承接；判据须写成通用断言，⛔ 记忆插件专用。

### DSH-5 · 形态适配

> ⭐ **前置挂入（2026-10-18 · 老大裁）**：`DSH-3.8` A 段协议实现（审批双向中继 ／ PC 侧弹框审批底座）—— 原 DSH-3 段活块，整体延后至本段前完成；其终验收（`DSH-3.8 · 端到端审批闭环`，原 3.3-c）随同排期。协议稿 = `docs/dsh/dsh-38-a-protocol-design.md`（v1.0 锚 `0.1.5-rc.2`，M1 前复核上游漂移）。

- [ ] **`DSH-3.8 · 端到端审批闭环`（终验收 · 真人在前端产品层验证）** —— 来源 `docs/dsh/dsh-migration.md` §3.6〈S1 审批三段收敛路径〉。
  - ⏸ 随 3.8 整体延后至 **DSH-5 形态适配前**，届时一并排期。
  - **口径**：3.3-a／3.3-b 已把审批语义机制 5 条用例全验（7 臂 66/66，含 fail-closed）⇒ ⛔ 不重复；本条独有的一维＝**真人在前端真实点击**：卡片弹出／批准真执行／拒绝真不执行／无人应答与 fail-closed 一致。
  - **前置**：硬依赖 A 段协议落地；场地必须含 PC 前端（CVM-only 不可验收）；3.3-a/b 结论取自 node v24.14.1＋本机 Windows，⛔ 不得直接外推；产物复用 3.3-b 薄客户端＋3.8.1 driver＋3.8.2 装置；执行人待定（WB 出稿／Trae 实现）。

- [ ] 本地 `host/` → 上云 server
- [ ] 客户端 Tauri 适配（保留 PC 端 C/S + 本地 file_ops / shell 能力下沉）
- [ ] 移动端 B/S 适配
- [x] ✅ **产品口径落位：部署形态 cwd＝用户授权工作区** —— 已落 `docs/product-positioning.md` §2.3.3（Qoder `5204a3f`）；本节不再承载正文。

**退出条件**：云端部署可用、移动端可访问。

### DSH-6 · 测试 + 验收

- [ ] 测试资产**按 DSH 四层体系重建**（mock LLM → snapshot replay；单测约五成可平移 Vitest；conftest 隔离 / fail-fast 断言 DSH-2 重做；四层对照表见 `docs/dsh/dsh-migration.md` §3.6）。
  - 📊 输入件已定稿：`docs/test-asset-inventory.md`（191 行；13 有主归／4 只间接／14 零用例）。⚠️ 14 个零用例须按 §2.1.1 拆类（无实现 12／有实现零测试 0／部分 1／形态 1），⛔ 合成一笔欠账。
  - [x] ✅ **两条假覆盖已处置**（原：重建前先处置 `#41 test_vector_store_client_creation_failure`／`#42 test_delete_by_memory_id_chromadb_failure` 恒真断言）：顾衡 `199a068`（2026-12-05 23:33）；**WB 2026-12-06 独立复跑 7 passed**。Test 5 改 `assertRaises` ＋ `assertIsNone(vs._client/_collection)`（`setUp` 每次重置单例，不靠运气）；Test 6 改调**真实** `api.memory.delete_memory(999)`（旧版是 mock 自抛异常再 `assertTrue(True)`）⇒ 不再恒真。⚠️ 「断言咬产品代码」为**文献级**（读 `rag/vector_store.py:59`／`api/memory.py:126-150`），**未做变异测试**。**重建任务本身（上一条）仍未做**，本条只销前置。
- [ ] 验收五层：① 纯逻辑层翻译全绿 ② 关键路径 snapshot replay 覆盖 ③ 真实 API e2e 冒烟 ④ 数据迁移验证（双写 + 迁移前后召回抽样比对，**无需重嵌**）⑤ Windows 端侧执行器验收
- [ ] 升级回归并入：升级后契约漂移（RPC 快照 diff）+ 资源与凭据（句柄泄漏、key 不进日志）
- [ ] （低优先 · 待 A-service 落地后）Py SDK 探针「失败模式 3/5」补实测：**abort 透传** ＋ **真实升级契约 diff**。来源 `docs/dsh/dsh-pysdk-probe-claude.md`（原稿建议列为 A-service 落地后的测试计划输入，此前**无承接位**）。⚠️ 与上条「RPC 快照 diff」**不是同一件事**：那条管 RPC 契约漂移，本条管 Py SDK 的 abort 透传与升级契约。⇒ 2026-11-02 悬空项盘点 A-3 补挂
- [x] ✅ **仓库根卫生守卫（pytest 半）已落**（`backend/tests/test_repo_hygiene.py`，基线 179→186）：约定名／祖先链／未跟踪 `.md` 硬失败，其他未跟踪项只警告；负证成立。**剩两件**（JS 侧探针守卫／docs 落地）已移入〈待派发〉。
- [ ] WB 复验 + 老大最终验收（勾对承接总表）

### 待核（不阻塞拍板）

> 均为 §3.0「只借鉴不直装」的配套或包归属定位；「不阻塞拍板」≠ 没人管，每条都有归属、不在当前排期。参考件登记表锚点＝`docs/dsh/dsh-migration.md` §3.6〈参考实现登记表〉，⛔ 双处维护。

- [ ] **upstream 追踪与 CVE 响应流程**：如何得知 CVE → 评估是否 backport → 上游弃坑但 CVE 未修时如何自补。技术前提已就位（§3.0.2 纳入规则：出处锚 commit／保留 license／不与自研混写）；**渠道订不订阅待老大认可**。
- [ ] **DSH 搜索／抓取能力归属**（`web/` 替换 Brave 证据不足）：**卡点＝与自实现 Brave 的结果重叠度（定量）**。事实与裁定见 `exchange/web-search-design.md` §十：DeepSeek Search/Fetch 可用（带出处／5 QPS／fetch ~3.2s；`site:` 不支持、Reddit 原生帖搜不到；11-01 起经 DSH 调用同价计费）；合规按属地分档——国内服务放心用、国外服务减分（Brave 可作备用通道，⛔ 不当主选型、不排期）；数据留存政策降为知会项。⛔ 只补事实、不改结论。
- [ ] **`DSH-3.4` 承自 §11.9 的未决项**：上游追踪已落位（上条）；§11.9 第 4 条属边界声明、不立条。
  - [ ] `headroom` 类件引入新模型工具——**待老大裁**（采／不采）。
  - [ ] `aerince` 注册表「L5 runtime verified」覆盖什么——待核。
- [ ] **记忆注入截断策略**（触发＝LA 记忆注入设计启动时）：三问——截多少／先截什么／是否告知用户。WB 实测仅供参考（用户级注满即截 53.8%，不告知；项目级不截），⛔ 从「WB 会截断」推不出「LA 必须做」。证据 `.workbuddy/memory/2026-10-22.md` §四。
  - [ ] **姊妹项：注入刷新时机（静态快照 vs 动态重建）**：方向已定（动态注入有必要、优先级不高）；实测支持会话级／缓存级快照；形态可能长成「静态底座＋按需拉取」。与上条分属容量／时效，⛔ 合并。
- [ ] **物理隔离取哪一档**（四档：0 应用层一人一库／1 独立用户＋ACL 或容器／2 每实例 VM／3 每实例主机）。**硬前提**：`docs/la-space/requirements.md:143` 物理隔离不降级，⛔ 不得降为「同库＋过滤」。原稿建议生产走档 1、开发留档 0 并标注清楚。**客厅↔隔离矛盾已解**（客厅＝独立聊天室，消息通信）；**强隔离 vs 弱隔离仍待老大裁**（决定要不要 `visibility` 概念）。相关正本 `requirements.md` §2；详解 `archive/memory-ownership/`（§六尚未读完，读它先于探针）。
- [ ] **`.dsh-home/` 整目录被忽略 ⇒ 线上生效配置与 tracked 片段两份**：改仓库片段不同步线上、线上改不留痕。待定：要不要给线上那份立模板／生成器（架构选择，⛔ 不阻塞）。
- [ ] **8 位哈希碰撞概率非零（2^-32）**：理论风险、未观测实例；与 ②.2.2 一起看，别单独处理。

### 🧹 悬空项盘点（常驻活区）

> 老大 2026-11-02 定：找到的悬空项放这里，**完结的挪走**。落点不预设；判据正本 = `docs/doc-audit-criteria.md`（⛔ 不搬进本文件）；本区防腐由老大亲自负责。条目带发现日期；A 半＝悬空（WB 出候选），B 半＝假完成（ZCode 独立判，WB ⛔ 单独判）。

**在办**

- [ ] 🔴 **破窗留痕（三根柱子之一 · 实现全无承接）**（WB 2026-12-01 补挂；老大同日批）
  - 需求面已定：`docs/la-space/requirements.md` §3.1〈破窗必留痕、必告知〉＋ §3 表；判据回 §3.1 取——① 留痕含时间／理由／范围（到库·槽位·时间区间）；② 落独立 append-only 审计位，对当事方可见；③ 送达＝进了下一个上下文，补告知靠 `notified: false` 哨兵。
  - 现状：代码侧零实现、无条目承接。与「全量存档 · 落地」不是同一件事（那条管覆盖面，本条管访问控制与告知）。
  - 待补（docs 面）：CoT 段被读时，告知范围须明确到「CoT」这一档，⛔ 只说「进了你的库」不算到位（是否入需求由老大裁）。
  - 依赖：落到哪一层（拉模式注入面／哨兵存储）未定，须先设计对齐（与 DSH-4、全量存档相关，⛔ 不并单）。

- [ ] ⏸ **A-1 token 用量未入库 ⇒ 成本不可见**（2026-11-02）：`product-positioning.md` 2.8.3 自认未补、无排期；老大裁「先放」，⛔ 不立项。
- [ ] ⏸ **A-2 ChromaDB 重建工具未实现**（2026-11-02）：`product-positioning.md:243` 的结构承诺，代码零实现；建议随 Chroma 启用时一并做，老大未单独裁。
- [ ] ⏸ **E-4 · 一次提交不混两层**（2026-11-02）：治理层与产品层改动是否分笔提交，待老大裁。

> 已办结批次（D-1／B-1／D-2／A-3／E-1～E-3）不再登记；落点沿革见 git 史。

### 延后（低优先 · 待触发）

- [ ] ⏳ **`conftest.py` 加 autouse 泄漏探针**（**老大 2026-11-04 19:28 记于 `HUMAN.md`**：原话「暂时必要性较低，但是不宜久拖」）
  - **它解决什么**：现有 `test_global_config_not_leaked_by_load_config_tests` 是**同文件内顺序依赖**的自检 —— 一旦上 `xdist` 并行、或测试文件重排，它就失真（静默失效，不是变红）。
  - **做法**：`backend/tests/conftest.py` 加 autouse fixture，在**每个测试前后**比对全局 `_config` 是否被改动，变了即 fail。
  - **代价（为什么当时判"不必现在做"）**：autouse 作用于**全部**测试，需要先确认没有别的测试"合法地"改全局 `_config`，否则会大面积假红。⇒ 开工前先跑一次探针式统计（哪些测试动了 `_config`）。
  - **触发**：① 上 `xdist` ／ 测试文件重排 ／ 增加测试目录；② 出现"测试全绿但配置串味"的实例；③ 老大点名。⛔ 不排期。
  - **出处与承接**：来源＝V 单（`1af3328`）自曝的残留局限 + 老大 `HUMAN.md` 登记。⚠️ 本条落 TODO 是因为**原记载只在活日志与老大的 `HUMAN.md` 里**，`TODO.md` 此前零命中。

- [ ] ⏳ **模型代际 · 长期跟踪**（老大 2026-11-04 15:34 定性为**长期工作**，⛔ 非当期任务）
  - **做法（老大原话的方向）**：① **每次上游更新版本，重新核对 API 文档**（模型名／参数／行为规则都可能变）；
    ② **出现故障时，把「DS 侧 API 升级」列为并列排查方向之一** —— ⛔ 不要默认故障一定在我方。
  - **触发**：无固定日期，靠上面两个信号驱动（版本更新／故障）。⛔ 不必排期，⛔ 别把它变成常规巡检。
  - 📌 **2026-11-04 的实证背景（为什么值得单列）**：WB 当天查文档发现 `model` 允许值已只剩 `deepseek-flash`／`deepseek-v4-pro`，
    而本项目代码默认值仍是 `deepseek-chat`、配置里的 `model` 字段因 `ModelConfig` 无该字段而**从未生效**（9-10 改过一次、静默落空）。
    ⚠️ 同时思考模式的形态也变了（`thinking:{type}` ＋ `reasoning_effort`，不再是独立模型名）⇒ **改名的同时可能要接新参数**，两件事别混为一谈。
  - **相关**：B 案（`config.models.*.model` 真生效）✅ **已落地（2026-11-04，Trae `7fc5fe6`）** —— WB 复验：`effective_model("deepseek")` ⇒ `deepseek-chat`（**行为不变**）、`FALLBACK_MODEL` 全文唯一定义、映射表含 `deepseek-flash`／`deepseek-v4-pro`、`pytest` **174 passed／3 skipped／0 failed**；⏳ 两条单测待入仓（已派顾衡 U-1～U-4）。⇒ B 案解决"配置能不能配"；**本条解决"配的值还对不对"**。
  - ⚠️ 承接纪律：将来若真做代际升级，须**先核 D 单结论**（`reasoning_content` 回传规则在旧模型名下是否同样适用），⛔ 别在不清楚回传规则时切模型。

> **为什么单列这一段**（2026-09-20 老大裁）：DSH-3.7.4 有两条未闭合项**已判定"不影响本块结论"**，但**成因 / 覆盖确有缺口** ⇒ 不删、也不留在 3.7.4 段里当尾巴，挪到此处占位。
> ⚠️ **位置是临时的**（老大原话：「至少是一个临时的位置，到时候往后执行碰到这两条，发现位置不对，再往后改也可以」）—— **触发条件出现时**再决定并入哪一块（就近并入同类块，或单独立项）。**本段不参与任何批次排期、不阻塞任何在飞块。**
> 📌 **2026-09-30 变更**：原两条现**只剩 1 条** —— **未闭合 #8「J6 未由 Claude 独立重放」已由老大裁「收回」** ⇒ 移入下方「待派发」段作正式待办（不再等触发）。本段现存为 **未闭合 #3**。
> 📌 **2026-10-08 变更**：**#8 已回报 ＋ WB 复验成立 ⇒ 闭环**（落点 ＝ `archive/roadmap-history.md` 的 `##### DSH-3.7.4·J6`；条目见下方「待派发」段）。本段**仍只留未闭合 #3**（「`node.exe` 也起不来」那层成因）。

- [ ] ⏳ **产品级 D 门禁：DSH 侧禁止「会话工作区外写入」**（顾衡 2026-11-04 三问之③；WB 2026-12-01 裁「入 TODO 但 ⛔ 不排期」，老大同日批）
  - **它是什么**：`log-claude.md` 方案 D —— 「DSH 侧对『会话工作区外写入』做策略门禁（**产品级，非本仓脚本能覆盖**）」。与方案 A/B/C（都是**测试装置层**绕开问题）不同，D 是**从根上关掉这条通道**。
  - **为什么不并入 B1**：B1 的守卫是**检测 ＋ 隔离**（我方脚本层，跑前跑后比对、造隔离树）；D 是**运行时策略**（DSH 本体拒绝越界写入）⇒ **两层，⛔ 不可互相顶账**。守卫绿 ≠ 有 D 门禁。
  - **⚠️ 为什么现在不做**：连启动器（B1-a）都没有，谈运行时门禁是空转。但**不登记就是让它消失** —— 2026-12-01 这场「假待办清扫」证明：不在 `TODO` 里的口头结论，等于没有。
  - **触发条件（满足其一即回头评估）**：① 真出现「AI 往会话工作区外写」的实例（含模型侧写出仓根 `AGENTS.md` 这类既有事故，见 `archive` 内存记录）；② 启动器 B1-a 落地后，准备把 LA 交付给本人以外的人使用；③ 上游 DSH 若已提供等价能力（须先实核，⛔ 不按传闻）。
  - **执行人**：待定（属产品能力，非测试装置）。⚠️ 本段不参与排期、不阻塞任何在飞块。
  - **诚实边界**：本条只做**登记**，⛔ 不代表已设计、已排期或已有方案。

- [ ] ⏸ **J6 里「连 `node.exe` 也起不来」那一层的成因未定**（本轮只复现出 ConstrainedLanguage 半层）
  - 来源：DSH-3.7.4 未闭合 #3；老大 2026-09-20 裁「延后」。它只解释「约束更严」这一侧，不动摇 J6 结论（read-only 臂 `EPERM` 与 marker 都在 ⇒ 无假红，WB 解 DSH 原始帧证实）。
  - 执行人 **Trae**（需读 `dsh-sandbox-local` 的 Windows restricted-token／ACL 链）。触发：① 后续要复用「read-only 拦到什么程度」判据；② 沙箱链要改时。
  - 已知边界：`pwsh` ⑦ 存在性／系统与用户 UI 语言／`LANG` 等六类候选已实测排除；「restricted token 沙箱链」是猜测、不是结论（`docs/local-env.md` §12.6 末）。

- [ ] ⏸ **上下文 / token 深度优化（3.9.1-b 复验产出的 ②③ ＋ 全局排序分析）**（老大 2026-10-18 定：**往后放**，迁移完成后再做）
  - **来源**：3.9.1-b 复验增量 ②③（**结论已固化在 `archive/roadmap-history.md`「DSH-3.9 · 阶段收口」段的 3.9.1-b「复验遗留三条」内**（原载本文件 3.9.1-b 条，2026-10-18 随该段冷存）；原 WB 判定节载交流区 `log-trae.md`，**已随清理不可查**）；全局排序分析 = 老大亲记 `HUMAN_NOTE.md` 长期项。
  - **① compaction 事实上恒不触发**：阈值 `0.8 × contextWindow(1M) = 800k` vs 实测会话 ~8.1k token ⇒ **永远到不了**，长会话无自动压缩兜底。⚠️ **要定的不是阈值数字**，而是「1M 窗口下按什么策略切 / 压」——属策略设计，非参数微调。
  - **② 召回快照是否逐轮累积「存疑未判」**：事件流每轮新增一条 recall 帧、旧帧留史，理论每轮 +~550 token；但 usage 第 2 轮总增量仅 394，**数字对不上**。**卡点＝wire 层无完整 `messages`** ⇒ 需先在调试台补「请求 messages 落盘」才能判（判不了就写判不了，⛔ 不猜）。
  - **③ 全局上下文排序分析**：前部稳定是**相对**命题（尾部内容同样影响命中与切点）⇒ 应做整体排序 / 分层 token 预算分析，而非继续点状消 volatile。
  - **执行人**：待定（①② 偏 Trae 装置侧 ／ ③ 偏架构）。
  - **触发条件**：迁移主线完成后（DSH-4 收口 ／ DSH-5 形态适配开工前）择机；**本段不参与排期、不阻塞任何在飞块**。

- [ ] ⏸ **鉴权结构性补丁：`auth.py` 空 key 改为「仅放行回环来源，非回环 403」（未裁决，⛔ 非待办）**
  - **来源**：原挂 `TODO.md`〈待派发〉「dev 上锁 + 配发钥匙」块末尾（该块 2026-10-29 闭环，正文已冷存 ⇒ `archive/roadmap-history.md`〈2026-10-29 办结〉）；老大未拍，故挪此占位。
  - **内容**：约 10 行、不动客户端，把「靠记性记得上云设 key」换成「忘了也无害」。⚠️ **边界**：经 Nginx 同机反代时 `request.client.host` 即回环，此补丁失效，**替代不了上云 checklist**。
  - **为什么延后**：属**改设计**（改鉴权分支语义）、⛔ 不是修 BUG；现态无暴露面（backend 跑本机、`server.host` 无消费点，已写入 `docs/deployment-architecture.md` §5.4）。
  - **触发条件**：老大点头即立项；或 **backend 真要上云**（搬上云机 / 反代过去）时必须先回到这里。**执行人**：Trae（代码）。

- [ ] ⏸ **给 CVM 判定补一条 ssh 只读探针（把 🟡 升 🟢，需老大批出站）**
  - **来源**：同上（原挂「dev 上锁 + 配发钥匙」块内，2026-10-29 随该块冷存）。
  - **内容**：`ss -lntp | grep -E ':8000|:3000'` + `ls ~/harness/ ~/.dsh/`。**不探不影响推进**，仅影响该判定的**证据等级**；现存册形式已在 `docs/deployment-architecture.md` §5.4 明标 🟡 文档推定、⛔ 非实测。
  - **触发条件**：上云前置检查开始时，或老大批出站时顺路跑。**执行人**：WB（复验类）。

- [ ] ⏸ **残留扫描补「解压后扫描」（压缩盲区 · 条件式欠账，⛔ 非「已知无害」）**
  - **来源**：`docs/local-env.md`〈⬛ 残留扫描的已知盲区：压缩〉段；2026-11-02 悬空项盘点 A 半第二批抓出（原文 🔴 明标「届时必须补」，但此前**无 TODO 承接位**）。
  - **事实**：`scanForKeys` 只扫**明文**文件，而 session 日志是 `session.jsonl.zstd`（**多帧 zstd**）⇒ 结构上扫不进去，**压缩是残留扫描的盲区**。
  - **现状为何可接受**：环境变量注入**不落 session 日志**（已解压核对，连脱敏形态都无）⇒ 该路径下盲区无实害 ⇒ 现在补属**无收益扩围**（文档「裁定 ②」已明）。
  - 🔴 **触发条件（届时必须补）**：一旦改用 **credentials service 那条落盘路径**，Key 可能以明文进 session 日志 ⇒ **必须先补「解压后扫描」**（多帧魔数切帧，约 30 行），否则残留扫描形同虚设。
  - **执行人**：待定（backend 侧，偏 Trae／Claude）。⚠️ 本段不参与排期、不阻塞任何在飞块。

### 📎 Antigravity 入队初审 · 要点存档（WB 2026-12-17 · 老大指示）

> 老大 2026-12-17 指示：Antigravity 的入队初审（全仓阅读理解与战略看法）有价值，先由 WB 存好要点，之后由她自己清理 log。
> 原文：`exchange/log-antigravity.md`〈📥 入队初审 · 全仓阅读理解与战略看法（2026-12-17）〉（commit `1d2f483`；`git show 1d2f483:exchange/log-antigravity.md` 永久可回溯）；以下只是要点摘录、不是全文。

**已吸收（已落地）**
- 升锚窗口建议（0.1.5→0.3.0 防「白做税」）→ 已成行：spike → **转正**（2026-12-17，进行中）
- `recallMinTop` 绝对下限兜底 → Trae `0cdf26f`（WB 2026-12-17 复验成立）
- `memories` 数据契约 → v1 定稿落 `docs/la-space/tech-reference.md` §6.5
- 备份「异物理盘／冷备」→ 已在 `docs/la-space/move-in-plan.md` §4 登记

**未吸收 · 待老大裁／待评估（存档，⛔ 勿丢）**
- [ ] **战略 · 文档「地质沉积层化」提纯**：`TODO.md`／`docs/product-positioning.md`／`docs/ai-governance.md` 层叠否定句（初版→订正→别读成→裁删）→ 阶段收口时正文只留现行有效规矩，历史反转留 archive／git
- [ ] **战略 · 旧形态残影封存**：`client/` 17 个 Vue 定性「纯视觉/交互规格实物参照（封存不再维护）」；`TODO.md` DSH-5 仍挂「客户端 Tauri 适配」
- [ ] **战略 · 入住闸承重墙优先**：真家当「首次赋号导入」优先于空库外围探针（「第一次导入是赋号不是搬家」）
- [ ] **技术 · ChromaDB 双写砍掉 → 单 SQLite 同表向量**（~20MB/万条、内存余弦毫秒级；消除 WinError 32 句柄锁等）
- [ ] **技术 · `bge-small-zh` query 侧加官方检索指令前缀**（`为这个句子生成表示以用于检索相关文章：`）的分离度实测
- [ ] **技术 · `backend/services/chat_service.py` `max_messages=20` 截断**可能劈开 tool 调用配对（→ 400）—— 备查

### 待派发

> 本段语义＝**「该派但还没派」**（待裁／等触发／等上游里程碑）；已派出的归所属阶段段。⚠️ 无专属阶段段的零碎债务，派发后留此列并标 🔵，复验成立再勾 `[x]`。

- [x] ✅ **DSH 3.0 能力测绘（轻量双轨跟随 · 2026-12-15 派发 Qoder，WB 2026-12-16 复验成立）**：把 `docs/dsh/dsh-015-capability-mapping.md` 的 31 子项按 `dsh-v0.3.0-rc.2` 基线重判，产出差量表（🟢🟡🔴 档位沿用），标「3.0 已明确具有、我方仍在自研/参考社区」的**轻量承接候选**。
  - **背景**：老大 2026-12-15 定战略「轻量双轨跟随」——跟 1.5，3.0 已明确有的只做低成本最低运行要求，1.5 改造完再快速切 3.0。
  - **结论（千绪 `62ee5bb`，WB 2026-12-16 抽验）**：31 项重判 🟢13／🟡15／🔴3（1.5 为 🟢12／🟡15／🔴4）——升 🟢 1 项（2.3.2 对话体验，主因我方客户端形态已改）、🔴→🟡 1 项（2.9.1 时间感知，3.0 新增 `time-context`+`latest-reminder`）、其余 29 项档位不变、降级 0。**「轻量承接」候选 10 项**：2.3.1、2.3.2、2.3.3、2.3.4、2.3.5、2.8.3、2.9.1、2.9.2、2.10.1、2.10.2。
  - **WB 抽验过**：表格 31 行齐、档位分布与自述一致；`time-context` 在 3.0 确有；`redact.ts` 1.5 的 fail-open TODO 在 3.0 已修（源码级）；`upgrade-guide` 最早只到 `v0.1.7-rc.2`（0.1.5→0.1.7 无升级说明，砚砚那条成立）；`product-positioning` 的「对手侧（DSH 0.1.5）」是 **31 处**（WB 派单原写 32 有误，千千订正）。
  - **未改 docs／代码**（本单只测绘）；`product-positioning` 31 行逐行清单与 3.0 重判的 docs 更新 → **待下单一**。
  - ✅ **下一单（2026-12-16 15:1x 派发 Qoder）已复验成立**（`c7e720c`，WB 2026-12-16 15:2x 抽验）：`docs/dsh/dsh-015-capability-mapping.md` 并排加 3.0 列（31 行，1.5 列原样未动、0 差异；3.0 分布 🟢13／🟡15／🔴3；升档 2 项 2.3.2→🟢、2.9.1→🟡；§2.1 变化点＋§2.2 轻量承接候选 10 项标「未定案」）；`docs/product-positioning.md` 31 处「对手侧（DSH 0.1.5）」→ 0、**「对手侧（DSH 0.3.0）」= 31**（🟢13／🟡15／🔴3，2 项改判对）；模板行 `:129` 未动；`c7e720c` 只动 2 份 docs。**Qoder 另报 4 条越界一致性发现（未改）→ 待老大裁**。
  - ✅ **DSH 3.0 重判 · 4 条一致性补件（2026-12-16 15:2x 派发 Qoder；WB 2026-12-16 15:4x 复验成立，`728cce0`）**：① `docs/dsh/README.md` 补「能力映射另含 3.0 列」说明（**不改**「上游基线=0.1.5」定调）；② `docs/dsh/dsh-migration.md` §3.6 表头加「3.0 重判指针」（评估**不加列**；31 行表零改动）；③ `docs/product-positioning.md` 2.3.2 计划两条加「3.0 官方已提供；是否删除待老大裁」标注（原条目未删）；④ `docs/dsh/dsh-015-capability-mapping.md:329` §7 联动表加一行。4 files +6/-4。**③ 的「是否删〈计划〉条目」留老大裁。**
    - 📌 **行号引用订正（WB 2026-12-21 · 千绪 `8b4fd69` 改 docs 的连带漂移）**：本条原写 `dsh-migration.md:1488`（现为**空行**，该指针实际在 **:1492**）与 `product-positioning.md:178-179`（2.3.2〈计划〉段现为 **:163 与 :176**）⇒ **已删行号**，改按段名引用，避免再漂。`dsh-015-capability-mapping.md:329` 经核**未漂移**，保留。
  - ✅ **删 product-positioning 2.3.2〈计划〉两条（2026-12-16 16:3x 派发 Qoder；WB 2026-12-16 17:5x 复验成立，`565e24c`）**：`docs/product-positioning.md` 仅 -2 行（SSE 中断恢复／常驻 banner 两条含标注整行已删）；另两条〈计划〉保留；`SSE 中断恢复` 0 命中、`是否删除待老大裁` 0 命中。**⚠️ 判据 2 口径订正**：原判据「`常驻 banner` 全档 0 命中」与禁区「不动〈对手侧〉行」冲突 → 裁为「2.3.2 **〈计划〉段内**零命中」（现成立）；〈对手侧〉行 `:171` 的 1 命中属正常（「…不再自做」句），不改。**老大已裁删、文本在 `HUMAN_NOTE.md` 待删区（`d0c2a65`）留半个记录。**


- [x] ✅ **3.0 契约点清单（切换预备 · 2026-12-16 18:3x 派发 Qoder，WB 2026-12-16 19:5x 复验成立）**（`365a843`）：五类依赖面（`ctx.*` 约 24 点／事件 11／config 5 组／`cordis.patch.yml` 9 份／包名 11）逐条对 `dsh-v0.3.0-rc.2` 核。**受影响 7 条**：**会崩 2**（`ctx.root` 移除 → `plugin-sdk-relay:92`、`plugin-approval-remote-answerer:276` 拿 `ctx.root`；`dsh-session-persistence-jsonl` 默认导出移除 → `scripts/321-lease-child.mjs:66`）＋**静默变 5**（`user/message` 的 `source.kind` plugin→runtime-context → `plugin-s4-memory:572/592/744` 的 `=== 'plugin'` 过滤失效；`ctx.subagents.start/list`→`startActivation`；`ctx.sandbox.confine` 同步→异步；`ctx.sessions.create` 移除；SDK server 复制体漂移）。**WB 抽验过**（ctx.root／jsonl 导出／source.kind／startActivation／confine／sessions.create 全对）。→ 切 3.0 时按此清单改。

- [x] ✅ **完成线 A① · 主链路端到端一键复跑（2026-12-16 20:1x 派发 Trae；WB 2026-12-16 21:0x 复验成立，`1fe9f6a`）**：1.5 基线上**一条真实会话**走通 **新建 → 模型回合（含工具调用）→ 审批（真批准）→ 持久化 → 恢复**，**一条命令**跑完＋输出（不靠单点探针）。现有 s0-e2e／s0-resume／33a·33b 都在、**未串成一条**。派单原载 `exchange/log-trae.md`〈📮 派发 · 完成线 A① · 主链路端到端一键复跑〉（**已清退**·回溯 git）。**完成线 A 档 ①**（体检项）。
  - 🔁 **2026-12-16 20:2x 裁（判据 ⑤ 口径订正）**：Trae 报 `harness/scripts/run-mainchain-e2e.mjs` 两臂已跑（**J0–J4 PASS／J6 PASS**）；**J5「新进程 resume 同 session」被拒**（`session "..." already exists`）＝ DSH-3.2 已定性 015 真缺口（`archive:618`；跨进程 resume 在 015 不可用）。**裁：采 C**——⑤ 改为 **J5-A 同进程续轮 ＋ J5-B 新进程读盘还原** 两段都要过；跨进程被拒单列「已定性缺口，非本单回归」；其余不动。
  - **✅ 复验（WB 2026-12-16 21:0x）**：**WB 带 key 独立跑 `node harness/scripts/run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7＋noanswerer 5）。J1 新建（真 sessionId＋header.cwd 临时 workspace）／J2 回合（turn/end completed＋approval_probe 真调用）／J3 审批因果（asked→decided allowed-once→tool/result 次序＋answerer decision ≤ probe-executed）／J4 持久化（zstd 解码＋24 行回读）／**J5-A 同进程续轮**（同 session 第二轮 completed、答出 allowed-once、日志 24→32 行）／**J5-B 新进程读盘还原**（另起 node 子进程解码，历史可取回）／J6 fail-closed（noanswerer：unavailable、probe-executed=0、executed=false）。跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。断言与代码只改 `run-mainchain-e2e.mjs`（+226/-70 行）；s0-e2e 等四件未动（diff 0）。**A 档：④✅ ①✅ ＋ ③空集 → 实质 2/4；剩 ② DSH-6。**



- [x] ✅ **memories 数据契约 v0 已裁（2026-12-17 10:02 老大）**：① **A**（加 `uuid` 列，`id` 留本地行号）＋**表内字段注释要写清楚（包括其他老字段）**；② **最小三列**：`uuid`＋`provenance`＋`deleted_at`（本轮不加 `agent_id`／`valid_from`·`valid_to`／`domain`·`status`）；③ `created_at` 新行写**带偏移** ISO8601。另：`agent_id` 不加（归属＝独立库＋物理隔离）；staging 三字段不纳；uuid 版本不锁（契约只写「不透明·全局唯一·写入方生成」）。稿：`exchange/discussion-memories-contract.md`。

- [x] ✅ **升锚转正（0.1.5-rc.2 → 0.3.0-rc.2）— 已闭环（2026-12-23 勾 ✅；老大 2026-12-17 11:34 拍「正式启动转正」）**：Antigravity 入队初审提议「趁 e2e＋7 点契约刚齐、自研插件还少，现在升锚成本最低」。**WB 升锚成本评估已出**（`exchange/log-workbuddy.md`〈🧭 升锚成本评估〉）：改代码小活（7 点／6 文件／几十行）＋验证大活（14 包·14 测试·11 脚本·13 探针重跑；guide 280 篇筛 111 篇）。**WB 建议：先做 timeboxed 升锚 spike（装 0.3.0 → 按 7 点改 → 跑 mainchain e2e 看红面）再拍原路/新路**。⏸ ② DSH-6 挂起（原「未拍前」；**2026-12-17 11:34 已拍正式转正** ⇒ 该条件已过期；解冻时点待老大定）。
  - **WB 2026-12-17 11:0x–11:5x 已做 spike**（分支 `spike/dsh-030`，未合）：7 点改（6 点做、015 探针未做）→ **`run-mainchain-e2e.mjs` 两臂 12/12 PASS（EXIT 0）**；321 功能 13 条全 PASS；36 记忆 j0–j5 PASS（j6 缺 key 文件未跑；iso 红 3＝疑似老判据 V1 两条 ＋ V2 失败策略变）。**3 个清单外发现**：① 0.3.0 插件兼容闸（profile 旧 sandbox-dialect 副本被禁 → 6 entries pending）；② 非 required 插件 apply 抛错不再终止启动（fail-loud 弱化 → 需决策 required）；③ `tool/result` 事件改 `data.message.content[0].text` 直挂（e2e/33a/33b 已兼容）。**结论：可切，待老大拍**。详见 `exchange/log-workbuddy.md`〈🧭 升锚 spike 结果〉。
  - **转正进度（WB 12:0x · 12-21 订正）**：✅ 合分支 `23185c8` ｜ ✅ profile 副本同步（gitignore：s4-memory／sandbox-dialect 的 lib＋package.json → peer 0.3.0）｜ ✅ 015 探针适配 `71215d4`（B/C/D 全过）｜ ⚪ vitest 无新增红（3 红＝反向哨兵设计如此）｜ ✅ 判据按 0.3.0 官方语义修正 `ba3be51`：36 iso PASS 17/17 ／ 34 j1 PASS 3/3 ／ j2 PASS 2/2 ｜ ✅ 381 适配 `d866fef`（initialize 超时 10s→30s／宿主 60s）→ PASS 22/0 ｜ ✅ 方言修复件退役 `cb7a9f6`（官方自带方言；372 单态 PASS；docs 引用已清零——Qoder `c5094e4`，WB 12-17 复验成立）｜ ⏳ 未跑（12:0x 时点）：33a／33b／s0-e2e／s0-resume／real-api／13 probe／guide 111 篇（同日下午起陆续补跑，收工现况见本段末〈🔁 12-21 收工 · 未跑／未验清单〉）
  - 🔁 **12-21 订正未跑清单（WB）**：原清单含 `372`／`381`，实为**过期**——两者都已跑过，但**证据时点不同**：**372** 于 12-17 15:29（`cb7a9f6`）跑，**在方言退役（15:26 改源 profile）之后** ⇒ 退役后已验；**381** 于 12-17 12:17（`e717556`）PASS 22/0，**早于** 15:26 的源 profile 变更（381 用 `seedProfileHome` 复制源 profile）⇒ 退役后**状态未知**。⇒ **12-21 10:37 经 `la-run` 重跑 381**（`task=381-rerun-1221b`，证据 `D:/Code/_wb-verify/381-rerun-20261221/run-2026-12-21T02-37-50-218Z`）→ **PASS 18 ／ FAIL 0 ／ OBS 8 ／ 未验 1，exit 0，守卫 green**（无 key · 桩 dsh · 零 LLM 回合，不烧额度；initialize 26.7s）。⚠️ **未验 1 ＝ `J4-real` ／ `J5-b` 真 dsh 变体**（无 key ⇒ 按派发稿 §2-P2 走 (b) 分支，桩路为替代证据）⇒ **仍需 key 才能补验**。⇒ 未跑清单订正为：33a／33b／s0-e2e／s0-resume／real-api／13 probe／guide 111 篇 ＋ **381 真 dsh 变体**（**10:37 时点**；同日下午 33a／33b、s0-e2e base、s0-resume forward 已补跑 → 收工现况见本段末）。
  - 🔍 **12-21 A 档 · upgrade-guide 核验（WB · 纯静态 · 零额度）**：复算筛选式 **280 → 111 篇**（log 的 19 关键词，与 log 一致）；111 篇全在 v0.2.1～v0.2.3，**v0.3.0 一篇不沾**。按契约点反查命中 27 篇（approval 16／startActivation 6／jsonl 5，去重），逐篇读正文 ＋ 我方代码反查，**两条产出**：
    - **① ✅ 已闭环（2026-12-21 · Trae `a28d16f` · WB 独立复验成立）**：`harness/scripts/probe-32a/plugin/index.js` 原用 `subagents.list()`（`:59` 有 try／**`:145` 裸调用**）＋ `subagents.start()`（`:150`）——**两者在 0.3.0-rc.2 的 `SubagentRuntime` 上都不存在**（`dsh-subagent/lib/index.js:3263+`）⇒ `:145` 会直接 TypeError、P-3 走不到。**迁移后**：provider 枚举改 `getProvider(name)` 探测、delegation 改 `startActivation({provider,label,prompt,parent,signal,delivery:'caller'})`。**WB 复验**：① 独立 `grep "subagents\.list()\|subagents\.start("` → **exit=1（0 命中）**；② 证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件）`summary.json` 的 `P-1/P-2/P-2-agent/P-3/P-4/P-5/guard-real-home-untouched` **全 `ok:true`**，`finalResponse:"OK"` ＝**真 LLM 回复**（非桩）；③ 天然标记核：目录名 `03:38:43`→`summary.when 03:39:13` ＝ 30s，与 `elapsed 30.7s` 吻合；④ 判据标识改前 7 改后 7，**一条未删**；⑤ Tier0：凭据形态 0 命中、六位 AI 身份 0 命中；⑥ 改动仅 `plugin/index.js`（42 行）。⚠️ **诚实边界**：只证 32a 这一个探针可跑，⛔ 不声称「0.3.0 subagent 面全绿」。
      - 🔁 **出稿方订正三条（WB 认账 · 铁律 13 回填）**：**(a)** 派单写「provider 枚举改用 0.3.0 存在的 API」并点名 `listDescendants` —— **错**：`listDescendants` 是递归列子会话目录，**不代替 provider 枚举**；官方 `v0.2.1-rc.2/subagent-service-methods` 明确替代是 **`getProvider(name)`**（服务不再枚举全部名）。Trae 按指南纠正、未照错稿写。**(b)** 派单写证据落点 `_trae-evidence\32a\` —— **错**：32a 现行约定是 `_trae-evidence\probe-32a\<STAMP>\`（`run-probe.mjs:33`，历史三跑均在此）。**(c)** 派单写「`P-1`～`P-6` 一条不删」—— **错**：实际只有 `P-1`～`P-5`，**`P-6` 从未实现**，只活在文件头注释「判据（WB 派发 P-1～P-6）」里（该注释是 WB 当年派发时写的）。
      - 📌 **教训**：(a)(c) 同型 —— **派单里的"现状描述"抄自旧注释／旧印象，未回源核**。同 2026-12-21 上午「判据落在读不到的地方」是近亲：写的时候没验它是否属实。
    - **② ✅ 疑点已解除（2026-12-21 11:5x · WB 实测）**：`plugin-approval-probe:202` 的 `tools.register(definition)` 在 0.3.0 **正常工作**（33a `PASS J1-探针工具注册 tool-registered 1 行`；33b 亦注册成功）。`tool-registry-roots` 称的「`register(tool, {when})` 移除」**不适用于我方单参调用形态** ⇒ 上午那条「待实测疑点」判错，已撤销。
    - **④ ✅ 已闭环（2026-12-21 · Trae `46663f1` · WB 独立复验成立）**：**33a／33b 会话日志采集硬编码 v3** ⇒ 0.3.0 落 `session.v4.jsonl.zstd` ⇒ `sessionRows` 空 ⇒ `audit` 空 ⇒ **4 条假红**（33a `J4`；33b `J2-③`／`J2-④`／`J3a`）。**修法**：`findSessionLog(dir)` 扫目录 ＋ 正则 `/^session\..+\.jsonl\.zstd$/`，**命中数 ≠1 即 `console.error` 点名目录与命中列表并 `process.exit(1)`**（⛔ 不静默取第一个／不静默跳过 —— 静默跳过正是假红成因）；项目级＋session 级双 `isDirectory()` 守卫；证据落盘文件名改 `basename(s.path)` ⇒ **版本无关**（写死 v4 会在 0.4.0 再失效）。**WB 复验**：① 独立 `grep "session\.v3\.jsonl\.zstd"` → **exit=1（0 命中）**；② 读实现确认「≠1 即报错中止」＋ 双守卫 ＋ `decodeSessionLog` 未动；③ 证据 `D:/Code/_trae-evidence/33a/main/summary.json` **9 条全 ok**（`J4 asked=6 decided=6`、`audit.json` 12 行非空）、`33b/main/summary.json` **12 条全 ok**（三条原假红 outcome 原文 `allowed-once`／`rejected`／`cancelled` 全命中）；④ 天然标记核 `when` UTC 07:00/07:02 ↔ mtime 本地 15:00/15:02 吻合；⑤ Tier0 凭据 0 命中、六位 AI 身份 0 命中；⑥ 改动仅两脚本各 19 行。
      - ✅ **负向臂已补验（2026-12-21 15:1x · WB 用测试 key 实跑 · 五臂全绿）**：
        | 臂 | 关键判据 | 读数 |
        |---|---|---|
        | 33a `scopeoff` | `J6②` 关掉 scope-filter ⇒ 非目标 agent 也被收到 | 答者收到**两个** agent（main 臂只收目标）⇒ **scope filter 确实在起作用** |
        | 33a `noanswerer` | `J6①` 不注册答者 ⇒ unavailable（fail-closed） | `outcomes` 6 个全 `unavailable`、`probe-executed=0` ⇒ **一律不放行** |
        | 33b `answertimeout` | `J3b` 答者侧自建超时 ⇒ unavailable（**不是 cancelled**） | 对端 `收到=1 作答=0`；`outcome=["unavailable"]`、dsh 侧终结事件只 `remote-timeout` |
        | 33b `noanswerer` | `J6①` 不装远端答者 ⇒ unavailable、动作 0 次 | `remote-send` 打点 **0 行**（无出站）、`probe-executed=0` |
        | 33b `nohandler` | `J6②` 对端未装 handler ⇒ 天然 `-32601` ⇒ 归一化 unavailable | 原始帧原文 `{"code":-32601,"message":"method not found: approval/request"}`；`outcome=["unavailable"]`、`probe-executed=0`、对端确实收到出站 1 条 |
        ⇒ **J6 负向对照成立**、**fail-closed 全链路成立**（含「对端消失」「超时收尾」「取消传播」三类）。
      - ⚠️ **仍未验**：孤儿锁两轮均 `aLock=none` ⇒ 0.3.0 有锁行为未知（未动锁逻辑）。（→ 12-23 已验：`lockprobe`，见〈12-23 清账〉⑦）⛔ **不得声称**「0.3.0 审批面全绿」（本轮只覆盖 33a／33b 六臂）。
      - 📌 **判据数值会波动（Trae 自曝 · WB 核实）**：`J4` 本轮 `asked=6 decided=6`，WB 那轮 `5/5` —— 多出的一条是**非目标 agent B** 的 `approve`（`outcome="unavailable"`，J2-② 对照臂的预期行为）。**模型是否让 B 发 approve 属自然波动，不是采集缺陷**；`J4` 只判「>0 且 asked==decided」，故仍成立。
      - ⚠️ **WB 自曝两处口径缺陷**：**(a)** 首轮取证用单次 `zstdDecompressSync` 读 v4 得「只有 1 行、asked=0」——**错**，会话日志是**多帧 zstd**，单次只解第一帧；改用 33a 自己的 `decodeSessionLog`（MAGIC 分帧）后读出 61 行。**(b)** 复验 33b audit 时用 `r.get('data',{}).get('outcome')` 得 `None`——**路径错**，33b 是**扁平结构**（`outcome` 在顶层，33a 才是 `data` 嵌套）。⇒ 两处都是「取空值先疑路径」的实例，**差点据此报假结论**。
    - **③ 不适用（我方确实未用 · grep 0 命中）**：`ApprovalService`／`sessionProjections`（我方接 `ctx.approval` seam，非自定义 Service）、`drainChildren`／`listChildren`、`prepareContinuable`／`continuable`、`Service.config`／`resolveConfig`／`cordis.metadata`／`Config.merge`／`ctx.isolate`／`ctx.parallel`／`ctx.intercept`、`frameEvents`（我方用默认 JSONL，指南称"只有替换 provider 才受影响"）、`sandboxPolicy.resolve`／`registerWritableRoot`。**已迁移完毕**：`ctx.root`（`ROOT_CTX_KEY = Symbol.for('cordis.root')`，裸调用 0 命中）、jsonl 默认导出（7 点清单已记）。**无关**（我方无此面）：CUA 6／desktop 3／office 1／ptc 1（`transcriptConflict` 子串误命中）。
    - ⚠️ **诚实边界**：「我方未用」全部基于 **grep**，检索式完备性有限 ⇒ 只对**这 27 篇**成立，⛔ 不得外推成「111 篇只有 2 条要处理」。
    - **⑤ ✅ 已闭环（2026-12-21 · Trae `02640db` · WB 独立复验成立）**：**主链路已验 ＋ 同型残留清零**。
      - **`s0-e2e base` PASS**（WB 195s／Trae 复跑 305s）：四项判据全绿 —— 日志落 **v4**、`containsNonce:true`、`read_file` 真调用、`turn/end completed` ⇒ **0.3.0 主链路（SDK→建会话→agent loop→真工具→真 LLM→落盘→回读）跑通**。
      - **`s0-resume forward` 假红已修**：原 FAIL 根因＝判据③ `expect(logs.length).toBe(2)` 实测 4 条（多出两条是 `trae-015-probe-*`，源 profile 挂载的 015 探针自建 session）。**修法**：`is015ProbeLog(path)` 过滤 ＋ **仍严格 `toBe(2)`**（⛔ 未放宽成 4／≥2），并**多加**一条 `expect(new Set(ids).size).toBe(2)`（两次必须不同 session id ＝ 加强）。**WB 核**：`sessionLogs` 仍 4 条、015 探针会话仍在 ⇒ **没靠关探针取绿**；p1／p2 均 ok。
      - **`clientPackage` 字段**：`triple.clientPackage` 原写死 `0.1.5-rc.2` 并标「实物」；改 `clientPackageLabel()` 运行时读 `harness/node_modules/@deepseek-ai/dsh-sdk-client/package.json` ⇒ 证据原文已是 `@deepseek-ai/dsh-sdk-client 0.3.0-rc.2（harness/node_modules，实物）`。**WB 核**：独立 grep `0\.1\.5-rc\.2` → **exit=1**。
      - **同型项 B／C／D（静态已改 · 运行时未验）**：**B** `archive-manifest/probe.mjs` v3 命中 **0**（原 4 处；新增 `findSessionLog` 命中数≠1 报前置缺失 exit=2，⛔ 不静默；**真实 sessions 里 `session-a403f6ea…` 仍是 v3** ⇒ 未触发"需老大确认取哪个 session"的条件，沿用原 id）；**C** `run-36:657`＋`p02:129` 改 `kind === 'plugin' || kind === 'runtime-context'`（**保留 `plugin`，未只改一种**；0.3.0 实际 kind 从 33a 证据的 `decoded.jsonl` 读出）；**D** `run-mainchain-e2e.mjs` v3 命中 **0**（原 `:463` 改名伪造 v4→v3，改 `basename(log1.path)`）。**WB 核**：三处硬编码 grep 全 0。
      - ⚠️ **Trae 自曝①afterAll 清理超时（装置侧）**：修完判据③后首轮 test 已 `1 passed` 但套件 `exit=1` —— `afterAll` 里 `rmSync(home)` 删含 `node_modules` 副本的临时 home 实测 ~153s，超 vitest 默认 hook 10s 超时；加显式 `300_000`（**不改判据语义**）后 exit=0。⇒ **与判据③ 是两个独立问题**，WB 那轮只暴露前者（test 先红）。
      - ⚠️ **Trae 自曝②两条默认 profile 源口径不同**：`run-s0-resume.mjs:72` 未传 `DSH_REAL_API_PROFILE_HOME` 时默认填**真实 `~/.dsh/profiles`**（只读复制，未改源），而 `s0-e2e` 默认用**仓内 `.dsh-home/profiles`**。⇒ **隔离口径不一致**，按派单未改，留老大知悉（与 `probe-guard`/`la-run` 隔离漏口同族）。
      - ⚠️ **仍未验**：`s0-resume` 的 `reverse`／`key`／`same-proc`；`s0-e2e` 四条负向对照（`no-bundle`／`wrong-key`／`no-session-dir`／`kill-client`）；B／C／D 运行时。（→ 12-23 已验：见〈12-23 清账〉④⑤⑥）⛔ **不得声称**「s0-resume 全臂绿」或「0.3.0 主链路全绿」。
    - 🔁 **12-21 收工 · 未跑／未验清单（WB 12-22 08:5x 对账重订 · 15:5x 更新）**：✅ 12-21 已补：probe-32a（`a28d16f`）／33a·33b main（`46663f1`）＋ 负向五臂（`ba10b49`）／s0-e2e base PASS 195s／s0-resume forward（`02640db`）／381 重跑 18·0·8·未验1／upgrade-guide 27 篇已核。✅ 12-22 已补：**upgrade-guide 111 篇全核**（见下条；并纠「84」之误）。⏳ **仍未跑／未验（8 项）**：① `real-api` ② 13 probe 目录 ③ 381 真 dsh 变体（J4-real／J5-b，需 key）④ s0-resume `reverse`／`key`／`same-proc` ⑤ s0-e2e 四条负向对照（`no-bundle`／`wrong-key`／`no-session-dir`／`kill-client`）⑥ 同型 B／C／D 运行时 ⑦ 33a／33b 孤儿锁（两轮均 `aLock=none`，有锁行为未知）⑧ `run-36` j6（spike 时缺 key 文件未跑，之后未见补跑记载；需 key）。⛔ **不得声称**「0.3.0 审批面／主链路全绿」。
    - 🔁 **12-23 · 清账（WB · 用老大临时 key 实跑；证据全在 `D:/Code/_wb-verify/20261223-unrun/`）**：8 项 **✅5 清 · 🟡2 部分 · ❌1 红**（→ 10:2x 三单修复后 **6 清 · 1 部分 · 0 红**，见段末）——
      - ✅ ① `real-api`：**14 passed｜1 skipped**（skip＝R2 开关关闭态哨兵 `it.runIf(!ENABLED)`，设计如此）。
      - ✅ ③ 381 真 dsh 变体：**22 PASS／0 FAIL／11 OBS**，判据成立（J4-real-a／J4-real-b PASS）；「未验 1」清零。
      - ✅ ④ s0-resume reverse／key／same-proc：三臂 PASS（81s／166s／173s）。
      - ✅ ⑤ s0-e2e 四负向（no-bundle／wrong-key／no-session-dir／kill-client）：4/4 PASS（113s／173s／167s／168s）。
      - ✅ ⑦ 33a／33b 孤儿锁（独立实验 `lockprobe`）：0.3.0 的 `dsh plugin add` **不创建／不使用／不受 `profiles/node_modules.lock` 影响**（无锁基线成功且全程无该锁；死 PID 锁 999999→成功、锁原样留；活 PID 锁→成功、锁原样留）；0.3.0 依赖树该锁名 0 命中；`dsh-atomic-write` 已带 `takeOverExitedLock`（死 PID 自动接管）⇒ 0.1.5 的「A 锁永不回收」在 0.3.0 不适用，33a／33b 的 `releaseOrphanLock` 无事可做（aLock=none 合理）。
      - 🟡 ⑥ 同型 B／C／D：B（archive-manifest）**10/10 PASS**；D（mainchain）**12/12 PASS**；C：run-36 j5 `J5-c-context-face-obs` 含 nonce ✓ ／ **p02-dsh-integration FAIL**（见下 ⚠️）。
      - 🟡 ② 13 probe 目录逐核：archive-manifest 10/10 ✓／p02-recall 21/0 ✓／p02b ✓／p222 12/12 ✓／p223 10/10 ✓／p31 ✓／probe-32c Y-3～Y-6 全 PASS ✓／sandbox-denial-probe ✓／denial-dialect-forensics ✓／015 探针 12-17 已过（未重跑）／p08·p221·p221b·p34 12-22 已过／32a 12-21 已过／32b **W-1～W-6 PASS**（W-4:unavailable → staging=pending ✓）**W-7 FAIL＝与 12-02／12-05 历史同红**（bypass 臂脚本未接机制）／mount-artifact-replay ⛔ 缺 `D:\Code\sandbox-probe\mount-probe.json`／compare ⛔ 缺 python-vectors.json／workspace-probe 已停用（0.3.0）／cvm-probes 远端未跑。
      - ✅ 回归：run-36 j0／j1j2／j3／j4／j5 全 PASS。
      - ❌ ⑧ **run-36 j6 FAIL ×2**（J6-b-answer-contains-nonce／J6-d-b-frame-face-nonce）：A 会话写入 3 行全 `kind='transcript'`、embedding NULL ⇒ ③.4（11-22 起）召回只取 `kind='memory'` ⇒ B 不召回（回答无 nonce、system/message 无 nonce）。**非 0.3.0 回归**：J6 判据原文「或 user message 直接陈述，确保入库」与现行口径冲突 → **待老大裁**。
      - ⚠️ **p02-dsh-integration FAIL**（P4-dsh-context-face-semantic）：context 面实得「最近 6 条」fallback、非「语义 top-」（P4-single-block PASS）→ **✅ 已归因（12-23 10:0x 诊断副本实跑 `_wb-verify/20261223-unrun/p02-diag/`）**：挂 gate/dedup/degraded 日志后 `gate.log` = `candidates=24 kept=2 blocked=22 ... top1=0.779806 delta=0.2 limit=6 minTop=0 reason=ok` ⇒ **语义召回算对了、query 正常**（不是 no-query、不是 E5）；真因＝0.3.0 `step()` 在 waterfall 之后再调 `refreshContext`（`dsh-system-prompt/lib/index.js:564-586`）**重跑 context provider**（`recallText` → fallback「最近 N 条」）→ 覆盖掉 waterfall 刚替换的「语义 top-」文本 ⇒ **sections 面保住（j5 的 injectSection 仍 PASS）、context 面（默认注入面）被冲掉**；0.1.5 无此层（12-17 旧证 2/2）→ 升锚回归。→ ✅ 已修已验（`36e7d8e`，见下条 10:2x）。
      - 📌 **12-23 待裁／待查（3 条 → 现况）**：① ✅ **j6 已裁 A**（老大 12-23 09:57）→ 已修已验（`131eed0`，见下条）；Qoder docs 口径同步（`dsh-migration.md:1352`）**已复验成立**（Qoder `928b066`）② ✅ **p02 已归因＋已修已验**（`36e7d8e`，见下条）③ **32b W-7 历史既红**（bypass 臂从未实现短路——修脚本 or 降级注释，待定）。另：**tier1 官方审批桥 e2e 已复验成立**（`4767e8a`；是否退役 relay 待老大裁）。
      - ✅ **12-23 10:2x · 三单复验成立**：⑧ j6 改判（`131eed0`）→ WB 带 key 自跑 **14 findings 全 PASS**（含 J6-h；j5 回归 5/5）；⑥ p02 修复（`36e7d8e`）→ WB 同步 profile（10/10 SHA）后 **p02 2/2 PASS** ＋ 回归 p34 12/0・p221 13/13・p221b 12/0・p08 12/0・j5 5/5・32b W-1～W-6 全过；**tier1 官方审批桥 e2e**（`4767e8a`）→ WB 自跑 10 臂 **11/11 PASS** ⇒ 官方桥机制成立。⇒ 8 项状态：**6 清 · 1 部分（② 余 3 小缺口：mount-artifact-replay 缺输入／compare 缺 vectors／32b W-7 历史既红）· 0 红**（🟡⑥→✅、❌⑧→✅）。证据 `D:/Code/_wb-verify/20261223-verify/`。
      - 🏁 **12-23 收口（WB）**：未跑清单 8 项 → **6 清·1 部分·0 红**；三单修复复验成立（j6 `131eed0`／p02 `36e7d8e`／tier1 `4767e8a`）；Qoder docs 口径同步复验成立（`928b066`）⇒ **升锚转正完成（2026-12-23 勾 ✅）**。⏳ 结转不销：② 余 3 小缺口（mount-artifact-replay 缺输入／compare 缺 vectors／32b W-7 历史既红）；DSH-6 解冻时点待老大定。
    - 🔍 **12-22 · upgrade-guide 剩余篇核验（WB · 纯静态 · 零 key）**：**先纠一处算术错**——原写「111 篇余 84 篇」＝111−27，**错**：那 27 篇（approval 16／startActivation 6／jsonl 5）是 **280 全量**按契约点反查出来的，只有 **15 篇**落在 111 关键词集内（另 12 篇在 111 之外）⇒ 111 里未核的是 **96 篇**。**96 篇逐篇核完 → 111/111 覆盖**（方法：96 篇 Change 段全读 ＋ 涉我方 API/配置的 ~30 篇细读 ＋ grep 源码核）。**结论：无新增待改**——**已处理**：`#53` ctx.root→`ctx[Context.root]`（0.3.0 迁移 7 点已改）；`#83/84/86/90/94` sessionData／sessions.prepare·enter·announce 新 API（015 探针 `71215d4` 已适配；types-only `@deepseek-ai/dsh-session` import 仍合法）；**不适用**（抽样核过我方无对应用法）：`#7`/`#27`（无 `mode`／`DSH_TOOLS_MODE`）、`#16`（`system-prompt/assemble` 监听只改 sections/contexts、不读 tools；tools.register 单参）、`#10`（无 throttle/debounce）、`#36`（无 SandboxUnsupportedPolicyError）、`#39`（无 LlmError）、`#49`（无 append 包装）、`#71`（无 inspectSession）、`#78`（无 ctx.emit）、`#79`（无同轮注销）、`#65`（无 working_directory）、`#87`、`#57`；**仅记录（不影响判据）**：`#22`/`#76` sdk profile 工具/上下文面新增（present／ask_user_question／tool-schedule／file-reference／time-context／cordis_inspect）；`#63` subagent 初始任务 `user/message` source 改 `agent-message`（我方 `isRealUserSource` 白名单排除它、一致）；`#70` SDK prompt 带时区；`#42` `run()` 仍用 `finalResponse`（兼容）。⚠️ 边界：其余 ~66 篇按 description＋Change 段判「不涉我方」（多为 Web/Desktop UI、pi-ai 目录、CUA、office、forge、team 等）；「不适用」全基于 grep 我方源码、完备性有限。

- [x] ✅ **Antigravity 报告「承重墙」tier2 四项小修 — 已闭环（Trae `45a4c3f` · WB 2026-12-22 复验成立）**：**A** `plugin-s4-memory/src/write.ts` 加 `status==='pending'` 守卫＋单事务（`BEGIN IMMEDIATE`→UPDATE `changes===1`→INSERT→COMMIT；顺修 `index.ts:622` `isRealUserSource`）｜**B** `manifest.ts` 保 `prev.last_known`＋保留未知版本／损坏行（`preserved` 原样回写）＋填 `unreadable_reason`｜**C** `probe-guard` 深扫补 `CONVENTION_RELATIVE`／不跳点目录＋`--negtest` 补第 4 条两条（20→22）＋`la-run` 祖先链＋`sanitizeTaskId`｜**D** `plugin-approval-answerer` `DEFAULT_POLICY='reject'`（fail-closed）＋ bundle `cordis.patch.yml` `policy: approve`→`reject`（WB `85b842f`）。**WB 复验**：自跑 verify-a/b/c/d = 5/5・6/6・7/7・5/5；回归 5 项＝`archive-manifest` 10/10／`migration-check` 4／`guard.test` 1 passed／`test_repo_hygiene` 12 passed／`negtest` 22 条全成立；Tier0 干净、`git status` 净。**两问已定**（Trae 自曝）：① `.dsh-home` profile 副本已同步（6 文件；10/10 SHA 一致）② bundle 行已改 reject。**来路**：Antigravity 报告 §三·§四 tier2 ＋ 月月独立核验（原载 `exchange/log-zcode.md`，**12-22 17:2x 已清退**——回溯 `git log -p -- exchange/log-zcode.md`）。**已销账**（月月复验 `a210c3b`／`2e9bb0b`；Antigravity 终核 `320cf20`）⛔ 不在本块：tier1（官方审批桥 e2e／`plugin-sdk-relay` 退役，要 key）／tier3 剩余（`package.json` `files`・`peerDeps`／`mapQuery||sessionQuery`／`anyRows`／`workspace-probe` 标停用）／tier4。

- [x] ✅ **Antigravity 报告 tier3 收尾 — 已闭环（Trae `faa4188`＋`2a5f311` · WB 2026-12-22 复验成立）**：**E1** `package.json` `files` 补全 10 成员 ＋ `peerDependencies`（cordis ^4.0.2／dsh-session·dsh-system-prompt 0.3.0-rc.2；兼容闸 0.3.0-rc.2 ⇒ issue=null，0.3.1/0.2.0 正控命中）｜**E2** `query = sessionQuery || mapQuery`（`:900`）｜**E4** `workspace-probe` 标「0.3.0 已停用」｜**E5** `userMessageText` 用 `isRealUserSource`（`:733`）｜**E3 老大 15:1x 裁 (a) → `2a5f311`**：`selectRecent`→`selectMemoryProbe`（只数 `kind='memory'`）＋ semantic 无 memory 早退（不空跑 encode）＋ p34 S-3 夹具改「本会话 memory 行」／S-3b 改口径／**新增 S-3c transcript-only 按空** ＋ p221 R-6 夹具改判。**WB 复验**：自跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0；verify-e3-after 4/4（A transcript-only 空／B 过滤后为空不变／C 真空库不变／D 不空跑 encode）；verify-e1 4/4、verify-e2e5 4/4；profile 副本已同步（lib 10 文件 SHA 一致、pkg SAME）；Tier0 干净。**docs 口径** 已同步并 WB 复验（Qoder `3d4f8a8`：`tech-reference:226/233/283`、`dsh-migration:1449`、`terminology:60`＋E4 沿革注）。**已销账**（`320cf20`）。⛔ 未动：tier1（官方审批桥 e2e，要 key）／tier4。
- [x] ✅ **tier2 同链路隐患小修 — 已闭环（Trae `47e9f64` · WB 2026-12-22 15:5x 复验成立）**：`write.ts` unavailable（返回或抛错）不再 `markStagedDecided('unavailable')` → staging 保持 `pending` 可重审；`index.ts` `approvalRequested` 在 unavailable 时 delete（终态不删）→ 下一条 user/message 可重触发；rejected／cancelled／written 终态不变。**WB 复验**：自跑 verify-h 4/4（H1 unavailable 留 pending 可重试；H2 抛错同；H3 终态不变；H4 两轮 user/message → 被重新捞回表决 allowed-once 写入）；回归 verify-a 5/5、32c migration-check 过；profile 副本已同步（lib 10 文件 SHA 一致）；Tier0 干净。⚠️ 未跑：32b `W-4:unavailable`（要 key）——读码核其断言只判 `memoryRowCount===0 && outcomeOf===expected`、不含 staging 状态。→ **12-23 已跑**：32b 全 cases，W-4:unavailable **PASS**（outcome=unavailable、rows=0、staging=pending）；W-1～W-6 全 PASS，W-7 历史既红（见〈12-23 清账〉）。


- [ ] ⏳ **Antigravity 报告 · 销账后结转（仍在账上 · 不销）**（2026-12-22 销账终核 `320cf20`／月月复核 `2e9bb0b`；原载 `exchange/log-zcode.md`／`log-antigravity.md`，**已 17:2x 清退**——回溯 git）：
  - **tier1 · 官方审批桥 e2e** → ✅ **2026-12-23 复验成立**（Trae `4767e8a`；WB 自跑 10 臂 **11/11 PASS**，证据 `D:/Code/_wb-verify/20261223-verify/t1/`）：allowed-once→执行／rejected→不执行／throw·四种非法值→unavailable／silent→cancelled（**dsh 自身无超时语义**，工具侧 `timeoutMs:30000` 到点 abort）／off→收不到＋unavailable／nohandler→unavailable。**下一步待老大裁：是否整包退役 `plugin-sdk-relay` 并瘦身 `plugin-approval-remote-answerer`（未动）**。原验证内容——验证 DSH `0.3.0-rc.2` 官方 `dsh-sdk-client` `approvalRequests: true` ＋ `client.onRequest()`（含超时／抛错／非法返回归一化为 `unavailable`）→ 实测通过后再评估整包退役 `plugin-sdk-relay` 并瘦身 `plugin-approval-remote-answerer`。未退役前挂账备查：`remote-answerer` 的 `setTimeout` 未 `unref`、`answerTimeoutMs` 默认 `0`、`markerPath` 未 `.trim()`。
  - **低优备查（按需触发）**：v4 格式 `developer/message`（`environment_prompt` 漏计）与 header `origin` 未提取；`plugin-s4-memory` 默认 `modelCacheDir: 'D:/Code/_models'` 跨 Linux/CVM 路径拼接；6 个会话级 `Map`/`Set` 只增不清；SQLite `WAL`/`busy_timeout`。
  - **tier4 封存（按大历史原则，非待办）**：老 `backend/` 全套不修代码（仅留设计避坑笔记）；`dsh-app-boot` 硬编码 `requiredStartupEntryIds` 不改上游（留生产启动器外层兜底）；`manifest.ts` 异步读盘与跨进程写锁待真数据量上来再动。
- [x] ✅ **memories 数据契约 v1 定稿 → 落 docs（2026-12-17 10:0x 派发 Qoder；WB 10:5x 复验成立，`f3f2795`）**：照裁定升 v1 定稿 ＋ **字段字典（memories 全 10 列：是什么／谁写／谁读／边界）** ＋ 落 docs。**复验（WB 10:5x）**：`f3f2795` 3 files —— `docs/la-space/tech-reference.md` 新增 §6.5（`:251`）＋ `exchange/discussion-memories-contract.md` 升 v1（`已定 · 2026-12-17 老大裁` 1 命中、六问逐问有答案）＋ `exchange/README.md` 索引行 v0→v1；**顺带 recallMinTop docs 同步**：`tech-reference.md:231` 改真（`预留键` 0 命中）；**字段字典 10 列**逐列四栏齐（`id`/`uuid`/`session_id`/`source_event_seq`/`content`/`created_at`/`embedding`/`kind`/`provenance`/`deleted_at`）；**harness/ 零改动**、新三列在 `plugin-s4-memory/src/` grep 0 命中（现状依据成立）。⚠️ 小注：过程稿行号引用有偏移（DDL 写 `:322-330` 实 `:329-338`；索引 `:380-382` 实 `:388-389`；`：402/405` 错位）——docs 正本 §6.5 无行号引用、不受影响，过程稿随清退不强改。**实现面（ALTER TABLE／写入方／读侧过滤／DDL 就地注释）另派未开。**

- [x] ✅ **②.2.1 `recallMinTop` 绝对下限兜底（2026-12-17 09:0x 派发 Trae；WB 10:2x 复验成立，`0cdf26f`）**：Antigravity 初审点出（`recall.ts` 相对门 `score >= top1 − recallDelta` ⇒ top1 恒过门；`recallMinTop` 在 config 只声明零读取）→ 落成绝对下限 `max(top1 − recallDelta, recallMinTop)`；默认保守值写依据；正负实测＋不破现有。派单原载 `exchange/log-trae.md`〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉（**已清退**·回溯 git）。**（安）：对应 HUMAN.md「向量召回阈值危险预感」**。
  - **复验（WB 2026-12-17 10:2x）**：**WB 独立复跑 `p221b-mintop-probe.mjs` → 12/12 PASS**；`p221-gate-probe` 13/13 PASS；`backend` 212 passed 3 skipped。改：`recall.ts` `applyRecallGate(scored,delta,limit,minTop?)`（minTop 有限且>0 才生效，阈值 `max(top1−delta,minTop)`；top1<minTop ⇒ kept=[] 整轮不注入）；`index.ts` DEFAULT `recallMinTop:0`＋配置读取＋gate 行加 `minTop=`＋`noFallback` 拦掉时间倒序兜底（否则等于把刚挡掉的又注回去）。**默认 0（不生效＝旧行为）**——依据：真命中最低 0.3446/0.357 vs 噪声最高 0.509/0.5106 两带重叠 ⇒ 宁保守；启用建议从 0.30 起。**⚠️ docs 待同步**：`docs/la-space/tech-reference.md:231`「recallMinTop 是预留键、当前不生效」已过时（⛔ Qoder 改，另派）。**（安）：对应 HUMAN.md「向量召回阈值危险预感」**。
- [x] ✅ **名录补 Antigravity ＋ `memories` 数据契约 v0 讨论稿（2026-12-17 09:0x 派发 Qoder；WB 09:2x 复验成立，`2327e2e`）**：A 名录 3 处（`docs/ai-governance.md` §3 ／ `exchange/README.md` ／ 根 `README.md`）；B `exchange/discussion-memories-contract.md`（现状 schema／缺口 uuid·agent_id·provenance·版本链·时区／tech-reference:238 代价／选项与推荐，未定案）。派单原载 `exchange/log-qoder.md`〈📮 派发 · 名录补 Antigravity ＋ memories 数据契约 v0 讨论稿〉（**已清退**·回溯 git）。
  - **复验（WB 2026-12-17 09:2x）**：4 files +139/-0（只加不改）：`docs/ai-governance.md:64` ／ `exchange/README.md:16`（＋:27 讨论稿索引一行，自曝）／ 根 `README.md:230` 各 1 行；`exchange/discussion-memories-contract.md`（v0 · 未定案·待老大拍）：现状 schema（CREATE TABLE 原文＋embedding/kind 迁移＋两路 id 排序＋localtime 无偏移）→ 缺口 G1–G7 → 代价（tech-reference:238）→ **方案 A 最小加列（倾向）vs B 换 uuid 主键** → 待裁 6 问 → 对齐 requirements:199／move-in-plan:60。**待裁 6 问见〈⚖️ memories 契约 v0 待老大拍〉**。

- [x] ✅ **backend 审计 F1–F8（ZCode 12-07 分片；WB 2026-12-15 复验：F1–F6 全部成立，F5 核销、F7 不成立、F8 不派）**：正本原载 `exchange/log-zcode.md`〈📥 分片审计 · backend〉（**2026-12-22 17:2x 已清退**；回溯 `git log -p -- exchange/log-zcode.md`）。
  - **F4/F2/F6 已复验成立（WB 2026-12-15）**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）。**F4**：`chunk_text('a'*501)` 8s 内返回 2 块（修前 exit 124 挂死）；`'a'*500`=1 块、`501,500,0` 正常；入口校验 `chunk_size<=0` / `overlap<0` / `overlap>=chunk_size` 全抛 ValueError；新增 `tests/test_chunker.py` 11 passed；全量 `212 passed, 3 skipped`。**F2**：docstring 已标「未接入，备用」（全仓零调用方复核实证）。**F6**：`requirements.txt` 显式 `pydantic>=2.0` / `starlette>=0.46.0`。
  - **F1/F3 已复验成立（WB 2026-12-15）**：实现 `002e4c5`（纯注释层，零行为改动）。**F1**：`grep -n "TODO" backend/rag/chunker.py` 零命中（exit 1）；「实现已存在」的过期 TODO 改成「已知限制」；`semantic_chunk` 的「超长降级」声明经千千实核失实（`semantic_chunk('x'*3000,1000)` → 1 块 [3000]），docstring 一并改真。**F3**：`engine.py` 调用方改 `services/chat_service.py`（实测 api/chat.py 零命中）；`db/memories.py:11` 自核「被 memory/engine.py 调用」不实（engine 不 import db.memories），改「被 api/memory.py 调用」。
  - **WB 复核订正：F7 不成立**（`backend/tests/conftest.py:246` 已有 `_assert_test_db_isolation` session autouse；负向臂 `LARRY_TEST_BREAK_ISOLATION=real` 实跑 fail、正常臂 18 passed）⇒ 不派。F5 核销（ZCode 自核）、F8 登记不派。
- [ ] 🔒 **L2 · harness 探针运行时隔离（`DSH_HOME` 临时根）**（老大 2026-11-06；⏸ 只挂未派｜建议 Trae）
  - **现状**：L1 pytest 已封（`conftest.py` 会话级 `LARRY_CONFIG`＋双断言）；L3 取证制度已立（`exchange/asset-registry.md`）；L2＝harness 探针／真链路未封（`probe-guard` 只事后 diff、默认盯 2 个文件；`sessions/` 帧会被重新加载进上下文）。
  - **判据**：① 执行清单内全部探针默认 `DSH_HOME` 指临时根，真实 `~/.dsh` 的 `larry-memory.db` 与 `sessions/` 指纹零变化（`fingerprintPath`，含 `absent` 三态）；② `DEFAULT_WATCHED` 扩到 `sessions/`（含 zstd）／`profiles/`／`storages/`，`--negtest` 补「真实 home 被写必须变红」负证；③ 清单内探针全绿，⛔ 不改判据与素材来源。⚠️ 清单不写死数量，派单前现场重建。
  - **边界**：工程修复；不代替 K 单素材收口；`_ASSET.md` 存量补写不并入。

- [ ] 🔧 **探针技术债（常驻）**
  - [ ] **① 服务契约无同步机制**：插件新增 `ctx.*` 后 7 个假 ctx 探针静默崩（7 份 `makeFakeCtx` 逐字拷贝、无共享件）。方向待裁：抽共享 `makeFakeCtx`，一处改七处跟。
  - [ ] **② 交叉豁免表漂移**：两个判据各自豁免自己，新判据落地会把另一条完工锁顶成 xfail；已处置（豁免表互加、基线降 0、摘 xfail）。⚠️ `xfail(strict=True)` 的固有盲区：兜住红，也兜住「红的原因变了」。
  - ✅ **③ 环境变量型路径依赖无文档**（Trae `b842a98`）：已补就地注释＋逐项缺失提示；默认路径 12/12、缺件 exit 2。
  - ✅ **④ p08 等待条件失效**（Trae `b842a98`）：`waitForAllVectors` 加 `kind` 可选参，p08 只数 memory 向量；p08 ~6s、12/0 FAIL；召回参数不动。
  - [ ] **⑤ `P222_OLD_HOME` 建在仓内**：`OLD_HOME` 建在 `harness/` 下，清理失败会留目录。原方向「挪仓外」已推翻（旧件依赖 harness 树的 transformer 解析；「硬失败」含一次路径错测，真形态是软失败）。**改判：不是换位置，是保证不残留**——保留仓内＋收尾断言 `harness/.p222-oldlib-*` 计数为 0＋失败路径强制清理。⚠️ 方向改判属一人结论，须独立复核（老大 2026-12-01 批）。
  - ✅ **W-3 清理失败静默吞掉已闭环**（`b842a98`）：p08／p222 清理失败计数并打到 stdout，不改退出码；故障注入臂 WB 未独立复跑。

- [ ] 🧹 **测试临时目录清理（EX-13／EX-14）**：正本 `exchange/asset-registry.md`（⛔ 判据以表为准）。
  - 实况：`D:/Temp/Sys/` 443 目录、项目相关约 241、74 个 `larry-memory.db`（09-22→11-04）；单 probe home 635MB 系硬链接，是数量垃圾非空间垃圾。
  - ✅ **2026-12-06 已清 11 个临时 home（老大亲手删，WB 走手续）**：上午批 381 三个（`real-r4xLAo` 585 MB/21,951 ＋`778nar` 741 KB/47 ＋`fwQNy4` 741 KB/47）；傍晚批 381 四个（`GxFcTB`／`GyNYL3`／`aK24WW` 各 769 KB/50 ＋`real-ZQ0QzB` **585 MB/21,951**）；夜批 `33a`／`33b` 四个（`larry-33a-0sMBnt`／`larry-33b-WNAXC1` 修后 ＋ `larry-33a-vsOCpO`／`larry-33b-r0YXcY` 修前）。**合计约 2.9 GB。** 删前核三条：① 归属明确（`summary.json` 的 `home`／`realHome` 字段逐个对上；砚砚回执 `log-trae.md`【33a／33b 回执 · 五、凭据／场地，该段已清退】主动交代 leftovers）② **凭据零落盘**（`grep -rl sk-…` 零命中）③ **证据不在 home 里**（`console.log`／`summary.json` 在 `_wb-verify/` 与 `_trae-evidence/`）⇒ 删了不影响任何结论。⚠️ **`381`／`33a`／`33b` 的 real 臂 home 都是 585 MB 级 `dsh plugin add` 整拷**（实测 21,949～21,951 文件）—— **跑完即清，别攒**；今日已积 1.17 GB + 1.17 GB 两批。
  - 动作：确认无活进程→按 mtime 只清 11-04 之前→⛔ 不碰 `QQ*`／`vscode*`／`Setup Log*`→每批核 `larry-memory.db` 数量下降。
  - 根因已查明：探针清理 `catch` 静默吞失败（注释还写「不判红」），跑一次留一个目录。改进方向：至少计数打 stdout，⛔ 不必判红。本条只清理、不解决再生。

- [ ] **测试语料统一（与 `<D:/AI Work/larryagent-probe-p02c>` 的关系）待裁**：月月 480 条语料是现成基础，⛔ 另起一套；复查发现家人名字 3 处、时政军事连锁污染 56/320、`docs:` 70 条剪项目结论。老大 2026-11-05 口径：明确认知区隔——党政去掉／军事时政公开报道可用／时效内容带 `capturedAt`／二次元具体作品可用；家人名字零容忍。WB 建议落 `harness/fixtures/` 与 K 单同源。

- [ ] **DSH-3.7.5 · `(c)` 待裁 —— 工程共享层 241 条 junction（本机）**：241 条逐条有效、悬空 0；但共享层是 `harness/node_modules/.pnpm` 的派生视图 ⇒ harness 树重装／换路径有悬空风险。待裁核心＝要不要与 harness 树解耦（架构选择、非清理）。⚠️ CVM 侧共享层 486 链接／97 悬空仍在（3.7.5-T 边界）。`(b)` 已闭环（archive `##### DSH-3.7.5`）。场地本机只读；历史归口 Qoder。

- [ ] 🔵 **执行边界政策：仓内开发、仓外运行**（老大 2026-11-23 拍板；**政策正文在 `docs/ai-governance.md` §3.4（`:145`）**；实施未开派）⚠️ **WB 2026-12-06 订正（千千巡检转办）**：原写「政策与 A1–A6 已落 §3.4；§8.2 全部已裁」—— **A1–A6 与 §8.2 在 `docs/` 零载体**（实测 `grep` 全 0）：两者编号出自**已退役讨论稿** `execution-boundary-decision.md`（千千 `fa5b9eb` 已删、仅存 git 史）。⇒ **现行权威只认 `docs/ai-governance.md` §3.4**；⛔ 别再按「A1–A6」「§8.2」定位（无载体可查）
  - **已落**：`dispatch-ai-task` v1.8.3 铁律 23 与提交前校验（五字段：仓库读根／执行根 cwd／`DSH_HOME`／产物落点／目标机，缺一不发）；WB 复验两面一致（`055b845`／`8c8b3e9`）。
  - ✅ **B1-a 启动器（la-run）已闭环**（2026-12-01 WB 复验成立，`da6c077`／`7d7f1ca`；实现见 `harness/scripts/la-run.mjs`，文档 `docs/local-env.md` §17）：建仓外根→入口守卫→注入 `LA_REPO_ROOT`／`PYTHONPATH=<仓根>/backend`→以 `<根>\workspace` 为 cwd 起命令→出口守卫→证据转存→打印五字段＋`pwd -P`；直跑打 `UNGUARDED`；入口 ≤1s；Windows `.sh`／`.cmd` 共用一份。⛔ 不做全树 hash、不自动修红、不替代沙箱／权限。
  - ✅ **B1-b 守卫已闭环（2026-12-01）**：`probe-guard.mjs` 四面包（仓根／祖先链／执行根与 `DSH_HOME` 内部约定名／私有目录执行上下文），双导出 `createRepoGuard()`／`makeIsolatedTree()`（⛔ 不新建独立 helper 模块，隔离树并入守卫件）；`--negtest` 13/13；私有目录判定以执行上下文路径为准、仓根顶层豁免。守卫是事后比对＋隔离，⛔ 非运行时门禁（产品级门禁见〈延后 · D 门禁〉）。
  - ✅ **B1-c 迁移（2026-12-06 收口归档）**：完成态快照见 `archive/roadmap-history.md`〈B1-c 迁移 · 执行边界政策〉；活区判据正本＝`docs/local-env.md` §18 附一／附二（a-1″ 播种硬约束、P1 证据元数据）＋`docs/ai-governance.md:186`（`.ABORT` 永久保留）。活区只留远端承接位（下条）。
    - [ ] **B1-c 远端 5 入口迁移（本轮不迁 · 承接位）**：`cvm-step0.sh`／`cvm-task1-probe.sh`／`cvm-task1-verify.sh`／`cvm-acp-probe.mjs`／`cvm-acp-resume.mjs`（`harness/scripts/la-run-startpoints.md:86-90`）——原文「本轮不迁」＝范围外、非已完成，实测确未接断言；⛔ 勿随归档视为已办，另立项重估。
  - [x] ✅ **B1-d 文档落点（owner Qoder）**：启动器落地后写 `docs/local-env.md` 实现节（路径布局＋仓根守卫，与 §15 并列，六要素；政策正文仍只在 §3.4，⛔ 复制）。
    - **✅ 已完成（千绪 `7623a1e`，WB 2026-12-05 21:0x 五条判据全过）**：新增 **§17 启动器 `la-run`**（`docs/local-env.md:864`，六要素齐全）＋ **§18 插件加载两方式**（`:916`，含可执行分类判据）。
    - **WB 独立复核**：① 六要素逐条点过；② 调用式与 `--help` **一字不差**；③ `meta.json` 顶层键与五字段键名**全中**；④ `grep "永久保留"` ⇒ **只在 `:912` 指针句**，政策正文零复制；⑤ §18 分类判据**我按它复算通过**（源 profile 有 `plugin-015-preset-probe`，仓内 `.dsh-home` 无）。
    - ⭐ **超出派单的地方**：千绪在节首先把「实跑所得／读源码所得／读文档所得」**逐行标注来源**（我派单只要求区分两类）⇒ **将来怀疑某条可直接回源，不必重跑全部**。此写法已作为后续文档节的参照。
  - **依赖**：B1-a 先于 B1-c／B1-d；B1-c 另等 gate（已 PASS）。

- ~~**仓根卫生守卫 · 剩余两件**~~（pytest 半已落，见 DSH-6）——✅ **2026-12-15 订正：两件均已闭环、被 B1-b／B1-d 吸收**（JS 侧探针守卫＝B1-b `probe-guard.mjs`；docs 落地＝`docs/local-env.md` §17／§18）⇒ 本条作废，勿再当待办。

- ✅ **dev 环境 `server.api_key` 上锁；客户端配发钥匙**（2026-10-29 闭环）——完成态快照见 `archive/roadmap-history.md`〈2026-10-29 办结〉；定案正本 `docs/deployment-architecture.md`。
- ✅ **`client/chat.html` 退役**（2026-10-29 闭环）：删除＋路由摘除＋404 判据成立。两条原则已成文 `HUMAN.md` 第 9 条（调试页永不阻碍产品设计；前端只许一个出口）。⚠️ `/health` 永不鉴权（`client/src-tauri/src/main.rs:143` 手写解析，若加 HTTPS／反代须重估）。
- [x] ✅ **`backend/config.example.yaml` 与实例键集合同构**（2026-10-30 复验成立）：递归键 `69=69`、差集空、模板零真值；缺口 11 已补（`search` 段／`roles.science`／`tools.enabled_tools`），读数见 git 史。
- [x] ✅ **仓外资产登记表 —— 已落交流区**（正本 `exchange/asset-registry.md`；老大 17:04 定「不派 Qoder、不进 docs」）：登记时点＝建目录当场（`_ASSET.md`＋主表一行）；状态与处置必须分列、⛔「🟢在用＋待清」；只登记项目技术资产、⛔ 私人目录；反向校验 `scripts/verify-assets.py` 已落。
- [x] ⛔ **「语料专项清理」案 —— 不作**（老大 2026-11-05 17:01 用登记表取代）：证据不能改、改完还会长、真风险是「不知道它是什么」⇒ 立标化解；现行口径「取证可读，取料不可」（`exchange/asset-registry.md`〈四〉）。
- [x] ✅ **K 单 · 测试语料库（8 探针素材收口＋15 处特征文案替换）已闭环**（2026-11-05；`1a972d2`）：原检索式 0 命中、8 探针零残留、后端 189 passed；六条范式已迁 `docs/local-env.md` §16（`25828b4`）；派发稿已清退（`git show 1a972d2^:exchange/log-trae.md`）。

## 开发路线图

> 主线阶段 **P0–P4 已全部完成 ✅**，LarryAgent 进入「能力增强 / 长期迭代」新阶段。详细情况冷存于 `archive/roadmap-history.md`。

### 历史索引（已完成阶段，冷存于 `archive/roadmap-history.md`）

- **P0 - 最小聊天闭环** ✅（2026-08-07）→ 端到端聊天闭环。详见 `archive/roadmap-history.md`。
- **P1 - 记忆系统可用** ✅（2026-08-07）→ Embedding / ChromaDB / 长期记忆 / 归档 / 降级。详见 `archive/roadmap-history.md`。
- **P2 - 工具调用闭环** ✅（2026-08-11）→ FileOps / ShellTool / Function Calling / `/api/tools` / config。详见 `archive/roadmap-history.md`。
- **P3 - 流式 + 体验优化** ✅（2026-08-12~15）→ SSE / 重试 / Token / API Key 校验 / 异常类。详见 `archive/roadmap-history.md`。
- **P4 - PC 客户端可用** ✅（2026-08-15~19）→ Tauri 进程管理 / Vue 前端 / 界面基调 / 会话 API / 聊天界面 / 异常出口统一。详见 `archive/roadmap-history.md`。
- **DSH-1 - 事实校准** ✅（2026-09-08）→ packages 盘点 / AGENTS.md / releases / Py SDK 一等二等判定。详见 `archive/roadmap-history.md`。
- **DSH-2 - 代码形态＋环境准备** ✅（2026-09-11）→ 详见 `archive/roadmap-history.md`「DSH-2」段。
- **DSH-3 - 核心能力 prototype** ✅（2026-09-14→10-18）→ 3.0–3.7.5、3.9 与已完成切片 3.8.1／3.8.2 详见 `archive/roadmap-history.md` 同名段。

> **DSH 线**（`DSH-N` 独立序列）：DSH 迁移专项，按照完成情况持续归档，在飞阶段见上方「DSH 迁移」区。

> 原 P5（移动端 + 部署）已取消 P 编号，2026-08-20 拆分为「移动端开发」「部署调试试运行」两个普通阶段（2026-09-11 起移出本文件，现存于 `HUMAN_NOTE.md`），与记忆系统调优等并列。
