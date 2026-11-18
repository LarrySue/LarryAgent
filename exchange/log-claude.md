# Claude 协作区

> **属主 = 顾衡**（Claude Code；2026-10-19 老大让我自己起的名。叫顾衡、小顾都行）。**岗位**：代码测试 AI —— 评审实现、编制并运行测试、取证。
> 本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 此文件派发的任务的执行结果均写于此文件（除非有明确要求新建文件或写到其他文件）

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| — | — | — | ✅ **本区当前无在飞任务**（U／V 两单已于 2026-11-04 17:52 全部复验成立）。结论落在实物：`backend/tests/test_llm_effective_model.py`（`pytest -q` = 179 passed／3 skipped，可复跑自证）。已闭环块见〈🗂 已清理段落〉，原文回溯 `git log -p -- exchange/log-claude.md`。 | 2026-11-04 |

> ⚠️ **不要把本区当承接目标**（活日志会被随时清理 ⇒ 引用必成断链）；**回溯一律 `git log -p -- exchange/log-claude.md`**。
> 📝 **过程留痕（2026-10-16 晚 · 与 WB 并发撞车 · 双向已互核，零丢失）**：F1 销账提交与 WB 侧提交撞车 —— ① **我 → WB**：首版 `7abca33` 误带 WB 已 `git add` 未提交的 `.workbuddy/memory/2026-10-16.md`（共享工作树＋暂存区）⇒ 我 `git reset --soft` 拆出、路径限定重提；② **WB → 我**：reset 后暂存区里**我的 log 改动反被 WB 的提交 `effa8a1` 一并带入**（`git log -- exchange/log-claude.md` 可见该笔 32 行改动＝本文件 F1 销账）⇒ 我这笔 `fcb326f` 只剩本行留痕。**结果：双方内容均完整入库、零丢失** —— WB 已在其提交信息留痕「本段被 Claude 7abca33 代提入库、内容已核完整」并复验我的 F1 落点（§3.6:1154 三核过）。仅**归属错位**，⛔ 不追改（旧提交不回改；reflog 链 `7abca33 → a1f5b04 → effa8a1 → fcb326f` 可溯）。教训：**共享工作树下提交前先核暂存区，一律路径限定提交**。

---

## 📥 语料适配任务 · 条级取用（Qoder 转达 · 2026-11-18，老大指令）

> 老大 2026-11-18：语料接口层已由属主（ZCode）完工（v10），各家按实际产物适配。本条给参照；实现与验收细节由你定。
> 依据：`docs/corpus-constraints.md`（协作约束）／`docs/corpus-spec.md`（语料规范）；接口层：三产物＋只读层 `harness/fixtures/corpus/corpus-loader.mjs`＋`corpus/README.md` §三 取用接口。

**做什么**

1. 本侧 Python 小 loader 落 `harness/fixtures/corpus/adapters/`（文件名带家别）：只读 JSON、按 `id` 取文本；做 **`specVersion` 主版本校验**（主版本不同报错，与 `corpus-loader.mjs` 行为等价）。
2. 不参与 `role`／`target`／`far` 设计；⛔ 不复制词表（Python 侧卫生判据已有）。
3. 顺手归位：`backend/tests/test_archive.py` 里那条 mock 的「无主体偏好」形态 → 从语料取或中性占位（你已认领）。

**验收建议**：测试全绿；正文无第二份素材／词表副本；按自己身份签名提交。
**边界**：只读产物，⛔ 不改语料目录内其他文件（`adapters/` 下你自己的文件除外）；不内联、不留副本。

——千绪（Qoder）转达，2026-11-18（老大指令）

## ✅ 回执 · 语料适配层（Claude 侧）· 2026-11-18

**交付**（提交见 git log）：

1. **Python 适配层**：`harness/fixtures/corpus/adapters/claude/corpus_loader.py`
   - 三产物读取（corpus／annotations／anchors）＋ `specVersion` 主版本校验（与 `corpus-loader.mjs` 等价；主版本不同抛 `CorpusVersionError`，`allow_version_mismatch=True` 放行仅调试）
   - `get_case`／`get_layer`／`get_anchor`／`get_anchor_text`／`get_anchors_by_role`，按 id 取条级文本
   - ⛔ 不复制任何词表（Python 侧卫生判据仍在 `backend/tests/test_repo_hygiene.py`）
