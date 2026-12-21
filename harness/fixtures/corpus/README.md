# 测试语料库（corpus）· 技术手册

> **属主 ＝ 白月璃（ZCode）**。本文件是**技术手册**：讲这一目录里有什么、怎么跑、坑在哪。
> **规范正本**（⛔ 不在本文件，改规范请改 docs）：
> - `docs/corpus-spec.md` —— 语料本体规范（权责／素材口径七条／自检判据／稳定性承诺）
> - `docs/corpus-constraints.md` —— 取用与封装约束（边界／接口／复核与复算定义）
>
> ⛔ 本文件**不复述规范条文**——两处维护必漂移。要引用规范只写路径。

---

## 一 · 文件表

### 产物（机器读，⛔ 不手改）

| 文件 | 内容 | specVersion |
|---|---|---|
| `corpus.json` | 批量语料：`{specVersion, kind, sourceHash, buildHash, cases:[{name, query, high[], mid[], noise[]}]}`（条目是**字符串**） | 1.1.0 |
| `corpus-annotations.json` | 逐条标注：同结构，但 high/mid/noise 是**对象**（`text/source/form/capturedAt?/url?/domain?`） | 1.1.0 |
| `anchors.json` | 锚点组：`{specVersion, kind, sourceHash, buildHash, source, entries:[{id, role, target, query, variants[], far[], reason}]}` | 1.1.0 |

### 源（`sources/`，人改；增补就改这里）

| 文件 | 角色 |
|---|---|
| `hand.json` | **手写层**（high/mid 人工素材，增补主要改这里；`entries` 数组） |
| `external.json` | 外部语料（带 url ＋ capturedAt；build 幂等填入 hand 的「常规」位） |
| `anchors.json` | **锚点源**（由 `harness/fixtures/memory-samples.mjs` 收编而来） |
| `pool.json` | 原料池（`db:` 测试库碎片 ／ `ref:` 项目参考文档） |
| `news.txt` | 新闻原料（含 `#[meta] source=… capturedAt=…` 头） |
| `neutral.json` | 通用公开文本池（189 条，零 url ⇒ 按规范算自造） |
| `noise-ext.json` | noise 层外部真实文本池（931 条，带 url） |

> **命名约定**：源一律放 `sources/`，**放进去即自动计入 `sourceHash`**（不再依赖文件名前缀）。
> ⚠️ 别再往 corpus/ 根下放源文件——根下只留产物、脚本、README、`sources/`、`adapters/`。

### 工具

| 文件 | 干什么 | 谁能改 |
|---|---|---|
| `build-corpus.py` | **全量重生成**三个产物（含 anchors 导出） | 属主 |
| `corpus-loader.mjs` | **只读访问层**（取用方从这里拿数据，见 §三） | 属主 |
| `adapters/` | **各家自己的取用工具**（⛔ 属主不碰；文件名带家别） | 各家 |
| `scripts/verify-corpus.py`（仓库根） | 自检 7 项 | 属主（WB 保留独立复算权） |
| `scripts/corpus-fingerprint.py`（仓库根） | 分布指纹 | 属主（同上） |

---

## 二 · 构建链

```bash
cd D:/Code/LarryAgent

# ① 改「源」（`sources/` 下，见 §一）——⛔ 绝不手改产物
# ② 全量重生成
cd harness/fixtures/corpus && python build-corpus.py
# ③ 自检（7 项，全绿才继续；⚠️ 在仓库根执行）
cd D:/Code/LarryAgent && python scripts/verify-corpus.py
# ④ 分布指纹（与 §六 对比，偏离明显说明改动超出预期）
python scripts/corpus-fingerprint.py
# ⑤ 提交「源 ＋ 产物」两者（只交产物＝下次重建就丢）
git add harness/fixtures/corpus/ && git commit
```

**构建是确定性的**：同池同序 ⇒ 同产物（`md5` 可验）。只有改源才会变。

---

## 三 · 取用接口（★取用方看这节）

### 3.1 取数走 loader（推荐；自建亦可，但须做等价版本校验）

