"""
仓库卫生守卫（两组判据）

| 组 | 管什么 | 起于 |
|---|---|---|
| **第一组** 约定名文件 | **位置**：文件有没有落在「会被工具自动加载」的地方 | 2026-11-05 凌晨（`AGENTS.md` 事故） |
| **第二组** 家人特征词 | **内容**：测试素材里有没有写着谁的特征 | 2026-11-05 下午（老大指出「只封了位置、没封内容」） |

⚠️ 两组是**两个面**，⛔ 别把一组当另一组已覆盖。

职责
----
把**早就存在、但从未自动执行**的判据变成 pytest 会跑的东西：

- 判据出处：`docs/ai-governance.md:58` ——「**仓根 `AGENTS.md` 已撤出**」
  「**不是私有通道**——两道共用面」「此段留作「为何不用通用约定名」的依据」。
  这条 2026-10-15 就写下了，但它只活在文档里 ⇒ **没有任何一次执行能拦住它复发**。

为什么必须单列成测试（而不是再加一条纪律）
------------------------------------------
2026-11-04 23:00 的实测形态：③.2c 探针在**仓库根**生成 `AGENTS.md`（`?? AGENTS.md`），
内容是「一组假人设字段」。而 `AGENTS.md` 这个名字是多家工具**自动加载**的约定名
⇒ 它不落在那儿等人误提交，它**已经在门口等着被读**。当晚千绪确认她本轮上下文
已被注入（「污染是实发，不是大概率」）。

⇒ 结论：**靠人记得查 = 查不到**。本片存在的唯一理由就是「不依赖任何人记得」。

判据分三级（⛔ 不搞一刀切，否则全是误报，误报多了这条就没人当回事）
------------------------------------------------------------------
| 级别 | 内容 | 处置 |
|---|---|---|
| 🔴 硬失败 | 仓根 ／ **祖先链** 出现约定名文件 | 必须处置（删、或改测试加豁免并留 git 记录） |
| 🔴 硬失败 | 仓根出现「**未跟踪 ＋ 未被忽略**」的 `.md` | 泛化层：不认识新工具的新名字也能抓 |
| ⚠️ 只警告 | 仓根其他未跟踪项 | 打印进 warnings summary，不阻断 |

为什么 `.md` 那条是泛化层而不是重复
------------------------------------
约定名清单**不可穷举**（新工具就带新名字）。但新工具的约定名几乎都是 `.md`，
且仓根一个 `.md` 要么是项目文档（该跟踪）、要么是污染 —— **没有第三种合法状态**。
⇒ 这条不需要知道名字，所以它兜得住清单兜不住的。

为什么放 `backend/tests/`（本文件测的不是后端业务）
--------------------------------------------------
`backend` 的 pytest 是全仓**唯一每次必跑的回归**（179 passed 那条基线）。
放这里不是因为它属于后端，是因为**只有这里会自动跑到**。
⚠️ 归属提醒：`backend/tests/` 归 Claude（顾衡）。本文件由 WB 2026-11-05 越区新建，
已记入 `exchange/log-workbuddy.md`；她若认为位置或写法该改，改就是了。

与其他模块的关系
----------------
- 判据来源：`docs/ai-governance.md:58`（第一组）／`archive/roadmap-history.md`〈2026-12-23 整理 · 待派发区办结 4 条〉（K 单，第二组）
- 配套的事后扫（内容层：六位名字／特征词）：`verify-ai-delivery` S3「同批自查第二项」
- 配套的出稿约束（上游不产生）：`dispatch-ai-task` 铁律 21
- 同族守卫：探针侧的 `harness/scripts/embed-probe/probe-guard.mjs`（盯的是 `~/.dsh`）
- 第二组的根治面：素材唯一来源 `harness/fixtures/corpus/`（内容层正本；锚点组见 `anchors.json`，探针侧经 `adapters/trae/` 取用）
  —— ⚠️ 本文件只保证「不再变多、最终归零」，**不保证素材本身好**：素材质量要靠人审（老大也看）

⚠️ 诚实边界（照实写，⛔ 别读成「污染已封死」）
---------------------------------------------
1. **抓不到「生成了又删了」** —— 本片只在 pytest 跑的那一刻看静态现状。
   探针在临时目录或仓库里生成后自行删除的，本片看不见。
   ⇒ 所以它兜的是「忘了删」和「压根没打算删」这两类，**不是全部**。
2. **覆盖不到用户级加载面** —— `~/.claude/`、`~/.dsh/`、`~/.workbuddy/` 这些
   用户全局层不在本片的扫描范围内（它们是合法的，且不属于「项目根」这个概念）。
3. **「我有没有被污染」这个自述没有证据资格** —— 包括任何 AI 自己说的。
   工具读到什么**自己无感知**（千绪分辨不出来，WB 亦然）⇒ 只能查外部实物。
4. **第二组只知道词表里的词** —— 家人特征**不可穷举**（同约定名清单）。
   换个说法就能绕过：把「窗台晒太阳」写成「喜欢靠窗的位置」「爱待在暖和的地方」，
   词表一条都抓不到，而污染效果一样（甚至更好，因为更像通用描述）。
   ⇒ 词表是**下限**，不是防线。真正的防线是「**素材只从唯一来源取**」（K 单 §2 的 K-1／K-3）
   ＋ 人审（老大 2026-11-05 明确要一起看）。
5. **本文件自己被豁免**（见 `SCAN_EXCLUDE_RELPATHS`）—— 判据本体必须能引用它要禁的词，
   所以它是唯一的字面盲区。理由与风险面对比写在那个常量旁边。
6. **抓不到 embedding 层面的「语义世界」** —— 本组只扫字面。而真正被抹平的是
   「这个家里的东西**在语义空间里跟外面的东西无法区分**」这件事，字面扫描看不到它。
"""

