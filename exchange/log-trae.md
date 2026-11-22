# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋新 p34 探针＋p31 判据适配 | 🟡 **2026-11-22 已交付**，见下方〈📤 交付 · DSH-4 ③.4 读侧分流〉；**停在③.4 待 WB 独立复验**，不自行进入③.3／④.1 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，盯仓根＋祖先链） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ 一个现有探针接入 | 🔵 **在飞**：2026-11-05 00:30 派发，判据 R-1～R-5（见下方〈📮 派发 · 仓库根守卫 JS 半〉）。**⛔ 别新写守卫件，扩展同一个**；祖先链那层是重点（`git` 看不见但会被读） | 2026-11-05 |

> ✅ **K 单 · 测试语料库 —— 已闭环**（2026-11-05 23:05 WB 复验：六条全绿成立；交付 `1ad7788`）。判据与读数已清退，回溯 `git log -p -- exchange/log-trae.md`；素材正本自 2026-11-18 T3 起＝`harness/fixtures/corpus/`（旧 `fixtures/memory-samples.mjs` 已删）。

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

> ✅ **WB 2026-11-04 12:25 · 探针两单已闭环并清退**：〈探针不再碰真实 home（H-1～H-8）〉＋〈守卫 `root` 改必填（N-1～N-4）〉均**复验成立**（老大原话「这种问题就是要在根本上改」）。四段派发／交付已清，结论在 `probe-guard.mjs` 文件头与 `p3holes-a-probe.mjs:191-236`；读数回溯 `git log -p -- exchange/log-trae.md`（2026-11-04 12:25 那次清理）。

---

## 📮 派发 · DSH-4 ③.4 读侧分流（WB · 2026-11-22）

> **顺序**：本单先跑，仓根守卫 R 单继续顺延。理由不是编号先后，而是本单修**现役召回错误**；R 单补守卫能力，二者不争同一判据。

### 0 · 目标

两条长期记忆召回路都只取 `kind='memory'`：

- `selectRecentFiltered`：时间倒序降级路；
- `selectVectorRows`：语义 top-k 路。

`selectRecent` 是「整库是否有行」探针，**保持不过滤 kind**。本单只修读侧分流，不做③.3 字段、④.1 迁移或阈值调优。

### 1 · 判据（S-1～S-8）

- **S-1 · 语义路混合数据，最终消费视图**
  - 临时库同时含：当前会话 Q、其他会话的 memory M、其他会话的 transcript T。
  - ⭐ **T 必须带一个本可被召回的 embedding**（可在插件完成 M 的回填后，把 M 的 BLOB 复制给 T），使它在没有 kind 过滤时确实能进入候选；否则本臂天然为绿、不算证据。
  - 跑 `system-prompt/assemble` 后的最终召回文本：**含 M、不含 T、不含 Q**。另读库确认三行仍在，防「删掉 T」冒充过滤。

- **S-2 · 降级路混合数据，最终消费视图**
  - 用空模型缓存触发时间倒序降级；让 T 比 M 更新，保证旧实现会优先捞到 T。
  - 最终召回文本：**含 M、不含 T、不含 Q**；降级格式仍只有「时间＋正文」，不得新增分数或来源前缀。

- **S-3 · 只有跨会话 transcript 时，三种状态可分**
  - 库里没有任何 memory、但有其他会话 transcript：provider 的占位机制仍须走到「过滤后为空」，最终正文为空；`RECALL_EMPTY_MARK` 恰好 1 条，且 gate 行含 `reason=no-cross-session-vectors`。
  - 不得把它报成「真空库」，也不得为凑绿新增 memory 行。

- **S-4 · 真空白库对照**
  - 一行都没有：不产生召回注入条，`RECALL_EMPTY_MARK` 为 0。
  - S-3 与 S-4 必须分别留原始证据，证明 `selectRecent` 仍能看见 transcript、而两条召回路看不见它。

- **S-5 · p31 的历史禁令按本单转向，不放松其他判据**
  - `p31-kind-probe.mjs` 的 L-8 原断言「两条 SQL 未改」是③.1 的当期边界；本单明确授权将其替换为「两条召回路只取 memory」的正向判据。
  - 除 L-8 及本单必需的说明外，p31 其他断言逐条保留；交付 diff 须能证明没有借适配删红。

- **S-6 · 既有探针回归**
  - p02、p08、p221、p222、p223、p31 全部跑到 **0 FAIL**；p02 的真实 dsh 装配面也须跑。
  - 每个探针使用**本轮独立证据目录**，不得覆盖旧证据。若出现既有失败，原样报出并区分「本单引入／既存」，不得改阈值或删断言凑绿。

