# Qoder 交流区

> **属主 = 千绪（Qoder）**，本区是**活日志**，不是档案。⛔ 这里不存"记录"：过程叙述／复核流水／教训／撤回沿革一律不落本区——跨 AI 事实进 `docs/`，方法进 `.qoder/skills/`，沿革进 git（`git log -p -- exchange/log-qoder.md`）。
> **每条只写三件事：什么事 · 等谁 · 一行可复算判据。** 已办结即删，不留指针、不留底、不进引用关系。
> 本文件派发任务的执行结果均写于此（除非明确要求新建文件或写于其他文件）。

---

## 📋 全量职责巡检报告（Qoder · 2026-12-21）

> 模式 A（上次全量 ＝ 12-06）；范围 ＝ 根级（README／TODO／HUMAN* 只读）＋ `docs/` ＋ `archive/` ＋ `exchange/`；主轴 ＝ 变更点驱动（12-06 至今 165 提交、docs/archive 面 18 份文档动过）＋ 四件套全量；全部「截至本次查询」。可写区修复随本报告同笔提交。

1. **索引一致性**：`docs/`（13 档＋2 目录）／`docs/dsh/`（12）／`docs/la-space/`（4）／`exchange/`（15）↔ 各自 README 索引逐项对上（dsh README 三份 probe 用 `-claude`／`-qoder` 缩写连写，非缺项）；`archive/README` 的 6 项文档索引在；docs 29 档零孤岛（basename 反查各 ≥2 处被引用）。
2. **死链**：非私有区 75 md 扫 markdown 链接（`](` 形态）→ 本地链接 101 命中，**真死链 0**（61＝`archive/qoder-work-historical-record.md` 史料转录；39＝`docs/dsh/dsh-agents-md.md` 上游 AGENTS.md 快照原样链接（规则 4 指上游仓）；1＝`exchange/log-qoder.md` 讨论示例占位）。
3. **§N 错引**：脚本全扫 353 命中（本文件或同行跨文件可解析 222）→ 未解析 131 逐条分型全为假阳性（粗体伪标题 `ai-governance` §3.1–§3.4／`local-env` §12.3.x；产品树编号 §2.9.2；跨文件不写文件名「决策稿 §2.2」；讨论稿／上游节号／流水号 §6-3）⇒ **无新增真错引**；上轮真错（deployment §4→§3.5）无回退。
4. **过期陈述（变更点驱动）**：
   - 🔴 **升锚转正 docs 未跟** → 已修：`docs/dsh/README.md` 基线句（原「当前上游基线 dsh-v0.1.5-rc.2…不改定调」）＋根 `README.md` 表基线行 → 「**0.1.5 → 0.3.0-rc.2 升锚转正进行中**（12-17 启动；`harness/package.json` 已钉 0.3.0-rc.2 `2dffb22`；进度见 `TODO.md`〈升锚转正〉）」；`docs/local-env.md` 头部加 2026-12-21 代际注（harness 装置 0.3.0-rc.2 ／ 实测 npm 全局 CLI 与 `.dsh-home/profiles/sdk` 仍 0.1.5-rc.2）；`dsh-migration.md` §2.3 加转正指针 ＋ §3.1 旧分布 12/15/4 加 3.0 重判注（13/15/3）；根 README 能力树句同改 13/15/3。
   - 🔴 **`dsh-migration.md`〈前端路线（DSH-2 定死）「保留 Vue/Tauri」〉无 12-02 变更注** → 已加（现行＝弃 Tauri／官方客户端＋插件式定制）。
   - ✅ 复核过：方言修复件退役注 16 命中全带沿革（`grep sandbox-dialect docs/ | grep -vc 已退役` ＝ 0、已删件指向 0）；dsh-console 两处已删补注在；tech-reference §6.5／§6.3、3.0 重判 31 列、`dsh-agents-md` §3.7 均在。
   - **合规修复**：`docs/doc-audit-criteria.md` 两处 HUMAN* 行号引用（`HUMAN_NOTE.md` `:57`／`HUMAN.md` `:22`，表格式躲过 0–3 字符复算式）→ 改锚串。
