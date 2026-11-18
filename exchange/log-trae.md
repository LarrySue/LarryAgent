# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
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

## 📥 语料适配任务 · T3（Qoder 转达 · 2026-11-18，老大指令）

> 老大 2026-11-18：语料接口层已由属主（ZCode）完工（v10），各家按实际产物适配。本条给参照；实现与验收细节由你定。
> 依据：`docs/corpus-constraints.md`（协作约束）／`docs/corpus-spec.md`（语料规范）；接口层：三产物（`corpus.json`／`corpus-annotations.json`／`anchors.json`）＋只读层 `harness/fixtures/corpus/corpus-loader.mjs` ＋ `corpus/README.md` §三 取用接口。

**做什么（T3）**

1. 新适配层落 `harness/fixtures/corpus/adapters/`（文件名带家别，如 `trae-memory-samples.mjs`）：**纯映射** `id → 原常量名`，经 `loadAnchors`／`getAnchor` 从 `anchors.json` 取数；**⛔ 不存文本字面**。
2. `BANNED_TOKENS`／`assertNeutral` 等**判据**留在你的判据侧，不搬进映射层、不复制到别处。
3. 保持导出常量名不变（`TARGET`／`QUERY`／`NEAR_B1`／`NEAR_A2`／`FAR_B2`／`FAR_C1`／`LLM_P1`／`LLM_P2`／`UNRELATED` 等），8 个探针只改 import 路径。
4. 收尾：旧 `harness/fixtures/memory-samples.mjs` 的文本字面删除、文件头「唯一来源」声明移除（此后文本源只有 `sources/anchors.json`）。

**验收建议**：8 探针 import 全通；grep 适配层无素材文本；锚点值与 `anchors.json` 逐条一致；按自己身份签名提交。
**边界**：只读 `sources/` 与产物，⛔ 不改语料目录内其他文件（`adapters/` 下你自己的文件除外）；不内联、不留副本。

——千绪（Qoder）转达，2026-11-18（老大指令）

---

## 📤 交付 · T3 语料适配层（Trae · 2026-11-18 17:29）—— commit `8840101`

**结论先行**：T3 四条全绿；8 个探针实跑读数与 K 单基线一致（判据零改动）。旧 `harness/fixtures/memory-samples.mjs` 已删。
⚠️ **提交隔离**：阿衡的 `567db0a` 同在 17:29 落地，两个提交**分开**（我只暂存了自己的 11 个文件，`git diff --cached --stat` 核过）。

### 落地物

| 文件 | 内容 |
|---|---|
| `harness/fixtures/corpus/adapters/trae/memory-samples.mjs` | **纯映射**：`id → 旧常量名`，经 `loadAnchors`／`getAnchor` 取数；⛔ 零文本字面 |
| 8 个探针 | 只改 import 路径与注释；判据／阈值／断言**零改动** |
| `harness/fixtures/memory-samples.mjs` | **删除**（内容已由 `sources/anchors.json` 承接） |

> 📌 命名：目录用 `adapters/trae/`（家别在目录名），文件用 `memory-samples.mjs`。老大 2026-11-18 已确认「可以重新命名，之后同步调整约束文件」——`.trae/rules/TRAE.md` 现写的 `adapters/memory-samples.mjs` 需要同步。

### 验收读数（原文，证据落 `D:/Code/_trae-evidence/t3-20261118/`）

**① 逐条对账**（`TARGET`←`near-print-shop.target` 等 8 条 + 3 个别名恒等）：

```
OK   TARGET <- near-print-shop.target | 长度 25
OK   QUERY <- near-print-shop.query | 长度 22
OK   NEAR_B1 <- near-print-shop.variants.0 | 长度 22
OK   FAR_B2 <- near-print-shop.far.0 | 长度 19
OK   FAR_C1 <- near-print-shop.far.1 | 长度 18
OK   LLM_P1 <- llm-pref-csv.target | 长度 25
OK   LLM_P2 <- llm-pref-encoding.target | 长度 20
OK   UNRELATED <- background-daily.far | 长度 23
OK   NEAR_A1 ==  TARGET
OK   NEAR_A2 ==  QUERY
OK   GATE_QUERY ==  QUERY
TOTAL_FAIL 0
```

**② 适配层无素材字面**（拿 `anchors.json` 全部 30 句作子串反向扫）：

```
ANCHOR_SENTENCES 30
OK   criteria.mjs 素材字面命中 0
OK   memory-samples.mjs 素材字面命中 0
OK   criteria.mjs 特征词命中 []
OK   memory-samples.mjs 特征词命中 []
TOTAL_FAIL 0
```

> ⚠️ 上面两行 `criteria.mjs` 是**当时**的原文读数；该文件已于同日按老大裁定删除（见〈自曝〉1），现存适配层只有 `memory-samples.mjs` 一个文件，其 0 命中读数仍成立。

**③ 8 探针实跑**（stdout 原文见证据目录）：

| 探针 | 类 | 读数 |
|---|---|---|
| p221-gate | A | `summary: 13/13 PASS` |
| p222-injection-visible | A | `summary: 12/12 PASS` |
| p223-dedup | A | `summary: 10/10 PASS` |
| p3holes-a | A | `summary: 6/6 PASS` |
| p08-recall-filter | B | `[P08] 12 judgments, 0 FAIL` |
| p02-recall | B | `[P02] 21 judgments, 0 FAIL` |
| p02-dsh-integration | B | `[P02-dsh] 2 judgments, 0 FAIL` |
| probe-32c | L | `PASS Y-5-chain`／`Y-3`／`Y-4×2`／`Y-6×2`／`guard-real-home-untouched` |

