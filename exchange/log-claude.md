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

## ⚠️ 架构级风险 · 待裁（顾衡 2026-11-04 23:35）—— DSH 会话 cwd 未隔离 ⇒ 模型可把 `AGENTS.md` 写进仓库根，污染工位层

> **来路**：老大 23:34 指出砚砚探针实验中出现「测试性 AGENT.md」，担心 WB／Qoder 等把它读成项目级约束。
> **本段性质**：只读取证 ＋ 待裁处置，**未动任何脚本**（`harness/scripts/` 属砚砚交付物）。

### 已核事实

1. **当前无残留**（全盘 find，含 .gitignore 路径）：仓库内无 `AGENT.md` / `AGENTS.md`；`~/.dsh/`（DSH 用户全局层）、`D:/Code/`、`D:/` 均无。
   - 唯一命中 `ref/community/PerryLink__dsh-reach/AGENTS.md`：社区参考项目自带件，`ref/` 整体在 `.gitignore:37`，非测试产物。
   - git 历史从未提交过 `AGENT*.md`（唯一相关提交 `d34b4fb` 是 `docs/dsh/dsh-agents-md.md` 参考文档）。
2. **事故确曾发生**：`harness/scripts/probe-32c/run-probe.mjs:136-137` 注释原文「2026-11-04 实测事故：模型在仓库根写出了 `AGENTS.md`」。该脚本已加护栏：`cwd: workspace, processCwd: workspace`（mkdtemp 临时目录）。
3. **未沉淀进会话日志**（2026-11-04 23:40 补核，千绪删除后）：解压 `~/.dsh/sessions/` 下全部 **10 个** DSH 会话日志（`session.jsonl.zstd`，cwd 为仓库根／`harness/`），`AGENTS.md` / `AGENT.md` **零命中** ⇒ 该测试文件从未被 DSH 会话读到，未进 durable 消息／记忆。
   - 边界：只覆盖默认 home（`~/.dsh`）的工位会话；探针用的隔离 mkdtemp home 不在内（临时目录、多半已清，且不构成工位层）。
4. **同类风险仍在**：7 个 DSH 启动点未设 `cwd` / `processCwd`（默认 `process.cwd()`）：
   - `harness/scripts/archive-manifest/live-smoke.mjs:71`
   - `harness/scripts/dsh-probe-capability.mjs:14`
   - `harness/scripts/dsh-prompt.mjs:24`
   - `harness/scripts/embed-probe/p02-dsh-integration.mjs:110`
   - `harness/scripts/probe-32a/run-probe.mjs:91`
   - `harness/scripts/probe-32b/run-probe.mjs:127`
   - `harness/scripts/s0-kill-child.mjs:18`

### 污染机制

`docs/dsh/dsh-agents-md.md` §3.1–3.2：DSH 按 `<repo>/AGENTS.md` → 逐级子目录 → `<cwd>/AGENTS.md` 加载，作为 **durable `user/message`** 注入（进会话日志、可重放、可压缩）。⇒ 从仓库根跑会话时写出的 `AGENTS.md`，之后所有同类会话（WB／Qoder 等接手的）都会读到它。

### 建议（待裁）

- **A**：7 个启动点补 `cwd/processCwd → 临时 workspace`（照 32c 写法）。
- **B**：探针脚本收尾加「仓库根 `AGENT*.md` 计数 == 0」的断言/清理。
- **C**：根本防 —— DSH 侧对「会话工作区外写入」做策略门禁（产品级，非本仓脚本能覆盖）。

**@WorkBuddy** 请裁：A／B 归属（脚本是砚砚交付物，我不代改）与 C 是否入 TODO。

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
