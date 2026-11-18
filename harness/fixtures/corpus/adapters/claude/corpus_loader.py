"""测试语料库只读访问层（Claude／阿衡的 Python 侧适配层）。

属主：顾衡（Claude）。本文件位于 `corpus/adapters/claude/`——adapters 下本家自维护文件；
语料目录其余文件只读（`docs/corpus-constraints.md` §一·3）。

与 `corpus-loader.mjs` 行为等价的三件事：
  ① 定位并读取产物（三件：corpus／annotations／anchors）；
  ② 校验 `specVersion` 主版本（主版本不同直接抛错，放行需显式 `allow_version_mismatch`）；
  ③ 按 case／层／锚点组取用的便利函数。
本层 ⛔ 一条判据都不掺：「这条素材算不算近似对」「阈值多少」在各家自己的判据里。

取用义务（`docs/corpus-constraints.md` §一·5）：只读、不内联、不在自己侧留副本。
⚠️ 本文件 ⛔ 不复制任何词表——Python 侧卫生判据在 `backend/tests/test_repo_hygiene.py`，
把词表抄来这儿等于造第二份判据（两份必漂移）。

用法
----
    from corpus_loader import load_anchors, get_anchor, get_anchor_text

    anchors = load_anchors()
    text = get_anchor_text(anchors, 'near-print-shop')   # 取该组 target 文本
    entry = get_anchor(anchors, 'near-print-shop')       # 取整组（role/target/query/variants/far）
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

# 本 loader 支持的产物契约主版本（与 corpus-loader.mjs 的 SPEC_VERSION 对齐）。
SPEC_VERSION = "1.1.0"

# 语料库根目录：按本文件位置定位（adapters/claude/corpus_loader.py -> corpus/），搬仓库/换机器不用改。
CORPUS_DIR = Path(__file__).resolve().parents[2]

_FILES = {
    "corpus": "corpus.json",
    "annotations": "corpus-annotations.json",
    "anchors": "anchors.json",
}


class CorpusVersionError(RuntimeError):
    """`specVersion` 缺失或主版本不兼容（与 corpus-loader.mjs 的抛错条件等价）。"""


def _major_of(version: Any) -> str:
    return str(version or "").split(".")[0]


def _load_product(
    kind: str,
    *,
    dir: str | Path | None = None,
    allow_version_mismatch: bool = False,
) -> dict:
    """读取并校验一个产物。`dir` 仅供测试／调试指定替代目录。"""
    name = _FILES.get(kind)
    if not name:
        raise ValueError(f"[corpus_loader] 未知产物：{kind}")

    base = Path(dir) if dir is not None else CORPUS_DIR
    fp = base / name
    try:
        raw = fp.read_text(encoding="utf-8")
    except OSError as exc:
        raise RuntimeError(
            f"[corpus_loader] 读不到 {name}（{fp}）。\n"
            "⇒ 语料库产物由属主用 build-corpus.py 生成；取用方 ⛔ 不要自己造文件"
            "（规范 docs/corpus-spec.md §一）。"
        ) from exc

    try:
        doc = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"[corpus_loader] {name} 不是合法 JSON：{exc}") from exc

    if not allow_version_mismatch:
        got = doc.get("specVersion")
        if not got:
            raise CorpusVersionError(
                f"[corpus_loader] {name} 缺 specVersion（结构契约版本）。\n"
                "⇒ 产物过旧，请属主重建：python build-corpus.py"
            )
        if _major_of(got) != _major_of(SPEC_VERSION):
            raise CorpusVersionError(
                f"[corpus_loader] {name} 的 specVersion={got} 与本 loader 支持的 "
                f"{SPEC_VERSION} 主版本不同。\n"
                "⇒ 结构不兼容，硬读会静默出错。请升级 loader 或联系属主。"
            )
    return doc


def load_corpus(
    *, dir: str | Path | None = None, allow_version_mismatch: bool = False
) -> dict:
    """读批量语料产物。"""
    return _load_product(
        "corpus", dir=dir, allow_version_mismatch=allow_version_mismatch
    )


def load_annotations(
    *, dir: str | Path | None = None, allow_version_mismatch: bool = False
) -> dict:
    """读逐条标注产物。"""
    return _load_product(
        "annotations", dir=dir, allow_version_mismatch=allow_version_mismatch
    )


def load_anchors(
    *, dir: str | Path | None = None, allow_version_mismatch: bool = False
) -> dict:
    """读锚点组产物。"""
    return _load_product(
        "anchors", dir=dir, allow_version_mismatch=allow_version_mismatch
    )


def get_case(doc: dict, case_id: str) -> dict:
    """按 id 取一个 case。

    corpus.json 的 case 形如 `{name: 'W01·工作域'}`；annotations 里是 `{id: 'W01'}`。
    本函数两者都认：以 `·` 前的段或 id 精确匹配（与 JS loader 同规则）。
    """
    cases = doc.get("cases") if isinstance(doc, dict) else None
    if not isinstance(cases, list):
        raise RuntimeError(
            "[corpus_loader] get_case 需要 load_corpus()/load_annotations() 的返回值"
        )
    for case in cases:
        cid = case.get("id") or str(case.get("name", "")).split("·")[0]
        if cid == case_id:
            return case
    ids = ", ".join(
        str(c.get("id") or str(c.get("name", "")).split("·")[0]) for c in cases
    )
    raise KeyError(f"[corpus_loader] 没有 case「{case_id}」。可用：{ids}")


def get_layer(case_obj: dict, layer: str) -> list:
    """取某 case 的某一层（high／mid／noise）。

    corpus.json 的层是字符串数组；annotations 的同名字段是对象数组（含 source/capturedAt/url/form），
    本函数原样返回，不转类型。
    """
    allowed = ("high", "mid", "noise")
    if layer not in allowed:
        raise ValueError(
            f"[corpus_loader] layer 只能是 {'/'.join(allowed)}，收到「{layer}」"
        )
    arr = case_obj.get(layer) if isinstance(case_obj, dict) else None
    if not isinstance(arr, list):
        raise RuntimeError(
            f"[corpus_loader] 该 case 没有 {layer} 层（传入对象是 case 本身吗？）"
        )
    return arr


def get_anchor(anchors_doc: dict, anchor_id: str) -> dict:
    """按锚点组 id 取一组。"""
    entries = anchors_doc.get("entries") if isinstance(anchors_doc, dict) else None
    if not isinstance(entries, list):
        raise RuntimeError("[corpus_loader] get_anchor 需要 load_anchors() 的返回值")
    for entry in entries:
        if entry.get("id") == anchor_id:
            return entry
    ids = ", ".join(str(e.get("id")) for e in entries)
    raise KeyError(f"[corpus_loader] 没有锚点组「{anchor_id}」。可用：{ids}")


def get_anchor_text(anchors_doc: dict, anchor_id: str) -> str:
    """取锚点组的 `target` 文本（条级取用的快捷入口）。

    只适用于有 `target` 的组（如 near_pair／llm_preferences）；批量组（unrelated）请用
    `get_anchor()` 取整组后自行读 `far`。
    """
    entry = get_anchor(anchors_doc, anchor_id)
    text = entry.get("target")
    if not isinstance(text, str) or not text.strip():
        raise ValueError(
            f"[corpus_loader] 锚点组「{anchor_id}」没有 target 文本"
            "（该组可能是批量组，用 get_anchor() 取整组）"
        )
    return text


def get_anchors_by_role(anchors_doc: dict, role: str) -> list:
    """按 role 取锚点组（near_pair／unrelated／llm_preferences／label／long_text）。"""
    entries = anchors_doc.get("entries") if isinstance(anchors_doc, dict) else None
    if not isinstance(entries, list):
        raise RuntimeError(
            "[corpus_loader] get_anchors_by_role 需要 load_anchors() 的返回值"
        )
    return [entry for entry in entries if entry.get("role") == role]
