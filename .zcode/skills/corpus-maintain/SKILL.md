---
name: corpus-maintain
description: 增补／修复 LarryAgent 测试语料库（harness/fixtures/corpus/）——当要加 query、换素材、补外部语料、改锚点、或语料自检报红时使用。含完整流程与五个已踩过的坑（只改产物会复活／形态分布被毁／url 口径／幂等／收编凭手感）。
---

# corpus-maintain — 测试语料库维护

> 属主＝ZCode（老大 2026-11-05 定）。**规范正本＝`docs/corpus-spec.md`（本体）＋ `docs/corpus-constraints.md`（取用与封装）**；技术手册＝`harness/fixtures/corpus/README.md`。
> 本 skill 只记**怎么做 + 踩过什么坑**；⛔ 不复述规范条文（规范看 docs，命令看 README，二者冲突信 docs）。

## 触发条件

- 要给语料加 query / 换素材 / 补外部语料
- `verify-corpus.py` 报红（家人名 / 党政 / capturedAt / docs / 规模）
- 要判断"这套语料测出来的结论能覆盖多大范围"（→ 读 README §六 指纹与边界）
- 要增补/修改锚点组（anchors）→ 改 `sources/anchors.json`，build 会导出产物 `anchors.json`

## 做法（标准流程）

```bash
cd D:/Code/LarryAgent

# 1. 改「源」（全在 sources/ 下）——⛔ 绝不手改 corpus.json（它是产物，下次重建就丢）
#    sources/hand.json（手写层 high/mid）／external.json（外部语料，build 幂等填入）
#    pool.json（db/ref）／news.txt（新闻）／neutral.json（通用文本）／noise-ext.json（noise 外部）
#    anchors.json（锚点源）
# 2. 重建
cd harness/fixtures/corpus && python build-corpus.py
# 3. 自检（7 项全绿才继续；⚠️ 在仓库根执行）
cd D:/Code/LarryAgent && python scripts/verify-corpus.py
# 4. 指纹对比（偏离明显说明改动超出预期）
python scripts/corpus-fingerprint.py
# 5. 提交「源 ＋ 产物」两者（只交产物＝下次重建就丢）
git add harness/fixtures/corpus/ && git commit
```

## ⚠️ 五个坑（全部实际踩过）

**① 只改产物不改源 = 重跑复活**
定点替换 `corpus.json` 能立刻见效，但源文件里问题还在 ⇒ 下次 `build-corpus.py` 一跑全回来。
⇒ 任何修改**先改源**；要修当前产物就改源后重建，别手改 JSON。

**② 换外部语料会毁掉形态分布（最贵的坑）**
high/mid 里有六种形态标注：常规／换说法／长文／中英混杂／超短句／多主题。**这是语料的核心资产**（测的是语义不是字面）。
第一轮增补把外部文本塞进任意位置 → 换说法 32→9、长文 14→7。
⇒ **只替换 `form == '常规'` 的条目**。外部技术文档句子天生是"常规"，塞进"换说法/长文"位会让标注变成假话。
⇒ 改完必须核对 `build-corpus.py` 打印的 `Z-2 形态计数`，与改前一致才算没毁。

**③ 「外部」判定有两个口径（已修，注意别回退）**
`verify-corpus.py` 判 `news/ref` **或带 url**；`corpus-fingerprint.py` 原来只认 `news/ref` ⇒ 增补后一处显示 9%、一处显示 37%。
⇒ 两个工具现已统一为 `news/ref/带 url`。改任一工具的判定时**必须同步另一个**。
⇒ 外部条目必须带 `url` ＋ `capturedAt`（README：没有可回溯来源一律算自造）。

**④ 抽样幂等（已修 v4）**
原来全局 `random.seed(42)` + 全局 used 集 ⇒ 加一个新 case，所有旧 case 的 noise 重洗。
⇒ 现在每 case 用 `random.Random(qid)`。**新 case 一律追加末尾**——插中间仍会影响其后的 case。

**⑤ 收编/迁移不能凭手写（2026-11-18 踩）**
把 `memory-samples.mjs` 的锚点收编进 `sources/anchors.json` 时，手写多编了一条（注释说 24 条、实际 23 条），靠逐字对账脚本抓出。
⇒ 迁移类操作**先写对账脚本再动手**：读源、读新旧、逐字 `===` 比对，输出 `n/n 一致`。别信手感和注释里的数字。
⇒ 同理：改写已有文本时保留原相对表述（`capturedAt` 另立），⛔ 不篡改原文。

## 已知边界（⛔ 别硬凑）

- `F11`（碎片指令）/`F12`（多主题）外部难匹配；`I14` 常规位被军事新闻占满
- 增补外部语料时**不要为了凑比例牺牲相关性**——high 层定义"正确答案"，塞不相关的等于毁判据
- 目标（README §二）：high+mid 外部 ≥50%、全库真实人类文本 ≥30%。**不要求一次补足**

## 历史版本

| 版本 | 改动 | 提交 |
|---|---|---|
| v1 | 原始 480 条（16 query × 5/5/20） | 11-01 |
| v2 | 按老大 16:33 口径：家人名/党政/docs 清零 + capturedAt | 11-05 |
| v3 | noise 层 news 整批换 neutral（WB 复验 §4） | 11-05 |
| v4 | 修抽样不幂等（每 case 独立种子） | `40924d6` |
| v5 | 外部语料 44 条（high+mid 外部 9%→37%） | `7c9e1ed` |
| v6 | 外部语料第二批 35 条（high+mid 59%） | 11-09 |
| v7 | noise 层混入外部真实文本 92 条（真实人类文本 39%） | 11-09 |
| **v8** | **接口层：anchors.json 产物 + specVersion 1.0.0 + corpus-loader.mjs** | 2026-11-18 |