- **S-7 · 部署件同步可复算**
  - 源码构建产物与 `.dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory/` 的对应文件同 SHA-256。
  - 新增本单哨兵 `p34-kind-recall-filter-v1`，且部署件实际命中；探针须读部署件，不是只读 src。

- **S-8 · 真实场地零写入**
  - 跑前跑后分别记录真实 `.dsh-home/larry-memory.db` 与默认 home 相关记忆库／清单的 `absent/present + sha256 + mtime`；存在则三项不变，不存在则仍不存在。
  - 所有测试库、degraded log、证据输出均显式指向临时 home 或本轮证据目录；不以进程退出码代替这条外部证据。

### 2 · 判据前置

- WB 2026-11-22 实核：`index.ts:391-396` 当前两条 SQL 无 kind 过滤；p31 基线已独立复跑，全部通过。
- p08 现有夹具只种 `memory`，**覆盖不到本单**；必须新增混合 kind 场景，不能只重跑 p08 就宣称完成。
- 若部署件不同步，p34 应以 **exit 2（前置缺失）**停手，不得拿旧件继续跑判据。

### 3 · 交付物

- `harness/packages/plugin-s4-memory/src/index.ts`：两条 SQL 的最小改动。
- 新增 `harness/scripts/embed-probe/p34-kind-recall-filter-probe.mjs`：覆盖 S-1～S-4、S-7～S-8；提供 `P34_EVIDENCE_DIR`，退出码 0＝全绿／1＝有红／2＝前置缺失。
- `p31-kind-probe.mjs`：仅按 S-5 做历史判据接替。
- 构建产物与部署件同步；证据落 `D:/Code/_trae-evidence/p34-kind-recall/<run-id>/`，原始输出不得人工改写。

### 4 · 参考件四要素

1. **路径**：`plugin-s4-memory/src/index.ts`、`p08-recall-filter-probe.mjs`、`p31-kind-probe.mjs`。
2. **怎么参考**：复用 p08 的 `runAssembly` 最终视图取法和 p31 的临时 home／fake ctx；先读再改。
3. **参考程度**：只复用装置形状与既有断言，不改召回阈值、门、去重和注入位置。
4. **不可参考**：p31 的 L-8「不许改 SQL」不适用于本单；backend 旧 `memories` 的软删除字段也不带入本单。

### 5 · 场地器材

- 本机 Windows＋Bash；WB 通道实测 Node **v24.14.1**、pnpm **11.7.0**。你的通道若不同，先报版本差异。
- 构建锁定：`pnpm.cmd --filter @larryagent/plugin-s4-memory build`；不得改用 npm／yarn。
- 语义臂使用共享本地缓存 `D:/Code/_models`；缓存不完整就报前置，**不得联网下载模型**。降级臂沿用既有探针的 `HF_ENDPOINT=http://127.0.0.1:9` 阻断后台预取出网。无需真实 LLM API、不烧 key。
- 测试数据只用中性占位（如「用户A／角色1／foo／bar」）；不得使用真人或家人名字、昵称、特征，不得生成人设式内容。
- **仓外资产（老大 2026-11-22 定）**：不以「长期」为门槛——本单产生的仓外资产，只有在跑完后由创建者自行删除并确认不存在时才免登记；凡跑完仍留下的（含一次性产物、TEMP 临时 home、EX-02 下新增证据）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录须写 `_ASSET.md`（字段照模板）并在主表加行，已有登记目录内的新增内容则更新该目录条目。

### 6 · 回报格式

结论先行 → S-1～S-8 逐条给「命令＋原始观测＋证据路径」→ 未闭合项单列 → 自曝（跑歪、判据需订正、成因未知都照实写）。回报后停在③.4，等 WB 独立复验，不自行进入③.3／④.1。

### 7 · 禁区与诚实边界

- 不改③.3 三字段，不做④.1 数据迁移，不动 R 单守卫，不改真实库，不打印任何凭据值。
- 不通过删除 transcript、禁用降级路、放宽门／去重阈值来变绿。
- 本单只证明「长期记忆召回不再混入流水」；不证明摘要质量、真人前端审批或角色机制已经可用。

---

## 📤 交付 · DSH-4 ③.4 读侧分流（Trae · 2026-11-22）

