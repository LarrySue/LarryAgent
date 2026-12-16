"""P41 · DSH-4 ④.1 迁移等价性探针（Python 侧向量生成器）

用老 backend 的出厂栈（sentence-transformers + BAAI/bge-small-zh-v1.5）编码探针给的
中性语料文本，并把「预处理四项」的 Python 侧事实一并读出，供 TS 侧探针逐条对照：

  - lowercase   ：encode(大写字串) 与 encode(全小写) 的余弦（应 = 1 ⇒ 出厂栈确实小写化）
  - CLS pooling ：ST 向量 vs 手工 CLS / 手工 mean 的余弦（CLS 应 ≈ 1，mean 应明显低）
  - L2 normalize：出厂调用（不显式传 normalize_embeddings）输出向量的模长（应 ≈ 1，
                  因为 modules.json 第 3 段就是 2_Normalize）
  - max_length  ：model.max_seq_length 读数 + 超长文本不截断时的 token 数

用法：python p41-python-embed.py <in.json> <out.json>
输入：{"texts": [...], "queries": [...], "long_text": "...", "upper_text": "...", "lower_text": "..."}
输出：JSON（向量 + 上述读数）；⛔ 不打印/不落盘任何 API key。
"""
from __future__ import annotations

import json
import math
import os
import sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")

import numpy as np  # noqa: E402
from sentence_transformers import SentenceTransformer  # noqa: E402

MODEL_NAME = "BAAI/bge-small-zh-v1.5"


def _cos(a, b) -> float:
    a = np.asarray(a, dtype=np.float64)
    b = np.asarray(b, dtype=np.float64)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))


def main() -> None:
    inp_path = sys.argv[1]
    out_path = sys.argv[2]
    with open(inp_path, encoding="utf-8") as fh:
        inp = json.load(fh)

    model = SentenceTransformer(MODEL_NAME)
    # 照出厂调用（backend/models/embedding.py 的 LocalEmbedding.embed）：encode(texts) 不传 normalize 开关
    texts = list(inp.get("texts", []))
    queries = list(inp.get("queries", []))
    vecs = model.encode(texts, batch_size=16) if texts else np.zeros((0, 0))
    qvecs = model.encode(queries, batch_size=16) if queries else np.zeros((0, 0))

    norms = [float(np.linalg.norm(v)) for v in vecs] if len(vecs) else []

    # lowercase 实测：出厂 encode 路径上大写 vs 小写是否同向量
    upper_vec = model.encode([inp["upper_text"]])[0]
    lower_vec = model.encode([inp["lower_text"]])[0]
    case_cos = _cos(upper_vec, lower_vec)

    # CLS pooling 实测：用 transformers 裸模型取 last_hidden_state 的 position 0 / mean 做对照
    from transformers import AutoModel, AutoTokenizer

    tok = AutoTokenizer.from_pretrained(MODEL_NAME)
    mdl = AutoModel.from_pretrained(MODEL_NAME)
    # 用全小写样本：裸 AutoTokenizer 不 lowercase（"HELLO"→[UNK]），只有 ST 包装层小写化；
    # 若拿含大写字母的原句喂裸 tok，tokenization 本身就不同，CLS 对照会被混淆。
    sample = (texts[0] if texts else "占位").lower()
    enc = tok([sample], return_tensors="pt", truncation=True, max_length=int(model.max_seq_length))
    with __import__("torch").no_grad():
        hidden = mdl(**enc).last_hidden_state[0]
    cls_vec = hidden[0].numpy()
    mean_vec = hidden.mean(dim=0).numpy()
    st_vec = model.encode([sample])[0]
    cls_cos = _cos(st_vec, cls_vec)
    mean_cos = _cos(st_vec, mean_vec)

    # max_length 实测：超长文本不截断时的 token 数（>512 才有截断意义）
    long_text = inp.get("long_text", "")
    long_tokens = len(tok(long_text.lower())["input_ids"]) if long_text else 0
    long_vec = model.encode([long_text])[0] if long_text else None

    raw_modules = getattr(model, "_modules", None)
    if isinstance(raw_modules, dict):
        raw_modules = list(raw_modules.values())
    modules = [type(m).__name__ for m in (raw_modules or [])]
    payload = {
        "side": "python",
        "stack": "sentence-transformers",
        "model": MODEL_NAME,
        "dim": int(vecs.shape[1]) if len(vecs) else 512,
        "modules": modules,
        "max_seq_length": int(model.max_seq_length),
        "checks": {
            "case_pair_cosine": case_cos,
            "norms_min": min(norms) if norms else None,
            "norms_max": max(norms) if norms else None,
            "cls_cosine": cls_cos,
            "mean_pool_cosine": mean_cos,
            "long_text_tokens": long_tokens,
        },
        "vectors": [list(map(float, v)) for v in vecs],
        "query_vectors": [list(map(float, v)) for v in qvecs],
        "long_vector": list(map(float, long_vec)) if long_vec is not None else None,
    }
    with open(out_path, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False)
    print(
        "python-embed: texts=%d queries=%d dim=%d max_seq=%d case_cos=%.12f norms=[%.9f,%.9f] cls_cos=%.12f mean_cos=%.6f long_tokens=%d"
        % (
            len(texts),
            len(queries),
            payload["dim"],
            payload["max_seq_length"],
            case_cos,
            payload["checks"]["norms_min"] or float("nan"),
            payload["checks"]["norms_max"] or float("nan"),
            cls_cos,
            mean_cos,
            long_tokens,
        )
    )


if __name__ == "__main__":
    main()
