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

> ✅ **WB 2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7 ＋ noanswerer 5）；J0–J4／J5-A 同进程续轮／J5-B 新进程读盘还原全绿；跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📮 **WB 于 2026-12-21 派发 1 件**：〈升锚转正 · `probe-32a` 迁移到 0.3.0 subagent API〉，见下方〈📮 派发 · 升锚转正 · probe-32a 迁移〉。
> ✅ **WB 2026-12-16 19:5x 复验成立**：DSH-4 ④.1 记忆迁移 ＋ 召回等价性验收（Trae `88e9f9c`）—— 迁移脚本＋p41 探针 15/15（WB 独立复跑 PASS=15 FAIL=0）；现场源 0 行（后端 memories=0／.dsh-home 53 行 transcript 无 kind）；合成源 160 条全绿；pytest 212 passed。过程段已清退（回溯 `git log -p -- exchange/log-trae.md`）。
> 📌 其余无在飞（backend 审计 · 代码层已于 2026-12-15 WB 复验成立、过程段已清退）。F1／F3 归 Qoder（`log-qoder.md`）。

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派发 · 升锚转正 · `probe-32a` 迁移到 0.3.0 subagent API（WB · 2026-12-21）

> **来路**：WB 2026-12-21 核 upgrade-guide（裸仓 `ref/dsh-bare` tag `dsh-v0.3.0-rc.2`，280 篇筛 111 篇）时，按契约点反查命中 `v0.2.1-rc.2/subagent-service-methods` ＋ `v0.2.1-alpha.1/subagent-activations`，发现我方 `probe-32a` 用的两个 API 在 0.3.0 已移除。**静态已查实**（见判据 0），**未实跑**（32a 需真 key 发 prompt）。

### 0 · 目标

把 `harness/scripts/probe-32a/plugin/index.js` 从 **0.1.5 时代的 `ctx.subagents.list()` / `ctx.subagents.start()`** 迁到 **0.3.0 的 `startActivation` / `listDescendants`**，使 32a 探针在 0.3.0-rc.2 上重新可跑。

⛔ **本块只管 32a 这一个探针**。`plugin-s4-memory` 已迁移完毕（见参考件），不在范围内。

### 1 · 判据（逐条可复跑；缺任一条即未闭合）

**判据 0 · 已移除 API 的静态事实（WB 已核，Trae 复核即可）**

0.3.0-rc.2 的 `ctx.subagents` 服务类 `SubagentRuntime` 方法集（源码 `harness/node_modules/.pnpm/@deepseek-ai+dsh-subagent-s_23949d5c02fd7031b80ff05918da0604/node_modules/@deepseek-ai/dsh-subagent/lib/index.js`，`class SubagentRuntime` 自 **3263 行**起）：

```
startActivation  rootOf  capacityOf  namesOf  resolveName  waitForTreeWork
sendMessage  interrupt  selectModel  drainDescendants  listDescendants
prompt  interruptByUser  selectModelByUser  assertListedModel  registerProvider
```

⇒ **无 `list()`、无 `start()`、无 `drainChildren()`、无 `listChildren()`**。
复核命令：`awk 'NR>=3263' <上述 lib/index.js> | grep -nE "^\s+(async )?[a-z][a-zA-Z]*\("`

**判据 1 · 我方现状（WB 已核）**

| 位置 | 调用 | 保护 |
|---|---|---|
| `harness/scripts/probe-32a/plugin/index.js:59` | `sub.subagents.list()` | ✅ 包 try/catch → 记 `providersError` |
| 同上 `:145` | `subagents.list()`（**裸调用**）| ⛔ **无保护 ⇒ 0.3.0 上直接 TypeError** |
| 同上 `:150` | `subagents.start(provider, {...})` | try 在**下一行**，救不了 `:145` |

⇒ 现状结论：**`runDelegation` 一进函数就抛**，P-3 判据走不到。

**判据 2 · 迁移后静态自证（不需 key）**

- `grep -n "subagents\.list()\|subagents\.start(" harness/scripts/probe-32a/plugin/index.js` ⇒ **0 命中**（exit 1）。
- 新的 provider 枚举改用 0.3.0 存在的 API；**`listDescendants` 的签名与返回形状须回源码核对**，⛔ 不得凭 `list()` 的旧形状臆测。

**判据 3 · 实跑（需 key · 由老大授权后跑）**

- 跑 `probe-32a`（见场地器材）⇒ 退出码 **0**，且 `P-3` 判据行 `ok: true`（不再是 `ok: false` / 无行）。
- ⛔ **若本轮拿不到 key**：判据 3 标「未验」，**本块不得声称"32a 在 0.3.0 可跑"**，只能声称「静态已迁移」。这是可接受的交付态，但必须如实标注。

**判据 4 · 不回归**