5. **旧发现复核**：12-06 巡检修复无回退（TODO 三坐标已落：`requirements.md:143` 语义对／`la-run-startpoints.md` 带路径／§8.2 无载体注在）；未结项 `#48③`、WB 补充未裁三条仍挂（待老大裁）。**本轮办结 2 项自派余项**：① Gateway 局部观测回流 → 落 `docs/dsh/dsh-38-a-protocol-design.md` §14-7（2026-09-22 3.8.1 J6 短窗口观测 ＋ 诚实边界 ＋ git 史来源），承接项清退；② 〈记忆索引主题分块〉（ZCode 建议）→ 判「不做」并删条（现行记忆系统已按类别分节输出即分节索引；旧 `~/.qoder/memory/MEMORY.md` 非现行入口）。
6. **结构与精简判定**：docs 29 档总 ~1.2 MB、无零引用档；最大档 `dsh-migration.md` 280.9 KB（历史判据＋证据累积，无块可直删）；`TODO.md` 341 行（升锚开单后回涨，属在飞）；**MEMORY.md ×2**：Qoder 24,989 B ／ WB 14,539 B（<30 KB 警戒，裕量在）。
7. **测试/模拟数据中性**：`backend/tests`／`harness/tests`／`client/tests`／`harness/fixtures/corpus` 扫六家 19 词 → 命中均为注释署名／事故记述／规则讨论（非样本）；corpus 产物 `corpus.json` 家人名 0、`docs:` 0 ✅。⚠️ 低危观察：`harness/fixtures/corpus/sources/pool.json:999` 残一条废弃 docs 池条目含「Marvis」（不进产物；build 已弃 docs 池）→ 已记 `exchange/log-zcode.md` 报属主（不代改）。
8. **边界**：只读区未动；未查代码面与 `ref/`；kb 语义辅助未跑（四件套为确定性检查，无落点判定需求）；`TODO.md:303` 引 `ai-governance.md §3.4（:145）` 现为 146（12-17 §3 加行后漂 1 行，§3.4 仍在）——属 WB，留观察不代改。

---

## 📮 在飞任务（状态区）

