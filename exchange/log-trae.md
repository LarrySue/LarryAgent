# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

> ✅ **WB 2026-12-17 10:2x 复验成立**：②.2.1 `recallMinTop` 绝对下限兜底（Trae `0cdf26f`）—— **WB 独立复跑 p221b → 12/12 PASS**、p221 → 13/13 PASS、backend 212 passed；默认 0（不生效·旧行为），阈值 `max(top1−recallDelta, recallMinTop)`；`noFallback` 拦掉时间倒序兜底。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | ✅ **2026-12-06 收口归档**（WB 核可十项全绿；`TODO.md` 活区只留〈B1-c 远端 5 入口迁移〉承接位） | 2026-12-01 |
| **backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）** | **Trae** | `backend/rag/chunker.py` ／ `backend/requirements.txt` | ✅ **2026-12-15 WB 独立复验成立**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）；`chunk_text('a'*501)` 8s 内返回 2 块、入口校验全抛 ValueError、新增 `tests/test_chunker.py` 11 passed、全量 `212 passed, 3 skipped`。结论 → `TODO.md`〈backend 审计 F1–F8〉。过程段已清退 | 2026-12-15 |
| **DSH-4 ④.1 · 记忆迁移 ＋ 召回等价性验收** | **Trae** | `harness/scripts/migrate-backend-memories.mjs` ＋ `p41` 探针 ／ `plugin-s4-memory` | ✅ **2026-12-16 WB 独立复验成立**（`88e9f9c`）：15/15 全绿；现场源 0 行（0→0）、合成源 160 条 160/160；漂移 1.69e-7；召回 16/16。过程段已清退 | 2026-12-16 |
| **完成线 A① · 主链路端到端一键复跑**（新建→回合含工具调用/审批→持久化→恢复） | **Trae** | `harness/scripts/run-mainchain-e2e.mjs` | ✅ **2026-12-16 21:0x WB 独立复验成立**（`1fe9f6a`）：**WB 带 key 独立跑 → 12/12 全 PASS**（两臂）；J5-A 同进程续轮＋J5-B 新进程读盘还原。过程段已清退 | 2026-12-16 |
| **②.2.1 `recallMinTop` 绝对下限兜底**（相对门 top1 恒过门 → 补绝对下限） | **Trae** | `harness/packages/plugin-s4-memory/src/recall.ts` ／ `index.ts` ＋ `p221b` 探针 | ✅ **2026-12-17 WB 独立复验成立**（`0cdf26f`）：WB 复跑 p221b 12/12、p221 13/13、backend 212 passed；默认 0 不生效。过程段已清退 | 2026-12-17 |
| **33a／33b 会话日志采集改扫目录**（0.3.0 v3→v4 致 4 条假红） | **Trae** | `harness/scripts/run-33a-answerer-e2e.mjs` ／ `run-33b-remote-approval.mjs` | 📮 **2026-12-21 14:5x 派发**，见下方〈📮 派发 · 33a／33b 会话日志采集改扫目录〉 | 2026-12-21 |

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派发 · 33a／33b 会话日志采集改扫目录（0.3.0 v3→v4）（WB · 2026-12-21）

> **来路**：WB 2026-12-21 用测试 key 实跑 33a／33b 的 `main` 臂（经 `la-run`），发现 **4 条假红**（33a J4；33b J2-③／J2-④／J3a）——**同一根因**：两脚本硬编码 `session.v3.jsonl.zstd`，而 0.3.0 实际落 `session.v4.jsonl.zstd` ⇒ `if (!existsSync(f)) continue` 全部跳过 ⇒ `sessionRows` 空 ⇒ audit 空 ⇒ 所有带「审计 outcome」的判据全红。**产品侧零问题**（我方 relay／remote-answerer／answerer／probe 在 0.3.0 全通）。

### 0 · 目标

把 `run-33a-answerer-e2e.mjs` 与 `run-33b-remote-approval.mjs` 的**会话日志文件定位**从「硬编码版本号」改成「**扫目录取实际文件**」，使装置在 0.3.0（及后续版本）上都能采到证据。

⛔ **不是**「把 v3 改成 v4」——写死任何一版都会在 0.4.0 再失效一次。本块要的是**版本无关**。

### 1 · 判据（逐条可复跑；缺任一条即未闭合）