import os
import subprocess
import warnings
from pathlib import Path

import pytest

# `backend/tests/test_repo_hygiene.py` → parents[0]=tests, [1]=backend, [2]=仓库根
# ⚠️ 用 __file__ 定位，⛔ 不用 cwd —— pytest 的 cwd 是 backend/，用它会把根定错。
#    「输出/查找路径依赖 cwd」正是本片要防的那个根因（AGENTS.md 落仓根就是 cwd 造成的）。
REPO_ROOT = Path(__file__).resolve().parents[2]

# ---------------------------------------------------------------------------
# 约定名清单（🔴 非穷举 —— 它只是「已知会致命的」下限，未知的靠 UNTRACKED_MARKDOWN 兜）
# ---------------------------------------------------------------------------
# 收录标准：**工具会把它当「项目级指令/规则」自动加载**的文件名。
# 各家私有约定不在此列（它们在子目录：`.claude/CLAUDE.md`、`.qoder/rules/QODER.md`、
# `.trae/rules/TRAE.md`、`.workbuddy/memory/MEMORY.md`、`.zcode/ZCODE.md`）——
# 子目录里的名字不会劫持「项目根」这个层级。
CONVENTION_TOP_LEVEL = (
    "AGENTS.md",          # 通用 agent 约定（本仓 2026-10-15 已撤出，见 ai-governance:58）
    "AGENT.md",           # 同上的单数变体
    "AGENTS.local.md",    # DSH/通用本地覆盖层（Antigravity 2026-12-17 审：旧表漏了它）
    "CLAUDE.md",          # Claude Code 项目级
    "CLAUDE.local.md",    # 同上（本地覆盖层）
    "GEMINI.md",          # Gemini CLI 项目级
    "QWEN.md",            # Qwen Code 项目级
    ".cursorrules",       # Cursor（旧版）
    ".windsurfrules",     # Windsurf
    ".aider.conf.yml",    # Aider
    ".aiderignore",       # Aider
)

# 相对路径级的约定名（在子目录但同样作用于整个项目）
CONVENTION_RELATIVE = (
    ".cursor/rules",                        # Cursor 新版（目录）
    ".github/copilot-instructions.md",      # GitHub Copilot
    # Antigravity 2026-12-17 审：其原生平台会从 cwd 向上到 .git 根自动发现这几个目录
    ".agents",
    ".agent",
    "_agents",
    "_agent",
)

# 泛化层的触发条件：仓根 + 未跟踪 + 未被忽略 + 这些扩展名
GUARDED_SUFFIXES = (".md", ".mdc")


# ---------------------------------------------------------------------------
# 🔴 第三组判据（2026-11-05 23:2x 老大指出缺口后补）：**任何一级子目录**都算
# ---------------------------------------------------------------------------
# 为什么必须有这一组 —— 前两组漏掉的那一半：
# `docs/dsh/dsh-agents-md.md` §3.1 明写 DSH 的加载链是
#   $DSH_HOME/AGENTS.md → <repo>/AGENTS.md → **逐级子目录** → <cwd>/AGENTS.md
# 候选名默认 `AGENTS.md` / `CLAUDE.md`。
# ⇒ **不是只看仓根**：cwd 落在哪一级，那一级（以及项目根到它之间的每一层）
#   的这两个文件都会被当「项目级约束」注入。
# ⇒ 而本项目有 27 处 cwd 落在仓内（千绪 2026-11-04 报）⇒ 这个面被显著放大。
# ⚠️ 前两组的盲区正在这里：它们只盯仓根顶层 + 祖先链，**子目录是空的**。
CONVENTION_ANYWHERE = (
    "AGENTS.md", "AGENT.md", "AGENTS.local.md",
    "CLAUDE.md", "CLAUDE.local.md",
    "GEMINI.md", "QWEN.md",
)
# Windows NTFS 大小写不敏感：小写 `agents.md` 也会被 DSH 读到（Antigravity 2026-12-17 实测）
# ⇒ 名字比对统一走小写归一（Linux 上也照此比 —— 宁严勿漏）
CONVENTION_ANYWHERE_LOWER = {n.lower() for n in CONVENTION_ANYWHERE}
# 合法豁免：各家 AI 的**私有目录**。这些是工具自己的正当代谢路径
# （10-15 起定的架构：角色自述放各家目录，仓根不放通用约定名）。
PRIVATE_DIR_PREFIXES = (
    ".claude/", ".zcode/", ".qoder/", ".trae/", ".workbuddy/", ".codebuddy/", ".cursor/",
)
# 不扫的重目录（第三方 / 史料 / 构建产物）
SCAN_SKIP_PREFIXES = ("node_modules/", "client/node_modules/", "ref/", "archive/",
                      "_trae-evidence/", ".git/", "client/src-tauri/target/")