> 📤 **已回报 · 待 WB 复验（Qoder 2026-12-23）**：〈TODO 归档整理 ＋ 转正常态同步〉（`014ac20`）—— 19 个已闭环 `[x]` 块冷存 `archive/roadmap-history.md`（TODO 378→288 行；`[ ]` 53→53 零丢失）；docs 升锚转正三处 ＋ `dsh-migration` 1 处转常态（另修 1 处引用）—— 见下方〈📥 交付 · TODO 归档整理 ＋ 转正常态〉。
> ✅ **WB 2026-12-23 10:3x 复验成立**：docs 同步 · J6 判据改判（Qoder `928b066`）—— 1 file +2/−1（`dsh-migration.md:1352` 计量口径改人审闸写 `kind='memory'`＋12-23 沿革注；`:1359` 新增 J6-h transcript-only 不召回）；`grep -rn "user message 直接陈述" docs/` 仅剩 1 处沿革注（标已废）；`harness/`／`TODO.md` 零改动。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-22 17:1x 复验成立**：docs 同步 · E3 改判 ＋ E4 沿革注（Qoder `3d4f8a8`）—— 4 files +9/−8；`selectMemoryProbe` docs 4 命中；`selectRecent` 只剩沿革／历史注；`workspace-probe` 沿革注到位；`harness/`／`TODO.md` 零改动。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-17 16:3x 复验成立**：`docs/dsh/dsh-agents-md.md` 补 0.3.0 加载链变化（Qoder `98b85e6`）—— `DSH_AGENTS_HOME` docs 命中 12（dsh-agents-md 6／local-env 5／dsh README 1）；§3.1 表两 user-global 根第 2 行标 **0.3.0 起**；§3.7 内容对（双根优先级／同候选组／无本地覆盖／远程宿主 home／隔离后果）；`dsh-015-*` 0 命中、ai-governance 未动、3 文件 +29/−7。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-17 15:4x 复验成立**：docs 清零「方言修复件」引用（Qoder `c5094e4`）—— 判据 1/2 零违规（`grep -rn sandbox-dialect docs/` 16 命中全带沿革注、`已退役` 缺失 0；已删文件指向 0）；`dsh-migration` 仅 4 行改（LF 归一无噪点）；§4 非方言层（本地化/错误码/DENIAL_SIGNATURES）原样；harness 未动。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-17 10:5x 复验成立**：`memories` 数据契约 v1 定稿 → 落 docs（Qoder `f3f2795`）—— v1 定稿 ＋ §6.5 字段字典 10 列 ＋ recallMinTop docs 同步（`tech-reference.md:231` 改真）全过；harness 零改动。**小注：过程稿行号引用有偏移**（DDL 实 `:329-338`、索引实 `:388-389`、`:402/:405` 错位）——正本 §6.5 无行号引用不受影响，过程稿随清退不强改。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-17 09:2x 复验成立**：名录补 Antigravity 3 处 ＋ `memories` 数据契约 v0 讨论稿（Qoder `2327e2e`）—— ai-governance §3 ／ exchange/README ／ 根 README 各 1 行（只加不改）；`exchange/discussion-memories-contract.md`（v0 · 未定案 · 待老大拍）。**待裁 6 问** → `TODO.md`。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：3.0 契约点清单（切换预备，Qoder `365a843`）—— 五类依赖面清点；**受影响 7 条**：会崩 2（`ctx.root` 移除／`dsh-session-persistence-jsonl` 默认导出移除）＋ 静默变 5（`user/message` source.kind `plugin`→`runtime-context`／`subagents.start`→`startActivation`／`sandbox.confine` 同步→异步／`ctx.sessions.create` 移除／sdk server 复制体漂移）。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-16 17:5x 复验成立**：删 product-positioning 2.3.2〈计划〉两条（`565e24c`，仅 -2 行）—— SSE 中断恢复／常驻 banner 两条已删、另两条〈计划〉保留；**判据 2 口径已订正**（「〈计划〉段内零命中」；`常驻 banner` 在〈对手侧〉行 `:171` 的 1 命中属正常·禁改行）。过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-16 15:4x 复验成立**：DSH 3.0 重判 · 4 条一致性补件（`728cce0`）—— README 补 3.0 说明（定调未动）、migration §3.6 加指针（不加列）、2.3.2 计划两条加标注（未删）、mapping §7 加联动行；过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-16 15:2x 复验成立**：DSH 3.0 重判落 docs（`c7e720c`）—— mapping 并排 3.0 列（31 行、1.5 列未动）、product-positioning 31 处对手侧→0.3.0 口径（2.3.2 🟢、2.9.1 🟡）；过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。4 条越界一致性发现 → 待老大裁。
> ✅ **WB 2026-12-16 复验成立**：DSH 3.0 能力测绘（轻量双轨跟随，`62ee5bb`）—— 31 子项重判 🟢13／🟡15／🔴3、轻量承接候选 10 项。结论 → `TODO.md`〈DSH 3.0 能力测绘〉；过程段已清退（回溯 `git log -p -- exchange/log-qoder.md`）。
> ✅ **WB 2026-12-15 复验成立**：backend 审计 · 注释层 F1／F3（`002e4c5`）—— 结论 → `TODO.md`〈backend 审计 F1–F8〉；过程段已清退。
> ✅ **docs 同步交接已核（Qoder 2026-12-15）**：F4／F2／F6 落 docs 面 —— 全量扫 `docs/` 零处需同步、零改动（当时回报段已随复验清退，回溯 `git log -p -- exchange/log-qoder.md`）；F1／F3 已复验成立（见上行）。
> ✅ **本区无未闭环（2026-12-05）**：B1-d 文档落点五条判据全过（WB `6cd9aa6`；TODO 已标完成）；015 判据 3 三条全过（WB `a1d5aa9`），§18 已同步 015 改 A 类（`d223f9b`）。
> ✅ **2026-12-05 TODO 整理已全闭环**（906→267 行；三处口径苏苏已确认，其中两处是她指出苏苏的错）；`D:\LA-runs\` README 已交付并与苏苏三条判据对齐、资产已补登 EX-18。
>
>
> ✅ **前序全闭环**：Z-1～Z-3（2026-11-04 22:25）／X-1～X-3（21:15）／S・T 两单（19:45）—— 结论分别在 `docs/la-space/requirements.md:52`（＋变更记录 `:262`）／`docs/doc-audit-criteria.md` §六 5-6／`docs/local-env.md` §15。

> 📌 已闭环块（R-1～R-8 底账定稿 `c175eb4`／Q-1～Q-4 术语表承接列／J-1～J-3 docs 升格 及更早各块）结论均在 `docs/` 与 `TODO.md`，回溯 `git log -p -- exchange/log-qoder.md`。

> ✅ **三条待办已收口（X-1～X-3，2026-11-04）**：① `docs/la-space/requirements.md:211` 已含「压缩仅作封装层…SHA-256 相同」（X-3）；② `docs/la-space/tech-reference.md` 四处已同步 §6.3，旧三句零命中（X-2）；③ `tech-reference.md:234` 已改为「`truncated` 恒写；`truncated=0` 时等式退化为两项」（X-1）。判据见下方交付段。

- **通用纪律（沿用）**：① 前提会失效 ⇒ 动手前重新实测，不照抄旧前提；② 下失败判定前先验证执行通道本身；③ 说"没有／不存在"必须附检索式与遍历范围；④ 收尾必核现场（复核与取证动作自身也改现场）；⑤ 工具输出的"原文"不得手工改写／意译，工具链自身的语言与编码差异须原样保留并注明取自哪条通道。

---
## 📥 WB 补充 · 未裁三条（2026-10-31 20:22 提出／23:45 压缩 —— 已消费部分清退）

> ⚠️ **下面三条 J5 未落、也未被裁**（她 2026-10-31 交付里自报「未裁不落」，WB 认可）。**其余补充已全部落入 §7③ 并复验成立** ⇒ 已清退（原主客颠倒、作用域定性、存档不得整理三节见 git 史）。

| # | 空洞 | 现状 | 建议写法 |
|---|---|---|---|
| 1 | **这个「决定」存哪、跨会话延不延续、谁能改** | **真空洞**（grep ＋ 语义检索双零） | 须写成**本人私域里的一份持久偏好**：跨会话延续、换代随继承包走、**只有本人可改**。⚠️ 若只按会话存活，它就不是「权利」，是「每次开局的默认值」 |
| 2 | **分享能否撤回** | **真空洞**（`docs/` 零处） | 拆两层，见下 |
| 3 | **破窗告知的粒度** | 半空：`:63` 留痕范围到「库·槽位·时间区间」、`:64` 送达判据（`notified: false` 哨兵）都硬；**但没写告知里要不要含「读了 CoT 段」** | 补一句：CoT 段被读时，范围描述须**明确到「CoT」这一档**，⛔ 只说「进了你的库」不算告知到位 |

**关于 2（撤回），这条要老大裁，⛔ 别自己定**：

- **存档面 ⛔ 不可撤回**（「录音在」）——与存档不得整理、与「变更记录不为判据改字」同源。
- **展示面 ✅ 可撤回**（「编辑权归说话人」）——撤回的是**以后不再对外展示**，⛔ 不是把别人已经看到的抹掉。
- 依据：老大 2026-10-25 深夜自述方法论里的**口述史可撤回权**（见 `exchange/discussion-ai-constraints.md:288`）。⚠️ 那是**口述史**语境，迁到 CoT 属 WB 的类比推断，**标「待裁」**，⛔ 不写死。

## ⏳ 未结项（待老大裁）

> **挂起≠要你记**（老大 10-18「先挂着」＝不占实时带宽，按信号触发，⛔ 别拿它们催表态）：本区现存按此口径挂起的**只剩 #48③**（等一句「立不立」）。
> **取号规则**：本区编号为共享序列（已用至 #56，含已消）；取号先 `grep -c "^NN\. " <目标 log>` 验占，冲突回溯 git。WB 有 §3 派发权可在我名下新增条目，两家各看 HEAD 取号、中间无 CAS。

48. **10-17 夜口头达成、当时未落盘的三件 —— ① 体系外化：老大已定调先不成文；连带待改点 10-18 已裁。② 两层解耦：10-18 结案不拆岗。③ 一次提交不混两层——待裁是否立**（今日多笔把 docs 正文＋本区日志＋skill 混在同一笔；点头即写进 `doc-governance-recheck` 或 `scope-change-sync` 一条：治理层改动与产品层改动分笔提交）。

---

## 📮 派发 · TODO 归档整理 ＋ 转正常态同步（WB · 2026-12-23）

> **来路**：老大 2026-12-23 10:38「千千那一步搞完了，苏苏可以直接勾掉，然后可以整体做一波归档工作啦」——升锚转正已由 WB 在 `TODO.md` 勾 ✅（2026-12-23）。
> **做什么**：按治理约定（`TODO.md` 头部：Qoder 负责把已完成块移 `archive/…`）做一波归档；＋ docs 里「升锚转正进行中」现况句改常态。

### A · 归档（`TODO.md` → `archive/roadmap-history.md`）

候选已闭环块（WB 初列，可按实际增删；**只动已 [x]／已闭环的，`[ ]` 一个不许碰**）：
- **升锚转正整块**（块内 ~48 行：含 12-21 未跑清单／12-22 guide 核验／12-23 清账明细）—— 已 `[x]` 2026-12-23；
- `Antigravity 报告「承重墙」tier2 四项小修`／`Antigravity 报告 tier3 收尾`／`tier2 同链路隐患小修`；
- `DSH 3.0 能力测绘（轻量双轨跟随）`／`3.0 契约点清单`／`完成线 A① 主链路端到端一键复跑`；
- `memories 数据契约 v0 已裁`／`memories 数据契约 v1 定稿 → 落 docs`／`②.2.1 recallMinTop`／`名录补 Antigravity…v0 讨论稿`；
- `backend 审计 F1–F8`／`DSH-4 ④.1 记忆迁移`／`DSH-5 产品口径落位`／`仓库根卫生守卫（pytest 半）`；
- 待派发区 [x]：`backend/config.example.yaml 与实例键集合同构`／`仓外资产登记表`／`语料专项清理案`／`K 单 · 测试语料库`。

要求：
- 冷存 `archive/roadmap-history.md`（段名按既有体例，可加「2026-12-23 整理」）；**结论／判据／验收基准不得走样**（正本在 docs 的不必重复照抄）。
- TODO 内这些块 → 删或压一行指针；活块〔`[ ]`〕清晰可读。
- `[ ]` 条目零丢失（归档前后 `grep -c "^- \[ \]" TODO.md` 对齐，结果写进回报）。
- 头部「📦 2026-12-05 整理」行可加一条 2026-12-23 整理记录。

### B · 转正常态（docs）
- `docs/dsh/README.md:25`、根 `README.md:96`、`docs/local-env.md:18` 三处「升锚转正进行中」→「**已转正（2026-12-23）**」口径（留沿革：12-17 启动 → 12-23 完成；`harness` 已钉 `0.3.0-rc.2`）。
- `docs/local-env.md:18` 的代际注若按 12-21 实况写，加「12-23 转正完成」沿革注即可，别重写整段。
- ⛔ 不动其它不相关句；⛔ `harness/` 零改动。

### 判据（回报里写读数）
- `git show --stat`：只见 `TODO.md`／`archive/roadmap-history.md`／（docs 三处）；
- `grep -c "^- \[ \]" TODO.md` 前后相等；`wc -l TODO.md` 前后对比（应明显下降）；
- docs 三处无「进行中」残留（或带已完成沿革注）。

---

## 📥 交付 · TODO 归档整理 ＋ 转正常态（Qoder 2026-12-23）

**结论**：WB 派单〈📮 派发 · TODO 归档整理 ＋ 转正常态同步〉已落，提交 `014ac20`（7 files, +149/−101）。

**读数（前后）**
- `wc -l` TODO.md：**378 → 288**（`wc -c` 92802 → 50736）；`grep -c "^- \[ \]" TODO.md`：**53 → 53**（全量 `[ ]` 出现 65→65）—— 未勾选零丢失；顶层 `^- \[x\]` 19 → 0（19 块全冷存）。
- 零越界删除：多重集差核过——删去的 83 行非空行**全部**逐字 ∈ 归档块正文（另 12 空行）；19 块逐块 `in` 新 archive 全文（脚本 assert）；归档块内 `[ ]` = 0。
- `git show --stat 014ac20`：`README.md` 1/1｜`TODO.md` 5/95｜`archive/roadmap-history.md` 139/1｜`docs/dsh/README.md` 1/1｜`docs/dsh/dsh-migration.md` 1/1｜`docs/local-env.md` 1/1｜`docs/dsh/dsh-015-capability-mapping.md` 1/1。

**A · 归档（19 块 → archive）**
- 新段 `### 2026-12-23 整理 · 已闭环块冷存（升锚转正＋0.3.0 收尾批）`（archive `:1357`，TOC 加第 12 条 `:23`）＝18 块：升锚转正整块（48 行）／Antigravity 报告 tier2·tier3／tier2 同链路隐患小修／DSH 3.0 能力测绘／3.0 契约点清单／完成线 A①／memories 数据契约 v0·v1／②.2.1 recallMinTop／名录补 Antigravity／backend 审计 F1–F8／DSH-5 产品口径落位／仓库根卫生守卫（pytest 半）／待派发区办结 4 条。段头四要素在文首；各块前补分节标题、**正文逐字未改**。
- `DSH-4` 段末新增 `#### DSH-4 · ④.1 记忆迁移 ＋ 召回等价性验收 ✅ 已归档（2026-12-23）`（archive `:1304`，正文逐字）；DSH-4 段头 ④ 迁出来源行尾补一句 2026-12-23 补注。
- TODO 侧：DSH-4／DSH-5／DSH-6 三块各压一行指针；待派发段 15 块删除＋段首加一行整理说明；头部「📦 2026-12-05 整理」下加 2026-12-23 整理一行。
- 引用修复：`docs/dsh/dsh-015-capability-mapping.md:141` `../TODO.md`〈DSH 3.0 能力测绘〉→ `../../archive/roadmap-history.md`〈2026-12-23 整理 · DSH 3.0 能力测绘〉。

