# -*- coding: utf-8 -*-
"""仓外资产登记 · 反向校验（双向）

用途：核 `exchange/asset-registry.md` 主表与仓外目录的**双向一致**。判据口径正本见登记表
      §三（扫根找未登记）与 §五（`_ASSET.md` 一致性）。

  A · 主表 → 目录（账实一致性）
    🔴 硬红（exit 1）—— 账实不符，必须当场处置
      R1 主表登记为**有效**的目录不存在
      R2 主表声称「`_ASSET.md` 已写」但文件不存在
      R3 `_ASSET.md` 缺「取证可读，取料不可」逐字口径，或「编号／路径」与主表不一致
    🟡 待补（不阻断）
      W1 目录在、主表未声称已写、也没有 `_ASSET.md`（属主待补）
      W2 `_ASSET.md` 已存在但主表没标「已写」（账未同步）

  B · 目录 → 主表（防「建了但没登记」，§三）
    🟡 扫描根下存在、但主表既无有效登记也无废弃登记的目录 ⇒ 补登记，或说明为什么不该登记
    ⚠️ 这一半只解决「漏登记」，**不解决「该不该清」** —— 后者永远是人判断。

⚠️ **`_ASSET.md` 不是门禁** —— 老大 2026-11-06 认可「降级为登记表机制」：EX-01／07／08／09／11
   建立者待核、EX-12 是工具自建目录，把「有 `_ASSET.md`」写成硬前提会造出不可满足的红。

不检查：`~~EX-10／13／14／15~~`（已进仓／已清）、EX-12（pnpm 工具自建，⛔ 不写标记）。

用法：
    python scripts/verify-assets.py
    python scripts/verify-assets.py --registry <其他登记表.md>
    python scripts/verify-assets.py --strict          # 未登记项也算失败（默认不阻断）

退出码：0 = 无硬红（默认）／无硬红且无未登记（--strict）；1 = 有硬红或（--strict 时）有未登记
"""
import argparse
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_REGISTRY = os.path.join(ROOT, "exchange", "asset-registry.md")

# 工具自建目录：不写 _ASSET.md，也不检查
SKIP_IDS = {"EX-12"}

# 自动扫描根（登记表 §三）：只放语义明确的「技术资产」根。
SCAN_ROOTS = [
    os.path.join("D:/Code", "_*"),
]
# 人工核对根 —— ⛔ 不自动扫：`D:/AI Work/` 混有非项目/私人目录，
# 自动扫描会把它们打成「未登记项」，进而诱导登记 = 把私人目录变成清单（违反登记表 §二 规则一）。
MANUAL_ROOTS = [
    ("D:/AI Work/*", "混有非项目目录；⛔ 不自动扫、不列名。需要时人工核对，只报「是否项目资产」。"),
]

BOUNDARY_REQUIRED = "取证可读，取料不可"
ROW_RE = re.compile(r"^\|\s*(EX-\d+)\s*\|")
ID_RE = re.compile(r"编号：\s*(EX-\d+)")
PATH_RE = re.compile(r"路径：\s*[`<]?([^`<>\n]+)")
TICK_RE = re.compile(r"`([^`]+)`")


def norm_path(p):
    p = p.strip().strip("`").replace("\\", "/")
    return os.path.normcase(os.path.normpath(p))


def parse_registry(path):
    """返回 (rows, known)：rows 只含需检查的有效行；known 含全部登记路径（含废弃行）。"""
    rows, known = [], set()
    with open(path, encoding="utf-8") as f:
        for line in f:
            m = ROW_RE.match(line)
            if not m:
                continue
            ex_id = m.group(1)
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            path_cell = cells[1] if len(cells) > 1 else ""
            pm = TICK_RE.search(path_cell)
            if not pm:
                continue
            known.add(norm_path(pm.group(1)))
            if "~~" in line or ex_id in SKIP_IDS:
                continue
            rows.append({
                "id": ex_id,
                "path": pm.group(1),
                "claims_written": ("_ASSET.md" in line and "已写" in line),
            })
    return rows, known


