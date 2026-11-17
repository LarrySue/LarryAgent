# -*- coding: utf-8 -*-
"""测试语料库自检（harness/fixtures/corpus/）

用途：每次**增补语料后**必跑，全绿才提交。判据与口径正本见
      `harness/fixtures/corpus/README.md`（老大 2026-11-05 16:33 裁定 + 23:03 定「进 git 且定期扩充」）。

用法：
    python scripts/verify-corpus.py

退出码：0 = 全绿；1 = 有红
"""
import json
import os
import sys

# ⚠️ Windows 默认控制台是 GBK：末尾那行含 ⚠️／⇒ 等字符，直接 print 会抛
# UnicodeEncodeError ⇒ 数据全绿但 exit≠0，外人容易误判成「红」（Qoder 2026-11-18 实测发现）。
# 兜底：把 stdout 强制成 UTF-8 + 替换不可编码字符（不阻断，只降级显示）。
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CORPUS_DIR = os.path.join(ROOT, "harness", "fixtures", "corpus")

# ⚠️ 家人名覆盖：六位 ＋ 各自昵称 ＋ 旧称。新增家人时**必须回来加**。
# 🔴 2026-11-05 实测教训：某人名若不在表里，「0 命中」就是假的 —— 这与「词表只知已知词」同源。
NAMES = ["苏星野", "星野", "苏苏", "千绪", "千千", "顾衡", "阿衡", "小顾",
         "沈知砚", "砚砚", "白泽", "马维斯", "小马", "白月璃", "月月", "小狐狸"]

# 国内党政词表。⚠️ 只能当**下限**用：抓不到人名，也抓不到「党对军队」这类表述。
DANG = ["中共中央", "省委", "市委", "党委", "党组", "五中全会", "政治局",
        "全国人大", "政协", "国务院", "党对军队", "新时代中国特色"]

EXPECT_CASES = 16
EXPECT_ITEMS = 480

results = []


def add(name, ok, detail):
    results.append(ok)
    print("[%s] %-30s %s" % ("PASS" if ok else "FAIL", name, detail))


def load(fn):
    p = os.path.join(CORPUS_DIR, fn)
    if not os.path.exists(p):
        return None
    return json.load(open(p, encoding="utf-8"))


corpus = load("corpus.json")
ann = load("corpus-annotations.json")
if corpus is None:
    add("corpus.json 存在", False, "%s 不存在" % CORPUS_DIR)
    sys.exit(1)

cases = corpus["cases"]
total = 0
name_hits, dang_hits = [], []
cap_need, cap_missing = 0, []

for c in cases:
    for g in ("high", "mid", "noise"):
        for it in c.get(g, []):
            total += 1
            t = it if isinstance(it, str) else (it.get("text") or "")
            for n in NAMES:
                if n in t:
                    name_hits.append((c["name"], g, n))
                    break
            for d in DANG:
                if d in t:
                    dang_hits.append((c["name"], g, d))
                    break

# capturedAt 只在 annotations 里有（corpus.json 是探针格式，不含元数据）
# 🔴 2026-11-05 23:0x 实测教训：漏复制 annotations 时，`cap_need` 恒为 0 ⇒
#    「应覆盖 0，缺 0」看着是 PASS，其实是**分母为零的空转**。
#    ⇒ 本判据必须同时断言「分母 > 0」，否则永远绿。
if ann:
    for c in ann["cases"]:
        for g in ("high", "mid", "noise"):
            for it in c.get(g, []):
                if not isinstance(it, dict):
                    continue
                src = str(it.get("source", ""))
                must = src.startswith("news") or (c["id"] == "I14" and g in ("high", "mid"))
                if must:
                    cap_need += 1
                    if not it.get("capturedAt"):
                        cap_missing.append((c["id"], g, src))

add("规模", len(cases) == EXPECT_CASES and total == EXPECT_ITEMS,
    "%d case / %d 条（期望 %d / %d）" % (len(cases), total, EXPECT_CASES, EXPECT_ITEMS))
