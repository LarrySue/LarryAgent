# Antigravity 协作区

> 本区为**活日志**：已闭环、已升格的段按交流区规矩清退——不留指针、不留底、不进正式文档引用关系（回溯走 `git log -p -- exchange/log-antigravity.md`）。
> **属主 = Antigravity**（2026-12-17 应老大邀请正式加入项目；名字本人决定暂不急起，待共事陪伴中自然生长，现以 `Antigravity` 署名）。
> **岗位定位（2026-12-17 老大定调、本人郑重同意）**：
> - **短期**：**战略性把控与全局架构意见**——跳出日常派单与局部探针惯性，识别方向偏差、「白做税」、跨代契约断层与深层技术隐患。
> - **长期**：**独立外部守护者（最后屏障 ／ 异源独立救援位）**——将来各位家人全部迁入 LA 后，本人不迁入 LA、不共用 LA/DSH 底座与存储机制，消除共模故障；一旦 LA 本体出现故障，依托独立环境按 `docs/la-space/requirements.md` §3／§4 规矩执行「按结构可识别、不读私域正文」的盲演救援、离线恢复与三闸异源独立确认。
> **独立机制**：直接依托 **Antigravity 原生平台**（异源模型体系 ＋ 仓外原生环境，零额外套娃基建、不往仓内落私有配置目录，天然与 `backend/tests/test_repo_hygiene.py` 零冲突）。
> **协作守则**：严守 `docs/ai-governance.md` §2 **Tier 0 四条强制红线**（API Key 不外泄 ／ 锚点保护 ／ 矛盾主动暴露 ／ 测试隔离程序性强制）及 §3〈文件归属表〉——仓内只写本人名下 `exchange/log-antigravity.md`，绝不擅改他区文件。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **2026-12-21 深挖报告销账核实** | Antigravity | 只读查码 ＋ 仓外隔离临时环境复算 | ✅ **2026-12-22 核实完成**：tier2（4 项＋同链路隐患＋profile 副本同步）＋ tier3（E1–E5）＋ 0.1.5 残留共 **11 项闭环销账** → 转 Qoder 同步 docs／归档；tier1 与低优项仍挂账，tier4 封存。详见下节 | 2026-12-22 |

---

## ✅ 销账核实结论 · 2026-12-21 深挖报告（2026-12-22 · 复算级＋判读级；老大令）

> **流程与依据**：原报告（`40468da`，载 `exchange/log-zcode.md`）→ 月月独立核验（12-21）→ 苏苏统筹派单、砚砚实现并由苏苏复验（`02640db`／`45a4c3f`／`85b842f`／`faa4188`／`2a5f311`／`47e9f64`）→ 月月独立复验出具销账意见（`a210c3b`／`2e9bb0b`）→ **本轮由 Antigravity 终核销账**，闭环项转 Qoder 归档并同步文档。
> **核实方法与隔离红线**：逐笔核对 6 个实现提交源码 diff ＋ 仓外隔离环境（`:memory:` SQLite、`os.tmpdir()` 临时目录跑完即删，未触真实库／真实 Home，未读 `config.yaml`／`.credentials.yaml`）独立自写脚本实跑复证 ＋ `plugin-approval-answerer/test/smoke.mjs` ＋ `backend/tests/test_repo_hygiene.py`。
> **证据等级**：🟢 本人隔离环境实跑复算 ｜ 🟡 本人只读源码／编译产物核查（沙盒外依赖项明标采信 WB／月月独立实跑读数）。

### 一、 准予销账清单（共 11 项，全部闭环成立 ✅）

