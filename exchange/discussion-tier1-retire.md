# tier1 收尾 · 退役评估：`plugin-sdk-relay` ＋ `plugin-approval-remote-answerer`

> 沈知砚（Trae）· 2026-12-23 · 应 WB 派单〈tier1 收尾 · 退役评估〉
> **只评估，不改码**。结论与选项供老大拍板。行号以当前 master 为准。

## 0 · 一句话

官方审批桥（`approvalRequests:true`＋`client.onRequest`）已在 0.3.0-rc.2 上实测成立（tier1 e2e 11/11）；
`plugin-sdk-relay` 的唯一机制增量 `ctx.provide('sdkTransport')` **只为** `plugin-approval-remote-answerer` 服务，
而这两个包**没有装进任何产品 profile**（源 `.dsh-home/profiles/sdk/package.json` 的 bundles 只有 `@deepseek-ai/dsh-base`／`dsh-sdk-app`；
`node_modules/@larryagent/` 下只有 `plugin-s4-memory`）——只在 `run-33b-remote-approval.mjs`／`run-381-driver.mjs` 的装置臂里临时装。
⇒ **推荐 A：两包一并退役（连 33b 装置）**；若想留纪念/后路，B（保留但标 deprecated）可接受。详见 §3。

## 1 · `plugin-sdk-relay` 是什么、谁在用它

### 1.1 职责

- `harness/packages/plugin-sdk-relay/src/index.ts:1-23`：DSH-3.3-b「路 A」中继——把官方 `sdk-jsonrpc-server` 行
  `disabled: true`（`cordis.patch.yml:19-20`），`insert` 本包行 `sdk-jsonrpc-relay`（`cordis.patch.yml:22-27`）；
  本包照抄官方 `dsh-sdk-jsonrpc-server` 的 apply（自造 `JsonRpcLineTransport(process.stdin, process.stdout)` → `new HarnessSdkJsonRpcServer(ctx, transport, …)` → 装 `onRequest` 三方法 → `ctx.effect`），
  **唯一机制增量** = `ctx.provide('sdkTransport', transport)`（`src/index.ts:111-112`）；另同步 0.3.0 的 `sdkSessionActivation`（`:113-114`）、
  以及仅装置用的打点（`:115-135`：`input-end`／`input-error`／`transport-close` 的 pending 观测）。
- 存在理由：官方 `dsh-sdk-jsonrpc-server` 把 transport 造在闭包内、不 provide（见 `src/index.ts:5-10` 注释）⇒ 旧「远端答者」要出站发 `approval/request`，只能自己复制一份 server。
- ⚠️ 代价已写在包注释里（`cordis.patch.yml:12-15`）：**偏离官方 profile 组合**；官方 server 的后续修复不会自动进来，每次升 dsh 要重新比对漂移
  （0.3.0 升锚就为此改了 `ctx.root`／`maxTokensAsSuccess`／`runtime`／`sdkSessionActivation` 等多处——`exchange/log-workbuddy.md:138,144,187`）。

### 1.2 谁在依赖（全仓检索：`plugin-sdk-relay|sdk-relay|sdk-jsonrpc-relay|sdkTransport`）

| 依赖面 | 位置 | 性质 |
|---|---|---|
| 源 profile | **无**（`.dsh-home/profiles/sdk/package.json` bundles 只有官方两包；`cordis.patch.yml` 无 relay 行；`node_modules/@larryagent/` 只有 `plugin-s4-memory`） | 产品现行 **不装** |
| 同仓插件 | 只有 `plugin-approval-remote-answerer`：`src/index.ts:11,30,51-52,143-157`（经 `ctx.get('sdkTransport')` 出站；缺即抛错 ⇒ unavailable） | 唯一消费者 |
| 装置脚本 | `harness/scripts/run-33b-remote-approval.mjs:40`（`PKG.relay`，rowId `sdk-jsonrpc-relay`）、`:240`（bundle 重排）、`:256-262`（patch 覆写）、`:515-536`（J1 断言：官方行被禁＋relay 行在）；`run-381-driver.mjs:490,497,505-513`（J4-real／J5-b 真 dsh 段） | 装置专用 |
| 装置入口登记 | `harness/scripts/la-run-startpoints.md:48`（#8 run-33b）、`:50`（#9 33b-thin-client）、`:62`（#16 run-381） | 清单 |
| 测试 | `harness/tests/*` 零引用 | — |
| 锁/工作区 | `harness/pnpm-lock.yaml:92`（`packages/plugin-sdk-relay: {}`） | workspace 包 |
| 文档 | `docs/dsh/dsh-migration.md:849`（3.3-b 沿革段）；`docs/dsh/dsh-38-a-protocol-design.md:265`（DASH-3.8 链路图仍画 `DSH 内插件（remote-answerer）`） | Qoder 维护，本单不动 |

### 1.3 `plugin-approval-remote-answerer` 是什么、谁在用它

