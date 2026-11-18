"""语料适配层（Claude 侧 Python loader）测试。

被测：`harness/fixtures/corpus/adapters/claude/corpus_loader.py`
覆盖：真实产物可读 ＋ 按 id 取锚点文本；版本主不匹配／缺失 → 报错；放行开关；
未知 id 的错误信息带可用 id；批量组（无 target）走 get_anchor_text 要报错。

⛔ 版本用例一律在 tmp_path 造假产物，不往真语料目录写任何东西。
⛔ 假产物内容只用占位串，不造语义素材（只验结构，不碰内容口径）。
"""

import json
import sys
from pathlib import Path

import pytest

_REPO_ROOT = Path(__file__).resolve().parents[2]
_ADAPTER_DIR = (
    _REPO_ROOT / "harness" / "fixtures" / "corpus" / "adapters" / "claude"
)
if str(_ADAPTER_DIR) not in sys.path:
    sys.path.insert(0, str(_ADAPTER_DIR))

import corpus_loader as cl  # noqa: E402


# ---------------------------------------------------------------------------
# 真实产物：读得到、版本对、能按 id 取文本
# ---------------------------------------------------------------------------

def test_load_real_products():
    """三件真产物都能读，主版本与 loader 支持的一致。"""
    for load in (cl.load_corpus, cl.load_annotations, cl.load_anchors):
        doc = load()
        assert doc.get("specVersion"), f"{load.__name__} 的产物缺 specVersion"
        assert cl._major_of(doc["specVersion"]) == cl._major_of(cl.SPEC_VERSION)


def test_get_anchor_text_from_real_corpus():
    """按 id 取锚点文本：返回非空字符串（不硬编码内容，避免测试正文出现第二份素材）。"""
    anchors = cl.load_anchors()
    text = cl.get_anchor_text(anchors, "llm-pref-csv")
    assert isinstance(text, str) and text.strip()


def test_get_anchor_unknown_id_lists_available():
    """未知锚点 id：报错且信息里带可用 id 清单。"""
    anchors = cl.load_anchors()
    with pytest.raises(KeyError) as excinfo:
        cl.get_anchor(anchors, "no-such-anchor")
    msg = str(excinfo.value)
    assert "no-such-anchor" in msg
    assert "near-print-shop" in msg  # 可用 id 被列出来


def test_get_anchor_text_rejects_group_without_target():
    """批量组（unrelated，无 target）不能用 get_anchor_text——要明确报错而不是返回 None。"""
    anchors = cl.load_anchors()
    with pytest.raises(ValueError):
        cl.get_anchor_text(anchors, "background-daily")


def test_get_anchors_by_role():
    """按 role 过滤可用。"""
    anchors = cl.load_anchors()
    groups = cl.get_anchors_by_role(anchors, "llm_preferences")
    assert groups, "llm_preferences 组不该为空"
    assert all(g["role"] == "llm_preferences" for g in groups)


# ---------------------------------------------------------------------------
# 版本校验（全部在 tmp_path 造假产物）
# ---------------------------------------------------------------------------

def _write_doc(tmp_path: Path, name: str, doc: dict) -> Path:
    fp = tmp_path / name
    fp.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")
    return fp


def test_major_version_mismatch_raises(tmp_path):
    """主版本不同（2.x vs 1.x）⇒ 直接抛错，不静默读。"""
    _write_doc(
        tmp_path,
        "anchors.json",
        {"specVersion": "2.0.0", "kind": "anchors", "entries": []},
    )
    with pytest.raises(cl.CorpusVersionError):
        cl.load_anchors(dir=tmp_path)


def test_missing_spec_version_raises(tmp_path):
    """缺 specVersion ⇒ 抛错（产物过旧）。"""
    _write_doc(
        tmp_path,
        "anchors.json",
        {"kind": "anchors", "entries": []},
    )
    with pytest.raises(cl.CorpusVersionError):
        cl.load_anchors(dir=tmp_path)


def test_allow_version_mismatch_opt_in(tmp_path):
    """显式放行时主版本不同也能读（调试用）。"""
    _write_doc(
        tmp_path,
        "anchors.json",
        {"specVersion": "2.0.0", "kind": "anchors", "entries": []},
    )
    doc = cl.load_anchors(dir=tmp_path, allow_version_mismatch=True)
    assert doc["specVersion"] == "2.0.0"


def test_minor_version_is_compatible(tmp_path):
    """次版本／修订版本不同但主版本相同 ⇒ 兼容（只增不删的承诺）。"""
    _write_doc(
        tmp_path,
        "anchors.json",
        {"specVersion": "1.9.7", "kind": "anchors", "entries": []},
    )
    doc = cl.load_anchors(dir=tmp_path)
    assert doc["specVersion"] == "1.9.7"


def test_missing_product_file_raises_runtime_error(tmp_path):
    """产物文件缺失 ⇒ RuntimeError，信息指明由属主生成。"""
    with pytest.raises(RuntimeError) as excinfo:
        cl.load_anchors(dir=tmp_path)
    assert "build-corpus.py" in str(excinfo.value)