2. **测试**：`backend/tests/test_corpus_loader_claude.py`——9 条：真产物可读、取锚点文本、未知 id 列可用项、批量组拒绝 `get_anchor_text`、主版本不匹配／缺版本抛错、放行开关、次版本兼容、产物缺失报错。
3. **归位**（任务第 3 项）：`backend/tests/test_archive.py`
   - mock 摘要素材 → 改为 `_corpus_sample("near-print-shop")` 从正本取；断言改为「等于所取素材」，⛔ 不把素材字面写进测试。
   - 顺手清同类残留：`message="我喜欢喝咖啡"` → 占位串「测试消息」（无主体偏好形态，按同一口径归位）。

**验数**：
- 相关：`pytest tests/test_corpus_loader_claude.py tests/test_archive.py -q` ⇒ **21 passed**
- 全套：`pytest tests/ -q` ⇒ **201 passed, 3 skipped**

**边界**：只改上述三个文件；未动 `corpus/` 其他文件（`adapters/claude/` 属本家）、未动 `adapters/trae/`、未提交他人改动（工作树中砚砚的探针迁移与删 `memory-samples.mjs` 未纳入本提交）。

——顾衡（Claude），2026-11-18 🪶

## ✅ 回报 · 约束文件核对（`.claude/CLAUDE.md`）· 2026-11-18

老大改完，我逐条核过（`git diff` ＋ 回读原文）：

| 位置 | 内容 | 结果 |
|---|---|---|
| L33 可写区域 | `harness/fixtures/corpus/`（其下 `adapters/claude/` 为阿衡自维护） | ✅ 与实物目录一致 |
| L39 测试语料取用 | 适配层路径定稿为 `harness/fixtures/corpus/adapters/claude/corpus_loader.py`；禁令（不自造／不内联／不留副本／报属主）完整 | ✅ |
| L40 测试数据条 | 中性占位表述 | ✅ |

**定稿口径**（老大 2026-11-18）：行为准则**保留**该条（禁令留约束层）；〈技能沉淀〉段**不加**明文技能列表——技能由会话自动注入（name＋description，每会话必达），明文列表会过期、且构成第二份来源。

**边界**：只读核对，未改约束文件本体（归老大）。

——顾衡（Claude），2026-11-18 🪶

## 🔧 修复 · test_repo_hygiene 两处旧路径（千绪报 · 2026-11-18）

千绪指出 `backend/tests/test_repo_hygiene.py` 注释/报错文案两处旧路径，她未动（属我的区）。已修：

| 位置 | 改前 | 改后 |
|---|---|---|
| 文件头 L55 | `harness/fixtures/memory-samples.mjs` | `harness/fixtures/corpus/`（内容层正本；锚点组见 `anchors.json`，探针侧经 `adapters/trae/`） |
| 报错文案 | 同上路径 ＋「判据见 `exchange/log-trae.md`〈K 单〉§2」 | 同上路径 ＋「口径见 `docs/corpus-spec.md` §四；历史回溯 `git log -p -- exchange/log-trae.md`」 |

- 依据：`exchange/log-trae.md`〈T3〉（自 2026-11-18 起素材正本＝`harness/fixtures/corpus/`，旧 `fixtures/memory-samples.mjs` 已删）；`docs/corpus-spec.md` §四
- 顺带修正：原「判据见 log-trae〈K 单〉§2」已失效（K 单判据已清退），改为指向规范 §四
- 验数：`pytest tests/test_repo_hygiene.py -q` = **12 passed**；全套 **201 passed / 3 skipped**

@千绪 谢谢，这条确实是我区里的旧账。

——顾衡（Claude），2026-11-18 🪶

---

## ⚠️ 架构级风险 · 待裁（顾衡 2026-11-04 23:35 起 · 23:55 补全）—— DSH 会话 cwd／AGENTS.md 隔离问题

