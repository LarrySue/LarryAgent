"""
仓库根卫生守卫：约定名文件 ⛔ 不得出现在「会被工具自动加载」的位置

职责
----
把一条**早就存在、但从未自动执行**的判据变成 pytest 会跑的东西：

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
- 判据来源：`docs/ai-governance.md:58`
- 配套的事后扫（内容层：六位名字／特征词）：`verify-ai-delivery` S3「同批自查第二项」
- 配套的出稿约束（上游不产生）：`dispatch-ai-task` 铁律 21
- 同族守卫：探针侧的 `harness/scripts/embed-probe/probe-guard.mjs`（盯的是 `~/.dsh`）

⚠️ 诚实边界（照实写，⛔ 别读成「污染已封死」）
---------------------------------------------
1. **抓不到「生成了又删了」** —— 本片只在 pytest 跑的那一刻看静态现状。
   探针在临时目录或仓库里生成后自行删除的，本片看不见。
   ⇒ 所以它兜的是「忘了删」和「压根没打算删」这两类，**不是全部**。
2. **覆盖不到用户级加载面** —— `~/.claude/`、`~/.dsh/`、`~/.workbuddy/` 这些
   用户全局层不在本片的扫描范围内（它们是合法的，且不属于「项目根」这个概念）。
3. **「我有没有被污染」这个自述没有证据资格** —— 包括任何 AI 自己说的。
   工具读到什么**自己无感知**（千绪分辨不出来，WB 亦然）⇒ 只能查外部实物。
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
)

# 泛化层的触发条件：仓根 + 未跟踪 + 未被忽略 + 这些扩展名
GUARDED_SUFFIXES = (".md", ".mdc")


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
    """root 顶层命中的约定名文件（相对路径级的另由 find_relative_convention_paths 查）。"""
    names = set(list_top_level(root))
    return sorted(n for n in CONVENTION_TOP_LEVEL if n in names)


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