- 职责（`src/index.ts:2-32`）：不注册 `approval/request` 监听器，只把 3.3-a `plugin-approval-answerer` 的替换口接上——
  `ctx.provide('approvalAnswerer', remoteImpl)`（`:280-281`，provide 在**根 ctx**）；`decide()` 时经 `sdkTransport.request('approval/request', params)` 出站（`:152-157, 195`），
  params=`{requestId, case, toolName, callId, agentId, reason}`（`:158-165`），返回裸字符串结果（`:202`，`allowed-once|rejected|cancelled|unavailable`）。
- 替换口在 `plugin-approval-answerer/src/index.ts:195-197`（`injectedAnswerer` 打点 `:211`）。
- 依赖面：同表——**产品 profile 不装**；只 `run-33b-remote-approval.mjs:41`（7 臂：main／lateabort／answertimeout／killpeer 等，`ARM_SPEC` `:46-116`）、`run-381-driver.mjs:490-512`（J4-real／J5-b 段）＋ `33b-thin-client.mjs`（对端，不 import 插件实体，只按旧形参作答，`:19-25, 128-131`）＋ `harness/pnpm-lock.yaml:56`。
- 同一 markerPath 未 trim 的写法还散在 4 个包：`plugin-sdk-relay:74`、`plugin-approval-answerer:127`、`plugin-approval-probe:78`、`plugin-tool-readfile:84`（见 §4）。

## 2 · 官方桥 vs 现状：差距在哪（如实）

**结论：主形态「已覆盖（含跨进程）」；细节面「部分未覆盖」——4 条差异。**

| 面 | 现状（remote-answerer＋relay） | 官方桥（0.3.0-rc.2） | 判定 |
|---|---|---|---|
| 拓扑 | dsh 子进程 → stdio 反向请求 → 薄客户端（`33b-thin-client.mjs:78-136`） | dsh 子进程 → stdio 反向请求 → SDK 客户端 `client.onRequest`（`dsh-sdk-jsonrpc-server/src/server.ts:182-199`；`dsh-sdk-client/src/types.ts:69-70`／`api.ts:30,81`／`client.ts:323-331`） | **已覆盖**——wire 本来就是跨进程；薄客户端只要开 `approvalRequests:true` 并装 handler 即可，不再需要中继 |
| 协议形状 | params `{requestId, case, toolName, callId, agentId, reason}`；结果可回裸字符串（含 `unavailable`） | params `{sessionId, toolName, callId?, reason?}`（`dsh-sdk-protocol/src/types.ts:227-237`）；结果必须是对象 `{outcome: 'allowed-once'\|'rejected'\|'cancelled'}`（`:239-243`），其它→服务归一 `unavailable`（server.ts:194-198；tier1 T1-4/T1-5 实测） | **差异**：旧对端需改字段与返回形；无 `requestId/case/agentId`（可用 callId/JSON-RPC id 对账） |
| 超时语义 | 答者侧自建 `answerTimeoutMs`（默认 0=关，`src/index.ts:84,145,177-180`），到点落 `unavailable` | **dsh 自身无超时**（tier1 T1-6 实测：handler 不回 ⇒ 一直等，直到请求侧 signal abort → `cancelled`；30s 是探针工具自己的 timeout）；超时须对端 handler 或未来 driver/server 自建（design §5.4 `:292-312` 正把 (b)/(c) 归「我方」） | **未覆盖**（功能缺口） |
| 取消传播 | request signal 传入出站请求 `transport.request(..., controller.signal)`（`:173-176,195`）；abort 后 pending 条目移除＋延迟采样（`:222-226`） | server 侧 signal abort 时放弃 waiter、晚到回复不生效（README 原文 + T1-6/T1-7 证据），但**不向 client 发取消通知**；client handler 的 promise 可能仍挂着 | **部分**：业务结果等价（cancelled／不误放行），但 client 侧清理/超时自理 |
| Agent 归属 | `plugin-approval-answerer` 的 `scope: first/all`＋策略（`plugin-approval-answerer/src/index.ts:67-82,140-200`） | 只接管 **SDK-owned agent**（root ＋ live in-process 后代，`server.ts:182-199`；README `:30`）；其余 `next()` 交给组合里的其它答者 | **部分**：当前 `--profile sdk` 下 agent 全由 SDK 创建 ⇒ 实际够用；非 SDK-owned agent 仍需另配答者 |
| 审计/打点 | 自有两份日志（remote-answerer `remote-send/remote-answer/...`；relay `activate/transport-close/...`） | session 事件 `approval/asked`／`approval/decided`（tier1 各臂已取证）＋ `client.onRequest` 侧自记 | **等价**（不同通道；33b/381 断言若保留需改写） |

## 3 · 选项与代价

### A · 整包退役（推荐）

**动作清单（若拍 A）**