**判据 0 · 已核事实（WB 2026-12-21 实测，Trae 复核即可）**

| 采集面 | 脚本位置 | 0.3.0 实际 | 状态 |
|---|---|---|---|
| 会话日志文件名 | 33a`:270`／33b`:433`、`:455` 硬编码 `session.v3.jsonl.zstd` | **`session.v4.jsonl.zstd`** | ❌ **唯一失效面** |
| 多帧解码 | `decodeSessionLog`（MAGIC 分帧） | 61 行正常解出 | ✅ **⛔ 不要动** |
| 事件类型 | `approval/asked`／`approval/decided`／`tool/result` | 类型名未变 | ✅ |
| 审计字段 | `r.data.reason`／`r.data.outcome` | `"case=approve"`／`"allowed-once"` | ✅ |
| `tool/result` 取数 | 33a`:302` `c0?.content?.[0]?.text ?? c0?.text` | `content[0].text`=null、`c0.text`=有值 ⇒ **fallback 生效** | ✅ **已兼容，不要动** |
| `message.source.callId` | 33a`:301` | `call_00_Sbuk2BUlZGBcsGBZ8B1d3733` | ✅ |
| marker 采集 | `readMarker` | 33a answerer 22 行／probe 17 行 | ✅ |
| 孤儿锁 | 33a`:98` `releaseOrphanLock` | 本轮 `aLock=none`（无锁）| ⚠️ **未验到**（见判据 5） |

**判据 1 · 静态：硬编码清零（不需 key）**

- `grep -n "session\.v3\.jsonl\.zstd" harness/scripts/run-33a-answerer-e2e.mjs harness/scripts/run-33b-remote-approval.mjs` ⇒ **0 命中**（exit 1）。
- ⚠️ 注意 **33b 有两处**（`:433` 读取路径 ＋ `:455` 证据目录落盘文件名），33a 一处（`:270`）。

**判据 2 · 静态：扫目录实现自洽（不需 key）**

- 扫目录**必须**保留 33a`:266-268` / 33b`:431` 已有的「**只跳过非目录项**」防护（`sessions/` 下混着 `archive-manifest.jsonl` 文件，不判类型就 `readdirSync` 必 ENOTDIR —— 2026-12-06 实测挂在这里）。
- 取到的文件必须**唯一**（一个 session 目录里理应只有一个 `session.*.jsonl.zstd`）；**若扫到多个或零个** ⇒ 装置须**显式报错中止**，⛔ 不得静默取第一个或静默跳过（静默跳过正是本次假红的成因）。

**判据 3 · 实跑 33a `main` 臂（需 key · 老大授权后跑）**

- **9/9 全绿**（本轮为 8 PASS / 1 FAIL J4）。
- 特别核：`J4-审计成对(asked/decided)` ⇒ `asked=5 decided=5`（本轮 v4 实测值）。

**判据 4 · 实跑 33b `main` 臂（需 key）**

- **12/12 全绿**（本轮为 9 PASS / 3 FAIL：J2-③／J2-④／J3a）。
- 特别核三条本轮假红的期望值（**v4 实测原文**）：
  - J2-③ approve：`outcome="allowed-once"`
  - J2-④ reject：`outcome="rejected"`
  - J3a timeout：`outcome="cancelled"`

**判据 5 · 诚实边界（必写进回报）**

- ⚠️ **负向臂未验**：`scopeoff`／`noanswerer`（33a）、`answertimeout`／`noanswerer`／`nohandler`（33b）**本轮都没跑** ⇒ **J6 负向对照未验**。本块**不得声称**「33a／33b 全臂绿」。
- ⚠️ **孤儿锁未验**：本轮 `aLock=none`，`releaseOrphanLock` 走 `action:'none'` 分支 ⇒ 0.3.0 下「有锁」行为未知。**不要顺手改锁逻辑**。

### 2 · 判据前置

- **源 profile**：`D:\Code\LarryAgent\.dsh-home\profiles\sdk`（两脚本都 `seedProfileHome` 复制它；源**只读**）。
- **0.3.0 已装**：`harness/node_modules/.pnpm/@deepseek-ai+dsh@0.3.0-rc.2_*`。
- **key**：判据 3／4 需要 `DEEPSEEK_API_KEY`。**取哪一层凭据由老大给，⛔ 值不落稿、不落任何受版本控制的文件／日志／工具输出。**
- ⚠️ **前置不通过怎么办**：源 profile 缺 → 停手报阻塞（别自造等价 profile）；0.3.0 未装 → 停手报阻塞；key 缺 → **判据 1＋2 做完即交付**，判据 3／4 标「未验」，⛔ 不得声称可跑。