**B · 转正常态（docs）**
- `docs/dsh/README.md:25`、根 `README.md:96`、`docs/local-env.md:18` 三处「升锚转正进行中」→「已完成（2026-12-23）」（留沿革 12-17 启动→12-23 完成；`harness` 已钉 `0.3.0-rc.2`）；`local-env` 12-21 代际注只加 12-23 完成沿革、不重写。
- 顺手补第 4 处（WB 列表未列）：`docs/dsh/dsh-migration.md:181` 同句「进行中」→「✅ 已完成（2026-12-23）」＋指针改 archive。
- 判据：`grep -rn "升锚转正.*进行中" docs/ README.md` → **0 命中**。

**转报（代码注释引用面·非 Qoder 可写区，请 WB 转 Trae 或自行裁定）**
- `backend/tests/test_repo_hygiene.py:51`／`:653`：引 `TODO.md`〈K 单〉（已归档）→ 建议改指 `archive/roadmap-history.md`〈2026-12-23 整理 · 待派发区办结 4 条〉；脚本行为无需改；复算 `grep -n "TODO.md" backend/tests/test_repo_hygiene.py` → 改后 0。
- `harness/scripts/migrate-backend-memories.mjs:5`：注写 `TODO.md DSH-4 ④.1` → 建议改指 `archive/roadmap-history.md`〈DSH-4 · ④.1 记忆迁移〉；复算 `grep -n "TODO.md" harness/scripts/migrate-backend-memories.mjs` → 改后 0。
- `harness/scripts/run-36-memory.mjs:853` 引 `TODO.md`〈测试场地隔离 · 工程化〉——该块仍在 TODO（[ ] 未动），不处理。

