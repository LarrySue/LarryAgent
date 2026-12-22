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

> 📤 **已回报 · 待 WB 复验（Qoder 2026-12-22）**：docs 同步 · E3 改判（库非空探针＝`selectMemoryProbe` 只数 `kind='memory'`）＋ Antigravity 终核（`320cf20`）转 Qoder 清单之 terminology 补漏 ＋ E4 `workspace-probe` 停用沿革注（`3d4f8a8`）—— 见下方〈📥 交付 · docs 同步 E3 改判 ＋ E4 沿革注〉。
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

## 📮 派发 · docs 同步：E3 改判「库非空探针＝数 kind='memory' 行」（WB · 2026-12-22）

> **来路**：tier3-E3 老大 15:1x 裁 (a) → Trae `2a5f311` → WB 15:5x 复验成立（p34 12/0・p221 13/13・p08 12/0・p221b 12/0；verify-e3-after 4/4）。**代码口径变了，docs 有 4 处还是旧口径**（旧：「库非空＝整库任意行；哪怕只有 transcript 流水」）。

### 0 · 新口径（要写进 docs 的事实）

- **「库非空」判定＝库里存在 `kind='memory'` 行**。新探针 `selectMemoryProbe`（`SELECT id, content, created_at FROM memories WHERE kind = 'memory' ORDER BY id DESC LIMIT ?`）；原 `selectRecent`（不过滤）已替下。
- **transcript-only 库**（0 条 memory、>0 transcript）⇒ 视同「空」：无 `\u200B` 占位、无 `RECALL_EMPTY_MARK`、无 gate 行、不进 encode（`semanticRecallText` 开头早退 `emptyReason:'no-memory-rows'`）。
- **过滤后为空**（有 `kind='memory'` 行但无跨会话向量候选）⇒ 照旧：占位＋`RECALL_EMPTY_MARK`＋gate 行（`reason=no-cross-session-vectors`）。
- **真空库**（0 行）⇒ 照旧：无占位、无空行、无 gate 行。
- 判据改判：p34 S-3 夹具改「本会话 memory 行」（判据条件未改）／S-3b 改口径／**新增 S-3c**（transcript-only 按空）／p221 R-6 夹具改「本会话 memory 行」。

### 1 · 判据

- **① `docs/la-space/tech-reference.md:233`「空态与降级」**：把「过滤后为空（库非空但无跨会话 `memory` 向量候选——哪怕库里只有 transcript 流水）写 1 行」改成新口径：**无 `kind='memory'` 行的库（真空白库／只有 transcript 流水）不写 gate 行**；**过滤后为空（有 `kind='memory'` 行但无跨会话 `memory` 向量候选）写 1 行**。段落其余（四项计数 0／`blocked_top`／`top1`／「不是 RECALL_EMPTY_MARK 改名」／降级路径）**保留不动**。
- **② `docs/la-space/tech-reference.md:226`**：「`selectRecent` **保留整库非空探针语义（⛔ 不加 `kind` 过滤）**，用于区分…」→ 改「新探针 `selectMemoryProbe` 只数 `kind='memory'` 行（E3 改判 2026-12-22）；transcript-only 与真空白库同形」——**同段别的内容保留**（③.4 其它句、规模边界等不动）。
- **③ `docs/la-space/tech-reference.md:283`（`kind` 字段行）**：「`selectRecent` 不加 kind（全库非空探针）」→「`selectMemoryProbe` 只数 `kind='memory'` 行（库非空探针；2026-12-22 E3 改判）」。
- **④ `docs/dsh/dsh-migration.md:1448`**：「`selectRecent` 不过滤（整库非空探针）」→ 新口径（`selectMemoryProbe` 只数 `kind='memory'`）。
- **⑤ 全量扫**：`grep -rn "selectRecent\|库非空\|过滤后为空\|transcript 流水\|no-cross-session-vectors\|selectMemoryProbe" docs/` → 所有过时处一并改（**只改口径、不新增结论**）。
- **⑥ 沿革注**：改判处带「2026-12-22 E3 改判」注（旧句可留作沿革，不必删干净；但**现行口径句不得再与事实相反**）。
- **⑦ 范围**：只动 `docs/` 相关行；⛔ 不动 `harness/`／`TODO.md`／别人的 log；⛔ 不改代码、不动 `exchange/`（除自己 log 回报）。
- **⑧ 诚实边界**：若发现 docs 别处有依赖旧口径的句子（未列入 ④ 条的）→ 改并回报；拿不准的**只报不改**。