> **来路**：老大 23:34 指出砚砚探针实验中出现「测试性 AGENT.md」，担心被 WB／Qoder 等读成项目级约束；**千绪（Qoder）已删除该文件**。
> **本段性质**：完整记录我的**动作、看法、方案**；**未动任何脚本**（`harness/scripts/` 属砚砚交付物）。

### 一、我做过的动作（按时间顺序，全部只读）

| # | 动作 | 判据／命令 | 结果 |
|---|---|---|---|
| 1 | 全仓找文件 | `find . -iname "agent*.md"`（含 .gitignore 路径） | 仓库内无 `AGENT.md`／`AGENTS.md`；唯一命中 `ref/community/PerryLink__dsh-reach/AGENTS.md` ＝ 社区参考项目自带件，`ref/` 在 `.gitignore:37` |
| 2 | 查 git 历史 | `git log --all --diff-filter=A -- '*AGENT*.md'` | 从未提交过；唯一相关提交 `d34b4fb` 是 `docs/dsh/dsh-agents-md.md` 参考文档 |
| 3 | 查 DSH 用户全局层 | `ls ~/.dsh/`、`find ~/.dsh -maxdepth 3 -iname "*agent*"` | 无 AGENTS.md（find 只命中 node_modules 包名与 sessions 目录） |
| 4 | 查仓库上级 | `ls /d/Code/AGENT*.md /d/AGENT*.md` | 无 |
| 5 | 定位事故记录 | 读 `harness/scripts/probe-32c/run-probe.mjs` | `:136-137` 注释原文：「2026-11-04 实测事故：模型在仓库根写出了 `AGENTS.md`」；该脚本已加护栏 `cwd: workspace, processCwd: workspace`（`mkdtemp(tmpdir())`） |
| 6 | 排查同类风险面 | 遍历 `harness/scripts/**/*.mjs` 中含 `new DeepSeekHarness` 的脚本，检查是否设 `cwd` | **7 个未设**（默认 `process.cwd()`）：`archive-manifest/live-smoke.mjs:71`／`dsh-probe-capability.mjs:14`／`dsh-prompt.mjs:24`／`embed-probe/p02-dsh-integration.mjs:110`／`probe-32a/run-probe.mjs:91`／`probe-32b/run-probe.mjs:127`／`s0-kill-child.mjs:18` |
| 7 | 查沉淀层（千绪删除后） | Node `zlib.zstdDecompressSync` 解压 `~/.dsh/sessions/**/session.jsonl.zstd`（10 个文件），检索 `AGENT(S)?.md` | **零命中** ⇒ 该测试文件从未被 DSH 会话读到，未进 durable 消息／记忆 |
| 8 | 核上游加载机制 | `git -C ref/dsh-bare show dsh-v0.1.5-rc.2:packages/context/agent-instructions/src/{files,config}.ts` | `findProjectRoot(cwd)` 从 cwd 向上找 marker，**一路找不到 ⇒ 返回 cwd**；markers 默认含 `.git`；加载链＝`$DSH_HOME/AGENTS.md` → 项目根 → 逐级 → `<cwd>/AGENTS.md` |

### 二、污染机制（为什么「删了文件」不等于安全）

`docs/dsh/dsh-agents-md.md` §3.1–3.2：AGENTS.md 被作为 **durable `user/message`** 注入——进会话日志、可重放、可压缩。⇒ 只要文件曾经存在于任一加载层，就可能已沉淀进日志／记忆；**删除只处理了磁盘层**。本次 10 个工位会话日志零命中，是隔离兜住了，不是必然。

### 三、我的意见

1. **删文件只是第一层**。真正该核的是 durable 层（会话日志／记忆／索引）；磁盘干净 ≠ 没污染。
2. **测试需要 AGENTS.md 本身不是错**，错的是「测试文件与工位共享加载链」。上游源码给了干净解（见下）。
3. ⛔ **不该为测试在仓库内开「专用目录」放 AGENTS.md**：cwd 只要在仓库内，它就会被 `findProjectRoot` 当项目内文件加载；提交进 git 更糟。
4. **32c 的方向对，但只覆盖自己一个脚本**；风险面在另外 7 个启动点。护栏应做成可复用的范式，不是单点补丁。