| 改动 | 文件 | 规模 |
|---|---|---|
| 删包 ×2 | `harness/packages/plugin-sdk-relay/`（src 178 行＋lib＋patch 等 8 文件）、`harness/packages/plugin-approval-remote-answerer/`（src 304 行＋lib＋patch 等 6 文件） | ~14 文件、src ~482 行 |
| 锁 | `harness/pnpm-lock.yaml:56,92`（`pnpm install` 刷新） | 2 处 |
| 删装置 | `harness/scripts/run-33b-remote-approval.mjs`（708 行）、`harness/scripts/33b-thin-client.mjs`（314 行） | ~1022 行 |
| 改装置 | `run-381-driver.mjs` 的 J4-real／J5-b 真 dsh 段（`:464-592` 及 patch 构造 `:485-545`）——默认（无 key）本就标「未验」（`:466-469`）；可整段删（约 −130 行）或改成明显 skip。桩路 J4-a/b/c／J5-a 不依赖这两包，不受影响 | ~−130 行 |
| 清单 | `la-run-startpoints.md`：#8／#9 删行、#16 说明改（`run-381` 仍在） | 3 行 |
| docs（另派 Qoder） | `dsh-migration.md:849` 加沿革注（3.3-b 路 A 已退役，产品走官方桥）；`dsh-38-a-protocol-design.md:265` 链路图注「remote-answerer 已退役，下游由 driver/server 对官方桥」 | 2 文件 |
| 证据 | `_trae-evidence/33b/`、`_trae-evidence/381/` 保留（历史物证，同 32c 退役先例） | 0 |

**风险**：
- 33b 验证过的「取消传播＋pending 采样＋迟到回答不生效」那套装置判据随脚本消失——git 历史可回溯；将来 DSH-3.8 driver 若要同类证据需在新 driver 重建（官方桥的「晚到不生效」已有 T1-6/T1-7 等价覆盖，弱在 pending 级细粒度观测）。
- 381 的 J4-real／J5-b 真 dsh 段删后不可复跑（历史结论仍在 `docs`／archive，回溯 git）。
- **低技术风险**：两包均未进产品 profile；官方桥已实测 11/11；其它脚本（mainchain／33a／32b／36／p02）零依赖。

### B · 保留但降级（deprecated）

- 保留两包＋33b＋381 段；只做声明：package.json `description` 加「已弃用：产品走官方审批桥」＋本评估落 `exchange/`；可选把 33b 标「历史沿革，不再复跑」。
- 改码 0 行；但 `plugin-sdk-relay` 的**官方 server 复制体漂移税**继续（下次升 dsh 还要同步 apply 改动），§4 三项挂账继续存在。
- 适合：老大想留一条「非官方 wire 的跨进程出站」后路／以后可能拿 remote-answerer 当 DSH-3.8 实验件。

### C · 不动

- 等价于 B 但不加声明；技术债与认知负担（新人以为产品审批走 relay）继续。不建议。

**倾向：A**。核心理由三条：① 产品 profile 根本没装它们；② 唯一存在理由（拿不到 transport）被官方桥 `approvalRequests` 正面消解；③ 复制官方 server 是持续漂移税，0.3.0 已付过一次。

## 4 · 挂账三项的继承

| 挂账项 | 现状（行号） | A 退役后 | B/C 保留时怎么办（建议，不在本单实施） |
|---|---|---|---|
| `setTimeout` 未 `unref` | `plugin-approval-remote-answerer/src/index.ts:222-226`（request-signal abort 后 5 个延迟采样 1/3/5/8/12s）；另 `:283-288`（`setTimeout(…,0)` 自检） | **随包删除，自然消失** | 采样定时器 `.unref?.()`（诊断用，不该拦进程退出；dsh 有 stdin 监听兜着，unref 不影响采到）；0ms 自检同理 |
| `answerTimeoutMs` 默认 `0` | `src/index.ts:84,145`＋`cordis.patch.yml:20`（0＝关闭，把撤回交给请求侧 signal） | 随包删除 | 默认 0 是「靠 signal」的显式设计，但注释「0/缺省=关闭」易被误读；若作为产品路径保留，需定默认值并和 DSH-3.8 §5.4（默认 120s 由 driver/server 定）对齐 |
| `markerPath` 未 `.trim()` | `src/index.ts:102-107`（`typeof === 'string' && !== ''` 直接返回；纯空白也当路径） | 随包删除 | 顺手 `.trim()`（或复用一份工具）；⚠️ 同型写法还在 4 处：`plugin-sdk-relay:74`（随 A 删）、`plugin-approval-answerer:127`、`plugin-approval-probe:78`、`plugin-tool-readfile:84`——退役只清掉其中 2 处，余 3 处仍在 |

## 5 · 没做／不确定的

- ⛔ 未改任何代码、未动 `.dsh-home`、未派子任务（按派单）。
- 「跨进程」判断基于读官方 `server.ts`／`client.ts` 源码 + tier1 实测（同进程 host、stdio 跨进程 runtime）；**没有**实测「薄客户端切到 `approvalRequests:true`」——这是 33b 形态的改写，若要证据可另派一条小 e2e（非本单）。
- `docs/dsh-38-a-protocol-design.md` §5 的 DSH-3.8 链路是否要改画，归 Qoder/老大定；本报告只指出它现在画的 `remote-answerer` 在 A 案下会消失。
