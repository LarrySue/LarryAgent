"""
chunker 边界测试（F4：chunk_text 死循环修复 ＋ 入口校验）

职责：
- 覆盖 chunk_text 三组边界：len(text) == chunk_size ／ chunk_size + 1 ／ overlap >= chunk_size
- 用子进程＋超时验证「曾挂死的输入（'a'*501）现在正常返回」，不在 pytest 主进程里直接冒险
- 锁定修复前的正常语义不被改坏（整段返回、overlap=0 分支）

与其他模块的关系：
- 被测模块：rag/chunker.py（chunk_text）
- 实际调用方：memory/archiver.py:183
"""

import subprocess
import sys
from pathlib import Path

import pytest

from rag.chunker import chunk_text

_BACKEND_DIR = Path(__file__).resolve().parent.parent


def _run_in_subprocess(code: str, timeout: float = 8.0) -> subprocess.CompletedProcess:
    """在独立子进程里跑探针代码；超时由 subprocess.run 抛 TimeoutExpired，不挂住 pytest 主进程。"""
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=str(_BACKEND_DIR),
        capture_output=True,
        text=True,
        timeout=timeout,
    )


class TestChunkTextBoundary:
    """长度边界：恰好 chunk_size ／ chunk_size + 1 ／ 大 overlap。"""

    def test_text_equals_chunk_size_returns_single_chunk(self):
        text = "a" * 500
        assert chunk_text(text) == [text]

    def test_text_chunk_size_plus_one_terminates(self):
        # 修复前：end == len(text) 后 start = len - overlap 永远 < len ⇒ 死循环
        chunks = chunk_text("a" * 501)
        assert len(chunks) == 2
        assert chunks[0] == "a" * 500
        assert chunks[-1] == "a" * 101

    def test_text_chunk_size_plus_one_overlap_zero(self):
        # overlap=0 分支原本就正常，修复后语义不变
        assert chunk_text("a" * 501, 500, 0) == ["a" * 500, "a"]

    def test_overlap_close_to_chunk_size_still_advances(self):
        # 分隔符提前截断 + 大 overlap：修复前 start 可能原地踏步，靠保底前进终止
        chunks = chunk_text("aaaaaaaa " * 5, chunk_size=10, chunk_overlap=9)
        assert len(chunks) > 0
        assert chunks[0] == "aaaaaaaa "


class TestChunkTextNoHangInSubprocess:
    """「不挂死」必须在子进程＋超时里验（主进程直接调会挂住测试本身）。"""

    def test_previously_hanging_input_returns_within_timeout(self):
        code = (
            "import sys; "
            f"sys.path.insert(0, r'{_BACKEND_DIR}'); "
            "from rag.chunker import chunk_text; "
            "print(len(chunk_text('a' * 501)))"
        )
        proc = _run_in_subprocess(code, timeout=8.0)
        assert proc.returncode == 0, proc.stderr
        assert proc.stdout.strip() == "2"


class TestChunkTextValidation:
    """入口校验：非法参数明确拒绝，不静默挂死。"""

    @pytest.mark.parametrize("chunk_size,chunk_overlap", [(500, 500), (500, 600), (10, 10)])
    def test_overlap_not_less_than_chunk_size_rejected(self, chunk_size, chunk_overlap):
        with pytest.raises(ValueError):
            chunk_text("a" * 20, chunk_size, chunk_overlap)

    def test_negative_overlap_rejected(self):
        with pytest.raises(ValueError):
            chunk_text("a" * 20, 500, -1)

    def test_non_positive_chunk_size_rejected(self):
        with pytest.raises(ValueError):
            chunk_text("a" * 20, 0, 0)

    def test_default_params_still_work(self):
        assert chunk_text("短文本") == ["短文本"]