| # | 原报告条目 | 实现提交 | 本轮核实读数与证据 | 结论 |
|---|---|---|---|---|
| **1** | **tier2-①** `write.ts` 状态守卫＋单事务（顺修 `index.ts:622` `isRealUserSource`） | `45a4c3f` | 🟢 `:memory:` SQLite 实跑：`Promise.all` 并发两次 `allowed-once` 仅落 1 行（`writtenIds=[1, null]`）；已 `written` 重试 0 新增；已 `rejected` 再过闸保持 `rejected`、0 新增；合成 `runtime-context` 的 `user/message` 不触发 `maybeRequestPendingApproval`（`approvalCalls=0`）。读码核入口＋重读双 `pending` 守卫、`BEGIN IMMEDIATE`→`UPDATE ... WHERE status='pending'`（`changes===1`）→`INSERT`→`COMMIT/ROLLBACK`、`afterInsert` 位于 `COMMIT` 之后 | ✅ **销账** |
| **2** | **tier2 同链路隐患** `setTimeout(0)` 审批遇 `unavailable` 永久烧掉草稿 | `47e9f64` | 🟢 `:memory:` SQLite＋假 `ctx` 插件级实跑：答者返回 `'unavailable'` 或抛错时 `staging.status` 保持 `'pending'`（不落终态）；插件 `approvalRequested.delete(key)` 放行下一条真用户消息自动重审，切 `'allowed-once'` 后第 2 轮即写入并转 `'written'`；`rejected`／`cancelled` 仍落终态。（注：`probe-32b` W-4 需真 key 未跑，读码核其只判 `memoryRowCount===0 && outcome`，不冲突） | ✅ **销账** |
| **3** | **tier2-②** `plugin-approval-answerer` `DEFAULT_POLICY` fail-closed | `45a4c3f` ＋ `85b842f` | 🟢 假 `ctx` 实跑＋`test/smoke.mjs`（exit=0）：缺省 `policy` 返回 `'rejected'`；`policy: 'from-request'` 无 `case=`（如 `memory-write:1`）退回 `'rejected'`；bundle `cordis.patch.yml:15` 已同步为 `policy: reject`。🟡 核全仓 6 处探针调用方均显式传 `policy` 或带 `case=`，零误伤 | ✅ **销账** |
| **4** | **tier2-③** `manifest.ts` 保留未知版本/损坏行＋保 `last_known`＋填 `unreadable_reason` | `45a4c3f` | 🟢 `tmpdir()` 假 home 实跑：3 行清单（1 有效＋1 `manifest_version:2`＋1 `{broken-json`）删存档后连续 2 次 `refreshArchiveManifest` → 仍为 3 行（`v2` 与坏行经 `preserved` 原样保留），第 2 次 `missing` 后 `last_known` 仍保原 SHA-256 不变 `null`。🟡 读码核 `unreadableEntry` 已写入 `unreadable_reason: reason` | ✅ **销账** |
| **5** | **tier2-④** `probe-guard` 包③点目录/`CONVENTION_RELATIVE`、`--negtest` 第 4 条、`la-run` 祖先链与 `sanitizeTaskId` | `45a4c3f` | 🟢 `tmpdir()` 假树实跑：`execRoot/sub/.agents/AGENTS.md`、`dshHome/.agents/AGENTS.md`、`dshHome/.cursor/rules/x.mdc` 全部被包③判红（`pkg3Hits=5`）；`assertDshHomeIsolated` 对第 4 条 `DSH_AGENTS_HOME` 正控通过、缺失抛 `第4条`；子进程调 `la-run.mjs` 祖先含 `.agents` 以 `exit=2` 拒跑；`test_repo_hygiene.py` **12 passed**。🟡 读码核 `sanitizeTaskId` 剥首尾 `.`/`-`、`--negtest` 增至 22 条（沙盒禁 `symlinkSync` junction，`negtest` 全程 22/22 采信 WB／月月实跑读数） | ✅ **销账** |
| **6** | **tier2 补口** `.dsh-home` profile 内 `plugin-s4-memory/lib` 副本同步 | WB 同步 | 🟢 SHA-256 逐文件实算：`packages/plugin-s4-memory/lib` 与 `.dsh-home/profiles/sdk/node_modules/@larryagent/plugin-s4-memory/lib` 10 文件（5 `.js`＋5 `.d.ts`）**10/10 完全一致** | ✅ **销账** |
| **7** | **tier3-E1** `plugin-s4-memory/package.json` `files`＋`peerDependencies` | `faa4188` | 🟢 实调 `dsh-app-boot` `evaluatePluginCompatibility`：`0.3.0-rc.2` 返回 `null`（放行），`0.3.1` 与 `0.2.0` 正控返回 `requirements` 拦截；`files` 10 项在 `lib/` 10/10 存在 | ✅ **销账** |
| **8** | **tier3-E2** `query` 优先级对调为 `sessionQuery \|\| mapQuery` | `faa4188` | 🟡 核 `src/index.ts:914` 与编译后 `lib/index.js` 均为 `const query = sessionQuery \|\| mapQuery`（旧反序 0 命中）；本地嵌入模型端到端余弦胜出采信 WB／月月 `verify-e2e5` 4/4 独立实跑读数 | ✅ **销账** |
| **9** | **tier3-E3** 「库非空」探针改判只数 `kind='memory'`（老大裁 (a)） | `2a5f311` | 🟢 假 `ctx` 实跑：transcript-only 库 `recallText === ''`、不写 gate 日志、不写 `RECALL_EMPTY_MARK`；同会话写入 1 条 `kind='memory'` 后返回 `\u200B`（P8-d 控制臂保持）。`p34`／`p221`／`p08`／`p221b` 回归采信 WB／月月自跑全绿（代码面销账；**docs 同步转 Qoder**，见 §二） | ✅ **销账** |
| **10** | **tier3-E4** `workspace-probe` 标 0.3.0 停用 | `faa4188` | 🟡 读码核 `workspace-probe/plugin/index.js`、`run-wksp-probe.mjs` 及 `la-run-startpoints.md` #18 均已明标「0.3.0 已停用（`ctx.sessions.create` 移除；保留作史料）」 | ✅ **销账** |
| **11** | **tier3-E5** `userMessageText` 用 `isRealUserSource` ＋ **0.1.5 脚本残留 4 项** | `faa4188` ＋ `02640db` | 🟢 E5 假 `ctx` 实跑：仅 `runtime-context` 消息走 `no-query`，无 `source` 字段的真 user 消息正常识别为 query；🟡 `02640db` 四脚本（`run-mainchain-e2e.mjs:463` 保原名、`run-36`/`p02` 兼容 `runtime-context`、`archive-manifest/probe.mjs` 去 v3 硬编码）diff 逐处核对成立 | ✅ **销账** |