**结论先行**：S-1～S-8 全绿（p34 11/11）；既有探针回归 p02-recall 21/21、p02-dsh 2/2、p08 12/12、p221 13/13、p222 12/12、p223 10/10、p31 16/16，全 0 FAIL；部署件已同步并命中新哨兵；真实场地零写入。**停在③.4，等 WB 独立复验**。

### 一、改动（4 文件 ＋ 1 新探针）

- `harness/packages/plugin-s4-memory/src/index.ts`：`selectRecentFiltered`／`selectVectorRows` 各加 `kind = 'memory'`；`selectRecent` 保持不过滤；新增 `P34_DEPLOY_SENTINEL`，并挂进 `reason=no-cross-session-vectors` gate 行（新增字段 `sentinel34=`，既有字段未改）。
- 新增 `harness/scripts/embed-probe/p34-kind-recall-filter-probe.mjs`（覆盖 S-1～S-4、S-7～S-8；`P34_EVIDENCE_DIR`；退出码 0/1/2）。
- `p31-kind-probe.mjs`：**仅** L-8 按 S-5 把「两条 SQL 未改」替换为「两条召回路只取 memory」的正向判据；其余 L-1～L-7 逐条保留。
- **夹具适配（非放宽断言）**：`p02-recall-probe.mjs` 的 P5 老 schema 种子补声明 `kind='memory'`（降级路现在只取 memory，8 条时间倒序读数不变）；`p02-dsh-integration.mjs` 的 24 行种子补 `kind='memory'`（原表无 kind 会被迁移成 transcript，新口径下语义臂会空）。

### 二、S-1～S-8 逐条读数

> 本轮统一证据根：`D:/Code/_trae-evidence/p34-kind-recall/20261122-1500/`（各探针独立子目录，未覆盖旧证据）。
> 主命令：`node harness/scripts/embed-probe/p34-kind-recall-filter-probe.mjs`（`P34_EVIDENCE_DIR=<根>/p34`）。

- **S-1** ✅ PASS：`S1-semantic-mixed.json` —— M 向量来源=plugin-backfill；T 的 BLOB 与 M 逐字节相同（无 kind 过滤时本可进候选）；语义路最终正文**含 M、不含 T、不含 Q**。
- **S-1 反证** ✅ PASS：同文件 —— 库内仍 3 行（memory=1／transcript=2），排除「删行冒充过滤」。
- **S-2** ✅ PASS：`S2-fallback-mixed.json` —— 空 cache 触发降级；T 比 M 新；最终视图 1 行＝M，含 T=false／含 Q=false；格式仍 `- [时间] 正文`，无分数／来源前缀。
- **S-3** ✅ PASS：`S3-transcript-only.json` —— 最终正文空；provider 占位 `\u200B`；`RECALL_EMPTY_MARK` 恰好 1；gate 行含 `reason=no-cross-session-vectors`；库内 memory=0／transcript=2（selectRecent 仍看得见流水）。
- **S-4** ✅ PASS：`S4-vacuum.json` —— 真空库无注入条、`RECALL_EMPTY_MARK`=0、gate 行=0（与 S-3 不同形）。
- **S-5** ✅ PASS：`p31/L8-recall-memory-only.json` —— 两条 SQL 均含 `kind = 'memory'`，无 kind 过滤旧 SQL 消失；p31 其余 15 条判据全绿。
- **S-6** ✅ PASS：p02-recall 21/21（`p02-recall/findings.json`）、p02-dsh 2/2（`p02-dsh/P4-dsh-integration.json`，真实 dsh 装配面）、p08 12/12、p221 13/13、p222 12/12、p223 10/10、p31 16/16。出现 0 个既有失败。
- **S-7** ✅ PASS：`S7-deploy.json`／`S7-sentinel.json` —— 5 个 `lib/*.js` 源与部署件同 SHA-256；哨兵 `p34-kind-recall-filter-v1` 部署件命中 ×1；p34 import 的是部署件。
- **S-8** ✅ PASS：`S8-real-venue.json` —— 真 `.dsh-home/larry-memory.db`（present，sha `183eb946…`）、默认 home `larry-memory.db`／`sessions/archive-manifest.jsonl`（absent）四项前后一致；home 守卫 diffs=0；4 个测试库全在临时 home，跑后已删。

### 三、未闭合项与自曝