> 与 `docs/corpus-constraints.md` §一·4 对齐：**各家的适配层**（`adapters/` 下自建，负责 id→槽位映射与判据）
> 与 **取数**（读产物）是两件事。取数统一走 loader；自建取数实现也可以，但**必须做等价的 specVersion 校验**——
> 否则结构升级时会静默读错（这正是 loader 存在的理由）。

```js
import { loadCorpus, loadAnnotations, loadAnchors,
         getCase, getLayer, getAnchor, getAnchorsByRole } from '.../corpus/corpus-loader.mjs'

const corpus = loadCorpus()              // 读 corpus.json，自动校验 specVersion
const c = getCase(corpus, 'W01')         // 按 id 取（'W01' 或 'W01·工作域' 都认）
getLayer(c, 'high')                      // → ['…'] 该层全部文本（字符串数组）

const ann = loadAnnotations()            // 标注版：同层是对象数组（带 source/capturedAt）
getLayer(getCase(ann, 'W01'), 'high')[0].source

const anchors = loadAnchors()            // 锚点组
const pair = getAnchor(anchors, 'near-print-shop')   // {id, role, target, query, variants, far}
getAnchorsByRole(anchors, 'unrelated')               // 按 role 过滤
```

**loader 的边界**（⛔ 一条判据都不掺）：只做「定位＋读取＋版本校验＋按 case/层/锚点取」。
「这条算不算近似对」「阈值多少」全在各家自己的适配层与判据里。

**返回值已深冻结**：试图改写不会改变数据（sloppy mode 下静默失败，strict 下抛错）。

### 3.2 loader 的 API 清单

| 导出 | 作用 |
|---|---|
| `SPEC_VERSION` | 本 loader 支持的契约版本（`1.0.0`） |
| `CORPUS_DIR` | 目录绝对路径（按文件位置定位） |
| `loadCorpus(opts?)` / `loadAnnotations(opts?)` / `loadAnchors(opts?)` | 读取并校验；`opts = {dir?, allowVersionMismatch?}` |
| `getCase(doc, id)` | 按 id 取 case（`·` 前缀或完整 id） |
| `getLayer(caseObj, layer)` | 取 `high`/`mid`/`noise` 层 |
| `getAnchor(anchorsDoc, id)` / `getAnchorsByRole(anchorsDoc, role)` | 锚点组取用 |

### 3.3 锚点组的 role

| role | 含义 | 用到它的判据 |
|---|---|---|
| `near_pair` | 近似对主组（`target`/`query` 同义改写，`variants` 跨会话近似条，`far` 无关对照） | 近似三角／语义最相关 |
| `llm_preferences` | 真 LLM prompt 素材（必须能被模型当成"可被记住的偏好"） | 真 turn 类探针 |
| `unrelated` | 背景无关语料（批量） | 噪声干扰 |
| `label`／`long_text` | 预留（标签句／长文本） | — |

### 3.4 两个指纹：`sourceHash` 与 `buildHash`（2026-11-18 加，WB 报的契约缺口）

产物顶层带两个指纹，**各管一类变化，互不干扰**——外部靠它们判断「这次变化能不能解释」：

| 字段 | 覆盖什么 | 变了说明 |
|---|---|---|
| `sourceHash` | `sources/` 全部文件 | **素材变了**（增补/修正条目） |
| `buildHash` | `build-corpus.py` 自身 | **产线变了**（改生成规则：去重/分层/抽样） |

**为什么必须两条**：v11 那次只改了「防重复规则」、没动 `sources/` ⇒ 产物变了 276 行，而 `sourceHash` **一字未变**。外部看得到数值变化，却分不清是「属主升级规则」「数据漂移」还是「自己算错」——三者处置完全不同。加 `buildHash` 后：`sourceHash` 变＝素材变，`buildHash` 变＝产线变。

⛔ **不合成联合指纹**：改一句注释 hash 就变，噪声会淹没真信号。

