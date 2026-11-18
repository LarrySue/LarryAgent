---
name: corpus-recount
description: "独立复算测试语料库的计数与结构（不采信属主自报）。当语料库产物变更、或某交付声称含语料的条目数/分布/去重/锚点完整性时使用。Use when independently recounting the test corpus (cases, layers, duplicates, anchors), verifying a corpus-related claim, or checking distribution drift."
description_zh: "独立复算语料库：三产物版号与 kind 校验、cases 覆盖对账、分层计数、归一化去重、锚点 role 字段完整性；只算数不判合规，输出不含素材原文。"
version: 1.0.0
allowed-tools: Read,Bash,Grep,Glob
agent_created: true
---

# 语料库独立复算

语料库的**数**不由属主自报，自己算一遍。判据口径见 `docs/corpus-constraints.md` §四、规范见 `docs/corpus-spec.md` §六 —— 本 skill 只记**怎么跑、怎么读、坑在哪**，⛔ 不复述条文。

## 何时用

- 语料库产物有变更（属主 commit 了三产物任意一件）
- 某交付里出现「全库 480 条」「外部 59%」「重复 0 组」这类**数的宣称**
- 怀疑分布漂移 / 同一条被算两次 / 某层被悄悄抽薄
- 换机器或换分支后，要对同一份产物得出可比的读数

## 一条命令

```bash
# 人读（markdown 报告）
node harness/fixtures/corpus/adapters/wb/corpus-recount.mjs

# 机器读
node harness/fixtures/corpus/adapters/wb/corpus-recount.mjs --json

# 指向另一份产物副本（对比两版最常用）
node harness/fixtures/corpus/adapters/wb/corpus-recount.mjs --dir <语料库目录>
```

退出码：`0` = 结构校验与对账通过；`1` = 有硬问题（见下）。

## 判据怎么读

**硬问题（exit 1）** —— 必须当场处置，⛔ 不许改判据放行：

- 三产物 `specVersion` 不一致；`kind` 与文件名不符
- `corpus` 与 `annotations` 的 case 集合对不上（各自多出）
- 锚点组出现未登记 `role`
- 锚点组缺**该 role 的**必填字段 / `id` 重复

**统计（不阻断）** —— 需要判断，不是错误：

- 归一化重复组：可能是刻意复用（noise 层重复堆量），也可能是增补时误引
- 分层条数、每 case 的 high 条数：看是否偏离约定的配额

**复算 ≠ 复核**：数对上只证明「我算的和产物一致」，**不证明内容合规**。合规是属主自检 + 各家判据的事，⛔ 别把复算绿当成验收绿。

## 已知坑（都踩过）

1. **字段必填要按 role 分**。契约列的是「可用字段全集」（`id/role/target/query/variants/far`），不是「每组都必须全有」—— `llm_preferences` 天然无 `query`、`unrelated` 天然无 `target`。拿全集当必填会一次造出 3 处假红。
2. **`toISOString()` 是 UTC**。本地 19:45 会写成 11:45。报告时间一律用本地时间，否则「哪天跑的」会错。
3. **source 细分有 150+ 种**（`db:51`／`noise-ext:科普中国`／`自造·换说法(x)`…）。直接铺开会淹没报告 ⇒ 按大类聚合（冒号前 / `自造`），细分只留 Top5。
4. **归一化只用于找重复**。去空白与标点后相同 ≠ 语义相同；反过来，语义相同的两句归一化后也未必相同（换说法）。⛔ 别把归一化结果当判据。
5. **只读三产物，⛔ 不读 `sources/`**。源是内部实现，读它等于绕开封装；产物才是契约面。
6. **报告不回显素材原文**。只给计数、条目标识（`W01/noise[10]`）、哈希前 8 位 —— 打印原文等于把素材又搬一次。
7. **两边数对不上，先比 `sourceHash`**。hash 不同 ⇒ 比的是两版，不是谁算错；hash 相同而数不同 ⇒ 才是算法/口径分歧，这时才值得逐条核。
8. **`--dir` 对比时注意产物可能不完整**。缺文件时 loader 会抛「读不到 xxx」，那不是产物坏了，是那版还没生成该产物。
9. **判重必须分「完全重复」与「近似重复」**。构建侧用**原文**去重，本工具用**归一化**（去空白与标点）—— 只看归一化会把「同一句、标点不同」误报成重复。2026-11-18 实测：v11 修完后仍报 1 组，查下来是第 6 个字符的标点差异，不是真重复。⇒ 报告必须拆两级，**「完全重复 0 组」才算干净**；近似组只作提示。
10. **`sourceHash` 只覆盖源文件，不含构建脚本**。改构建逻辑（如去重规则）⇒ 产物内容变、hash 不变。2026-11-18 实例：改 `used` 占位逻辑后 `corpus.json` 有 276 行增删，`sourceHash` 仍是 `cf142bc82c4e`。⇒ ⛔ 别单靠 hash 判「是不是同一版产物」，另配条目数／分层数一起对。

## 报数时带上三样

`specVersion` + `sourceHash` 前 12 位 + 跑的时间。没有这三样，数就没法回溯到「哪一版」，下次对不上只能从头再来。

## 沉淀来源

2026-11-18 首次落地（`adapters/wb/corpus-recount.mjs`），写时现场踩到坑 1／2／3，均在当次修正并留痕。