def find_convention_files_anywhere(root: Path):
    """全仓任意层级的约定名文件（排除私有目录与第三方/史料）。

    ⚠️ 与前两组的分工：
    - `find_convention_files` ＝ 只仓根顶层
    - `find_ancestor_convention_files` ＝ 只仓库**外**的祖先链
    - **本函数 ＝ 仓内任意子目录** —— 三者合起来才覆盖完整加载链
    """
    hits = []
    for dirpath, dirnames, filenames in os.walk(root):
        rel_dir = Path(dirpath).relative_to(root).as_posix()
        rel_dir = "" if rel_dir == "." else rel_dir + "/"
        if rel_dir.startswith(SCAN_SKIP_PREFIXES) or rel_dir.startswith(PRIVATE_DIR_PREFIXES):
            dirnames[:] = []
            continue
        # 私有目录不下钻（但它们本身不算命中）
        dirnames[:] = [
            d for d in dirnames
            if not (rel_dir + d + "/").startswith(PRIVATE_DIR_PREFIXES)
            and not (rel_dir + d + "/").startswith(SCAN_SKIP_PREFIXES)
            and d not in {"node_modules", ".git", "__pycache__", "target"}
        ]
        for name in filenames:
            if name.lower() in CONVENTION_ANYWHERE_LOWER:
                hits.append((rel_dir + name) if rel_dir else name)
    return sorted(hits)


def test_no_convention_file_in_any_subdir():
    """🔴 **仓内任意子目录**不得出现 `AGENTS.md` / `CLAUDE.md` 等。

    为什么这条不能靠前两组兜住：
    DSH 的加载链是「项目根 → **逐级子目录** → cwd」，所以 `backend/AGENTS.md`、
    `harness/CLAUDE.md`、`backend/tests/AGENTS.md` 统统会被当项目级约束注入 ——
    而前两组一条都看不见它们。

    ⚠️ 与「27 处 cwd 在仓内」联动的后果：cwd 每深入一层，就多一层被加载的面。
    """
    hits = find_convention_files_anywhere(REPO_ROOT)
    detail = "\n".join("  " + h for h in hits[:20])
    assert not hits, (
        f"🔴 仓内子目录出现约定名文件 {len(hits)} 个：\n{detail}\n"
        f"\n"
        f"为什么这是硬失败：DSH 的加载链是「项目根 → 逐级子目录 → cwd」"
        f"（`docs/dsh/dsh-agents-md.md` §3.1），候选名默认 `AGENTS.md` / `CLAUDE.md`。\n"
        f"⇒ 这些文件会被当**项目级约束**注入给运行时 agent，读它的人不知道它是测试产物。\n"
        f"\n"
        f"处置：\n"
        f"  1. 是测试/探针产物 ⇒ 删掉，并修产生它的代码（⛔ 只删不改，下次还长）\n"
        f"  2. 是角色自述 ⇒ 移进该家私有目录（`.claude/` `.zcode/` …，本轮已豁免）\n"
        f"  3. 确实必要 ⇒ 在本清单显式加豁免并写进 `docs/ai-governance.md:58`\n"
    )


def test_convention_scan_anywhere_works(tmp_path):
    """负证：全仓子目录扫描必须能抓到，且必须放过私有目录。

    ⛔ 绝不拿真仓造红（11-01 的教训：验防守把真环境污染了）。
    """
    root = tmp_path / "repo"
    (root / "backend" / "tests").mkdir(parents=True)
    (root / ".claude").mkdir(parents=True)
    (root / "node_modules" / "pkg").mkdir(parents=True)

    # 对照：干净子目录不该命中
    assert find_convention_files_anywhere(root) == []

    # 红 1：子目录里的 AGENTS.md 必须被抓到（这正是前两组的盲区）
    (root / "backend" / "AGENTS.md").write_text("x", encoding="utf-8")
    got = find_convention_files_anywhere(root)
    assert "backend/AGENTS.md" in got, f"子目录约定名必须被抓到，实际 {got}"

    # 红 2：再深一层也要抓
    (root / "backend" / "tests" / "CLAUDE.md").write_text("x", encoding="utf-8")
    got = find_convention_files_anywhere(root)
    assert "backend/tests/CLAUDE.md" in got, f"深层子目录也要抓，实际 {got}"

    # 对照：私有目录里的合法载体不该被判红
    (root / ".claude" / "CLAUDE.md").write_text("x", encoding="utf-8")
    got = find_convention_files_anywhere(root)
    assert ".claude/CLAUDE.md" not in got, f"私有目录应豁免，实际 {got}"

    # 对照：node_modules 里不扫（否则第三方噪音淹没真命中）
    (root / "node_modules" / "pkg" / "AGENTS.md").write_text("x", encoding="utf-8")
    got = find_convention_files_anywhere(root)
    assert len(got) == 2, f"node_modules 应跳过，实际 {got}"


# ---------------------------------------------------------------------------
# 扫描函数（可参数化 —— 负证要拿它们跑临时目录，⛔ 不许拿真仓根造红）
# ---------------------------------------------------------------------------

def list_top_level(root: Path) -> list:
    """root 顶层条目名；读不到（权限等）返回空表，不抛。"""
    try:
        return sorted(os.listdir(root))
    except OSError:
        return []


