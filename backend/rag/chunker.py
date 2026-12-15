"""
文本分块模块

职责：
- 将长文本切分为适合向量化的短片段（固定大小分块，带分隔符优化与块间 overlap）
- 保证块之间有重叠，避免信息断裂

与其他模块的关系：
- 被 memory/archiver.py 调用，切分归档内容（调用链只使用 chunk_text）

已知限制：
- ⚠️ semantic_chunk 未接入（当前无调用方），为备用实现
"""


def chunk_text(
    text: str,
    chunk_size: int = 500,
    chunk_overlap: int = 100,
) -> list[str]:
    """
    将文本按固定大小切分为多个块。

    Args:
        text: 输入文本
        chunk_size: 每块的最大字符数（必须 > 0）
        chunk_overlap: 相邻块之间的重叠字符数（须满足 0 <= chunk_overlap < chunk_size）

    Returns:
        文本块列表

    Raises:
        ValueError: chunk_size <= 0，或 chunk_overlap 不在 [0, chunk_size) 区间内
    """
    if chunk_size <= 0:
        raise ValueError(f"chunk_size 必须大于 0，当前为 {chunk_size}")
    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError(
            f"chunk_overlap 必须在 [0, chunk_size) 区间内，"
            f"当前 chunk_size={chunk_size}, chunk_overlap={chunk_overlap}"
        )

    if len(text) <= chunk_size:
        return [text]

    chunks = []
    start = 0
    while start < len(text):
        end = min(start + chunk_size, len(text))
        # 尝试在最近的分隔符处断开
        if end < len(text):
            for sep in ["\n\n", "\n", "。", ".", " ", ""]:
                pos = text.rfind(sep, start, end)
                if pos > start + chunk_size // 2:
                    end = pos + len(sep)
                    break
        chunks.append(text[start:end])
        # 已到文本末尾即结束：否则 start = len - overlap 永远 < len，会死循环
        if end >= len(text):
            break
        # 保底前进：分隔符提前截断＋大 overlap 时 end - chunk_overlap 可能不大于 start
        start = max(end - chunk_overlap, start + 1)
    return chunks


def semantic_chunk(text: str, max_chunk_size: int = 1000) -> list[str]:
    """
    语义分块：按自然段落边界切分，保持语义完整性。

    ⚠️ 未接入（当前无调用方），备用——实际调用链只使用 chunk_text。

    Args:
        text: 输入文本
        max_chunk_size: 单块目标最大字符数；按空行分段，超限时在段落边界切块（单段本身超长时不强制再切）

    Returns:
        文本块列表
    """
    # 已知限制：仅按空行分段；单段超过 max_chunk_size 时不强制再切
    paragraphs = text.split("\n\n")
    chunks = []
    current = ""
    for para in paragraphs:
        if len(current) + len(para) > max_chunk_size and current:
            chunks.append(current.strip())
            current = para
        else:
            current += "\n\n" + para if current else para
    if current:
        chunks.append(current.strip())
    return chunks