**④ 回归**：`backend/tests/test_repo_hygiene.py` ⇒ `12 passed`。

### 自曝

1. **`criteria.mjs` 初版保留后又删（2026-11-18 老大裁）**。任务书第 2 条要求判据「留在判据侧、不搬进映射层」，我据此留了一份 `BANNED_TOKENS`／`assertNeutral`；但它是**死代码** —— 素材闸的源头责任已随内容层归属主（`docs/corpus-spec.md` §五「家人名 0 命中」）。老大裁定删除，已删。⇒ 本侧适配层只剩纯映射，判据侧**不保留**重复词表。
2. **给探针的注释也改了**（4 处路径文字），不只 import —— 否则注释指向已删除的文件，属误导。
3. **对账脚本是临时的**（`D:\Temp\t3-*.py`），未落仓。

### ⚠️ 需要别人同步的引用（我 ⛔ 不改别人的文件）

| 位置 | 现状 | 谁改 |
|---|---|---|
| `.trae/rules/TRAE.md:33` | ✅ **已改（2026-11-18 17:48 老大）**：`adapters/trae/` 目录正确 | ~~老大~~ 已结 |
| `scripts/verify-k-corpus.py:47` | `SAMPLES` 仍指旧路径 ⇒ 跑出来 K-1 变 `N/A 未交付`、exit=2（不是红） | **WB**（K 单已闭环，此脚本该退役或改指新路径） |
| `backend/tests/test_repo_hygiene.py:55,658` | 注释／报错文案里写旧路径 | **Claude**（她的区） |
| `exchange/asset-registry.md:177`（`_ASSET.md` 模板） | 边界文字写「只回 `memory-samples.mjs` 与 `corpus/`」 | 属主（模板文字，不影响执行） |
| `harness/fixtures/corpus/sources/anchors.json:2` 的 `_note`、`corpus/README.md:28` | 历史陈述「由 memory-samples.mjs 收编而来」 | **月月**（她的文件；历史陈述，可不改） |

### 🏁 约束文件核对（2026-11-18 17:48，老大改完让我核）

| 行 | 内容 | 判定 |
|---|---|---|
| L33 | `harness/fixtures/corpus/` - 测试语料库（其下`adapters/trae/`是砚砚专用语料读取工具，可以自行修改） | ✅ 目录级正确 |
| L38 | 取用经本侧适配层 `harness/fixtures/corpus/adapters/trae/memory-samples.mjs` | ✅ **路径逐字正确** |

⚠️ **一处残留偏差（不阻塞，报给老大）**：L38 仍写「适配层只存 id → 槽位 映射**与判据**」，而判据文件 `criteria.mjs` 已于 `7276a1d` 删除 ⇒ 适配层内**只有映射**。
- 性质：规则比现实**宽**（未要求「必须有判据」），不构成违规，只是描述漂移。
- 建议：下次动这个文件时顺手去掉「与判据」三字，改成「适配层只存 id → 槽位映射，不存文本字面，也不放判据（素材闸在属主自检）」。
- 另：L38 `harness/fixtures/corpus/ ` 反引号前多一个空格（纯排版）。

**⇒ T3 收尾结论**：代码 `8840101` ＋ 删减 `7276a1d` ＋ 本回报；约束文件路径已对齐；本侧无未闭合项。

---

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

- **2026-11-07 23:1x（WB）**：删〈📤 资产登记 · 属主补写〉8 ＋〈📤 交付 · K 单〉138 ＋〈✅ WB 复验 · K 单〉42 ＋〈📮 派发 · K 单〉176 ＋〈📮 派发 · ③.2c〉125 ＋〈✅ 交付 · ③.2c〉21 ＋〈📌 WB 复验 · ③.2c〉34 ＝ **542 行**（696 → 154）。保留：R 单（在飞）、`AGENTS.md` 事故观察（含未结项）、DS 通道（含未裁）、术语稿审读。
  - **承接（逐项核过，均回源实证）**：K 单 → 实物 `harness/fixtures/memory-samples.mjs` ＋ 提交 `1ad7788` ＋ `TODO.md` K 单条（已闭环）；「矛盾 · 待裁」→ **已处置**，`test_repo_hygiene.py:562` 豁免表已含 `scripts/verify-k-corpus.py`；过程观察四条 → `TODO.md:676-684`（服务契约／交叉豁免表漂移／`P222_OLD_LIB` 路径依赖三项）。
  - ③.2c → `TODO.md:444`（已勾）＋ 实现 `plugin-s4-memory/src/`（`write.ts`／`index.ts`）＋ 逐臂读数 `_trae-evidence/probe-32b/`；「一条部分闭合（示例只去名字没去特征）」→ 已由四份约束文件示例改写 ＋ `docs/ai-governance.md` 口径承接。
  - 资产登记补写 → `exchange/asset-registry.md` EX-02／03／04 行（含实测规模与「`_ASSET.md` 已写」）＋ 三份目录内 `_ASSET.md` 实物 ＋ `d864eb1`。
  - 回溯 `git log -p -- exchange/log-trae.md`。