def check_one(row):
    """返回 (level, msg)。level ∈ {'ok','warn','red'}"""
    d = row["path"]
    if not os.path.isdir(d):
        return "red", "R1 目录不存在（主表登记为有效）"

    asset = os.path.join(d, "_ASSET.md")
    exists = os.path.isfile(asset)

    if row["claims_written"] and not exists:
        return "red", "R2 主表声称已写 `_ASSET.md`，但文件不存在"

    if not exists:
        return "warn", "W1 无 `_ASSET.md`（属主待补；⛔ 非门禁）"

    with open(asset, encoding="utf-8", errors="replace") as f:
        text = f.read()

    if BOUNDARY_REQUIRED not in text:
        return "red", "R3a 缺逐字口径「%s」" % BOUNDARY_REQUIRED

    m = ID_RE.search(text)
    if not m:
        return "red", "R3b 缺「编号：EX-__」"
    if m.group(1) != row["id"]:
        return "red", "R3b 编号不一致：主表 %s / 文件 %s" % (row["id"], m.group(1))

    m = PATH_RE.search(text)
    if not m:
        return "red", "R3c 缺「路径：…」"
    if norm_path(m.group(1)) != norm_path(row["path"]):
        return "red", "R3c 路径不一致：主表 %s / 文件 %s" % (row["path"], m.group(1))

    if not row["claims_written"]:
        return "warn", "W2 `_ASSET.md` 已存在，但主表未标「已写」（账未同步）"

    return "ok", "编号／路径一致，口径齐备"


def scan_unregistered(known):
    """§三：扫根列目录，差集＝未登记项。只解决漏登记，不判该不该清。"""
    unknown = []
    for pattern in SCAN_ROOTS:
        for p in glob.glob(pattern):
            if not os.path.isdir(p):
                continue
            if norm_path(p) in known:
                continue
            unknown.append(p)
    return sorted(set(unknown))


def main():
    ap = argparse.ArgumentParser(description="仓外资产登记反向校验（双向）")
    ap.add_argument("--registry", default=DEFAULT_REGISTRY, help="登记表路径")
    ap.add_argument("--strict", action="store_true", help="未登记项也算失败")
    args = ap.parse_args()

    if not os.path.isfile(args.registry):
        print("🔴 登记表不存在：%s" % args.registry)
        return 1

    rows, known = parse_registry(args.registry)
    if not rows:
        print("🔴 未解析到任何 EX 行 —— 先核登记表格式（可能是解析口径变了）")
        return 1

    print("=== 仓外资产反向校验（双向）===")
    print("登记表：%s\n" % args.registry)

    # ---- A · 主表 → 目录 ----
    print("--- A · 主表 → 目录（账实一致性）---")
    print("有效目录：%d（已跳过：`~~EX-*~~` 废弃行、EX-12 工具自建）\n" % len(rows))
    reds, warns, oks = [], [], []
    for row in sorted(rows, key=lambda r: r["id"]):
        level, msg = check_one(row)
        icon = {"ok": "✅", "warn": "🟡", "red": "🔴"}[level]
        print("%s %s  %-40s %s" % (icon, row["id"], row["path"], msg))
        {"ok": oks, "warn": warns, "red": reds}[level].append(row["id"])

    print("\n结果 A：🔴 %d 硬红 / 🟡 %d 待补 / ✅ %d 合规" %
          (len(reds), len(warns), len(oks)))

    # ---- B · 目录 → 主表 ----
    print("\n--- B · 目录 → 主表（防「建了但没登记」· §三）---")
    print("自动扫描根：" + " ／ ".join(SCAN_ROOTS) + "\n")
    unknown = scan_unregistered(known)
    if unknown:
        for p in unknown:
            print("🟡 未登记  %s" % p)
        print("\n结果 B：🟡 %d 项未登记 ⇒ 补登记，或说明为什么不该登记" % len(unknown))
    else:
        print("✅ 扫描根下无未登记目录")
    if MANUAL_ROOTS:
        print("\nℹ️ 未自动扫的根（人工核对）：")
        for pattern, why in MANUAL_ROOTS:
            print("   %-18s %s" % (pattern, why))

    print("\n---")
    failed = bool(reds) or (args.strict and bool(unknown))
    if reds:
        print("⛔ 硬红项必须当场处置（账实不符），⛔ 不许改判据放行。")
    if warns:
        print("ℹ️ 待补项按登记表 §五 处理（属主自己写／建者待核）；⛔ 这不是失败。")
    if unknown:
        print("ℹ️ 未登记项按 §三 处理；⚠️ 「该不该清」不由本脚本判。")
    print("总判定：%s" % ("❌ FAIL" if failed else "✅ PASS"))
    return 1 if failed else 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except AttributeError:
        pass
    sys.exit(main())