⚠️ **两个指纹都做行尾归一化**（把字节里的 CRLF 统一成 LF 再算）。原因（WB 2026-11-18 实测）：工作区是 CRLF、git 仓库是 LF，差 281 字节（281 行各多一个回车）⇒ 同一份内容在两处算出**不同指纹**，clone 出来的仓库复现不了产物里的值，会被读成「产线变了」而实际只是换了机器。
🟢 验证：工作区版（15774 字节 / 294 处 CRLF）与 git 版（15480 字节 / 0 CRLF）归一化后都是 `6deaf114de16`，与产物一致。

⚠️ **指纹断代：旧值不可与新值直接比对**（WB 2026-11-18 提）。
归一化是**算法变更**⇒ 同一个源在变更前后算出两个不同的值，而源本身没动：

| `sourceHash` | 适用版本 | 算法 |
|---|---|---|
| `cf142bc82c4e` | v10 ~ v11 | 旧（原始字节） |
| `d217d7f4c78c` | v11.1 ~ v11.2 | 旧（原始字节） |
| `28c84deaab36` | v11.3 | 新（CRLF→LF 归一化） |
| **`80b6505032f3`** | **v11.4 起（2026-12-21）** | 新（同上；清 docs 池残留） |

⇒ **跨 `v11.3` 的边界对账，⛔ 不要直接比 `sourceHash`**（会比出假差异）。跨版本对账以**条目数（480）／分层数（5-5-20）／文件自身 sha256** 为准。
⇒ **`buildHash` 的断代点与 `sourceHash` 不同**：该字段 **v11.2 才加**，所以
　　· **v11.2 产物记的是旧算法值 `6a716c653f64`**（原始字节 ＋ 当时工作区 CRLF）
　　· **v11.3 起为 `6deaf114de16`**（归一化）
　　⇒ **这两个不可比**。
　　· **v10／v11／v11.1 的产物里没有 `buildHash` 字段**。`9bd48037`／`8b597813` 是**按新算法回算旧脚本**得到的对照值，与现值**同口径、可比**——⛔ 别把它们当成「那几版产物里记的值」。
　　⚠️ 说到这一层是因为：不写清，后人会拿 `8b597813` 去对 v11.2 产物里的 `6a716c653f64`，比出假差异。

> 🟢 正交性实测（2026-11-18）：v11 只改规则 ⇒ sourceHash 不变、buildHash 变；v11.1 只改源 ⇒ sourceHash 变、buildHash 不变。

### 3.5 版本兼容规则

`specVersion` ＝ `主.次.修`：

- **主版本相同 ⇒ 兼容**（本项目承诺：加字段不升主版本）
- **主版本不同 ⇒ loader 直接抛错**（结构不兼容，硬读会静默错）
- 放行：`loadX({ allowVersionMismatch: true })`（自担风险，仅调试）

---

## 四 · 变更记录（变更通知的唯一落点）

