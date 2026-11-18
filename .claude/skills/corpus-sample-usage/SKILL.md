---
name: corpus-sample-usage
description: 测试里要用语义素材时的取用流程 —— 判「素材还是占位串」、走 adapters/claude 的 loader 按 id 取、断言不写死字面、缺素材提月月；含批量组无 target、主版本升级、卫生扫描面三坑
---

# 测试语义素材：取用流程

## 触发条件

- 写 / 改 `backend/tests/` 下的测试，需要「会进 prompt／上下文／证据」的语义内容（对话消息、归档摘要、记忆条目、文档片段）
- 审到别人测试里内联了语义素材，或出现第二份副本（报属主月月 + 老大，⛔ 不代改）

## 怎么做

**1. 先判：素材还是占位串**

判据：**读者会不会以为这句话在说某个真实的人、或真实发生过的事？**
- 会 ⇒ 语义素材，走 loader 取
- 不会（「你好」「答案」「测试消息」这类不构成任何人／事特征的字串）⇒ 占位串，可照常内联

**2. 查可用素材（按 id）**

```bash
cd backend && python -c "import sys; sys.path.insert(0,'../harness/fixtures/corpus/adapters/claude'); import corpus_loader as cl; print([(e['id'], e['role']) for e in cl.load_anchors()['entries']])"
```

- 忘了 id 也没事：`get_anchor()` 报错信息会列出全部可用 id
- 当前常用：`near-print-shop`（一条第三方事实，适合当归档摘要/记忆内容）、`llm-pref-csv`（可被记住的偏好）

**3. 在测试文件里取用（模板）**

测试文件顶部自举适配层路径（`test_archive.py` 开头即是模板）：

```python
import sys
from pathlib import Path

_ADAPTER_DIR = (
    Path(__file__).resolve().parents[2]
    / "harness" / "fixtures" / "corpus" / "adapters" / "claude"
)
if str(_ADAPTER_DIR) not in sys.path:
    sys.path.insert(0, str(_ADAPTER_DIR))


def _corpus_sample(anchor_id: str) -> str:
    """按 id 从语料库正本取一条素材文本（唯一来源；⛔ 本文件不内联素材）。"""
    from corpus_loader import get_anchor_text, load_anchors
    return get_anchor_text(load_anchors(), anchor_id)
```

**4. 断言怎么写**

- ✅ `assert summary == _corpus_sample("near-print-shop")`（断言「等于取到的那条」）
- ✅ `assert text.strip()`（非空）
- ⛔ 把素材字面写进断言（换素材即红，且等于在测试里造第二份素材）

**5. 缺素材**

提给属主月月：`exchange/log-zcode.md` 按「组」提需求（role ＋ 需要的语义关系 ＋ 为什么现有不够）。⛔ 不自造、⛔ 不「急用先写一条」。

## 已知坑

1. **批量组没有 `target`**：`background-daily`（role=unrelated）这类组用 `get_anchor_text()` 会抛错——要用 `get_anchor()` 取整组，自己读 `far` 数组。
2. **主版本升级要跟**：`corpus_loader.py` 的 `SPEC_VERSION` 写死（当前 1.1.0）；主版本变了 loader 会主动抛错（这是设计，别改 `allow_version_mismatch` 掩盖）。次版本不同自动兼容。
3. **卫生测试的扫描面包含本适配层**：`test_repo_hygiene.py` 扫 `harness/` 下 `.py`/`.json` ⇒ loader 和测试文件里也⛔不能出现家人特征词、⛔不能写素材样例。
4. **目录边界**：`corpus/adapters/claude/` 是本家自维护区，可改；`corpus/` 其余文件（含 `adapters/trae/`）一律只读。
5. **别改 conftest 加路径**：自举放在用到 loader 的测试文件里，不动公共基础设施。
