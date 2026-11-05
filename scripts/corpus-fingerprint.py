# -*- coding: utf-8 -*-
"""语料分布指纹 —— 老大 2026-11-05：「语料本身没必要承接，要吃的是规模和分布特性，
而非具体的某一条内容。」

⇒ 所以删原件的正当理由不是"结论已承接"，而是"**分布特征已抽成摘要**"。
本脚本产出那份摘要，用于：
  ① 记录当前版本（v3）的指纹，作为下一轮增补的对比基线
  ② 增补后重跑，若分布明显偏移 ⇒ 说明改动影响超出预期，要回头看
"""
import json
import os
import re
import statistics

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANN = os.path.join(BASE, "harness", "fixtures", "corpus", "corpus-annotations.json")

d = json.load(open(ANN, encoding="utf-8"))
cases = d["cases"]


def items(c, groups=("high", "mid", "noise")):
    for g in groups:
        for it in c.get(g, []):
            yield g, it


def txt(it):
    return it if isinstance(it, str) else (it.get("text") or "")


def head(it):
    s = str(it.get("source", "")) if isinstance(it, dict) else ""
    return s.split(":")[0] or "未标"


print("## 分布指纹 · v3（2026-11-05 生成）\n")
print("| 维度 | 读数 |")
print("|---|---|")
print("| case 数 | %d |" % len(cases))
print("| 总条数 | %d |" % sum(1 for c in cases for _ in items(c)))

# 每 case 结构
per = set()
for c in cases:
    per.add((len(c["high"]), len(c["mid"]), len(c["noise"])))
print("| 每 case 结构 | %s（high/mid/noise） |" % " / ".join("%d-%d-%d" % x for x in sorted(per)))

# 层合计
lay = {}
for c in cases:
    for g, _ in items(c):
        lay[g] = lay.get(g, 0) + 1
print("| 层合计 | %s |" % " ／ ".join("%s %d" % (k, v) for k, v in sorted(lay.items())))

# 来源：只留 5 类。⚠️ 细分的「自造·换说法(口径句)」这种有 80 多个 ——
# 它们对"分布特性"没有意义（要的是"多少是自造"，不是"自造里分几种"）。
# 这正是老大那句「吃的是规模和分布特性，而非具体的某一条内容」的实操含义。
src = {}
for c in cases:
    for _, it in items(c):
        h = head(it)
        if h.startswith("自造"):
            h = "自造（AI 产出，合计）"
        src[h] = src.get(h, 0) + 1
tot_src = sum(src.values())
print("| 来源分布 | %s |" % " ／ ".join("%s %d(%.0f%%)" % (k, v, 100 * v / tot_src)
                                     for k, v in sorted(src.items(), key=lambda x: -x[1])))

ext = sum(v for k, v in src.items() if k in ("news", "ref"))
# v5（2026-11-05 属主 ZCode 修）：原判据只认 news/ref，与 verify-corpus.py 的
# 「news/ref 或带 url」不一致 ⇒ 增补进来的 ext: 条目在两处读数里对不上。统一加 url 判断。
all_items = [it for c in cases for g, it in items(c, ("high", "mid", "noise"))]
ext_with_url = sum(1 for it in all_items
                   if (head(it) in ("news", "ref")
                       or (isinstance(it, dict) and it.get("url"))))
print("| 外部占比（news/ref/带url） | %d/%d = %.0f%% |" % (ext_with_url, tot_src, 100 * ext_with_url / tot_src))
hm = [it for c in cases for g, it in items(c, ("high", "mid"))]
hm_ext = sum(1 for it in hm
             if (head(it) in ("news", "ref")
                 or (isinstance(it, dict) and it.get("url"))))
print("| high+mid 外部占比 | %d/%d = %.0f%% |" % (hm_ext, len(hm), 100 * hm_ext / len(hm)))

# 形态
form = {}
for c in cases:
    for g, it in items(c, ("high", "mid")):
        if isinstance(it, dict):
            form[it.get("form", "未标")] = form.get(it.get("form", "未标"), 0) + 1
print("| 形态分布（high+mid） | %s |" % " ／ ".join("%s %d" % (k, v) for k, v in sorted(form.items(), key=lambda x: -x[1])))

# 文本长度
lens = [len(txt(it)) for c in cases for _, it in items(c)]
lens.sort()
q = lambda p: lens[min(len(lens) - 1, int(len(lens) * p))]
print("| 文本长度 | min %d ／ P25 %d ／ 中位 %d ／ P75 %d ／ P95 %d ／ max %d |"
      % (lens[0], q(.25), statistics.median(lens), q(.75), q(.95), lens[-1]))

# 语言
zh = en = mix = 0
for c in cases:
    for _, it in items(c):
        t = txt(it)
        hz = bool(re.search(r"[\u4e00-\u9fff]", t))
        he = bool(re.search(r"[a-zA-Z]{3,}", t))
        if hz and he:
            mix += 1
        elif hz:
            zh += 1
        elif he:
            en += 1
print("| 语言 | 纯中 %d ／ 纯英 %d ／ 中英混 %d |" % (zh, en, mix))

# domain
dom = {}
for c in cases:
    d0 = c.get("domain", "未标")
    dom[d0] = dom.get(d0, 0) + 1
print("| 领域分布 | %s |" % " ／ ".join("%s %d" % (k, v) for k, v in sorted(dom.items(), key=lambda x: -x[1])))