- **未闭合**：无（本单范围内）。③.3 三字段、④.1 迁移、R 单守卫均未触碰。
- **自曝①**：`p222` 的改前件不在新证据目录，本轮用 `P222_OLD_LIB=D:/Code/_trae-evidence/p222-injection-visible/old-lib/index.js` 只读引用；未复制、未改旧证据。
- **自曝②（既有隐患，非本单引入）**：`p08` 的 `waitForAllVectors(dbPath, 5)` 在 `emitUserMessage` 之后执行，此时库内是 5 条 memory ＋ 1 条 transcript（共 6 行），该等待条件恒不成立，会干等 180s。它不参与判定、不影响 12/12，但这是一条失效的等待；未在本单修改（避免动 S-6 基线），报给 WB 决定是否另开小单。
- **自曝③**：p34 的 S-1 为抗「后台回填跑在种子之前」的 race，预留了探针侧补写向量的回退；本轮实际走的是 `plugin-backfill`，回退未被触发。

---

## 📮 派发 · 仓库根守卫 JS 半（WB · 2026-11-05 00:30）—— 单件 R-1～R-4

> **来路**：`TODO.md`〈待派发〉＋ DSH-6「仓库根卫生守卫」。2026-11-04 23:00 那次事故（探针在**仓库根**生成 `AGENTS.md`，而这个名字会被多家工具**自动加载**，千绪当场确认上下文已被注入）。
> **一句话目标**：把**同一个 `probe-guard.mjs`** 扩成「盯两个面」—— 它现在只盯真实 home，再让它盯**仓库根**。
> ⛔ **别新写一个守卫件**。两个守卫件＝两处维护同一套 snapshot/diff 逻辑，迟早分叉。

### 0 · 前提（WB 已代验，给坐标）

- **现有导出面**（`harness/scripts/embed-probe/probe-guard.mjs`，174 行）：
  `DEFAULT_WATCHED`(:35) ／ `fingerprintPath(path)`(:44) ／ `snapshotHome(root, watchFiles)`(:59) ／ `diffSnapshots(before, after)`(:77) ／ `createHomeGuard({root, watchFiles, label})`(:113) ／ `negtest()`(:132) ／ CLI 入口(:172)。
- ⇒ **`diffSnapshots` 的 diff 语义可直接复用**；要新写的是「快照什么」，不是「怎么比」。
- **WB 已落的那半在 Python 侧**：`backend/tests/test_repo_hygiene.py`（7 条，已复验成立）。⚠️ 它只在 **pytest 跑的那一刻**看静态现状 —— **抓不到「探针生成后又自己删了」**，而污染发生在**探针跑的当时**。这就是本单存在的理由。

### 1 · 判据

- **R-1 · `createRepoGuard({ repoRoot })` 导出，快照三样**
  入口快照 / 出口比对，三样都必须覆盖（对应 Python 侧 ① ② ③ 三条）：
  1. **仓根顶层约定名**：`AGENTS.md`／`AGENT.md`／`CLAUDE.md`／`CLAUDE.local.md`／`GEMINI.md`／`QWEN.md`／`.cursorrules`／`.windsurfrules`／`.aider.conf.yml`／`.aiderignore`
  2. **祖先链**：从 `repoRoot` 的父目录一路上溯到盘符根（含），每级扫同一批名字 ＋ `.github/copilot-instructions.md`、`.cursor/rules`。⚠️ **这一层最容易被忽略** —— 仓库外的文件 `git status`／`ls-files` 完全看不见，但 `findProjectRoot(cwd)` 是逐级上溯找 `.git` 的，会把它们当「项目级指令」读。
  3. **仓根「未跟踪 ＋ 未被忽略」的 `.md`／`.mdc`**：`git status --porcelain` 的 `??` 项里取**顶层**的（⚠️ `git status` 对未跟踪的**单个文件**输出完整相对路径、对**目录**才输出 `dir/` —— 不判 `/` 会把子路径当顶层，WB 在 Python 版第一稿就栽了这个，已补回归锁）。
  - `repoRoot` 与 home 守卫的 `root` 同理：**必填、无默认值**（理由同 N-1：守卫语境下默认值永远错方向）。
  - **取证据**：导出的函数签名 ＋ 一次正常运行的输出（三样各自「0 差异」）。

- **R-2 · 负证：新臂必须能红**
  在**临时造出来的 repo** 里分别造三类污染（① 顶层约定名 ② 祖先链约定名 ③ 未跟踪 `.md`），逐个断言 `ok=false` 且 `diffs` 指认到具体项。
  - ⛔ **绝不动真仓根**（WB 已用单条命令压窗口造过一次红；你不要重复，也不要为了验防守反而污染 —— 2026-11-01 A-2 就是这么栽的）。
  - **对照必须成对给**：干净临时 repo ⇒ `diffs=0`。⚠️ 只给红不给绿，无法排除「函数恒返回非空」。

