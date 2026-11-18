---
name: corpus-probe-usage
description: 探针侧语料取用与适配层维护——查可用组、改 id→槽位映射、换素材后 8 探针实跑基线、无字面反向扫、specVersion 升级跟随；含近似三角退化、p222 旧件路径、假 ctx 契约三坑
---

# 探针侧语料取用

## 触发条件

- 新探针要一条语义素材，或现有素材不再合用（判据要求换一组近似关系）
- 语料库产物升级（`specVersion` 主/次版本变化）
- 怀疑探针或适配层里残留素材字面

## 怎么做

### 1 · 查可用组（⛔ 先查再提需求）

```bash
cd D:/Code/LarryAgent
node -e "import('./harness/fixtures/corpus/adapters/trae/memory-samples.mjs').then(m=>console.log(Object.keys(m).join(',')))"
node -e "import('./harness/fixtures/corpus/corpus-loader.mjs').then(m=>{const a=m.loadAnchors();console.log(a.entries.map(e=>e.id+':'+e.role).join(' | '))})"
```

实测输出（2026-11-18）：

```
near-print-shop:near_pair | llm-pref-csv:llm_preferences | llm-pref-encoding:llm_preferences | background-daily:unrelated
```

现有 role：`near_pair`（近似对）／`unrelated`（无关对照）／`llm_preferences`（真 prompt）／`label`／`long_text`。
现有组里没有这类**语义关系**时才提需求（role ＋ 需要的语义关系 ＋ 为什么现有不够）→ `exchange/log-zcode.md`，属主月月。

### 2 · 改适配层（只改映射）

文件：`harness/fixtures/corpus/adapters/trae/memory-samples.mjs`

- 只写 `export const X = group.field` 这类引用；⛔ **不写文本字面**
- 批量组（role=unrelated）取 `far` 整数组，单条取 `target`／`query`／`variants[n]`
- 加 `need(...)` 长度/类型断言：产物结构变了要**当场报**，⛔ 不要留 `undefined` 静默传给探针

### 3 · 对账（映射值 ←→ 产物，逐字段）

判据：每个导出值必须**逐字等于** `anchors.json` 的某个声明字段；别名（`NEAR_A1===TARGET` 等）必须恒等。
临时脚本写法见 `D:\Temp\t3-adapter-check.py`（未落仓，可重写：读 anchors → `node -e` 取导出 → 逐字段比对 → `TOTAL_FAIL`）。

### 4 · 无字面反向扫

判据：`anchors.json` 里的**每一句**都不得作为子串出现在适配层文件里；家人特征词 0 命中。
参照实现：`D:\Temp\t3-no-literals.py`（同样未落仓）。

### 5 · 8 探针实跑基线（⛔ 不许只跑改动的那一个）

| 探针 | 类 | 基线（2026-11-18 T3 实跑） |
|---|---|---|
| `p221-gate-probe` | A | `13/13 PASS` |
| `p222-injection-visible-probe` | A | `12/12 PASS` |
| `p223-dedup-probe` | A | `10/10 PASS` |
| `p3holes-a-probe` | A | `6/6 PASS` |
| `p08-recall-filter-probe` | B | `12 judgments, 0 FAIL` |
| `p02-recall-probe` | B | `21 judgments, 0 FAIL` |
| `p02-dsh-integration` | B | `2 judgments, 0 FAIL` |
| `probe-32c/run-probe` | L | `Y-5／Y-3／Y-4×2／Y-6×2／guard-real-home` 全 PASS |

命令模板（证据一律落 `D:/Code/_trae-evidence/<批次>/`，⛔ 不落仓根）：

```powershell
$ev='D:/Code/_trae-evidence/<批次>'
$env:P221_EVIDENCE_DIR="$ev/p221"; node harness/scripts/embed-probe/p221-gate-probe.mjs *> "$ev/p221.stdout.txt"
# p222 需显式传旧件：$env:P222_OLD_LIB='D:/Code/_trae-evidence/p222-injection-visible/old-lib/index.js'
# p32c 需真 key：从 backend/config.yaml 读入 $env:DEEPSEEK_API_KEY（只打印长度）
```

### 6 · 判据红了先分类（⛔ 不要急着改代码）

- **实现错** ⇒ 查探针逻辑
- **素材语义关系不成立**（B 类最可能）⇒ **换一组重试**，⛔ 不调阈值／不调 cosine
- **前提过期**（规格变了，旧判据本就不该成立）⇒ 改判据并单列「自曝」

## 已知坑

1. **换素材后 B 类会红**，多半不是代码错：`p02`／`p08` 要的是「`target`/`query` 语义近、且比 unrelated 更近」，换一组近似对即可；⛔ 别去动 `recallDelta`／`cos`。
2. **`p222` 的旧件路径绑在 `EVIDENCE` 下**：证据目录一改，`old-lib` 就 MISS（前置缺失 exit=2）。必须显式传 `P222_OLD_LIB`。
3. **假 ctx 缺 `ctx.provide` 会一 apply 就崩**（③.2c 起插件新增该调用）。插件再加新 `ctx.*` API 时，7 份 `makeFakeCtx` 全部要补——这是静默断裂，只有实跑才暴露。
4. **`p08`／`p3holes-a` 的标签前缀是探针自己的**（`A-同会话旧条：`、`P3H-A1：`），不是素材；换素材只换前缀后面的部分。
5. **`specVersion` 主版本变 ⇒ loader 抛错是设计**：⛔ 不要用 `allowVersionMismatch` 掩盖，先升级 loader 或联系属主。
6. **`p32c` 会真调 LLM**：只有它需要 key；其余 7 个是 0 token。跑前确认 `_models` 在 `D:/Code/_models`（EX-01 共用，⛔ 不自建第二份）。