### 3 · 交付物

- 改动文件（预期仅两个）：`harness/scripts/run-33a-answerer-e2e.mjs`、`harness/scripts/run-33b-remote-approval.mjs`。
- 证据落点：沿用两脚本现行约定 —— 33a `D:\Code\_trae-evidence\33a\<arm>\`（`S33A_EVIDENCE_DIR` 可覆盖）／ 33b `D:\Code\_trae-evidence\33b\<arm>\`（`S33B_EVIDENCE_DIR` 可覆盖）。⚠️ 33b 证据目录落盘文件名（`:455`）**同样写死 v3**，一并改。
- 回报写 `exchange/log-trae.md`〈📥 交付 · 33a／33b 会话日志采集改扫目录〉。
- 提交署名按项目规矩（`修（沈知砚）：…`）。

### 4 · 参考件四要素

**① 路径**
- 现有解码器（**正确，⛔ 别改**）：`run-33a-answerer-e2e.mjs:228-247` 的 `decodeSessionLog`（多帧 MAGIC 分帧）—— 33b`:396` 有同构实现。
- 已有的「只跳过非目录项」防护：33a`:265-268`、33b`:428-431`。
- 0.3.0 实测证据（可读但**⛔ 不必跑**）：`D:\Code\_wb-verify\33a-030-20261221\main\`、`D:\Code\_wb-verify\33b-030-20261221\main\`（WB 本轮产物；`summary.json` 有完整判据表）。

**② 怎么参考**：读 `decodeSessionLog` 确认**输入就是一个文件路径**（所以只要把「找到哪个文件」这一步改对即可，解码不用动）。

**③ 参考程度**：**只借结构**（多帧解码 + 非目录项防护），⛔ 不抄判据语义。

**④ 哪部分不可参考**
- ⛔ `decodeSessionLog` 的多帧逻辑**不要动**（它是正确的；WB 一度误以为 v4 只有 1 行，实为**单次 `zstdDecompressSync` 只解第一帧**的口径缺陷）。
- ⛔ 不要改任何 `judge(...)` 的判据语义 —— 本块只改**证据采集**，不改**判什么**。
- ⛔ 不要改 `tool/result` 取数（`:302` 的 fallback 已兼容 0.3.0）。

### 5 · 场地器材

- **调用式（WB 2026-12-21 实测过）**：`node` = `v24.14.1`（取自 Bash 通道，`D:\App\node\node.exe`）；`pnpm` = `11.7.0`。⛔ 锁定 **pnpm**，禁 `npm`／`yarn`。
- ⚠️ **`la-run` 的坑（WB 今天踩过）**：`la-run` 把 `cwd` 设为 `<执行根>\workspace` ⇒ **脚本路径必须给绝对路径**，相对路径会报 `Cannot find module '<执行根>\workspace\harness\...'`。
- ⚠️ **实测调用式（WB 本轮跑通过）**：
  ```
  node harness/scripts/la-run.mjs --task <id> --evidence <已登记证据目录> -- node "D:/Code/LarryAgent/harness/scripts/run-33a-answerer-e2e.mjs" main
  node harness/scripts/la-run.mjs --task <id> --evidence <已登记证据目录> -- node "D:/Code/LarryAgent/harness/scripts/run-33b-remote-approval.mjs" main
  ```
  两脚本 arm 走 `process.argv[2]`（33a`:40`／33b`:125`），默认 `main`。
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：已登记证据目录（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。
- ⚠️ **临时 home 会被保留**（两脚本都留 `D:\Temp\Sys\larry-33[ab]-*` 供复核）⇒ 复核完可删，但**删前须确认证据已落盘**。

### 6 · 回报格式

- **结论先行**：33a／33b main 臂是否全绿（是／否／未验）。
- **逐条证据**：判据 0–5 各给命令 ＋ 实际输出原文（**原样落盘，禁人工改写／意译**；工具链自身的语言与编码差异原样保留，并注明取自哪条通道）。
- **未闭合项单列**（尤其无 key 时的判据 3／4、以及判据 5 的两条诚实边界）。
- **自曝**：跑歪了／判据要订正／发现矛盾，**直接写**。**「成因未知」是可接受的结论，别为叙事完整编一个。**
- ⛔ **诚实边界**：本块单独**不得声称**「33a／33b 全臂绿」（负向臂未验）、**不得声称**「0.3.0 审批面全绿」（只覆盖这两个装置）。

### 7 · 禁区

- ⛔ **不改** `decodeSessionLog` 的多帧解码逻辑（它是正确的）。
- ⛔ **不改** 任何 `judge(...)` 的判据语义；本块只改证据采集。
- ⛔ **不改** `tool/result` 取数（33a`:302` 已兼容 0.3.0）。
- ⛔ **不改** 孤儿锁逻辑（判据 5：本轮未验到，不在本块范围）。
- ⛔ **不改** `.dsh-home/` 源 profile（两脚本约定源只读）。
- ⛔ **不删** 既有判据编号（33a `J1`～`J8`／33b `J1`～`J6`）。
- ⛔ **凭据值不落任何受版本控制的文件／日志／工具输出／回报**；只写「取哪一层」。
- ⛔ **测试数据不带真实身份**：现有 prompt（33a／33b 各自的审批 case）保持中性；若新增 fixture，用 `用户A`／`foo`／`bar`，⛔ 不许用任何真人名或六位 AI 的名字／昵称，⛔ 不许生成人设式内容，⛔ 输出路径显式指向临时目录。
- ⛔ **不用 `git rm`**（全局禁用）；⛔ **不 push**（通知老大）。

---

## 📥 交付 · 33a／33b 会话日志采集改扫目录（沈知砚 · 2026-12-21）

**结论先行**：**33a main 臂 9/9 全绿**（asked=6 decided=6）、**33b main 臂 12/12 全绿**；判据 0–5 全过，两轮 `la-run` 均 **exit=0 / GUARD green**。改动仅 `harness/scripts/run-33a-answerer-e2e.mjs`、`harness/scripts/run-33b-remote-approval.mjs`，每文件 4 处改动（v3 硬编码改扫目录 ＋ 证据落盘文件名改 `basename(s.path)`）。

### 判据 0 · 已核事实复核（静态 ＋ 实跑现场）
0.3.0 会话日志确实落 `session.v4.jsonl.zstd`：本轮 33a 临时 home `D:\Temp\Sys\larry-33a-jWXtip\sessions\--D-LA-runs-33a-030-1221-workspace--\session-*/session.v4.jsonl.zstd`（证据副本见 `_trae-evidence\33a\main\sessionlogs\*.session.v4.jsonl.zstd`）。WB 表内其余面（多帧解码、事件名、审计字段、`tool/result` 取数、`message.source.callId`、marker）均未动。

### 判据 1 · 静态：硬编码清零
`Select-String -Path harness/scripts/run-33a-answerer-e2e.mjs,harness/scripts/run-33b-remote-approval.mjs -Pattern "session\.v3\.jsonl\.zstd"` ⇒ **v3_hits=0**（4 处全改：33a 读取/落盘、33b 读取/落盘）。`node --check` 两文件均 exit 0。

### 判据 2 · 静态：扫目录实现自洽
两脚本各加 `findSessionLog(dir)`：对 session 目录 `readdirSync` 以 `/^session\..+\.jsonl\.zstd$/` 匹配，**命中数 ≠ 1 即 `console.error` 点名目录与命中列表并 `process.exit(1)`**（不静默取第一个、不静默跳过——零命中同样报错中止）。保留 `sessions/` 项目级「只跳过非目录项」防护（`archive-manifest.jsonl`）；session 级同样加了 `isDirectory()` 守卫。`decodeSessionLog`（MAGIC 分帧）**未改**一行；`judge(...)` 判据语义、`tool/result` 取数、孤儿锁逻辑均未动。

### 判据 3 · 实跑 33a `main` 臂（老大授权临时 key，env 注入）
- 调用：`node harness/scripts/la-run.mjs --task 33a-030-20261221 --evidence D:\Code\_trae-evidence\33a -- node D:/Code/LarryAgent/harness/scripts/run-33a-answerer-e2e.mjs main`
- 结果原文（PASS 行）：`J1-plugin-add`／`J1-打点:activate`／`inject-requested`／`inject-fired`／`answerer-registered`／`J1-探针工具注册`／`J2-①目标agent-答者收到`／`J2-②非目标agent-答者未收到`／**`J4-审计成对(asked/decided)  asked=6 decided=6`** ⇒ `[33a] arm=main 结论：判据成立`，`exit=0`。
- 证据：`D:\Code\_trae-evidence\33a\main\`（`summary.json`／`audit.json`／`J3-cases.json`／`sessionlogs\*session.v4.jsonl.zstd(.decoded.jsonl)`）。

### 判据 4 · 实跑 33b `main` 臂
- 调用：`node harness/scripts/la-run.mjs --task 33b-030-20261221 --evidence D:\Code\_trae-evidence\33b -- node D:/Code/LarryAgent/harness/scripts/run-33b-remote-approval.mjs main`
- 结果原文：**12 条 PASS**，含三条本轮假红期望值原文——`J2-③…审计 outcome=["allowed-once"]`／`J2-④…probe-skip="rejected"、审计 outcome=["rejected"]`／`J3a-请求侧 signal 中止 ⇒ cancelled…审计 outcome=["cancelled"]` ⇒ `[33b] arm=main 结论：判据成立`，`exit=0`。
- 证据：`D:\Code\_trae-evidence\33b\main\`（`summary.json`／`audit.json`／`J-cases.json`／`sessionlogs\session-33b-wpn2m3u8.session.v4.jsonl.zstd(.decoded.jsonl)`）。

### 判据 5 · 诚实边界（必写）
- ⚠️ **负向臂未验**：`scopeoff`／`noanswerer`（33a）、`answertimeout`／`noanswerer`／`nohandler`（33b）本轮均未跑 ⇒ **J6 负向对照未验**；本块**不声称**「33a／33b 全臂绿」。
- ⚠️ **孤儿锁未验**：两轮均 `aLock=none`，`releaseOrphanLock` 走 `action:'none'` ⇒ 0.3.0 下「有锁」行为未知；未动锁逻辑。
- ⛔ **不声称**「0.3.0 审批面全绿」——只覆盖这两个装置的 main 臂。

### 场地五字段实际值
仓库读根 `D:\Code\LarryAgent`；33a 执行根 `D:\LA-runs\33a-030-20261221`（`cwd=<根>\workspace`，`pwd -P` 实测同）、`DSH_HOME=D:\LA-runs\33a-030-20261221\home`；33b 执行根 `D:\LA-runs\33b-030-20261221`（`cwd=<根>\workspace`）、`DSH_HOME=D:\LA-runs\33b-030-20261221\home`；产物落点 `D:\Code\_trae-evidence\33a\main`／`33b\main`；目标机 本机。无 `.ABORT-*`。两轮临时 home 保留供复核：`D:\Temp\Sys\larry-33a-jWXtip`、`D:\Temp\Sys\larry-33b-56rOKQ`（证据已确认落盘，可删）。凭据取哪一层：老大本轮对话给的临时测试 key，经 `$env:DEEPSEEK_API_KEY` 注入，未落任何文件。

### 自曝／观察
1. **33a J4 本轮是 `asked=6 decided=6`**（WB 轮 5/5）：多出的一条是**非目标 agent B**（`session-44c9a5…`）的 `approve` 请求，`outcome="unavailable"`（J2-② 对照臂的预期行为）；agent A 五例仍是 5 对 5。`J4` 判据只判「>0 且 asked==decided」，成立；若 WB 复验要求严格 5/5，需注意这是模型是否让 B 发 `approve` 的自然波动，不是采集缺陷。
2. session 级新增 `statSync(...).isDirectory()` 守卫（与项目级同形，防御非目录项）；本轮现场未见 session 目录下混文件，属防御性改动、不影响判据。

---

## 已清理段落（按交流区规矩）

- **2026-12-21（WB 复验成立即清）**：清退〈📮 派发 · 升锚转正 · probe-32a 迁移〉＋〈📥 交付 · 同题〉（157 行，已闭环）。**承接**：结论与 WB 六项独立复核读数 ＋ **出稿方订正三条**（`listDescendants` 不代替 provider 枚举／证据落点应为 `_trae-evidence/probe-32a/`／`P-6` 从未实现）→ `TODO.md`〈升锚转正 · A 档 upgrade-guide 核验〉①。实现 `a28d16f`；证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件，保留）。回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