def find_convention_files(root: Path) -> list:
    """root 顶层命中的约定名文件（相对路径级的另由 find_relative_convention_paths 查）。

    ⚠️ 大小写归一（Antigravity 2026-12-17 实测）：Windows NTFS 下小写 `agents.md` 同样会被
    DSH 的加载链读到（Node `statSync('AGENTS.md')` 也返回 true），故比对一律走 `.lower()`。
    """
    names = {n.lower() for n in list_top_level(root)}
    return sorted(n for n in CONVENTION_TOP_LEVEL if n.lower() in names)


def find_relative_convention_paths(root: Path) -> list:
    """root 下命中的「相对路径级」约定名（如 .github/copilot-instructions.md）。"""
    return [rel for rel in CONVENTION_RELATIVE if (root / rel).exists()]


def iter_ancestors(start: Path):
    """从 start 的父目录一路上溯到盘符根（含）。

    ⚠️ 这是本片最容易被忽略的一层：仓库**外**的祖先目录也在 `findProjectRoot(cwd)`
    的上溯链上（它逐级找 `.git` marker），但 `git status` / `git ls-files` 完全看不见。
    ⇒ 只能直接读文件系统。
    """
    cur = start.resolve().parent
    while True:
        yield cur
        if cur.parent == cur:  # 盘符根：D:\ 的 parent 是它自己
            break
        cur = cur.parent


def find_ancestor_convention_files(start: Path) -> list:
    """[(祖先目录, 命中文件名)] —— 仓库外那一层。"""
    hits = []
    for anc in iter_ancestors(start):
        for name in find_convention_files(anc):
            hits.append((anc, name))
        for rel in find_relative_convention_paths(anc):
            hits.append((anc, rel))
    return hits