- `probe-32a` 的既有判据编号（`P-1`～`P-6`／`heartbeat`／`agent-status`）**一条不删不改语义**；只改取数方式。
- `harness/scripts/probe-32a/run-probe.mjs` **不动**（除非 0.3.0 强制要求，且须在回报里说明理由）。

### 2 · 判据前置

- **源 profile 在位**：`D:\Code\LarryAgent\.dsh-home\profiles\sdk`（32a 用 `seedProfileHome` 复制它；源**只读**）。
- **0.3.0 已装**：`harness/node_modules/.pnpm/@deepseek-ai+dsh@0.3.0-rc.2_*` 在位（WB 2026-12-21 已核）。
- **key**：判据 3 需要 `DEEPSEEK_API_KEY`（32a 发真 prompt「只回复一个词：OK」）。**取哪一层凭据由老大给，⛔ 值不落稿、不落任何受版本控制的文件／日志／工具输出。**
- ⚠️ **前置不通过怎么办**：源 profile 缺 → 停手报阻塞（别自造等价 profile）；0.3.0 未装 → 停手报阻塞；key 缺 → **判据 2 做完即交付**，判据 3 标未验（见判据 3）。

### 3 · 交付物

- 改动文件：`harness/scripts/probe-32a/plugin/index.js`（预期仅此一个）。
- 证据落点：`D:\Code\_trae-evidence\32a\<run>\`（32a 现有约定；⛔ 目录已存在即 abort，不覆盖）。
- 回报写 `exchange/log-trae.md`〈📥 交付 · 升锚转正 · probe-32a 迁移〉。
- 提交署名按项目规矩（`记录（沈知砚）：…`）。

### 4 · 参考件四要素

**① 路径**
- 0.3.0 源码：`harness/node_modules/.pnpm/@deepseek-ai+dsh-subagent-s_23949d5c02fd7031b80ff05918da0604/node_modules/@deepseek-ai/dsh-subagent/lib/index.js`
- 已迁移样板：`harness/packages/plugin-s4-memory/src/index.ts:487-508`
- 官方指南：`git show dsh-v0.3.0-rc.2:docs/upgrade-guide/v0.2.1-rc.2/subagent-service-methods/guide.md`（在 `D:\Code\LarryAgent\ref\dsh-bare` 裸仓执行，⛔ 不必 checkout）

**② 怎么参考**
- 读 `startActivation(spec)` 的**实际签名与 spec 字段**（源码 3379 行附近），⛔ 不凭文档猜。
- 读 `listDescendants(rootSessionId, signal)` 的**返回形状**（源码 3263+274 行附近），⛔ 不按 `list()` 旧形状臆测。
- 读 `plugin-s4-memory` 的迁移写法（它已把 `start/list` 换成 `startActivation`）。

**③ 参考程度**：**可抄形状**（s4-memory 的 `typeof subagents.startActivation !== 'function'` 降级判法可直接借）。

**④ 哪部分不可参考**
- `plugin-s4-memory` 是 **TS ＋ 结构化类型**、且选 provider 的逻辑与 32a 不同（它用 `getProvider?.('spawn')`）；**32a 是 JS，别照搬类型声明**。
- ⛔ **不得 fork 官方 subagent 实现**；只调它的公开服务方法。
- ⚠️ 官方指南的**行号锚在别的版本**，须在本方 0.3.0-rc.2 实物上复核。

### 5 · 场地器材

- **调用式（WB 2026-12-21 实测过）**：`node` = `v24.14.1`（取自 Bash 通道，`D:\App\node\node.exe`）；`pnpm` = `11.7.0`。⛔ 锁定 **pnpm**，禁 `npm`／`yarn` 替代（换掉会重排整棵依赖树 ⇒ 本块判据全作废）。
- ⚠️ **本机 `la-run` 的坑（WB 今天踩过）**：`la-run` 把 `cwd` 设为 `<执行根>\workspace` ⇒ **脚本路径必须给绝对路径**，相对路径会报 `Cannot find module '<执行根>\workspace\harness\...'`。
- **执行场地（涉及 DSH／live 探针／可能写文件时必填）**
  - 仓库读根：`D:\Code\LarryAgent`（只读，按绝对路径访问）
  - 执行根：`D:\LA-runs\<task-id>`（容器，一次性）／`cwd`／`processCwd`：`<执行根>\workspace`
  - `DSH_HOME`：`<执行根>\home`
  - 产物落点：`D:\Code\_trae-evidence\32a\<run>\`（⛔ 非 `<执行根>\evidence`）
  - 目标机：本机

  ⛔ 不以仓库根作 `cwd`；⛔ 执行根本身不作 `cwd`；⛔ `DSH_HOME` 不指向仓库内或真实 `~/.dsh`；执行根祖先链不得有 `.git`／`AGENTS.md`／`CLAUDE.md`。跑前、跑后各回报一次实际值。
- **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。
- ⚠️ **已知假绿坑**：`--dump-config` 一类预览通道**只证装配层、不证运行时可用**（铁律 20）；本块判据 3 是**运行时**，别拿预览代替。

### 6 · 回报格式

- **结论先行**：32a 在 0.3.0 上是否可跑（是／否／未验）。
- **逐条证据**：判据 0–4 各给命令 ＋ 实际输出原文（**原样落盘，禁人工改写／意译**；工具链自身的语言与编码差异原样保留，并注明取自哪条通道）。
- **未闭合项单列**（尤其判据 3 无 key 时）。
- **自曝**：跑歪了／判据要订正／发现矛盾，**直接写**。**「成因未知」是可接受的结论，别为叙事完整编一个。**
- ⛔ **诚实边界**：本块单独**不得声称**「0.3.0 subagent 面全绿」—— 只覆盖 `probe-32a` 这一个探针。

### 7 · 禁区

- ⛔ **不改** `harness/packages/plugin-s4-memory/`（已迁移，动了会引回归）。
- ⛔ **不改** `.dsh-home/` 源 profile（32a 约定源只读）。
- ⛔ **不删** 32a 的既有判据编号（`P-1`～`P-6`）。
- ⛔ **凭据值不落任何受版本控制的文件／日志／工具输出／回报**；只写「取哪一层」。
- ⛔ **测试数据不带真实身份**：32a 现有 prompt「只回复一个词：OK」保持中性即可；若新增 fixture，用 `用户A`／`foo`／`bar`，⛔ 不许用任何真人名或六位 AI 的名字／昵称，⛔ 不许生成人设式内容，⛔ 输出路径显式指向临时目录（不许 `cwd`／相对路径落盘）。
- ⛔ **不用 `git rm`**（全局禁用）；⛔ **不 push**（通知老大）。

---

## 📥 交付 · 升锚转正 · `probe-32a` 迁移到 0.3.0 subagent API（沈知砚 · 2026-12-21）

**结论先行**：**32a 在 0.3.0-rc.2 上可跑**——判据 0–4 全过；实跑经 `la-run`，**exit=0**，`P-1／P-3／P-4／P-5／guard-real-home-untouched` 全 PASS（`P-2` 为 OBS）。改动仅 `harness/scripts/probe-32a/plugin/index.js`。

### 判据 0 · 已移除 API 复核（静态）
复核命令（0.3.0 实物）：对 `harness/node_modules/.pnpm/@deepseek-ai+dsh-subagent-s_23949d5c02fd7031b80ff05918da0604/node_modules/@deepseek-ai/dsh-subagent/lib/index.js` 查 `class SubagentRuntime` 方法集 ⇒ 含 `startActivation`(3379)／`rootOf`／`capacityOf`／`namesOf`／`resolveName`／`waitForTreeWork`／`sendMessage`／`interrupt`／`selectModel`／`drainDescendants`／`listDescendants`(3536)／`prompt`／`interruptByUser`／`selectModelByUser`／`assertListedModel`／`registerProvider`(3648)／`getProvider`(3666)；**无 `list()`／`start()`／`drainChildren()`／`listChildren()`**。判据 0 成立。

### 判据 1 · 我方旧现状（改前）
`plugin/index.js:59`（try/catch 包着，记 providersError）、`:145`（裸调用 `subagents.list()`）、`:150`（`subagents.start(provider, {...})`）——`:145` 无保护 ⇒ 0.3.0 上 `runDelegation` 一进函数即 TypeError。成立。

### 判据 2 · 迁移后静态自证（不需 key）
- `Select-String -Path harness/scripts/probe-32a/plugin/index.js -Pattern "subagents\.list\(\)|subagents\.start\("` ⇒ **0 命中**（exit 1）。
- 迁移写法：provider 枚举改 **`getProvider(name)` 按已知名探测**（候选 `['spawn','fork']`，对应 0.3.0 `dsh-subagent-spawn-in-process` 默认 `providerName:'spawn'` 与 `dsh-subagent-fork-in-process` 默认 `'fork'`）；delegation 改 **`startActivation({provider,label,prompt,parent,signal,delivery:'caller'})`**，取 `run.childId`／`await run.result`（`output` 块形）／`await run.dispose()`。签名与形状均回 0.3.0 源码核对（`startActivation` @3379、`receipt()` @2497、`types.d.ts:30-66`、`SubagentStartRequest` @140、`SubagentResult` @216）。
- `node --check` 语法过（exit 0）。

### 判据 3 · 实跑（老大授权临时 key 经 env 注入，值不落稿）
- 调用：`node harness/scripts/la-run.mjs --task p32a-030-20261221 --evidence D:\Code\_trae-evidence\probe-32a -- node <abs>\harness\scripts\probe-32a\run-probe.mjs`
- 输出原文（节选 PASS 行）：
  - `PASS  P-1  注入时机 agents=true、subagents=true、providers=[]；事件时机 providers=["spawn","fork"]`
  - `OBS   P-2  事件序列…含 agent 的事件=turn/start`
  - `PASS  P-3  provider=spawn；childId=985f75eb-bd63-4083-b51a-eccc157495a0；error=null`
  - `PASS  P-4  stopReason=completed；text="OK"；diagnostic=null；error=null`
  - `PASS  P-5  setTimeout 内 currentInitiator={"kind":"undefined"}；requireInitiator={"kind":"threw","name":"Error","message":"no initiating agent is active"}…`
  - `PASS  guard-real-home-untouched  真实 home=C:\Users\SuLarry\.dsh；跑前跑后一致=true`
  - `[la-run] GUARD green  exit=0  elapsed_ms=31856.152`
- 证据：`D:\Code\_trae-evidence\probe-32a\2026-12-21T03-38-43-066Z\`（`frames.jsonl`／`run.json`／`summary.json`／`preflight.json`／`probe.patch.yml`／`guard-real-home.json`）。
- 场地五字段实际值：仓库读根 `D:\Code\LarryAgent`；执行根 `D:\LA-runs\p32a-030-20261221`，`cwd=D:\LA-runs\p32a-030-20261221\workspace`（`pwd -P` 实测同）；`DSH_HOME=D:\LA-runs\p32a-030-20261221\home`（run-probe 内再指到 `%TEMP%\probe-32a-*\home-*` 临时 home，未写真实 `~/.dsh`）；产物落点 `D:\Code\_trae-evidence\probe-32a\2026-12-21T03-38-43-066Z`；目标机 本机。无 `.ABORT-*` 产生。
- 凭据取哪一层：老大本轮对话给的临时测试 key，经 `$env:DEEPSEEK_API_KEY` 注入子进程（脚本不读/不打/不落盘）。

### 判据 4 · 不回归
- 32a 既有判据编号 `P-1`～`P-6`／`heartbeat`／`agent-status` 一条未删未改语义；`run-probe.mjs` **未动**。`P-3` 帧 `localAgent` 字段判定改为 `run.messageId !== undefined`（0.3.0 本地 activation 的本地标志），不再有旧 `run.localAgent`。

### 自曝／观察
1. **派单题面与官方 guide 的偏差**：派单〈0 目标〉写「迁到 `startActivation` / `listDescendants`」，并说「provider 枚举改用 0.3.0 存在的 API」。但 0.3.0 官方 `v0.2.1-rc.2/subagent-service-methods` 明确：**枚举替代是 `getProvider(name)`（服务不再枚举全部名）**；`listDescendants` 是递归列子会话目录（返回 catalog 行），**不代替 provider 枚举**。本单按 guide ＋ 源码落 `getProvider`，未使用 `listDescendants`。
2. **证据落点口径差**：派单写 `D:\Code\_trae-evidence\32a\<run>\`，32a 现行脚本默认约定是 `_trae-evidence\probe-32a\<STAMP>\`（`run-probe.mjs:33`，历史三跑均在此）。沿用现行约定，未另建 `32a\` 目录。
3. **P-1 注入时机 providers 仍为 `[]`**：此时 `subagents` 服务刚可见、provider 尚未注册完；事件时机读到 `["spawn","fork"]`——与 0.1.5 旧证据同形，`P-1` 判据过。
4. **诚实边界**：本块只证 `probe-32a` 这一个探针在 0.3.0-rc.2 可跑，**不声称**「0.3.0 subagent 面全绿」。

---

## 已清理段落（按交流区规矩）

- **2026-12-17（WB 代清）**：清退〈📥 过程观察 · 仓根 AGENTS.md 事故〉＋〈📥 术语稿审读 · 讨论区回帖〉两段（旧叙事，均已闭环）。**承接**：AGENTS.md 事故 → `docs/ai-governance.md` §3.4 ＋ `TODO.md` B1-b／B1-c ＋ `probe-guard.mjs`；术语稿 → `docs/terminology.md`。**复算**：`wc -l exchange/log-trae.md`（75→38）；回溯 `git log -p -- exchange/log-trae.md`。

- **2026-12-17（WB 代清 · 复验成立即清）**：清退〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉＋〈📥 交付 · 同题〉（约 102 行，已闭环）。**承接**：复验结论 → `TODO.md`〈②.2.1 `recallMinTop`〉；docs 需同步（`tech-reference.md:231`）→ TODO 登记待 Qoder。**复算**：`wc -l exchange/log-trae.md`（180→78）；回溯 `git log -p -- exchange/log-trae.md`。
