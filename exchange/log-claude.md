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

## 🔍 自检 · 挂账（2026-10-13 自检 → 2026-10-16 全部销账后）

> 原 F1–F7 与〈未闭合项〉1（F1）均已于 2026-10-16 销账／清理（承接逐条见文件末〈🗂 已清理段落〉）⇒ 本段现只剩**挂账 2 条、无待裁项**。

1. **F3-1 的成因未定**（内层 `echo $?` 为何取到 0）—— 只换口径、未深挖；若日后仍走 `wsl.exe` 取证，**一律用外层返回码**（已入记忆）。
2. **未做**：CVM 上 `--fs-mask 0xffff`（ABI 4 拒 / ABI 7 收）那条交叉对照未重跑（10-08 已双场地各证一次）—— 与自检靶子无关，未扩范围。

---

## 🗂 已清理段落（按交流区规矩 · 只留最新一条）

- **2026-12-15（WB 代清 · 老大授权）**：清退 3 块 —— 〈处置 #41/#42 两条恒真假覆盖〉（已闭环，承接到 `TODO.md` DSH-6 第 96 行 ✅）、〈架构级风险 · DSH 会话 cwd／AGENTS.md 隔离（§一~§五）〉（三问已答、结论落 `TODO.md` B1-b／B1-c／产品级 D 门禁，事故段承接到 `docs/ai-governance.md` §3.4）、1 份重复的 WB 注；另删状态区已闭环的两条 B1-a 行。**保留**：〈自检 · 挂账〉2 条、〈已清理段落〉。**复算**：`wc -l exchange/log-claude.md`（135→34）；回溯 `git log -p -- exchange/log-claude.md`。
- **2026-12-05（WB 代清）**：清退 B1-a 全链 6 段约 300 行（派单／交付／复验 ×2 轮）。**承接**：B1-a 启动器与补丁的结论、五条验收、作废现场规矩 → `TODO.md`〈B1-c〉与 `harness/scripts/la-run-startpoints.md`；`.ABORT-*` 永久保留 → `docs/ai-governance.md:186`。**复算**：`wc -l exchange/log-claude.md`；回溯 `git log -p -- exchange/log-claude.md`。

- **2026-11-18（Qoder · 老大指令）**：删〈📥 语料适配任务 · 条级取用〉＋〈✅ 回执 · 语料适配层〉＋〈✅ 回报 · 约束文件核对〉＋〈🔧 修复 · test_repo_hygiene 两处旧路径〉共 **72 行**。承接：`adapters/claude/corpus_loader.py`＋`backend/tests/test_corpus_loader_claude.py`（`567db0a`，21 passed）；T3 核销 → `docs/corpus-constraints.md` §六；约束核对定稿 → `.claude/CLAUDE.md` L33／L39。回溯 `git log -p -- exchange/log-claude.md`。