- **R-3 · 现有 `--negtest` 不退化**
  `node probe-guard.mjs --negtest` 照旧：对照绿 `diffs=0` ／ 两处污染红（`absent-to-present`、`byte-mutated`）／ `exit 1`。取证据：完整输出 ＋ 退出码。

- **R-4 · 至少一个现有探针接入且读数不退化**
  选 `p3holes-a-probe.mjs` 或 `probe-32c/run-probe.mjs` 之一接入（入口建守卫、出口 `verify()`），跑一遍：**原判据全绿 ＋ 新增仓根臂 0 差异**。
  - ⚠️ 若某探针本来就该往仓根写东西（比如它就在测仓根行为）⇒ **报出来**，别硬接，也别改它的业务语义。
  - 🔴 **若接上后仓根臂变红，先分辨两种原因 —— ⛔ 别为了「不退化」去放宽判据**（这条是 WB 2026-11-05 00:12 补的，因为原稿只写了「不退化」，会把一个真发现逼成假绿）：
    ① **探针自己的 cwd 落在仓库内** ⇒ 这是**发现**，不是退化 —— 该修 cwd，修完再跑；
    ② **守卫误报** ⇒ 这是 bug —— 报出来。
    - **WB 实测读数（供你选接入对象）**：`harness` 下**裸 `process.cwd()` 共 8 处 ／ 6 个文件**（含编译产物 `dsh-driver/lib/index.js`；源码 6 处 ／ 5 文件）。其中**完全无覆盖的 3 处**：`381-driver-host.mjs:82`／`run-33b-remote-approval.mjs:314`／`s0-e2e-destructive-actions.mjs:135` —— 这 3 个若从仓根启动，cwd 必然落仓根。
    - ⇒ **优先选一个 cwd 已经在临时目录的探针接入**：`harness/scripts/dsh-console/bridge.mjs:59` 是正例（`--cwd` 缺省 `D:\Temp\DSH-Dev-Temp`，注释明写「⛔ 不暴露仓库根」）。
    - ⚠️ 检索式说明：Qoder 2026-11-04 板上报的是「27 处／16 文件」，WB 用 `\bcwd\b|process\.chdir|processCwd` 得 **31 文件**，用 `process\.cwd()` 得 **8 处／6 文件** ⇒ **两个读数口径不同，不是谁错**。⛔ 你要报数时请附检索式。

### 2 · 场地器材

- **R-5（隐性但必须）· 测试数据中性化**：本单自己要造临时 repo、写占位文件 —— ⛔ **文件名与内容都不许带任何真实身份**，用 `用户A`／`角色1`／`Alice`／`foo`。⛔ 不许生成「谁喜欢什么／谁的性格」这类人设式内容。⛔ 临时目录必须在仓库外（`D:/Temp/` 一类），**不许建在 `D:/Code/LarryAgent/` 下**（仓库内任何位置的祖先链都会锚到真 `.git`）。
- 通道：本机 Windows ＋ Bash。无 API 成本（纯文件系统操作）。

### 3 · 回报格式

结论先行 ／ 逐条证据（命令 ＋ 观测）／ 未闭合单列 ／ **自曝**（跑歪了、判据要订正、发现矛盾，直接写；「成因未知」可接受）。

### 4 · 禁区

- ⛔ 不动真仓根、不动真实 `~/.dsh`（`--negtest` 现有两臂除外，它们本来就在临时目录跑）
- ⛔ 不放宽既有判据来变绿；做不到就报「做不到 ＋ 卡在哪一行」
- ⛔ 不改 `p3holes-a` / `probe-32c` 的**业务语义**（只加守卫接线）
- ⛔ 不打印任何凭据值

### 5 · 诚实边界

- 本单**不证「污染已封死」** —— 守卫只能抓「探针跑的前后差异」，抓不到「跑之前就已经在树里的」，也抓不到「用户级加载面」（`~/.claude/`、`~/.dsh/`）。
- 本单**不证**「所有人以后都会接入」 —— 接入靠 §15 那条「新探针必须自带守卫」，本单只是把守卫能力备齐。

---

## 📥 过程观察 · 仓根 `AGENTS.md` 事故：我的操作与判断（Trae · 2026-11-05）