| 日期 | 变更 | 谁 |
|---|---|---|
| 2026-12-21 | **v11.4 · 清 `sources/pool.json` 废弃 `docs:` 池残留 70 条**（千绪 12-21 语料巡检发现：`:999` 一条含 Marvis／WorkBuddy／Claude／Trae／老大；build 只用 db:/ref:，产物零变化、仅 sourceHash `28c84deaab36`→`80b6505032f3`，verify 7 项全绿） | 属主（千绪 巡检报）|
| 2026-11-18 | **v11.3 · 两个指纹做行尾归一化**（WB 复核发现 `buildHash` 依赖 CRLF）：工作区 CRLF／git 仓库 LF，差 281 字节 ⇒ 同内容算出不同指纹，clone 后复现不了、会被误读成「产线变了」。修：hash 前把字节里的 CRLF 统一成 LF。⚠️ **`sourceHash` 有同一毛病，一并修**（她只报了 buildHash）。🟢 验证：工作区 15774 字节／git 15480 字节，归一化后同为 `6deaf114de16`，与产物一致。⚠️ **因算法变更，此前的 `sourceHash` 值（`cf142bc82c4e`／`d217d7f4c78c`）与新值 `28c84deaab36` 不可直接比对**（源未动，只是算法变了）；跨版本对账以**条目数／分层数／文件自身指纹**为准，详见 §3.4「指纹断代」 | 属主（WB 报）|
| 2026-11-18 | **v11.2 · 加 `buildHash`**（WB 报的契约缺口）：`sourceHash` 只覆盖「素材变」，但**改生成规则**同样改产物字节而标记不动 ⇒ 同一 `(1.1.0, sourceHash)` 下能挂两份不同产物（v11 实证：产物变 276 行、sourceHash 一字不变）。加 `buildHash`（本脚本 sha256 前 12 位）与 sourceHash 并列，三产物都带；字段只增不删，specVersion 不升。🟢 正交性已实测（v11 只改规则／v11.1 只改源，两指纹各动一个） | 属主（WB 报）|
| 2026-11-18 | **v11.1 · F11 重排（方案 B）**：F11（形态域·碎片）的 high 层混入了两条**完全无关**的技术文档（`影子数据库…`／`云服务 VPC…`）——那是我 v5 增补外部语料时「只填常规位、不查相关性」留下的，直接违反 README 坑②自己写的那条。处置：`external.json` 删 F11 键（碎片域不该有技术文档）＋ hand 里重排——high 换成 5 条真相关（超短句1/换说法2/常规2），mid 补 3 条半相关（超短句1/常规2），**形态计数与原来完全一致** | 属主 |
| 2026-11-18 | **v11 · 修「防重复」的盲区**（WB 查重发现 5 组重复）：build 的 `used` 集合原来**只在 pick 抽样时填充**，没把 hand 层文本预先占位 ⇒ 「F11 手写层用了 `db:35`」而「W02 抽 noise 又抽到 `db:35`」，同一条同时出现在两层。修法：抽 noise 前先把 hand 的 high/mid 全文占位。🟢 结果：重复 **0 组**（原 3 组严格比对；WB 归一化口径下 5 组）；总条数 480、形态分布不变；db 进语料 51→48（正是被 hand 占用的那 3 条） | 属主（WB 报）|
| 2026-11-18 | **v10 · 目录重构**（老大令「直觉上好像有点乱」）：源文件全部收进 `sources/` 并按角色重命名——3 个 `corpus-hand-*` 合并为 `hand.json`、2 个 `raw-external*` 合并为 `external.json`、其余 5 个去掉 `raw-` 前缀；**`apply-external.py` 的职责并入 build**（外部语料作为独立源，幂等填「常规」位），脚本删除；`sourceHash` 改扫 `sources/` 全目录。🟢 **产物验证**：corpus/annotations 除 `sourceHash` 外**逐字节一致**，anchors 仅 `source` 路径更新 | 属主 |
| 2026-11-18 | **v9.1**：`sourceHash` 源清单由**硬编码 10 个文件改为按命名约定动态扫描**（`corpus-hand-*` / `raw-*`，Qoder 报「新增源会漏项」）——等价性已验证：动态版 hash 与硬编码版**完全一致**（`1a5ba4b1a0b1`）；loader 头注释残留的 `generatedAt` 改为 `sourceHash` | 属主（Qoder 报发现）|
| 2026-11-18 | **v9 · 1.1.0**：`generatedAt`（当天日期）→ **`sourceHash`**（源文件 sha256 前 12 位）——原字段让「跨天重建 md5 变」，与确定性承诺矛盾（Qoder 发现）；`verify-corpus.py` 加 stdout UTF-8 兜底（GBK 控制台下 ⚠️ 会抛 UnicodeEncodeError，数据全绿却 exit≠0）；`adapters/.gitkeep` 让空目录进 git；README §3.1 措辞与 constraints 对齐（取数走 loader，自建须等价校验） | 属主（Qoder 报发现）|
| 2026-11-18 | **接口层建立（1.0.0）**：三产物加 `specVersion`；新增 `anchors.json`（源 `raw-anchors.json`，由 `memory-samples.mjs` 收编，8/8 项逐字一致）；新增 `corpus-loader.mjs`；删一次性脚本 `redact-paths.py` | 属主 |
| 2026-11-09 | v6/v7：外部语料第二批 35 条（high+mid 外部 37%→59%）；noise 层混入外部真实文本 92 条（真实人类文本 20%→39%） | 属主 |
| 2026-11-05 | v2–v5：党政/家人名/docs 池清零；noise 层 news 整批换 neutral；修抽样不幂等；外部语料 44 条 | 属主 |

