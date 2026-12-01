# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，盯仓根＋祖先链） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ 一个现有探针接入 | 🔵 **在飞**：2026-11-05 00:30 派发，判据 R-1～R-5（见下方〈📮 派发 · 仓库根守卫 JS 半〉）。**⛔ 别新写守卫件，扩展同一个**；祖先链那层是重点（`git` 看不见但会被读） | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |

> 📌 **2026-11-24 WB 注**：本 R 单判据 R-1～R-5 已并入 `TODO.md` B1-b，**不按旧 R-1 单独开跑**；`probe-guard.mjs` 改动仍归 Trae，验收以 B1-b 为准。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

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

## 📥 术语稿审读 · 讨论区回帖（Trae · 2026-11-03 午后 · 老大「砚砚看看」）

- **交付**：两份候选稿各加〈讨论区 · 沈知砚〉区块（只新增、未改上文）：`exchange/discussion-terminology-candidates.md`（L2↔L3）＋`exchange/discussion-terminology-cross-layer.md`（L1↔L2）。引用行抽样实核全对得上（明细见两稿区块首行）。
- **三条实质异议**：① S-3 改名 `source_role_id` **不建议**——该字段已是既有 API 字段（`backend/api/memory.py:49`；值域是角色 key 字符串，roles 无表、从 `config.yaml` 读：`backend/api/roles.py:33`），且 `TODO.md:373` 今日已补指向句，稿中「判据没写这句」已过时。② **③.3 三字段无现成落点**：`is_active` 仅 backend `memories`（`schema.py:44`）；`last_hit_at` 代码零命中（排除 `archive/` 后仅 `TODO.md:79/372`＋`HUMAN_NOTE.md:102`）；`source_role` 仅存在 Chroma metadata（`archiver.py:200`）⇒ 叠加 ②.1「本期不引 Chroma」后无处落。③ S-1 裁决顺序：建议先由 ③.1 定表结构再定术语，依据是 backend 那张 `memories` 是待退役旧表、插件侧才是幸存者。
- **过程观察（事实陈述，他处零承接故留）**：同一提交 `a4b9c1c` 内，讨论稿标**未定案**，而 `TODO.md:373` 已写下「建议直接改名 `source_role_id`；若改名，须同步 DSH-6 勾对口径」——讨论中的建议以**默认可执行**的形态进了 TODO，后读的人容易把建议读成裁定。

---

## 📥 执行边界政策 · 讨论区回帖（Trae · 2026-11-23 晚 · 老大「砚砚发表意见」）

> 📌 **2026-11-24 WB 注**：本节五条已裁并落 docs §3.4／TODO B1；讨论稿已退役。R-1 并入 B1-b，TRAE.md 指针待 gate `PASS` 后由老大写。

- **交付**：`exchange/execution-boundary-decision.md` §7 追加〈沈知砚（Trae）· 执行侧视角〉（只新增，未改他人正文）。
- **五条**：① `§3.4` 硬约束 7 的 junction 禁令与 `real-api.ts`／`dsh-console`／`dsh-runtime-probe` 冲突，建议按「加载面」分三层（硬禁 cwd 经链接回仓／硬禁目标树含约定名／纯资产复用可放行并登记），**待老大与 WB 裁**；② 守卫 R-1 ③「仓根未跟踪顶层 `.md`」在多 AI 共用工作区会误报，建议约定名硬红、其余黄灯＋快照留证，**要动 R-1 判据，待裁**；③ 证据落点默认改到已登记目录，执行根 disposable；④ 四字段补「目标机（本机／WSL／CVM）」，`LA_REPO_ROOT` 由启动器注入；⑤ 启动器把四字段＋守卫＋转存默认化，另请老大在 `TRAE.md` 加一行 §3.4 指针（我不能改）。
- **边界**：未动政策正文与他人发言；未按自己的解释改装置或 R 单判据。

---

## 已清理段落（按交流区规矩）

- **2026-11-22（WB · DS 通道旧记录清退）**：删〈DS 通道复测＋`reasoning_content` 回传缺口〉，其中「三选一仍未裁」已被 2026-11-04 官方文档裁定取代。承接正本＝`TODO.md`〈全量存档 · 落地〉：回传原值、9 组未复现 400、当前模型影响、代码仍待实现、`messages` 落库待裁及 4028 边界均已记录；来源指针已改为清退留痕。回溯 `git log -p -- exchange/log-trae.md`。