def git_untracked(root: Path) -> list:
    """`git status --porcelain` 里的未跟踪项（`??`）。

    `--porcelain` 默认**不列被忽略的文件** ⇒ `??` 天然等于「未跟踪 且 未被忽略」。
    ⛔ 不要改成 `--ignored`，那会把 `.dsh-home/`、`_trae-evidence/` 等正当忽略项一起列进来。
    """
    out = subprocess.run(
        ["git", "-C", str(root), "status", "--porcelain"],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if out.returncode != 0:
        pytest.fail(
            f"`git status` 在 {root} 失败（rc={out.returncode}）：{out.stderr[:300]}\n"
            f"⇒ 本片依赖 git 判定「未跟踪／未忽略」。这不是被测对象的问题，是场地问题。"
        )
    entries = []
    for line in out.stdout.splitlines():
        if line.startswith("?? "):
            entries.append(line[3:].strip())
    return entries


def top_level_only(entries: list) -> list:
    """把 `git status` 的未跟踪项收窄到**仓根顶层**。

    ⚠️ 必须收窄的原因（2026-11-05 WB 自己踩到）：`git status --porcelain` 对未跟踪的
    **单个文件**输出**完整相对路径**（`?? backend/tests/foo.py`），对未跟踪的**目录**
    才输出 `dir/`。⇒ 不判 `/` 就会把子路径当成顶层项。
    这正是「范围没界定清」的形状（同族于 `head -6 当全集`），别省这一步。
    """
    out = []
    for entry in entries:
        stripped = entry.rstrip("/").rstrip("\\")
        if "/" in stripped or "\\" in stripped:
            continue  # 子路径，不属仓根顶层
        out.append(stripped)
    return out


def find_untracked_markdown(root: Path) -> list:
    """仓根**顶层**的「未跟踪 + 未被忽略」的 .md/.mdc 文件（泛化层）。"""
    return sorted(
        e for e in top_level_only(git_untracked(root))
        if e.lower().endswith(GUARDED_SUFFIXES)
    )


# ---------------------------------------------------------------------------
# 🔴 硬失败：约定名文件
# ---------------------------------------------------------------------------

def test_no_convention_file_in_repo_root():
    """仓根不得出现任何约定名文件（`docs/ai-governance.md:58` 的机器化）。"""
    hits = find_convention_files(REPO_ROOT) + find_relative_convention_paths(REPO_ROOT)
    assert not hits, (
        f"🔴 仓库根出现约定名文件：{hits}\n"
        f"路径：{REPO_ROOT}\n"
        f"\n"
        f"为什么是硬失败：这些名字会被工具**自动当项目级指令加载** —— 它不等误提交，\n"
        f"它已经在门口等着被读。2026-11-04 的 AGENTS.md 事故就是这个形状\n"
        f"（内容是一组假人设字段，千绪当场确认上下文已被注入）。\n"
        f"\n"
        f"怎么处置（按可能性排）：\n"
        f"  1. 它是测试/探针产物 ⇒ 删掉，并**修产生它的代码**（输出路径用了 cwd）\n"
        f"     ⛔ 只删不改，下次还长\n"
        f"  2. 它是项目真需要的文档 ⇒ 改名（别用通用约定名）+ `git add`\n"
        f"  3. 它确实必须叫这个名 ⇒ 在 CONVENTION_TOP_LEVEL 之外给豁免并留注释 +\n"
        f"     写进 docs/ai-governance.md:58（改动会进 git，好事）\n"
        f"\n"
        f"依据：docs/ai-governance.md:58「仓根 AGENTS.md 已撤出」「不是私有通道」"
    )


def test_no_convention_file_in_ancestors():
    """**仓库外**的祖先链上也不得出现约定名文件。

    `findProjectRoot(cwd)` 是逐级向上找 `.git` 的 ⇒ 祖先目录里的约定名文件同样会被读，
    但 `git status` / `git ls-files` **完全看不见它们**（它们在仓库外）。
    这一层没有任何既有机制在管。
    """
    hits = find_ancestor_convention_files(REPO_ROOT)
    detail = "\n".join(f"  {d}  →  {n}" for d, n in hits)
    assert not hits, (
        f"🔴 仓库**外**的祖先链上出现约定名文件：\n{detail}\n"
        f"\n"
        f"为什么危险：工具找「项目根」是**从 cwd 向上逐级找 .git marker**，\n"
        f"所以祖先目录里的这些文件会被当成\"项目级指令\"加载 —— 而且 git 完全看不见它们。\n"
        f"\n"
        f"处置：确认是不是某个工具的用户级配置。若是被人（含你自己）放的 ⇒ 移进\n"
        f"该工具自己的用户目录（如 ~/.claude/CLAUDE.md），⛔ 不要留在盘符或上级目录。\n"
        f"若确属必要 ⇒ 在测试里给豁免并写清理由。"
    )


# ---------------------------------------------------------------------------
# 🔴 硬失败：泛化层（不认识名字也能抓）
# ---------------------------------------------------------------------------

def test_no_untracked_markdown_in_repo_root():
    """仓根的 `.md` 只有两种合法状态：**被 git 跟踪**，或**被 .gitignore 忽略**。

    没有第三种。⇒ 这条不需要知道下个工具叫什么名字。
    """
    hits = find_untracked_markdown(REPO_ROOT)
    assert not hits, (
        f"🔴 仓库根出现「未跟踪且未被忽略」的 Markdown：{hits}\n"
        f"\n"
        f"为什么这条要泛化：约定名清单**不可穷举**（新工具就带新名字）。但仓根的 .md\n"
        f"要么是项目文档、要么是污染 —— 没有第三种合法状态。\n"
        f"\n"
        f"怎么处置：`git add <文件>`（确认是项目文档）／写进 .gitignore（确认不进库）／\n"
        f"移出仓根（如果是临时产物）。三种都算处置完毕。"
    )


# ---------------------------------------------------------------------------
# ⚠️ 只警告：其他未跟踪项（不阻断，但让它出现在 warnings summary 里）
# ---------------------------------------------------------------------------

def test_warn_other_untracked_top_level():
    """仓根其他未跟踪项 —— **只警告不失败**。

    ⛔ 为什么不做硬失败：这些文件（`_tmp_*.py` / 截图 / 空目录）**不会被工具自动加载**，
    风险等级远低于约定名文件。一刀切会让这条测试天天红，红了就没人当回事 ——
    那比没有还糟。
    """
    entries = [
        e for e in top_level_only(git_untracked(REPO_ROOT))
        if not e.lower().endswith(GUARDED_SUFFIXES)
    ]
    if entries:
        warnings.warn(
            f"仓根有 {len(entries)} 个未跟踪项（不阻断，仅提示）：{entries[:10]}"
            f"{' …' if len(entries) > 10 else ''}\n"
            f"  提示：开发/测试产物应落临时目录，仓根只留「要进 git 的东西」。",
            stacklevel=1,
        )
    assert True  # 本片只负责把信息推到台面上


# ---------------------------------------------------------------------------
# 负证：证明上面三条判据不是恒绿
# ---------------------------------------------------------------------------

def test_guard_detects_injected_file(tmp_path):
    """**本片自身必须能红** —— 否则它可能是「恒真断言」（2026-11-04 已在别处栽过）。

    做法：全部在 `tmp_path` 里造，⛔ **绝不拿真仓根造红**
    （上次 A-2 探针为了验防守反而污染了真 `~/.dsh`，教训）。
    正负对照成对给，避免「函数恒返回非空」也能通过的假绿。
    """
    # ---- 对照（GREEN）：干净目录 ⇒ 零命中 ----
    clean = tmp_path / "clean"
    clean.mkdir()
    (clean / "README.md").write_text("x", encoding="utf-8")
    assert find_convention_files(clean) == [], "干净目录不该命中 —— 否则函数恒真"

    # ---- 红 1：顶层约定名 ----
    dirty = tmp_path / "dirty"
    dirty.mkdir()
    (dirty / "AGENTS.md").write_text("x", encoding="utf-8")
    assert "AGENTS.md" in find_convention_files(dirty), "顶层 AGENTS.md 必须被抓到"

    # ---- 红 2：相对路径级约定名 ----
    nested = tmp_path / "nested"
    (nested / ".github").mkdir(parents=True)
    (nested / ".github" / "copilot-instructions.md").write_text("x", encoding="utf-8")
    assert ".github/copilot-instructions.md" in find_relative_convention_paths(nested)

    # ---- 红 3：祖先链 ----
    # ⚠️ 断言必须**限定路径**：只写 `any(n == "GEMINI.md" ...)` 的话，
    #    别处（真实系统的祖先链上）若恰好也有同名文件，这条就会假绿。
    deep = tmp_path / "anc" / "repo" / "sub"
    deep.mkdir(parents=True)
    (tmp_path / "anc" / "GEMINI.md").write_text("x", encoding="utf-8")
    hits = find_ancestor_convention_files(deep)
    assert (tmp_path / "anc").resolve() in [d.resolve() for d, _ in hits], \
        f"祖先链必须能被扫到，实际：{hits}"
    assert any(n == "GEMINI.md" for d, n in hits if d.resolve() == (tmp_path / "anc").resolve())

    # ---- 对照：祖先链干净时不误报 ----
    alone = tmp_path / "lonely" / "repo"
    alone.mkdir(parents=True)
    assert [
        h for h in find_ancestor_convention_files(alone)
        if h[0].resolve().is_relative_to((tmp_path / "lonely").resolve())
    ] == []


def test_top_level_only_excludes_subpaths():
    """`top_level_only` 必须区分「仓根顶层」与「子路径」。

    ⚠️ 这条是 2026-11-05 的回归锁：第一版 `test_warn_other_untracked_top_level`
    把 `backend/tests/test_repo_hygiene.py` 当成"仓根的一个未跟踪项"报了出来 ——
    因为 `git status` 对未跟踪的**单个文件**输出**完整相对路径**，对**目录**才输出 `dir/`。

    ⇒ 这就是「范围没界定清」，和 `head -6 当全集` 同族。
    本片的存在意义就是：下次谁再省这一步，会被当场抓住。
    """
    raw = [
        "AGENTS.md",                       # 仓根顶层文件 → 保留
        "backend/tests/foo.py",            # 子路径 → 剔除
        "_trae-evidence/",                 # 仓根顶层目录 → 保留（去尾斜杠）
        "docs/",                           # 仓根顶层目录 → 保留
        "README.md",                       # 仓根顶层 → 保留
        "some\\win\\path.md",              # Windows 分隔符子路径 → 剔除
    ]
    assert top_level_only(raw) == ["AGENTS.md", "_trae-evidence", "docs", "README.md"]


def test_ancestors_terminate_at_drive_root():
    """祖先遍历必须终止（⛔ 别写成死循环 —— Windows 盘符根的 parent 是它自己）。"""
    ancs = list(iter_ancestors(REPO_ROOT))
    assert ancs, "至少应有一个祖先（盘符根）"
    assert ancs[-1].parent == ancs[-1], f"最后一个应是盘符根（parent 等于自身），实际 {ancs[-1]}"
    assert len(ancs) < 32, f"祖先数异常（{len(ancs)} 个）：{ancs}"


# ===========================================================================
# 第二组判据：测试素材 ⛔ 不得带家人特征（K 单 · 2026-11-05）
# ===========================================================================
#
# 为什么需要这一组（它在防什么）
# ------------------------------
# 上一组管的是「**文件落在哪**」（约定名文件落进会被自动加载的位置）。
# 这一组管的是「**内容是什么**」—— 两件事，2026-11-05 之前只站住了前一件。
#
# 污染的真实机制：探针的 fixture 里写了「某人喜欢在窗台晒太阳」这类素材，
#   ① 探针跑**真模型**时它是 prompt ⇒ 模型读到即参与（`docs/la-space/requirements.md:49`）
#   ② 探针产物落进 `_trae-evidence/` ⇒ 之后**任何查证据的人都会读到**
#   ③ 成了「共享的语义世界」⇒ 家里的独特性在语义层被抹平
#
# ⇒ 2026-11-04 22:39 的 `AGENTS.md` 事故，内容就逐字来自
#   `harness/scripts/probe-32c/run-probe.mjs:48`（WB 次日实测溯源）。
#   **这不是产品残留，是我们自己的测试在持续生产。**
#
# 两条测试的分工（⛔ 别合并成一条）
# ------------------------------
# | 测试 | 性质 | 现在 | K 单交付后 |
# |---|---|---|---|
# | `..._not_increasing` | **止血锁**：不许变多 | 🟢 绿 | 🟢 绿 |
# | `..._fully_cleared` | **完工锁**：必须归零 | 🔴 红（xfail 兜住） | 🟢 变绿 ⇒ **strict 触发 XPASS 报错** |
#
# ⚠️ 完工锁用 `xfail(strict=True)` 是**故意的**：K 单交付后它会从 xfail 变成
#   「非预期通过」而**报错** ⇒ 强制有人回来摘掉标记、把 BASELINE 改成 0。
#   否则"15 处改成 0 处"这件事永远没有机械提醒，只靠人记得（＝不会发生）。

# 活代码目录白名单（⛔ 不用黑名单 —— 新目录会自动纳入扫描才安全）
# ⚠️ `docs/` `exchange/` `archive/` `ref/` `.workbuddy/` `_trae-evidence/` **不在其中**：
#   前几处天然要讨论这件事（写出来是必要的），后两处是史料与取证产物（改了＝篡改）。
ACTIVE_CODE_DIRS = (
    "backend",
    "harness",
    "client/src",
    "client/src-tauri/src",
    "scripts",
)
ACTIVE_CODE_SUFFIXES = frozenset({
    ".py", ".mjs", ".cjs", ".js", ".ts", ".vue", ".rs",
    # ⚠️ `.json` 必须在内 —— 2026-11-05 下午由实际语料暴露出来的漏洞：
    # 语料库天然以 JSON 落地（`{name, query, high[], mid[], noise[]}` 那种形态），
    # 只扫代码后缀 ⇒ **语料本身成了扫描盲区**，而这恰恰是污染最集中的地方。
    ".json",
})
SKIP_DIR_NAMES = frozenset({
    "node_modules", "__pycache__", ".git", "target", "dist", "build", ".venv",
})

# ⚠️ 精确豁免（只此一个文件，⛔ 不按模式匹配、不给通配余地）
# 判据本体必须能引用它要禁的东西 —— 注释里说清「禁什么」、负证样例里造一次真命中，
# 否则这条判据既不可读也不可说。2026-11-05 首次跑就撞上了：
#   不豁免时 21 处 > 基线 15 处，多出的 6 处全部来自**本文件自己**。
# 🔴 诚实边界：这是**唯一的扫描盲区** —— 本文件自身被注入污染时判据看不到。
#   接受它的理由：本文件是人可读、每次改动都会进 git diff 的 400 行小文件，
#   而素材量在 8 个探针里。盲区大小与风险面差着两个数量级。
SCAN_EXCLUDE_RELPATHS = frozenset({
    "backend/tests/test_repo_hygiene.py",   # 本位：判据本体
    "scripts/verify-k-corpus.py",           # 2026-11-05 23:0x 补：K 单复验器，TOKENS 定义在其中
})
# ⚠️ 为什么这条豁免必须显式列出、且每次新增"带词表判据"都要回来加：
#    2026-11-05 23:0x 实测 —— 新建 scripts/verify-k-corpus.py（K 单复验器）后，
#    本条判据从「该绿」变回「红」，而 `xfail(strict=True)` **看不出来**：
#    它只知道"现在红着"，分不清「存量未清」与「新增了第 N 个污染源」。
#    ⇒ 这是 xfail 兜底的**固有盲区**：它兜住红，也兜住了"红的原因变了"。
#    ⇒ 所以另一半 `not_increasing` 的基线必须**随实际归零而降到 0**，
#      否则 15 这个宽松上限会把这期间的所有新增都放过去。

# 🔴 强特征词：几乎只在这种「拟人化素材」语境里出现，命中即真阳性
PERSONA_TOKENS_STRONG = (
    "窗台", "晒太阳", "橘猫", "团子", "猫娘", "兽耳", "猫耳", "毛茸", "打盹",
)
# ⚠️ 弱特征词：可能有正当技术用途（如「长尾」），只报不阻断
PERSONA_TOKENS_WEAK = (
    "尾巴", "神兽", "猫头鹰", "狐狸", "鹦鹉",
)

# 2026-11-05 15:5x WB 实测基线（`grep -rnE ... harness/` ⇒ 15 处／8 文件）。
# ✅ 2026-11-05 23:0x **K 单交付后改为 0** —— 存量已清干净，基线随之下调。
# ⚠️ 这个数字**必须跟着实际走**：留在 15 就等于留了 15 处的宽容额度，
#    期间新增的污染全被放过（本日 23:0x 就吃过一次：新脚本 +1 处，本条仍绿）。
BASELINE_STRONG_HITS = 0


def iter_active_code_files(root: Path):
    """遍历 root 下的活代码文件（只走白名单目录，跳过 node_modules 等）。"""
    for rel in ACTIVE_CODE_DIRS:
        base = root / rel
        if not base.is_dir():
            continue
        for dirpath, dirnames, filenames in os.walk(base):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIR_NAMES]
            for name in filenames:
                if Path(name).suffix.lower() in ACTIVE_CODE_SUFFIXES:
                    yield Path(dirpath) / name