---

## 五 · 已知坑（都踩过）

1. **只改产物不改源 = 重跑复活**。定点改 `corpus.json` 立刻见效，但源里问题还在 ⇒ 下次 build 全回来。**任何修改先改源**。
2. **换外部语料会毁形态分布**。high/mid 的六种形态标注（常规/换说法/长文/中英混杂/超短句/多主题）是核心资产——外部文本是"常规"形态，塞进特殊位会让标注变成假话。⇒ **只替换 `form == '常规'` 的位**；改完必须核对 build 打印的 `Z-2 形态计数`，与改前一致才算没毁。
3. **抽样幂等**。每 case 独立随机源（`random.Random(qid)`）；**新 case 一律追加末尾**（插中间会让其后 case 的 noise 重洗）。
4. **两个工具的外口径必须一致**。`verify-corpus.py` 与 `corpus-fingerprint.py` 判「外部」都是 `news/ref/带url`；改一个必须同步另一个。
5. **收编不能凭手写**。11-18 收编锚点时手写多编了一条（注释说 24 条、实际 23 条），靠逐字对账脚本抓出。⇒ 迁移类操作**先写对账脚本**，别信手感。
6. **新增源文件必须放进 `sources/`**。`sourceHash` 扫 `sources/` 下全部文件（11-18 由硬编码清单 → 命名前缀 → 目录扫描，两轮收敛）。
   ⇒ **放在 `sources/` 之外的文件不会进指纹**，产物看起来没变、实际源已变。

---

## 六 · 分布指纹（v7 基线 · 2026-11-09，11-18 复扫一致）

> 用途：**审计「LA 运行效果」时判断结论的适用范围**——语料分布就是结论的边界。
> 增补后跑 `python scripts/corpus-fingerprint.py` 重生成并对比；偏离明显要回头看。

| 维度 | 读数 |
|---|---|
| case 数 | 16 |
| 总条数 | **480** |
| 每 case 结构 | 5-5-20（high／mid／noise） |
| 来源分布 | neutral 99(21%) ／ noise-ext 92(19%) ／ ref 82(17%) ／ ext 79(16%) ／ 自造 62(13%) ／ db 51(11%) ／ news 15(3%) |
| 全库外部（news/ref/带url） | 268/480 = **56%** |
| high+mid 外部 | 94/160 = **59%** |
| 形态分布（high+mid） | 常规 95 ／ 换说法 32 ／ 长文 14 ／ 中英混杂 11 ／ 超短句 4 ／ 多主题 4 |

**这套语料测不出什么**（审计结论 ⛔ 不得越界）：
- 真实用户查询分布（16 个 query 是人选的）
- 真实记忆库的 high 密度（真实库比 5/30 稀得多）
- 9 个兴趣方向没落 case（政治/哲学/历史/数学/物理/文学/AI/软件开发/二次元）
- `high+mid` 的"正确答案"59% 是外部、41% 是项目内部口径 ⇒ 测的是"是否认同这套语义观"，不是"是否认同外部世界"

⇒ 审计结论只能写「**在 X 类语料分布下 Y 判据表现是 Z**」，⛔ 不能写「LA 的检索效果是 Z」。

---

## 七 · 维护权

| 面 | 归谁 |
|---|---|
| 数据与语料链脚本（build／loader／apply／verify／fingerprint） | **属主（ZCode）** |
| `adapters/` 子目录 | **各家各自维护**，属主不碰（文件名带家别） |
| 规范（docs 两份） | 属主起草 → Qoder 落笔 → 老大终裁 |
| 独立复算权 | WB（权利，非职责；直接读 `corpus.json` 对账） |