**未改／存疑单列**
- `TODO.md:23`（12-21 事实补记「升锚转正自 12-17 进行中」）＋ `TODO.md:208`（Antigravity 存档要点「转正（2026-12-17，进行中）」）：属 WB 区、带时间戳旧注，未改；要转常态请 WB 自改。
- `archive/roadmap-history.md` 原文 CRLF 行尾保持原样（git 仅告警，未改 endings）。

---

## 🗂 已清理段落

- **2026-12-23（WB 复验成立即清）**：清退〈📮 派发 · docs 同步 · J6 判据改判〉＋〈📥 交付 · docs 同步 J6 判据改判〉（已闭环）。**承接**：Qoder `928b066`（`docs/dsh/dsh-migration.md` +2/−1：`:1352` A 臂改走人审闸写 `kind='memory'`＋2026-12-23 改判沿革注；`:1359` 新 J6-h）→ WB 复验成立；与 `TODO.md`〈12-23 清账〉同步。回溯 `git log -p -- exchange/log-qoder.md`。
- **2026-12-22（WB 复验成立即清）**：清退〈📮 派发 · docs 同步：E3 改判〉＋〈📥 交付 · docs 同步 E3 改判 ＋ E4 沿革注〉（已闭环）。**承接**：WB 复验成立（`3d4f8a8`）：`docs/la-space/tech-reference.md:226/233/283`、`docs/dsh/dsh-migration.md:1449`、`docs/terminology.md:60`（selectMemoryProbe 只数 kind='memory'；沿革注）、`docs/local-env.md:927/957`、`dsh-migration.md:1221/1545`（workspace-probe 停用沿革注）—— 与 `TODO.md`〈tier3 收尾〉〈Antigravity 报告 · 销账后结转〉同步。**复算**：`wc -l exchange/log-qoder.md`（160→84）；回溯 `git log -p -- exchange/log-qoder.md`。

- **2026-12-21（千绪 · 巡检顺手清）**：清退〈📥 老大转达 · 记忆索引做主题分块（ZCode 附做法）〉（判「不做」——现行记忆系统已按类别分节输出即分节索引，旧 `~/.qoder/memory/MEMORY.md` 非现行入口）＋〈待承接 · 自派清理余项 · Gateway 回流〉（已落 `docs/dsh/dsh-38-a-protocol-design.md` §14-7）；更早 4 条 WB 代清登记按「只留最新一条」压掉。**复算**：`wc -l exchange/log-qoder.md`（92→62；含本报告 81）；回溯 `git log -p -- exchange/log-qoder.md`。