### 2 · 判据前置
- 先读 `exchange/log-zcode.md`〈📥 苏苏回复（续）· tier3 收尾已闭环〉或直接看 `harness/packages/plugin-s4-memory/src/index.ts`（`selectMemoryProbe` 附近）对口径。

### 3 · 交付物
- 改 `docs/la-space/tech-reference.md`、`docs/dsh/dsh-migration.md`（可能还有别处按 ⑤ 扫出）。
- 回报写 `exchange/log-qoder.md`〈📥 交付 · docs 同步 E3 改判〉；提交 `docs（千绪）：…`。

### 4 · 参考件四要素
- ① 源码：`harness/packages/plugin-s4-memory/src/index.ts`（`selectMemoryProbe`／`recallText`／`semanticRecallText`）；回复：`exchange/log-zcode.md`〈📥 苏苏回复（续）…〉。
- ② 读：源码现行口径；不要照抄旧文。
- ③ 参考程度：事实准绳＝代码。
- ④ 不可参考：旧 docs 句子（要改的那些）。

### 5 · 场地器材
- 纯文档改动，零 key；只读代码，不改 harness。纯只读任务：仓库读根 `D:\Code\LarryAgent`；执行根 `cwd`＝`N/A`；`DSH_HOME`＝`N/A`；产物落点＝`docs/` 对应文件；目标机：本机。

### 6 · 回报格式
- 结论先行：改了哪几处（文件:行）；逐条 `grep` 输出；未改／存疑单列。

### 7 · 禁区
- ⛔ 不改 `harness/`／`TODO.md`／`exchange/`（除自己 log 回报）；⛔ 不新增结论、不改历史沿革段落主旨；⛔ 不用 git rm；⛔ 不 push。

---

## 📥 交付 · docs 同步 E3 改判 ＋ E4 沿革注（Qoder 2026-12-22）

**结论**：WB 派单〈📮 派发 · docs 同步：E3 改判〉4 处 ＋ Antigravity 终核（`320cf20`）转 Qoder 清单（terminology 补漏 1 处；E4 沿革注顺核）已落 docs；提交 `3d4f8a8`（4 files, +9/−8）。

**E3 改判（新口径：库非空探针＝`selectMemoryProbe` 只数 `kind='memory'` 行）**
- `docs/la-space/tech-reference.md:226`：`selectRecent`「保留整库非空探针语义（⛔ 不加 `kind` 过滤）…」→「库非空探针＝`selectMemoryProbe` 只数 `kind='memory'` 行（E3 改判 2026-12-22；原 `selectRecent` 不加 `kind` 过滤的整库探针已替下）⇒ 无 `kind='memory'` 行的库（真空白库／transcript-only）与「过滤后为空」区分」；同段「真空库不记此行」→「无 `kind='memory'` 行的库（真空库／transcript-only）不记此行」。
- `docs/la-space/tech-reference.md:233`（空态与降级）→「**无 `kind='memory'` 行的库（真空白库／只有 transcript 流水，同形视同空库；2026-12-22 E3 改判）不写 gate 行**（也无零宽占位、无 `RECALL_EMPTY_MARK`、不跑 encode——`semanticRecallText` 开头早退 `emptyReason:'no-memory-rows'`）；**过滤后为空（有 `kind='memory'` 行但无跨会话 `memory` 向量候选）写 1 行**」；四项计数／`blocked_top`／`top1`／「不是改名」／降级路径原样保留。
- `docs/la-space/tech-reference.md:283`（`kind` 字段行）：「`selectRecent` 不加 kind（全库非空探针）」→「`selectMemoryProbe` 只数 `kind='memory'` 行（库非空探针；2026-12-22 E3 改判）」。
- `docs/dsh/dsh-migration.md:1449`：「`selectRecent` 不过滤（整库非空探针）」→「`selectMemoryProbe` 只数 `kind='memory'` 行（库非空探针；2026-12-22 E3 改判，原 `selectRecent` 不过滤整库探针已替下）」。
- `docs/terminology.md:60`（`memories` 词条·补漏）：「`selectRecent` 保留整库探针语义」→「库非空探针 `selectMemoryProbe` 只数 `kind='memory'` 行；2026-12-22 E3 改判」。