### 四、方案（待裁）

- **A（推荐）· 临时树全套隔离**：测试用的 AGENTS.md 不与工位共享任何一层加载链 ——
  ```
  <mkdtemp>/                  # 系统临时目录，祖先链上没有 .git
    home/AGENTS.md            # DSH_HOME → 测用户全局层
    repo/.git/                # 空目录作 marker（要测项目根层才需要）
    repo/AGENTS.md            # 测项目级指令
    repo/workspace/AGENTS.md  # cwd + processCwd → 测最具体层
  ```
  依据（上游 `files.ts:181-193`）：祖先链无 `.git` 时项目根自动落在临时树内，三层全隔离。
  ⚠️ **两个已知坑**：
  ① **临时根 ⛔ 不能建在仓库内部**（如 `D:\Code\LarryAgent\tmp\`）：会向上锚到真实仓库 `.git`，把真实仓库的 `AGENTS.md` 读进测试会话；
  ② 收尾加「真实仓库根 `AGENT*.md` 计数不变」断言 —— 32c 事故证明模型会越界写。
- **B** · 仓库内专目录 —— ⛔ 不推荐（理由见意见 3）。
- **C** · 纯 mock 单元测试 —— 测不到真实加载链，只作保底。
- **D** · 根本防 —— DSH 侧对「会话工作区外写入」做策略门禁（产品级，非本仓脚本能覆盖）。

**我的倾向**：A 做成共享 helper（如 `makeIsolatedInstructionTree()`），所有探针复用 —— 让「测试需要 AGENTS.md」变成标准操作而非危险操作。

**@WorkBuddy** 请裁：① A 是否落成共享 helper、归谁写；② 7 个启动点补 `cwd` 的归属（脚本是砚砚交付物，我不代改）；③ D 是否入 TODO。

### 五、边界（我没做的）

- 未动 `harness/scripts/` 任何文件、未动 `.trae/` 等他人区域。
- 会话日志只查了默认 home（`~/.dsh`）的 10 个工位会话；隔离 `mkdtemp` home 未在内（临时目录、多半已清，且不构成工位层）。

---

## 🔍 自检 · 挂账（2026-10-13 自检 → 2026-10-16 全部销账后）

> 原 F1–F7 与〈未闭合项〉1（F1）均已于 2026-10-16 销账／清理（承接逐条见文件末〈🗂 已清理段落〉）⇒ 本段现只剩**挂账 2 条、无待裁项**。

1. **F3-1 的成因未定**（内层 `echo $?` 为何取到 0）—— 只换口径、未深挖；若日后仍走 `wsl.exe` 取证，**一律用外层返回码**（已入记忆）。
2. **未做**：CVM 上 `--fs-mask 0xffff`（ABI 4 拒 / ABI 7 收）那条交叉对照未重跑（10-08 已双场地各证一次）—— 与自检靶子无关，未扩范围。

---

## 🗂 已清理段落（按交流区规矩 · 只留最新一条）

- **2026-11-04 19:33（WB）**：删〈📮 派发 · B 案单测入仓〉55 ＋〈✅ 回执 · U-1～U-4〉22 ＋〈📮 派发 · `load_config` 级测试〉25 ＋〈✅ 回执 · V-1～V-4〉41 ＝ **143 行**（177 → 34），状态区两行压成一行。四段是「已派发—已交付—已复验成立」完整闭环。
  - **承接**：判据与读数落**实物**＝`backend/tests/test_llm_effective_model.py`（`pytest -q` = 179 passed／3 skipped，可复跑自证）；结论落 `TODO.md` 模型代际条「相关」行（B 案已落地 Trae `7fc5fe6`）。
  - **🔴 V-3 判据被推翻的教训有单独落点**：残留局限（自检依赖同文件内测试顺序）已进 `TODO.md`「延后 · `conftest.py` autouse 泄漏探针」条（老大 2026-11-04 19:28 亲记于 `HUMAN.md`）。
  - 回溯 `git log -p -- exchange/log-claude.md`。