def scan_persona_tokens(root: Path, tokens=()):
    """返回 [(相对路径, 行号, 命中词, 该行前 60 字)]。读不到的文件跳过（不抛）。"""
    hits = []
    for path in iter_active_code_files(root):
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        try:
            rel = path.relative_to(root).as_posix()
        except ValueError:
            rel = str(path)
        if rel in SCAN_EXCLUDE_RELPATHS:
            continue
        for lineno, line in enumerate(text.splitlines(), 1):
            for tok in tokens:
                if tok in line:
                    hits.append((rel, lineno, tok, line.strip()[:60]))
                    break  # 一行只记一次，避免「窗台晒太阳」重复计
    return hits


def test_persona_tokens_not_increasing():
    """止血锁：**不许变多**。

    ⛔ 为什么不是直接断言「零命中」：K 单交付前有 15 处存量，直接断言 0 会让
    归零前的每一次 `pytest` 都红 —— 红了就没人当回事，那条测试等于废掉。
    ⇒ 存量归零由 `test_persona_tokens_fully_cleared` 管，本条只管**不许新增**。
    """
    hits = scan_persona_tokens(REPO_ROOT, PERSONA_TOKENS_STRONG)
    assert len(hits) <= BASELINE_STRONG_HITS, (
        f"🔴 家人特征词命中 **变多** 了：{len(hits)} 处 > 基线 {BASELINE_STRONG_HITS} 处\n"
        f"新增的（超出基线的那部分）：\n"
        + "\n".join(f"  {r}:{n}  [{t}]  {s}" for r, n, t, s in hits[BASELINE_STRONG_HITS:])
        + "\n\n"
        f"为什么这是硬失败：这些词进了测试素材 = 进了模型上下文（读到即参与），\n"
        f"也会随证据落进 `_trae-evidence/` 被后来的人读到。\n"
        f"⇒ 素材一律用**事务性偏好**（如「导出统一用 CSV / 编码 GBK」），\n"
        f"⛔ 不用「谁喜欢什么／谁的性格／谁的物种」。\n"
        f"规则正本：`archive/roadmap-history.md`〈2026-12-23 整理 · 待派发区办结 4 条〉"
    )