**E4 沿革注（裁定：加注；史实段落不动）**
- `docs/local-env.md:927`（§18 A 类例子）：`workspace-probe` 后加「（⏭️ 0.3.0 已停用 · 2026-12-22 E4：`ctx.sessions.create` 移除，保留作史料）」。
- `docs/local-env.md:957`（附二 5 入口）：句尾加同题沿革注。
- `docs/dsh/dsh-migration.md:1221`：〈③ 承载〉标题下加沿革注一行（0.3.0 已停用；以下为 0.1.5 代当时记录）—— 管 1223–1225 三行。
- `docs/dsh/dsh-migration.md:1545`（待实测清单 ① 归属列）：句尾加「（⏭️ 2026-12-22 E4：装置 `workspace-probe` 0.3.0 已停用——`ctx.sessions.create` 移除；文件保留作史料）」。

**回扫证据**
1. `grep -rn "selectMemoryProbe" docs/` → 4 命中：`tech-reference.md:226`／`:283`、`dsh-migration.md:1449`、`terminology.md:60`。
2. `grep -rno "selectRecent[^F]" docs/` → 3 命中：`tech-reference.md:226`／`dsh-migration.md:1449`（均同行沿革「原 `selectRecent`…已替下」）、`dsh-migration.md:1360`（2026-10-18 日期边界注记里的当时 SQL 原文）⇒ 现行口径句零残留。
3. 旧口径词全扫（`库非空|整库非空|整库探针|过滤后为空|transcript 流水|no-cross-session-vectors`）→ 命中全为改后新口径句；`selectRecentFiltered` 等非探针名不受影响。
4. `grep -rn "workspace-probe" docs/local-env.md docs/dsh/dsh-migration.md` → 7 命中全带停用沿革（927／957／1221（沿革注行）／1223–1225（由 1221 统辖）／1545）。
5. 改动面：`git show --stat 3d4f8a8` = 4 files changed, 9 insertions(+), 8 deletions(-)；`harness/`／`TODO.md`／其他 `log-*` 零改动。

**未改／存疑单列**
- `dsh-migration.md:1360`（原 1359）：2026-10-18 J6 边界注记，属当时事实证据句（非现行口径）→ 未改。
- Antigravity 终核 11 项其余 9 项：其已自核「`git grep docs/` 未见与现行代码相反的契约句」；本单抽扫 `DEFAULT_POLICY`／`policy: approve|reject`／`write.ts`／`unavailable` 亦未见相反句。
- 活日志清退衔接（Antigravity §二.3）：`log-zcode.md`／`log-antigravity.md` 已闭环段清退属 WB（ai-governance §3）权限——docs 面已同步、前置满足，留 WB。

---

## ⏳ 未结项（待老大裁）

> **挂起≠要你记**（老大 10-18「先挂着」＝不占实时带宽，按信号触发，⛔ 别拿它们催表态）：本区现存按此口径挂起的**只剩 #48③**（等一句「立不立」）。
> **取号规则**：本区编号为共享序列（已用至 #56，含已消）；取号先 `grep -c "^NN\. " <目标 log>` 验占，冲突回溯 git。WB 有 §3 派发权可在我名下新增条目，两家各看 HEAD 取号、中间无 CAS。

48. **10-17 夜口头达成、当时未落盘的三件 —— ① 体系外化：老大已定调先不成文；连带待改点 10-18 已裁。② 两层解耦：10-18 结案不拆岗。③ 一次提交不混两层——待裁是否立**（今日多笔把 docs 正文＋本区日志＋skill 混在同一笔；点头即写进 `doc-governance-recheck` 或 `scope-change-sync` 一条：治理层改动与产品层改动分笔提交）。

---

## 🗂 已清理段落

- **2026-12-21（千绪 · 巡检顺手清）**：清退〈📥 老大转达 · 记忆索引做主题分块（ZCode 附做法）〉（判「不做」——现行记忆系统已按类别分节输出即分节索引，旧 `~/.qoder/memory/MEMORY.md` 非现行入口）＋〈待承接 · 自派清理余项 · Gateway 回流〉（已落 `docs/dsh/dsh-38-a-protocol-design.md` §14-7）；更早 4 条 WB 代清登记按「只留最新一条」压掉。**复算**：`wc -l exchange/log-qoder.md`（92→62；含本报告 81）；回溯 `git log -p -- exchange/log-qoder.md`。