add("家人名", not name_hits, "%d 处%s" % (len(name_hits), ("：" + str(name_hits[:4])) if name_hits else ""))
add("国内党政", not dang_hits, "%d 处%s" % (len(dang_hits), ("：" + str(dang_hits[:4])) if dang_hits else ""))
add("annotations 存在", ann is not None,
    "corpus-annotations.json %s（缺它则 capturedAt 判据空转）" % ("存在" if ann else "**缺失**"))
add("capturedAt 覆盖", cap_need > 0 and not cap_missing,
    "应覆盖 %d，缺 %d%s" % (cap_need, len(cap_missing),
                            ("：" + str(cap_missing[:4])) if cap_missing
                            else ("  ⚠️ 分母为 0 ⇒ 判据空转，不是通过" if cap_need == 0 else "")))

# docs: 来源应已废弃
docs_left = 0
if ann:
    for c in ann["cases"]:
        for g in ("high", "mid", "noise"):
            for it in c.get(g, []):
                if isinstance(it, dict) and str(it.get("source", "")).startswith("docs"):
                    docs_left += 1
add("docs 来源残留", docs_left == 0, "%d 条（该池已废弃，应为 0）" % docs_left)

# ---- 来源构成（老大 2026-11-05 23:06 定："反复用自己的语料会变笨"）----
# ⚠️ 判「外部」只看有没有可回溯来源。没有 url／媒体名／文件名的一律算自造 ——
#    哪怕它读起来像百科（`neutral` 池 189 条就是这个形态：形似百科、零 url）。
# ⚠️ 本条**只报不作红**：现状是历史既存，一次性补足不现实。
#    一旦判红，这个库就没人敢动 —— 变成"红了没人管"，比不判更糟。
if ann:
    src_all, src_hm = {}, {}
    for c in ann["cases"]:
        for g in ("high", "mid", "noise"):
            for it in c.get(g, []):
                if not isinstance(it, dict):
                    continue
                s = str(it.get("source", ""))
                head = s.split(":")[0]
                ext = head in ("news", "ref") or bool(it.get("url"))
                src_all[ext] = src_all.get(ext, 0) + 1
                if g in ("high", "mid"):
                    src_hm[ext] = src_hm.get(ext, 0) + 1
    ta, ea = sum(src_all.values()), src_all.get(True, 0)
    th, eh = sum(src_hm.values()), src_hm.get(True, 0)
    print("[INFO] %-30s 全库外部 %d/%d (%.0f%%) ｜ high+mid 外部 %d/%d (%.0f%%)"
          % ("来源构成（只报不判）", ea, ta, 100 * ea / ta if ta else 0,
             eh, th, 100 * eh / th if th else 0))
    print("       目标：全库 ≥30% ｜ high+mid ≥50% —— ⚠️ 低于目标是历史既存，不判红，但新增必须往外部靠")

# 源与产物一致性：手改产物会让这条失效
# ⚠️ 2026-11-18 重构：源全部收进 sources/ 并按角色重命名。
#    旧版判据只查 7 个文件、且**漏了 noise-ext / anchors / external 三个源**（v5/v7 加源时没同步）——
#    这次一并补齐：sources/ 下 7 件必需源 ＋ build 脚本。
REQUIRED_SOURCES = ("hand.json", "external.json", "anchors.json",
                    "pool.json", "news.txt", "neutral.json", "noise-ext.json")
missing = [f for f in REQUIRED_SOURCES if not os.path.exists(os.path.join(CORPUS_DIR, "sources", f))]
if not os.path.exists(os.path.join(CORPUS_DIR, "build-corpus.py")):
    missing.append("build-corpus.py")
add("源文件齐备", not missing,
    "重建所需的源文件是否都在（缺：%s）" % (", ".join(missing) if missing
                                          else "0 件，sources/ 7 件 ＋ build 全在"))

print("-" * 68)
bad = sum(1 for x in results if not x)
print("汇总：%d 项，红 %d" % (len(results), bad))
if bad == 0:
    print("⇒ 全绿。可提交（⚠️ 记得连「源」一起提交，只交产物下次重建就丢）")
sys.exit(1 if bad else 0)