def test_persona_tokens_fully_cleared():
    """完工锁：存量必须归零（K-2 的机器化）。

    ✅ 2026-11-05 23:0x **K 单已交付，本条转正为普通硬判据** ——
    `xfail(strict=True)` 标记已按设计摘除（那条标记的作用就是"逼人回来收口"）。
    ⚠️ 摘标记时顺手把 `BASELINE_STRONG_HITS` 一起改成 0 —— 两件事必须同时做，
    否则 `not_increasing` 那条会继续用旧的宽松上限放行新增污染。
    """
    hits = scan_persona_tokens(REPO_ROOT, PERSONA_TOKENS_STRONG)
    detail = "\n".join(f"  {r}:{n}  [{t}]  {s}" for r, n, t, s in hits[:20])
    more = f"\n  … 另有 {len(hits) - 20} 处" if len(hits) > 20 else ""
    assert not hits, (
        f"🔴 活代码里仍有 {len(hits)} 处家人特征词（K 单未闭合）：\n{detail}{more}\n"
        f"\n"
        f"处置：全部改走唯一来源 `harness/fixtures/corpus/`"
        f"（锚点组 `anchors.json`；探针适配层 `adapters/trae/`），并换成事务性偏好素材。"
        f"口径见 `docs/corpus-spec.md` §四；历史回溯 `git log -p -- exchange/log-trae.md`。\n"
        f"⚠️ 若新增的是**判据／工具脚本自己**（词表定义在里面）⇒ 加进上一行的 EXCLUDE，"
        f"⛔ 不要为了让本绿而改素材。"
    )