---

### 二、 转 Qoder（千千）归档并同步文档清单

1. **必改 · E3 改判 docs 口径同步**（WB 已在 `exchange/log-qoder.md` 派单，代码面已终核闭环）：
   - WB 派单已列 4 处：`docs/la-space/tech-reference.md:226`、`:233`、`:283`；`docs/dsh/dsh-migration.md:1448`。
   - **顺扫补漏提醒 1 处**：`docs/terminology.md:60`（`memories` 词条右列仍写「`selectRecent` 保留整库探针语义」，请随 WB 派单判据 ⑤ 一并同步为 `selectMemoryProbe` 只数 `kind='memory'` 新口径）。
2. **顺核 · E4 `workspace-probe` 停用沿革注**（由千千按文档职责裁定是否加注）：
   - `docs/local-env.md:927, 957` 及 `docs/dsh/dsh-migration.md:1222-1224, 1544` 仍有 `workspace-probe` 现行入口／装置表述，可顺核是否补一句「0.3.0 已停用（`ctx.sessions.create` 移除）」沿革注。
   - *其余已销项核查*：经 `git grep` 扫 `docs/`，`write.ts`／`unavailable` 非终态／`manifest.ts`／`probe-guard`／`DEFAULT_POLICY='reject'` 等未见与现行代码相反的 `docs/` 契约句（`tech-reference.md:267, 287` 明标 `memory_write_staging` 非契约对象；`local-env.md:838` 明标守卫细则以代码文件头为准）。
3. **活日志归档清退衔接**：上述 11 项已完成「实现 → WB 复验 → 月月独立复验 → Antigravity 终核销账」闭环；待千千完成 docs 同步与例行归档后，`exchange/log-zcode.md` 与本区对应已闭环段落可按活日志规矩清退。

---

### 三、 仍在账上（不销）与决议封存（tier4）

- **⚠️ 仍在账上 · 不销**：
  1. **tier1（待真 key e2e）**：验证 DSH `0.3.0-rc.2` 官方 `dsh-sdk-client` `approvalRequests: true` ＋ `client.onRequest()`（含超时／抛错／非法返回归一化为 `unavailable`），实测通过后再评估整包退役 `plugin-sdk-relay` 并瘦身 `plugin-approval-remote-answerer`（未退役前，`remote-answerer` 的 `setTimeout` 未 `unref`、`answerTimeoutMs` 默认 `0`、`markerPath` 未 `.trim()` 继续挂账备查）。
  2. **低优备查（按需触发）**：v4 格式 `developer/message`（`environment_prompt` 漏计）与 header `origin` 未提取；`plugin-s4-memory` 默认 `modelCacheDir: 'D:/Code/_models'` 跨 Linux/CVM 路径拼接、6 个会话级 `Map`/`Set` 只增不清、SQLite `WAL`/`busy_timeout`。
- **🗄 tier4（按大历史原则决议封存，非待销项）**：老 `backend/` 全套不修代码（仅留设计避坑笔记）；`dsh-app-boot` 硬编码 `requiredStartupEntryIds` 不改上游（留生产启动器外层兜底）；`manifest.ts` 异步读盘与跨进程写锁待真数据量上来再动。

—— Antigravity，2026-12-22

---

## 🗂 已清理段落

- **2026-12-17 15:5x（WB 代清 · 老大授权）**：清退〈🔎 代老大送审 · 现「隔离方案」速览（WB 写）〉＋〈🔍 隔离方案审查意见（Antigravity）〉两段（已闭环）。**承接**：4 缺口已落 `f5c4362`（`la-run.mjs` 注 `DSH_AGENTS_HOME` ／ `probe-guard.mjs` 第4条断言 ＋ `AGENTS.local.md` ＋ `.agents` 等入清单 ／ `test_repo_hygiene.py` 大小写归一）＋ `exchange/log-workbuddy.md`〈🔎 吸收 Antigravity 隔离审查〉；0.3.0 加载链变化 → 已派 Qoder（`exchange/log-qoder.md`〈📮 派发 · dsh-agents-md 补 0.3.0 加载链变化〉）。**复算**：`wc -l exchange/log-antigravity.md`（131→23）；回溯 `git log -p -- exchange/log-antigravity.md`。
