# -*- coding: utf-8 -*-
"""K 单复验器（WB 自用）—— 把「K 单复验清单」变成能跑的东西。

用法：
    python scripts/verify-k-corpus.py

设计原则：
  · 每项独立判定，⛔ 不互相兜底（一条绿不代表另一条绿）
  · 「零命中」一律配负证（拿已知含该文案的文件跑同一检索式，必须命中）
  · B 类阈值单独看 git diff —— 那是唯一「全绿了但判据已经变了」的形态
  · 只看自己的读数，⛔ 不读对方贴的输出

退出码：0 = 全绿可收；1 = 有红；2 = 尚未交付（不是错，是还没到）
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 与 TODO / log-trae 派发稿 §1 完全一致的检索式（⛔ 改这里就等于改了判据）
TOKENS = ["窗台", "晒太阳", "橘猫", "团子", "猫娘", "兽耳", "猫耳", "毛茸", "打盹"]
CODE_EXT = (".mjs", ".cjs", ".js", ".ts", ".py", ".json")
SCAN_DIRS = ["harness", "backend", "scripts"]
SKIP = {"node_modules", "__pycache__", ".git", "dist", "build", "target"}

# ⚠️ 判据本体必须能写出它要禁的词 ⇒ 它们自己是必须豁免的，否则「数命中」永远数不干净。
# 🔴 2026-11-05 22:4x 实测：不加这条时，命中清单里混进了
#    `backend/tests/test_repo_hygiene.py`（×8）和**本脚本自己**（×1）。
#    ⇒ 与 test_repo_hygiene.py 的 SCAN_EXCLUDE_RELPATHS 是同一个道理，⛔ 不是临时打补丁。
EXCLUDE_RELPATHS = {
    "backend/tests/test_repo_hygiene.py",   # 另一条判据的本体，已自带同一豁免
    "scripts/verify-k-corpus.py",           # 本脚本（TOKENS 定义在这里）
}

PROBES = [
    "harness/scripts/probe-32c/run-probe.mjs",
    "harness/scripts/embed-probe/p02-dsh-integration.mjs",
    "harness/scripts/embed-probe/p02-recall-probe.mjs",
    "harness/scripts/embed-probe/p08-recall-filter-probe.mjs",
    "harness/scripts/embed-probe/p221-gate-probe.mjs",
    "harness/scripts/embed-probe/p222-injection-visible-probe.mjs",
    "harness/scripts/embed-probe/p223-dedup-probe.mjs",
    "harness/scripts/embed-probe/p3holes-a-probe.mjs",
]
SAMPLES = "harness/fixtures/memory-samples.mjs"

# B 类探针里「数字型判据」的行特征 —— 这些一旦变了，绿灯就没意义
BTYPE_FILES = [
    "harness/scripts/embed-probe/p02-dsh-integration.mjs",
    "harness/scripts/embed-probe/p02-recall-probe.mjs",
    "harness/scripts/embed-probe/p08-recall-filter-probe.mjs",
]
NUM_PAT = re.compile(r"(recallDelta|recallLimit|recallMinTop|cos|threshold)\s*[:=]\s*[\d.]+")

results = []


def add(item, ok, detail):
    results.append((item, ok, detail))
    mark = "PASS" if ok is True else ("FAIL" if ok is False else "N/A ")
    print("[%s] %-28s %s" % (mark, item, detail))


def scan(root, dirs, tokens, exts):
    hits = []
    for d in dirs:
        base = os.path.join(root, d)
        if not os.path.isdir(base):
            continue
        for dp, dn, fn in os.walk(base):
            dn[:] = [x for x in dn if x not in SKIP]
            for f in fn:
                if not f.endswith(exts):
                    continue
                p = os.path.join(dp, f)
                try:
                    if os.path.getsize(p) > 3_000_000:
                        continue
                    t = open(p, encoding="utf-8", errors="ignore").read()
                except OSError:
                    continue
                for tok in tokens:
                    if tok in t:
                        rel = os.path.relpath(p, root).replace("\\", "/")
                        if rel in EXCLUDE_RELPATHS:
                            break  # 判据本体，见 EXCLUDE_RELPATHS 注释
                        hits.append((rel, tok, t.count(tok)))
                        break
    return hits


print("=" * 74)
print("K 单复验 · WB 独立检测（不采信执行方自报）")
print("=" * 74)

# ---- K-1 素材库存在 ----
lib = os.path.join(ROOT, SAMPLES)
if not os.path.exists(lib):
    add("K-1 素材库存在", None, "未交付：%s 不存在" % SAMPLES)
else:
    body = open(lib, encoding="utf-8", errors="ignore").read()
    has_fn = "assertNeutral" in body
    add("K-1 素材库存在", has_fn, "%s 存在；assertNeutral %s" % (SAMPLES, "有" if has_fn else "**缺失**"))

# ---- K-2 清零 + 负证 ----
hits = scan(ROOT, SCAN_DIRS, TOKENS, CODE_EXT)
detail = "命中 %d 文件" % len(hits)
if hits:
    detail += "：" + ", ".join("%s(%s×%d)" % h for h in hits[:6])
    if len(hits) > 6:
        detail += " …"
add("K-2 清零（原检索式）", False if hits else True, detail)

# 负证：证据目录里必须命中，否则说明检索式写错了
neg_root = os.path.join(ROOT, "_trae-evidence")
if os.path.isdir(neg_root):
    neg = scan(ROOT, ["_trae-evidence"], TOKENS, CODE_EXT)
    add("K-2 负证（检索式有效）", True if neg else False,
        "证据目录命中 %d 文件 %s" % (len(neg), "（检索式有效）" if neg else "**零命中 ⇒ 检索式可能写错了**"))
else:
    add("K-2 负证（检索式有效）", None, "仓内 _trae-evidence 不存在，负证改人工")

# ---- K-3 探针不自带字面 ----
self_hits = []
for rel in PROBES:
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        self_hits.append((rel, "文件不存在"))
        continue
    t = open(p, encoding="utf-8", errors="ignore").read()
    bad = [tok for tok in TOKENS if tok in t]
    if bad:
        self_hits.append((rel, "、".join(bad)))
add("K-3 探针不带字面", False if self_hits else True,
    "残留 %d 个文件" % len(self_hits) + ("：" + str(self_hits[:4]) if self_hits else ""))

# ---- B 类阈值零改动（对比 K 单派发时的基线 commit，⛔ 只看工作区 diff 会漏）----
# ⚠️ 2026-11-05 22:4x 自曝的软判据：第一版只看 `git diff` 工作区 ——
#    但执行方一 commit，工作区就干净了，diff 恒空 ⇒ 判据恒绿。
#    ⇒ 必须对比「派发时那一刻的版本」与当前版本。
BASELINE_BEFORE = "2026-11-05 15:00"
try:
    base = subprocess.run(
        ["git", "-C", ROOT, "log", "--before", BASELINE_BEFORE, "-1", "--format=%H"],
        capture_output=True, text=True, encoding="utf-8").stdout.strip()
    if not base:
        add("K-4 B类阈值数字", None, "取不到基线 commit（--before %s）" % BASELINE_BEFORE)
    else:
        diffs = []
        for rel in BTYPE_FILES:
            old = subprocess.run(["git", "-C", ROOT, "show", "%s:%s" % (base, rel)],
                                 capture_output=True, text=True, encoding="utf-8")
            if old.returncode != 0:
                diffs.append("%s(基线无此文件)" % os.path.basename(rel))
                continue
            cur_path = os.path.join(ROOT, rel)
            if not os.path.exists(cur_path):
                diffs.append("%s(文件已删)" % os.path.basename(rel))
                continue
            cur = open(cur_path, encoding="utf-8", errors="ignore").read()
            old_nums = set(NUM_PAT.findall(old.stdout) and [m.group(0) for m in NUM_PAT.finditer(old.stdout)])
            cur_nums = set(m.group(0) for m in NUM_PAT.finditer(cur))
            gone = old_nums - cur_nums
            if gone:
                diffs.append("%s: %s" % (os.path.basename(rel), sorted(gone)))
        add("K-4 B类阈值数字", False if diffs else True,
            "基线 %s… ；数字改动 %d 处%s" % (
                base[:8], len(diffs), ("：" + str(diffs[:3]) if diffs else "（零改动）")))
except Exception as e:
    add("K-4 B类阈值数字", None, "git 调用失败：%s" % e)

print("-" * 74)
n_fail = sum(1 for _, ok, _ in results if ok is False)
n_na = sum(1 for _, ok, _ in results if ok is None)
print("汇总：%d 项 · 红 %d · 待交付/人工 %d" % (len(results), n_fail, n_na))
if n_na and n_fail == 0:
    print("⇒ 尚未交付或需人工，不是失败")
    sys.exit(2)
sys.exit(1 if n_fail else 0)