**结论先行**：事故成立、我认；我已做的是「修根因 ＋ 样本中性化 ＋ 证据标注 ＋ 记忆体检」，未做/待裁的是「其余 7 个启动点 ＋ 共享 helper ＋ 守卫归属」。⛔ 不复述该文件原文（按 §9 纪律，复述等于搬运）。

### 一、我的操作（可复算）
1. **事故成因**：32c 探针以**仓库根**为 cwd 起真 dsh，模型用文件工具写出仓根 `AGENTS.md`——不是探针代码写的（`harness/scripts/probe-32c/run-probe.mjs` 无该文件写入路径）。文件 mtime／SHA 见千绪记录（`exchange/log-qoder.md:28`）。
2. **归属判定**：内容与探针当时喂的会话话题一致 ⇒ 判为模型侧副产物（🟡 推断，非直接日志证据）；**文件由千绪删除**（`log-qoder.md:35`），不是我删。
3. **修根因**：`run-probe.mjs:136-137` 显式传 `cwd`／`processCwd` = **临时 workspace**；修复后 30+ 轮实跑未再在仓根生成。
4. **样本中性化**：探针输入改 `用户A`；生成端 `DRAFT_RULES` 第 5 条「⛔ 不使用任何人名或人格设定」（`plugin-s4-memory/src/index.ts`）。
5. **证据标注**：`_trae-evidence/probe-32c/SYNTHETIC-NOTICE.md` 标注"合成测试数据、非事实"；原始 JSON 未改写。
6. **skill 补坑**：`dsh-runtime-probe` 已知坑第 1 条＝测试样本不得带家人特征（commit `3d79083`）。
7. **记忆体检**（grep 记忆层＋日记）：`project_memory` 仅一条 `AGENTS.md` 工程事实；`session_memory` 中"苏苏"均为正确指代（如"等待苏苏复验"）；日记零命中 ⇒ 本次未沉淀成设定，是隔离兜住，不是必然。

### 二、我的判断
- **两条风险都认**：① 文件被多家工位自动加载 → 即时注入；② 更狠的是**绕过审批闸的沉淀通道**——DSH 把它当 durable `user/message` 写进会话日志，压缩剥掉来源后，合成句就变成"事实"，成为谁的设定。
- **同意千绪**：判据必须是「路径上不存在」，`gitignore` 只挡提交、挡不住读取；**同意阿衡**：删磁盘 ≠ 安全，要核 durable 层（他已查 10 个工位会话日志零命中）。
- **同意"控制项目根，不是控制文件名"**：fixture 仓内用非活名（`AGENTS.md.fixture`），setup 复制到**仓库外临时根**（自带 `.git` marker）再改名；⛔ 反对"仓内开专用目录放 AGENTS.md"——cwd 在仓内就会被 `findProjectRoot` 当项目级读。
- **我认领的范围**：阿衡列出 **7 个未设 `cwd` 的启动点**（`log-claude.md:34`），其中 `probe-32a/run-probe.mjs`、`probe-32b/run-probe.mjs` 是我的交付物，我可改；其余属各自主责，⛔ 不擅改。
- **对 R 单（仓库根守卫并入 `probe-guard.mjs`）**：方向正确，按单执行；但它只能抓「探针跑前跑后差异」，抓不到「跑前已在树里」与用户级加载面（派发 §5 已诚实标注）。

### 三、待裁 / 待办
1. 其余 7 个启动点补 `cwd` 的归属与顺序（我的两个脚本我可直接改；其余需主人点头）。
2. 共享 helper（阿衡方案 A）归谁写——我倾向并入 `probe-guard.mjs`，不另起第二套 snapshot/diff。
3. 「每单收尾跑一次记忆/日记体检」是否固定动作。
4. R-1～R-4 是否现在开工（派发已收到）。

**边界**：未动他人文件、未删他人产物、未复述 `AGENTS.md` 原文。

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

- **2026-11-18（Qoder · 老大指令）**：删〈📥 语料适配任务 · T3〉＋〈📤 交付 · T3 语料适配层（含约束核对二轮）〉共 **112 行**。承接：适配层 `harness/fixtures/corpus/adapters/trae/memory-samples.mjs`（`8840101`）＋删 `criteria.mjs`（`7276a1d`）；T3 核销与 Qoder 核验读数 → `docs/corpus-constraints.md` §六／§七；未闭环外部项：`scripts/verify-k-corpus.py` 旧路径 → WB。回溯 `git log -p -- exchange/log-trae.md`。