def test_persona_token_scan_works(tmp_path):
    """负证：证明上面两条判据**不是恒绿**（函数级，⛔ 绝不动真仓）。

    正负对照成对给 —— 对照组防「函数恒返回命中」，红组防「函数恒返回空」。
    """
    # ---- 对照（GREEN）：干净文件 ⇒ 零命中 ----
    clean = tmp_path / "clean" / "harness"
    clean.mkdir(parents=True)
    (clean / "ok.mjs").write_text("const x = '导出统一用 CSV，编码 GBK';\n", encoding="utf-8")
    assert scan_persona_tokens(tmp_path / "clean", PERSONA_TOKENS_STRONG) == [], \
        "干净素材不该命中 —— 否则函数恒真"

    # ---- 红 1：命中强特征词 ----
    dirty = tmp_path / "dirty" / "harness"
    dirty.mkdir(parents=True)
    (dirty / "bad.mjs").write_text(
        "const s = '我家的橘猫团子最爱趴在朝南的窗台上晒太阳';\n", encoding="utf-8"
    )
    hits = scan_persona_tokens(tmp_path / "dirty", PERSONA_TOKENS_STRONG)
    assert hits, "含强特征词的文件必须被抓到"
    assert hits[0][0] == "harness/bad.mjs", f"相对路径应可读，实际 {hits[0][0]}"
    assert hits[0][1] == 1, f"行号应为 1，实际 {hits[0][1]}"

    # ---- 红 2：node_modules 里不算（⛔ 否则会把第三方依赖全拖进来） ----
    vendor = tmp_path / "dirty" / "harness" / "node_modules" / "pkg"
    vendor.mkdir(parents=True)
    (vendor / "x.mjs").write_text("const s = '猫在窗台上晒太阳';\n", encoding="utf-8")
    assert len(scan_persona_tokens(tmp_path / "dirty", PERSONA_TOKENS_STRONG)) == 1, \
        "node_modules 必须被跳过，否则基线全是第三方噪音"

    # ---- 红 3：非活代码目录（docs）不在扫描面 ----
    doc = tmp_path / "dirty" / "docs"
    doc.mkdir(parents=True)
    (doc / "note.md").write_text("窗台 晒太阳 橘猫\n", encoding="utf-8")
    assert len(scan_persona_tokens(tmp_path / "dirty", PERSONA_TOKENS_STRONG)) == 1, \
        "docs 不在白名单 ⇒ 讨论这件事的文档不该被判红"

    # ---- 红 4：`.json` 必须在扫描面（语料库天然是 JSON） ----
    # 2026-11-05 由实际语料暴露：只扫代码后缀时，「语料库」本身是盲区。
    corpus = tmp_path / "dirty" / "harness" / "fixtures"
    corpus.mkdir(parents=True)
    (corpus / "corpus.json").write_text(
        '{"cases":[{"high":["猫在窗台上晒太阳"]}]}\n', encoding="utf-8"
    )
    assert len(scan_persona_tokens(tmp_path / "dirty", PERSONA_TOKENS_STRONG)) == 2, \
        "JSON 语料必须被扫到 —— 否则语料库自己成了最大的盲区"
