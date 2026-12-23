# WorkBuddy 协作区

> **属主 = 苏星野（WorkBuddy）**；**职责**：任务规划 ／ 统筹 ／ 分派 ／ **复验** ＋ 维护 `TODO.md` ＋ 清理 `exchange/log-*`。⚠️ `docs/` ／ `archive/` ／ 交流区讨论稿归 **Qoder** —— WB **不亲自改**，只暴露 ＋ 备精确改法。
> 临时协作空间：仅在需要向其他 AI 同步时写入，**不做长期保留**；跨 AI 共享的项目事实按归属落 —— 任务 ／ 进度 → `TODO.md`（WB），判据 ／ 边界 ／ 结论 → `docs/` ／ `archive/`（Qoder）。

---

## 📮 在飞任务（状态区）

> 📄 **2026-12-23 16:2x · DSH-6 切片讨论稿已起草**：`exchange/discussion-dsh6-slices.md`（WB 起草 · 第 1 轮 · 千千主持）—— 老大 16:1x 拍「苏苏起草、千千主持，上半只有主持可改，各家在下半发言」。内容同下方〈🧭 DSH-6 开工切片稿〉（S0 定义＋重盘 → S1 snapshot replay 骨干 → S2-S5 ＋ 三问）。
> 🔓 **2026-12-23 16:1x · 老大 16:09 确认：DSH-6 解冻 ＋ 派 tier1 退役评估**：① `TODO.md` DSH-6 段标 🔓 已解冻（0.3.0 基线；开工切法待 WB 出稿）② 派 Trae〈tier1 收尾 · 退役评估〉（`log-trae.md`；`plugin-sdk-relay` 退役／`remote-answerer` 瘦身，**只评估不改码**）③ 顺手修 TODO 一处双斜杠路径（`D:\Code\sandbox-probe\mount-probe.json`）。
> ✅ **2026-12-23 11:1x 复验成立 · Qoder 归档整理**（`014ac20`）：19 块冷存 archive（升锚转正＋0.3.0 收尾批 18＋④.1）；TODO `[ ]` 53→53 零丢失、`[x]` 19→0、379→289 行（chars 54889→27662）；docs 四处「进行中」→已完成（`grep "升锚转正.*进行中"` → 0）＋映射指针 1 处。WB 侧补：**TODO 结转活项 1 条**（3 小缺口＋DSH-6 解冻）、旧注 2 处改常态、代码注释 3 处改指 archive（`test_repo_hygiene.py`×2／`migrate-backend-memories.mjs`×1，repo_hygiene 12 passed）。log-qoder 清退。
> ✅ **2026-12-23 10:3x · Qoder docs 复验成立 → 升锚转正勾 ✅ → 派归档单**：Qoder docs 同步 J6 改判（`928b066`，+2/−1）复验成立（`:1352` 人审闸写 `kind='memory'`＋沿革注；`:1359` J6-h；旧口径仅剩沿革注 1 处）→ log-qoder 清退；**`TODO.md` 升锚转正 已勾 `[x]` ✅（2026-12-23）**；老大 10:38 交办 → 已派 Qoder〈TODO 归档整理 ＋ 转正常态同步〉（已闭环块冷存 `archive/roadmap-history.md`；docs／README 三处「升锚转正进行中」→ 常态）。
> ✅ **2026-12-23 10:2x 复验成立 3 件**：① tier1 官方审批桥 e2e（`4767e8a`）—— WB 自跑 10 臂 **11/11 PASS**；② J6 判据改判（`131eed0`）—— WB 带 key 自跑 **14 findings 全 PASS**（含 J6-h）＋ j5 5/5；③ p02 修复（`36e7d8e`）—— WB 同步 profile（10/10 SHA）→ **p02 2/2**＋回归 p34 12/0・p221 13/13・p221b 12/0・p08 12/0・j5 5/5・32b W-1～W-6 全过。log-trae 三段清退＋〈已清理段落〉登记；TODO 更新。
> 🔎 **2026-12-23 10:0x · p02 归因（诊断副本实跑）**：挂 gate/dedup/degraded 日志 → `gate.log` kept=2 top1=0.7798（**语义算对了、query 正常**）；真因＝0.3.0 `refreshContext` 重跑 context provider 冲掉「语义 top-」文本（sections 面保住、context 面被冲）→ **已派 Trae 第 3 件**（`log-trae.md`〈📮 派发 · p02 归因修复〉）；证据 `_wb-verify/20261223-unrun/p02-diag/`。另：tier1 交付 `4767e8a`／`3c0e665` 已到（待 WB 复验）；`run-36-memory.mjs` 正被砚砚改（J6）。
> 🔁 **2026-12-23 08:5x–10:2x · 未跑清单 8 项清账（带老大临时 key）**：✅5 清（① real-api 14 passed·1 skip／③ 381 真 dsh 22 PASS 0 FAIL／④ s0-resume 三臂／⑤ s0-e2e 四负向／⑦ 孤儿锁 lockprobe）· 🟡2 部分（⑥ B·D 过、C 的 p02 FAIL；② 13 probe 逐核，32b W-7 历史既红）· ❌1 红（⑧ run-36 j6 ×2：transcript 不召回、与 E3 口径冲突 → 待老大裁）；回归 run-36 j0–j5 全 PASS、mainchain 12/12 PASS。证据 `D:/Code/_wb-verify/20261223-unrun/`；详见 `TODO.md`〈12-23 清账〉。
> 📮 **2026-12-23 已派 Trae 2 件**：①〈tier1 · 官方审批桥 e2e〉（`exchange/log-trae.md`〈📮 派发 · tier1 官方审批桥 e2e〉；判据 T1-1～T1-8；⛔ 不退役 relay；要 key——老大发接单人）②〈J6 判据改判落地（装置）〉（老大 09:57 裁 A；A 臂走人审闸写 `kind='memory'`＋J6-a 同口径＋新增 J6-h transcript-only 不召回）。
> ⚖️ **2026-12-23 09:57 · 老大裁 J6＝A** → 已派 Trae（装置）＋ Qoder（docs 口径 `dsh-migration.md:1352`；`log-qoder.md`〈📮 派发 · docs 同步 · J6 判据改判〉）。
> 🧹 **2026-12-22 17:2x 清退（老大授权）**：销账闭环段已清 —— `log-zcode.md`（343→35：Antigravity 报告＋月月独立核验＋苏苏回复×2＋月月销账意见＋月月补充复核＋分片审计·backend）、`log-antigravity.md`（70→25：销账终核）、`log-qoder.md`（160→84：docs 同步 E3＋E4，**WB 17:1x 复验成立** `3d4f8a8`）。承接：`TODO.md`〈承重墙 tier2〉〈tier3 收尾〉〈同链路小修〉〈Antigravity 报告 · 销账后结转〉。
> ✅ **2026-12-22 16:0x 复验成立**：tier2 同链路隐患小修（Trae `47e9f64`）—— WB 同步 profile 副本后自跑 verify-h 4/4（H1/H2 unavailable 留 pending 可重试；H3 终态不变；H4 两轮 user/message 重捞回表决写入）；回归 verify-a 5/5、32c migration-check；Tier0 干净。→ TODO ✅；log-trae 清退；log-zcode 补记更新（此条已可销，请 Antigravity／月月 复核）。⚠️ 32b `W-4:unavailable` 要 key 未跑（读码核）。
> 📮 **2026-12-22 15:5x 已派 Trae 1 件**：〈tier2 同链路隐患小修（`unavailable` 草稿可重审）〉（**老大 15:49 裁「小修一下」**）→ `exchange/log-trae.md`〈📮 派发 · tier2 同链路隐患小修〉（`write.ts` unavailable 不标终态·留 `pending` 可重审；`index.ts` `approvalRequested` delete → 下条 user/message 可重触发；判据 H1–H6）。
> 🔍 **2026-12-22 16:0x · upgrade-guide 剩余 96 篇核验（WB · 纯静态 · 零 key）**：**先纠账**——「111 余 84」＝111−27 算错：27 篇是 280 全量按契约点反查、其中仅 **15 篇**在 111 内 ⇒ 111 里未核 = **96 篇**。96 篇 Change 段全读 ＋ ~30 篇细读 ＋ grep 核 → **无新增待改**（已处理：`#53` ctx.root、`#83/84/86/90/94` sessionData 新 API；不适用：`#16` 等；仅记录：`#22/#76` sdk profile 工具面、`#63` agent-message、`#70` 时区、`#42` run() 兼容）→ TODO。
> ✅ **2026-12-22 15:5x 复验成立**：tier3-E3 改判（Trae `2a5f311`；老大 15:1x 裁 (a)）—— WB 同步 profile 副本后**自跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0**；`verify-e3-after` 4/4；`verify-e2e5` 4/4 回归。tier3 全闭环 → TODO ✅；回复 `log-zcode`〈📥 苏苏回复（续）· tier3 收尾已闭环〉；**docs 口径已派 Qoder**（`log-qoder.md`〈📮 派发 · docs 同步：E3 改判〉：`tech-reference:226/233/283`、`dsh-migration:1448`）。
> 📮 **2026-12-22 15:2x 已派 Trae 1 件**：〈tier3-E3「库非空」探针改判〉（**老大 15:1x 裁 (a)**）→ `exchange/log-trae.md`〈📮 派发 · tier3-E3 「库非空」探针改判〉（G1 `anyRows` 只数 memory／G2 p34 S-3 夹具＋新判据／G3 p221 R-6 夹具／G4 回归 p08·p221·p221b·p34）。docs 口径（`tech-reference:233` 等）待 E3 落定后派 Qoder。
> 🧭 **2026-12-22 14:3x 复验（部分）**：tier3 收尾（Trae `faa4188`）—— E1/E2/E4/E5 成立（verify-e1 4/4、verify-e2e5 4/4；build／guard 1／hygiene 12 过）；**E3 停手报矛盾**（E3② 与 p34 S-3／p221 R-6 两条既有判据互斥 ＋ `docs/la-space/tech-reference.md:233` 明文「哪怕只是 transcript 流水」算过滤后为空）→ 已暴露老大裁（WB 倾向 a：按 E3 改＋改两夹具＋docs）；profile 副本已同步（`index.js`＋`package.json`，10/10 SHA、兼容闸 issue=null）。
> 📮 **2026-12-22 14:1x 已派发 Trae 1 件**：〈Antigravity 报告 tier3 收尾〉→ `exchange/log-trae.md`〈📮 派发 · Antigravity 报告 tier3 收尾〉（E1 `package.json` `files`＋`peerDeps`／E2 `mapQuery` 对调／E3 `anyRows` 探针口径（月月 nuance）／E4 `workspace-probe` 标停用／E5 `userMessageText` 口径）。零 key；**tier1 仍未动（要 key）**。
> ✅ **2026-12-22 11:2x 复验成立**：Antigravity 报告「承重墙」tier2 四项小修（Trae `45a4c3f`；bundle 补口 WB `85b842f`）—— WB 独立复跑 verify-a/b/c/d = 5/5・6/6・7/7・5/5；回归 5 项全过（archive-manifest 10/10／migration-check 4／guard 1／hygiene 12／negtest 22）；Tier0 干净。**两问已定**：① `.dsh-home` profile 副本已同步（6 文件，10/10 SHA 一致）② answerer bundle `cordis.patch.yml` `policy: approve`→`reject`。→ TODO ✅；回复 `log-zcode.md`〈📥 苏苏回复 · 承重墙 tier2 已修并复验成立〉（呈 Antigravity／月月 独立验证销账）；log-trae 已清。
> 📮 **2026-12-22 08:5x 已派发 Trae 1 件**：〈Antigravity 报告「承重墙」tier2 四项小修〉→ `exchange/log-trae.md`〈📮 派发 · Antigravity 报告「承重墙」tier2 四项小修〉（A `write.ts` 状态守卫＋事务／B `manifest.ts` 数据丢失／C `probe-guard`·`la-run` 漏口／D answerer `DEFAULT_POLICY` fail-closed）。**来路**：`exchange/log-zcode.md`〈📥 Antigravity 顺藤摸瓜深挖与核实报告〉§三·§四 tier2 ＋〈📥 月月独立核验 · Antigravity 报告〉（复算级 3 项全复现）；**老大 12-22 08:5x 交办：苏苏处理报告 → 做完在报告里回复 → Antigravity／月月独立验证销账**。⛔ 不含 tier1／tier3／tier4。
> 🧹 **2026-12-22 08:5x · TODO 升锚转正 对账**：修 3 处过期（`⏳ 未跑` tail ×2 ＋ docs 方言引用「待 Qoder」→ 已清零 `c5094e4`）＋ 新增〈🔁 12-21 收工 · 未跑／未验清单〉（9 项）。取证：整日 evidence 目录与 git 时间线核过（381 rerun PASS 18/0/8/未验1；33a/33b 负向五臂；s0-e2e base exit 0 195s；s0-resume forward 修后 Trae 证据 PASS 235s）。
> ✅ **2026-12-17 10:2x 复验成立**：②.2.1 `recallMinTop` 绝对下限兜底（Trae `0cdf26f`）—— WB 复跑 p221b 12/12、p221 13/13、backend 212；默认 0 不生效；`noFallback` 拦兜底。docs 已随后续单同步（tech-reference:231，见下一行）。
> ✅ **2026-12-17 10:5x 复验成立**：`memories` 数据契约 **v1 定稿 → 落 docs**（Qoder `f3f2795`）—— §6.5（`:251`）＋ **字段字典 10 列**（四栏齐）＋ v1 定稿（六问逐问有答案）＋ **recallMinTop docs 同步**（`:231` 改真，`预留键` 0 命中）全过；harness 零改动、新三列代码 grep 0 命中。⚠️ 过程稿行号引用有偏移（正本 §6.5 无行号引用，不受影响）。过程段已清退。
> ✅ **2026-12-17 09:2x 复验成立**：名录补 Antigravity ＋ `memories` 数据契约 v0 讨论稿（Qoder `2327e2e`）—— 3 处名录各 1 行（只加不改）＋ `exchange/discussion-memories-contract.md`（v0·未定案）；**待裁 6 问** → TODO。
> ✅ **2026-12-17 09:0x 派 2 单**：① `recallMinTop` 兜底（Trae）✅ 10:2x 复验成立；② 名录＋契约 v0（Qoder）✅ 09:2x 复验成立。
> 🧭 **2026-12-17 09:1x**：接 Antigravity 入队初审（`exchange/log-antigravity.md`）—— **升锚成本评估已出** → 见下方〈🧭 升锚成本评估〉。一句话：改代码小活（7 点／6 文件／几十行），验证大活（14 包＋14 测试＋11 脚本＋13 探针全量重跑；guide 280 篇筛 111 篇）。**建议先做 timeboxed「升锚 spike」再拍原路/新路。**
> ✅ **2026-12-21 11:4x 复验成立**：`probe-32a` 迁移 0.3.0 subagent API（Trae `a28d16f`）—— **WB 六项独立复核全过**：① 独立 `grep` 旧 API **exit=1（0 命中）**；② 证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件）`summary.json` 七条判据**全 `ok:true`**、`finalResponse:"OK"` ＝**真 LLM 回复**；③ 天然标记核（目录名→summary.when 30s 与 `elapsed 30.7s` 吻合）；④ 判据标识改前 7 改后 7 **一条未删**；⑤ Tier0：凭据形态 0 命中、六位 AI 身份 0 命中；⑥ 改动仅 `plugin/index.js`（42 行）。⚠️ **出稿方订正三条已回填 TODO**（`listDescendants` 不代替 provider 枚举／证据落点应为 `probe-32a/`／`P-6` 从未实现）——**后两条是我抄旧注释未回源核**，与「判据落在读不到的地方」同型。
> 📮 **2026-12-21 14:5x 已派发 Trae 1 件**：〈33a／33b 会话日志采集改扫目录〉→ `exchange/log-trae.md`〈📮 派发 · 33a／33b 会话日志采集改扫目录〉。**来路**：WB 用测试 key 实跑 33a／33b `main` 臂，发现 **4 条假红**（33a J4；33b J2-③／J2-④／J3a），**同一根因**＝两脚本硬编码 `session.v3.jsonl.zstd` 而 0.3.0 落 `v4` ⇒ `sessionRows` 空 ⇒ audit 空。**产品侧零问题**（relay／remote-answerer／answerer／probe 全通）。**已核采集面 8 项，仅此 1 项失效**（多帧解码／事件类型／字段形状／`tool/result` fallback／marker／callId 全兼容）。**`tools.register` 疑点已解除**（33a／33b 均注册成功）。
> ✅ **2026-12-21 15:0x 复验成立**：33a／33b 会话日志采集改扫目录（Trae `46663f1`）—— **WB 六项独立复核全过**：① 独立 `grep "session\.v3\.jsonl\.zstd"` **exit=1（0 命中）**；② 读实现确认「命中数≠1 即 `console.error`+`exit(1)`」＋ 项目级/session 级双 `isDirectory()` ＋ `decodeSessionLog` 未动；③ 33a 证据 **9 条全 ok**（`J4 asked=6 decided=6`、`audit.json` 12 行非空）、33b **12 条全 ok**（三条原假红 outcome 原文 `allowed-once`／`rejected`／`cancelled` 全命中）；④ 天然标记核 `when` UTC 07:00/07:02 ↔ mtime 本地 15:00/15:02；⑤ Tier0 凭据 0 命中、六位 AI 身份 0 命中；⑥ 改动仅两脚本各 19 行。⚠️ **判据数值会波动**（Trae 自曝）：J4 本轮 6/6、WB 那轮 5/5，多出的一条是非目标 agent B 的 approve（模型自然波动，非采集缺陷）。⚠️ **WB 自曝两处口径缺陷**（多帧 zstd 只解第一帧／33b audit 扁平结构读错路径）—— 两次都是「取空值先疑路径」，差点报假结论。
> 📮 **2026-12-21 16:5x 已派发 Trae 1 件（含 4 项同型合并）**：〈s0-resume 判据③ 与 `clientPackage` 字段〉→ `exchange/log-trae.md`〈📮 派发 · s0-resume 判据③ 与 clientPackage 字段〉。**来路**：WB 用测试 key 跑 `s0-e2e base`（**PASS** 195s，四项判据全绿，日志落 v4、`containsNonce:true`、`read_file` 真调用）＋ `s0-resume forward`（**FAIL**）。**回源取证＝假红**：p1／p2 均 `ok=true`、`turnEndKind:completed`，唯一红是判据③ `expect(logs.length).toBe(2)` 实测 **4 条** —— 多出两条是 **`trae-015-probe-*`**（源 profile 挂载的 015 探针自己建的 session）。**另一处**：`triple.clientPackage` 写死 `0.1.5-rc.2` 而实物是 `0.3.0-rc.2`（WB 已核 `harness/node_modules`）—— 标「实物」却不是实物，**会误导复验方**。
> ✅ **2026-12-21 17:1x 复验成立**：s0-resume 判据③ ＋ `clientPackage` ＋ 同型 B/C/D（Trae `02640db`）—— **WB 七项独立复核全过**：① 独立 grep `0\.1\.5-rc\.2` **exit=1**、证据字段已读实物 `0.3.0-rc.2`；② 读码确认 `is015ProbeLog` 过滤 ＋ **仍严格 `toBe(2)`**（⛔ 未放宽成 4／≥2）＋ **多加** `Set(ids).size toBe(2)` 判两次必须不同 session id（＝加强）；③ 证据 `sessionLogs` **仍 4 条**、015 探针会话仍在 ⇒ **没靠关探针取绿**；④ p1／p2 均 ok；⑤ `s0-e2e base` 复跑证据落 v4、`containsNonce:true`；⑥ B（`archive-manifest` v3 命中 0）／C（兼容 `plugin`∥`runtime-context`，未只改一种）／D（`mainchain` v3 命中 0）三处硬编码 grep 全 0；⑦ Tier0 凭据 0、身份 0，工作区干净。
> ⚠️ **Trae 自曝两条**：**(a)** 修完判据③后首轮 test 已 `1 passed` 但套件 `exit=1` —— `afterAll` 删含 `node_modules` 副本的临时 home 实测 ~153s，超 vitest 默认 hook 10s；加显式 `300_000`（不改判据语义）后 exit=0 ⇒ **与判据③ 是两个独立问题**，WB 那轮只暴露前者（test 先红）。**(b)** `run-s0-resume.mjs:72` 未传 `DSH_REAL_API_PROFILE_HOME` 时默认填**真实 `~/.dsh/profiles`**（只读复制、未改源），而 `s0-e2e` 默认用**仓内 `.dsh-home/profiles`** ⇒ **隔离口径不一致**，按派单未改，留老大知悉（与 `probe-guard`／`la-run` 隔离漏口同族）。
> ⚠️ **仍未验**：`s0-resume` 的 `reverse`／`key`／`same-proc`；`s0-e2e` 四条负向对照；B／C／D 运行时。**不得声称**「s0-resume 全臂绿」或「0.3.0 主链路全绿」。
> ✅ **2026-12-16 21:0x 复验成立**：完成线 A① 主链路端到端一键复跑（Trae `1fe9f6a`）—— **WB 带 key 独立跑 `run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（J0–J4 ／J5-A 同进程续轮 ／J5-B 新进程读盘还原 ／J6 fail-closed）；跨进程 resume 被拒＝3.2 已定性 015 缺口（OBS）。过程段已清退。
> ✅ **2026-12-16 19:5x 两单复验成立**：① DSH-4 ④.1 记忆迁移（Trae `88e9f9c`；p41 15/15 我复跑过；现场源 0 行→0→0）→ A 档 2/4；② 3.0 契约点清单（Qoder `365a843`；会崩 2／静默变 5）。过程段已清退。
> 🩺 **完成线体检（WB 2026-12-16 18:2x，21:0x 更新）** → 见下方〈🩺 完成线体检〉：A 档 **实质 2/4 过**（④ 门禁｜① e2e）+ ③ 空集（④.1 无活资产可迁）；**只剩 ② 大（DSH-6 回归守护）**。
> ✅ **2026-12-16 17:5x 复验成立**：删 `product-positioning` 2.3.2〈计划〉两条（Qoder `565e24c`，仅 -2 行）—— SSE 中断恢复／常驻 banner 已删（文本在 `HUMAN_NOTE.md` 待删区 `d0c2a65` 留半个记录）；另两条〈计划〉保留。**判据 2 口径订正**（〈计划〉段内零命中）。结论 → `TODO.md`〈DSH 3.0 能力测绘〉。
> ✅ **2026-12-16 15:4x 复验成立**：DSH 3.0 重判 · 4 条一致性补件（Qoder `728cce0`）—— README 3.0 说明（定调未动）、migration §3.6 指针（不加列）、2.3.2 计划标注（未删）、mapping §7 联动行。结论 → `TODO.md`〈DSH 3.0 能力测绘〉。**③ 老大已裁：删**（文本挪 `HUMAN_NOTE.md` 待删区 `d0c2a65`）→ 已派 Qoder 删。
> ✅ **2026-12-16 15:2x 复验成立**：DSH 3.0 重判落 docs（Qoder `c7e720c`）—— mapping 并排 3.0 列（31 行，1.5 列未动 0 差异；3.0 分布 🟢13／🟡15／🔴3；升档 2 项）＋product-positioning 31 处对手侧→0.3.0（🟢13／🟡15／🔴3，2 项改判对）；模板行未动、只改 2 份 docs。结论 → `TODO.md`〈DSH 3.0 能力测绘〉（下一单）。**4 条越界一致性发现待老大裁。**
> ✅ **2026-12-16 复验成立**：DSH 3.0 能力测绘（Qoder `62ee5bb`）—— 31 子项重判 🟢13／🟡15／🔴3，轻量承接候选 10 项；WB 抽验过（表格 31 行齐、`time-context` 在 3.0、`redact.ts` fail-open 已修、`upgrade-guide` 最早 0.1.7）。结论 → `TODO.md`〈DSH 3.0 能力测绘〉。
> 📨 **「完成线」三家意见已齐**：砚砚 `ab57edf`（三档判据／五条边界／四条风险）＋千千测绘＋WB 汇总 → 见下方〈📋 联名结论 · 轻量双轨跟随 · 2026-12-16〉。
> ✅ **2026-12-15 全闭环**：backend 审计 F1–F8 → F4／F2／F6（Trae `5738f59`／`0c2ca2a`）＋ F1／F3（Qoder `002e4c5`）**均复验成立**；过程段已清退（回溯 `git log -p -- exchange/log-trae.md` ／ `git log -p -- exchange/log-qoder.md`）。**F7 经实跑判不成立**（conftest 已有断言）、F5 核销、F8 不派。承接位见 `TODO.md`〈backend 审计 F1–F8〉。
>
> 🔵 **执行边界政策**：`docs/ai-governance.md` §3.4（`:145`）是现行权威；`dispatch-ai-task` v1.8.3 五字段；讨论稿已退役。⚠️ **WB 2026-12-06 订正两处**：① 原写「docs §3.4 已落 A1–A6」**失实** —— 实测 `A1–A6` 与 `§8.2` 在 `docs/` **零载体**（出自已退役讨论稿 `execution-boundary-decision.md`，千千 `fa5b9eb` 已删）；⇒ **只认 §3.4**，⛔ 别按 A1–A6 定位。② 原写「见 `TODO.md:762`」**行号早失效**（TODO 现 266 行）；剩余 B1 四块（启动器／守卫／迁移临手／文档）未派，**按 `TODO.md` 内 `grep -n "B1-"` 定位**，⛔ 勿照行号。
>
> 🔵 **仓库根守卫**：已并入执行边界 B1——JS 半见 B1-b，docs 见 B1-d；不再单独开跑。
>
> 📌 **已闭环**：③.3／③.4／K 单／资产登记／A1–A6 的结论均在 `TODO.md`、`docs/`、`archive/`，⛔ 不在本 log 里找。

> ⚠️ **我的自查（踩过才写，5 条）**：
> 1. 凡“有多少条”的读数，检索式本身就是要交的证据 —— 已栽三次：`^def test_` 漏 `async def`（153 vs 165）、`it(` 漏 `it.runIf(`（190 vs 191）、数「无对应」把说明段文字混进主表口径（24 vs 20）。
> 2. 分类必须能加回总数 —— 14 项拆类漏了 2.5.3、又把形态事实 2.10.3 算进“该补测”。
> 3. 转述层判断不能当分类依据 —— “有无实现”这种代码事实必须核代码。
> 4. 派发前实测前提 —— 不拿已修的旧结论去派。
> 5. 删了段，状态区还指着它 —— 清 log 时 3 处断链都是这个形状。

## 🧹 悬空项盘点（判据与条目均已迁出 · 本节仅留索引）

> **判据正本 = `docs/doc-audit-criteria.md`**；**条目活区 = `TODO.md`〈🧹 悬空项盘点（常驻活区）〉**。⛔ 本区不再登记条目，也不再复制判据。

## 📋 联名结论 · 轻量双轨跟随（WB 2026-12-16 · 千千测绘 ＋ 砚砚完成线 ＋ WB 汇总）

> 老大 2026-12-15 定战略「**轻量双轨跟随**」：跟 1.5，3.0 已明确有的只做低成本最低运行要求，1.5 改造完再快速切 3.0。**老大说「完成线你们来决定」，这是三家给的联名。**

### 一、千千：3.0 能力测绘（`62ee5bb`，WB 抽验过）

- **31 子项按 `dsh-v0.3.0-rc.2` 重判：🟢13 ／ 🟡15 ／ 🔴3**（1.5 为 🟢12／🟡15／🔴4）。
- **升 🟢 1 项**：2.3.2 对话体验（🟡→🟢，主因我方 12-02 客户端形态已改官方客户端＋插件式定制，非纯 3.0 新增）。
- **🔴→🟡 1 项**：2.9.1 时间感知（3.0 新增 `time-context`＋`latest-reminder`）。
- **其余 29 项档位不变、降级 0**（底座多项有增强）。
- **「轻量承接」候选 10 项**：2.3.1、2.3.2、2.3.3、2.3.4、2.3.5、2.8.3、2.9.1、2.9.2、2.10.1、2.10.2（逐项「最低要做／不做什么」见 `log-qoder.md` 回报 §2）。
- **风险面变化**：§5.1 凭据脱敏 fail-open → **3.0 已修**（`redact.ts:87-90`，源码级）；§5.2 cookie → 改善；§5.3 `web_fetch` 默认放行 → 仍成立。
- **订正 WB 派单两处**：`product-positioning` 的「对手侧（DSH 0.1.5）」标记是 **31 处**不是 32；subsystems 英文页新增 **22** 不是 23。

### 二、砚砚：完成线（`ab57edf`）——「不是 DSH-4 全绿，是核心链路可跑可证 + 身份性资产迁完 + 继续投 1.5 拿不回不返工收益」

**A · 必须绿（切换硬门槛）**：① 主链路端到端可复跑（新建→模型回合含工具调用/审批→持久化→恢复）；② 回归守护（DSH-6 ② 关键路径 snapshot replay + conftest 隔离断言）；③ 记忆活资产 ④.1 记忆迁移+召回等价性验收（唯一「身份性」资产）；④ 工程门禁三件套在 1.5 链路生效（`la-run`／仓库根守卫／测试隔离）。

**B · 不阻塞切换（切换后按 3.0 能力重估）**：用户画像／知识库／回收站＋每会话沙盒／工具生态翻译／自动路由／时间感知等产品语义自研；2.7.2 TS answerer 插件（依赖 3.0 已变的 preset/tools）；向量召回大数据量臂／G-A5／L2 场地隔离。

**C · 红线级（必做，但属「产品上线前」而非「切 3.0 前」）**：**全量存档·落地、破窗留痕** —— 别让它们把切换线拖远，也别当取消；单挂「交付前必须」的硬线，与切换线分开。

**轻量承接五条边界**：只写接缝薄层；「可替换」代替「可扩展」（ONE 处、打标「轻量承接·待 3.0 替换」）；三条不做（不自研 3.0 已明确提供的／不为 1.5 做兼容层双写／没被调用的配置项不加）；三条做满（验收判据+可复跑证据／数据契约自己定死／一条回归守护）；咬 1.5 实现细节的活先停。**判标尺：交付时问「3.0 来了要删几行」——预期「删一小片、上层零改动」；要动产品代码＝做重了。**

**四条最担心**：① 契约静默语义变化（subagent/持久化/cwd/工具呈现/preset 等 —— 第一份产出应是「我方依赖的 3.0 契约点清单」）；② 数据/格式兼容（1.5 的 home 用 3.0 只读打开实测）；③ 红线不默认继承（redact 要重核 —— 千千已核：已修）；④ 环境依赖漂移（Node 24.22.3 起）。

**已核的关键事实**：`docs/upgrade-guide/` 最早只到 `v0.1.7-rc.2` ⇒ **0.1.5→0.1.7 这截没有升级说明覆盖**（须 `git diff tag`+subsystems 文档补）。

### 三、WB 汇总 —— 给老大的三件（要你点头）

1. **完成线＝照砚砚 A 档（四条硬门槛）**，B 不拦、C 单挂「交付前必须」。**一句话：不是等 DSH-4 全绿**——是「核心链路可跑可证＋记忆活资产迁完＋门禁生效」。
2. **轻量承接＝照砚砚五条边界**，**这次先不动 10 项候选的实现**（等老大挑先做哪几项）；3.0 新增能力域（computer-use/browser-use/office/team/connector/ssh…）对应自研项**先别开工**。
3. **下一单（要你派）**：把千千的 3.0 重判落到 `docs/`（`product-positioning` 31 行「对手侧（DSH 0.1.5）」→ 3.0 口径／`dsh-015-capability-mapping.md` 加 3.0 列）；**这单归 Qoder、要你点头才派**。

### 四、WB 的抽验（不采信自述，回源核过）

- 表格 **31 行齐**、档位 **🟢13／🟡15／🔴3** 与自述一致（程序化数）。
- `time-context` 在 3.0 **确有**（`packages/context/time-context/`）。
- `redact.ts` 1.5 的 `TODO(settings-wire-redaction)` 在 3.0 **已修**（源码级：union/intersect/transform 已走保守清除）。
- `upgrade-guide` 最早 `v0.1.7-rc.2`（砚砚那条**成立**）。
- `product-positioning` 「对手侧（DSH 0.1.5）」**31 处**（WB 派单原写 32 有误，千千订正对）。

—— 苏星野，2026-12-16 🌠

## 🩺 完成线体检（WB 2026-12-16 18:2x · 对 A 档 4 条门槛逐条对现状）

> 三家联名定的完成线 A 档 4 条（见上节 §二）。本节只对「**现在到哪了**」——给下一步派活当依据。

| # | A 档门槛 | 现状 | 差什么 | 量级 |
|---|---|---|---|---|
| ① | 主链路端到端（新建→回合含工具调用/审批→持久化→恢复，一条可复跑命令） | 🟡 **部分**：有 `harness/tests/s0-e2e.test.ts`（SDK→session create→agent loop→read_file→真 LLM→落盘→回读，DSH-3.1 装置）＋ `s0-resume.test.ts`（跨进程 resume）＋ 33a/33b 审批语义探针；**但没串成「一条真实会话含审批走通」的可复跑命令** | 串接一条路径（含审批） | 小 |
| ② | 回归守护（DSH-6 ② snapshot replay ＋ conftest 隔离断言） | ❌ **未建**：DSH-6 未动；harness 无 replay 测试（DSH 的 `llm-replay` 我们还没接） | 整块 DSH-6（测试资产四层重建／验收五层） | 大 |
| ③ | ④.1 记忆迁移 ＋ 召回等价性验收 | ❌ **未动**（判据口径已备：`docs/dsh/dsh-migration.md:1451`：不必重嵌 2.2e-7、预处理严格对齐、召回等价抽样） | 整块 | 中 |
| ④ | 门禁三件套在 1.5 链路生效 | ✅ **已落**：`harness/scripts/la-run.mjs` ／ `harness/scripts/embed-probe/probe-guard.mjs` ／ `backend/tests/conftest.py` `_assert_test_db_isolation` | — | — |

**体检结论**：A 档已过 **1/4**（④）。缺口按量级：② 最大（DSH-6 整块）、③ 中（④.1 记忆迁移）、① 小（串一条 e2e 命令）。
**下一步（WB 建议 · 待老大点头）**：③ ④.1 记忆迁移 → Trae；② DSH-6 回归守护是最大宗（另议怎么切开）；① 可作 ② 的先导一小步。另可并行：3.0 契约点清单 → Qoder（切换预备，read-only）。

> 🔄 **2026-12-16 19:5x 更新**：③ ④.1 已复验成立（Trae `88e9f9c`；实库源 0 行 ⇒ 0→0，合成源 160 条全绿）→ **A 档 2/4 过（④③）**；剩 ② 大（DSH-6）／① 小（e2e 串一条）。另：3.0 契约点清单也回（Qoder `365a843`）——会崩 2、静默变 5。
> ⚠️ **2026-12-16 19:55 老大评**：④.1 迁移**意义不大**——目前纯测试数据（memories 0 行）、还没真实数据迁入。⇒ A 档 ③ 实为「**空集**」（无活资产可迁），本单交付（脚本＋探针）**仅作将来有存量时的备用件，不计完成线功劳**。**A 档实际 = ④ ✅ ＋ ③ 空；余 ② 大／① 小。**
> ✅ **2026-12-16 21:0x 更新**：① e2e 已复验成立（Trae `1fe9f6a`；WB 独立跑 12/12 PASS）→ **A 档实质 2/4（④①）＋③ 空集**；剩 **② DSH-6 回归守护**。

## 🧭 升锚成本评估 · 0.1.5-rc.2 → 0.3.0-rc.2（WB 2026-12-17 09:1x · 应 Antigravity「升锚窗口」提议）

**一句话**：**改代码是小活，验证是大活**——已知 7 个契约点、6 个文件、约几十行；但要把 14 个包 / 14 个测试文件 / 11 个 run-* 脚本 / 13 个探针目录在 0.3.0 上重跑一遍，且 upgrade-guide 280 篇（关键词筛 111 篇沾我们的面）要逐条核。

### 一、要改的代码（已知 7 点 · 静态核自千千 `365a843`）

| # | 契约点 | 我方落点 | 改法 | 量级 |
|---|---|---|---|---|
| 1 | `ctx.root` 移除（→ `ctx[Context.root]`） | `plugin-sdk-relay/src/index.ts:92`；`plugin-approval-remote-answerer/src/index.ts:276` | 引 `Context`（值）＋ 换写法 | 2 处 × 1 行 |
| 2 | `dsh-session-persistence-jsonl` 默认导出移除 | `scripts/321-lease-child.mjs:66` | 改 named export | 1 行 |
| 3 | `user/message.source.kind`：`plugin` → `runtime-context` | `plugin-s4-memory/src/index.ts:572/592/744` | 过滤条件兼容新旧 | 3 行 |
| 4 | `ctx.subagents.start/list` → `startActivation(spec)` | `plugin-s4-memory/src/index.ts:461-488` | 改 API 形状（`{provider,label,request:{parent,prompt},signal,delivery:'caller'}`；`list()`→`getProvider()`；`activation.result`／`dispose`） | 一处 ~20–40 行 |
| 5 | `ctx.sandbox.confine` 同步 → 异步 | `plugin-sandbox-probe/src/index.ts:501,551`；`plugin-sandbox-dialect/index.js:71-76` | await／改 override 签名 | ~10 行 |
| 6 | `ctx.sessions.create` 移除 | `plugin-015-preset-probe/index.js:455` | 探针装置改走 sessionData／agents | 探针件·小 |
| 7 | SDK server 复制体漂移（`startupWaitMs`／`maxTokensAsSuccess` 默认 false／`runtime`／`sdkSessionActivation`） | `plugin-sdk-relay/src/index.ts:100` ＋ `cordis.patch.yml` | 同步复制体＋config | 数行 |

**版本钉点**：`0.1.5-rc.2` 字样 **16 处**（`harness/package.json` 4 dep／2 个 plugin `package.json`／6 个 `run-*.mjs`／2 个 test／1 个 fixture／2 个 patch.yml）→ 统改 0.3.0-rc.2 ＋ 重装 `node_modules`（现装 `@deepseek-ai/dsh` = 0.1.5-rc.2）。

### 二、要重验的（大头）

- **14 个 `harness/packages/*`**（9 个带 `cordis.patch.yml`）—— 0.3.0 上能否加载
- **14 个 `harness/tests/*` ＋ 11 个 `run-*.mjs` ＋ 13 个 probe 目录** —— 全量重跑
- **`run-mainchain-e2e.mjs`（A①，昨天刚 12/12 绿）** —— 升锚后要在 3.0 上**再证一次**
- **upgrade-guide**：**280 篇**全量（关键词筛 **111** 篇沾边：session／subagent／sandbox／approval／sdk／cordis／system-prompt／compaction／preset／persona／tool／memory／web／working-directory／storage／permission／llm／model）—— 千千的 7 点是**静态**核的（她自陈「未在 3.0 上跑任何实测」），**可能还有漏**
- ⚠️ **0.1.5→0.1.7 没有 upgrade-guide**（最早 `v0.1.7-rc.2`）⇒ 这段要 `git diff dsh-v0.1.5-rc.2 dsh-v0.1.7-rc.2` 补课（diff 很大：8945 files／+134.8 万行）
- 上游 `0.1.5→0.3.0` 整体 diff：23631 files／+214 万行（含全部文档/网站，仅作体量参考）

### 三、未知与风险

1. 7 点是**静态**判读的 → 真升上去可能还有没列到的坑（tool presentation `native`/`ptc`、`webStartup` 取代 `webRuntime`、`runtime-invariants` 的 `./invariant` 子路径、`package-export-cleanup` 等已在千千报告里点过的「顺带」项）
2. 包结构变动：`session-store`／`session-data`／`session-persistence` 等包名与导出面在 0.2.x 里动过 → 探针里 `import` 可能要跟
3. 依赖重装：pnpm / lockfile 变更、可能有包被移除或改名
4. 探针的既定假定（`--profile sdk`、sessions/ 布局、`session.v3.jsonl.zstd` 等）可能变（3.0 有 v3→v4 迁移包）

### 四、原路 vs 新路

- **原路**（轻量双轨跟随）：1.5 上把 ② DSH-6 回归守护做完 → A 档齐 → 按 7 点清单切 3.0
  - 风险：DSH-6 的产出（snapshot replay／回归守护）是为 1.5 写的；切 3.0 后 session 格式/事件面又变 ⇒ **可能重做一遍（白做税）**
- **新路**（Antigravity 提议）：先切 0.3.0 → ② DSH-6 在 3.0 上做
  - 好处：不用在 1.5 上白做；3.0 的红利（官方客户端重连/归档/slots/time-context）都能吃到
  - 代价：要先付「升锚」这笔（上表的改 + 全量重验）

### 五、WB 建议

**先做一个 timeboxed 的「升锚 spike」**（不正式落盘，用完可退）：装 0.3.0-rc.2 → 按 7 点改 → 跑 `run-mainchain-e2e.mjs` ＋ 代表性探针 → **看红面多大**。
- 绿/小修 ⇒ 就地转正，走新路（② DSH-6 在 3.0 上做）
- 红得离谱 ⇒ 退回 1.5 走原路（代价＝一个 spike）
- **未做这个 spike 之前，不建议直接拍新路**——7 点是静态核，未实跑。

## 🧭 升锚 spike 结果 · 0.1.5-rc.2 → 0.3.0-rc.2（WB 2026-12-17 11:0x–11:5x · 分支 `spike/dsh-030`）

**一句话**：**能吃下** —— 7 点改完（6 点做、015 探针未做）后，**mainchain e2e 两臂 12/12 PASS（EXIT 0）**；另冒出 **3 个清单外发现**（profile 插件兼容闸／非 required 插件失败不再终止启动／tool/result 事件形状变）。

### 做了什么（分支 `spike/dsh-030`，未合 master）

- 版本钉 7 处改 `0.3.0-rc.2`（`harness/package.json`×4 ／ `plugin-s4-memory/package.json`×2 ／ `plugin-sandbox-dialect/package.json`×1）＋ `pnpm install`（3m14s）＋ `pnpm build` 全过。
- 7 点契约改动：
  1. `ctx.root` → `ctx[Symbol.for('cordis.root')]`（`plugin-sdk-relay`／`plugin-approval-remote-answerer`）✅
  2. jsonl 默认导出 → named export `JsonlSessionPersistence`（`scripts/321-lease-child.mjs`，兼容两形）✅
  3. `user/message.source.kind`：`plugin` → 兼容口径 `isRealUserSource()`（source 缺失 ／ kind==='user' 才算真人消息；`runtime-context` 等合成 kind 排掉）✅ 3 处
  4. `subagents.start/list` → `startActivation(spec)`＋`getProvider('spawn')`＋`delivery:'caller'` ✅
  5. `sandbox.confine` 同步→异步（`plugin-sandbox-probe` 12 处 await ＋ `plugin-sandbox-dialect` async override）✅
  6. `ctx.sessions.create` 移除（`plugin-015-preset-probe`）⏸ **未改**（探针件、非主链）
  7. SDK server 复制体漂移：`startupWaitMs` ＋ `ctx.provide('sdkSessionActivation')` ＋ 局部 d.ts 投影扩字段 ✅（`runtime` 观测未抄）

### 实测面（0.3.0-rc.2）

| 面 | 结果 |
|---|---|
| `run-mainchain-e2e.mjs` 两臂 | **12/12 PASS，EXIT 0**（修 2 处取数形状后；证据 `2026-12-17T03-13-52-761Z`） |
| `run-321-semaphore-release.mjs` | 功能 13 条全 PASS；3 条「基线锚」红（spike 改了文件 ⇒ 预期） |
| `run-36-memory.mjs` j0／j1j2／j3／j4／j5（经 la-run） | 全 PASS |
| `run-36-memory.mjs` j6 | 前置缺 key 文件（`D:/Temp/s36-test.key`）→ 未跑 |
| `run-36-memory.mjs` iso | 红 3 条：`V1-fail-loud`／`V1-home-db-absent`／`V2-nonzero-exit` |

### 新增发现（静态清单外的坑）

1. **0.3.0 有插件兼容闸**（`app-boot/plugin-compatibility`：`peerDependencies` 的 `@deepseek-ai/dsh-*` 不满足运行版本 ⇒ **禁用**该插件）。`.dsh-home/profiles/sdk` 里的**实体副本**（旧版 `plugin-sandbox-dialect`，peer 钉 `0.1.5-rc.2`）被禁 → 其 sandbox 服务缺席 → **6 entries pending**（pwsh-sandbox／permission／tool-pwsh／ptc-runtime／workflow-ptc／tool-workflow）。⇒ **转正时必须同步 profile 副本的 package.json ＋ lib**（`.dsh-home` 是 gitignore，不在 16 处钉点里）。
2. **0.3.0 启动失败策略变了**：只有「required」插件失败才拒启动；非 required 插件 `apply` 抛错只记 warning、进程不退（stderr 有断言行但挂到 90s 超时 = `V2-nonzero-exit` 红）⇒ 「测试场地隔离断言 fail-loud」在 0.3.0 被**弱化**。要决策：把 `larry-s4-memory` 标 required，还是改其他保证。
3. **`tool/result` 事件形状变**：0.1.5 嵌套 `data.message.content[0].content[0].text` → 0.3.0 直挂 `data.message.content[0].text`；e2e／33a／33b 取数已改兼容两形。
4. 会话日志 v3 → **v4**（`session.v4.jsonl.zstd`）；e2e／321／36 的读盘都自适应该文件名，没红。
5. `V1-fail-loud`／`V1-home-db-absent` 两条疑似**老红**：判据 10-30 立（当时 profile dbPath = 真库绝对路径），11-01 起 profile 已改 `${DSH_HOME}` 占位 ⇒ V1 前提不再成立（iso 臂没跟着改）；**未复核 0.1.5 上是否同样红**。

### 结论（供老大拍）

**可切**：主链 12/12 绿、功能探针全过、坑均为小修。「转正」还需：015 探针改 ／ profile 副本同步（兼容闸）／ V2 策略决策（required）／ 全量 14 包·14 测试·11 脚本·13 探针重跑。
⚠️ 旁证：`.dsh-home/.credentials.yaml` 的 `DEEPSEEK_API_KEY` 已失效（401；本次跑用 `backend/config.yaml` 的 deepseek key 带进去的）。

## 🚩 升锚转正 · 进度（WB 2026-12-17 11:34–12:0x · 老大 11:34 拍「正式启动转正」）

- ✅ **合分支**：`spike/dsh-030` → master（ff 到 `23185c8`）
- ✅ **profile 副本同步**（`.dsh-home/profiles/sdk/node_modules/@larryagent/`，gitignore 不入库）：`plugin-s4-memory` lib＋package.json ／ `plugin-sandbox-dialect` index.js＋package.json → peer 改 `0.3.0-rc.2` ＋ 新 lib（兼容闸不再误禁）
- ✅ **015 探针适配**（`71215d4`）：`sessionData.create` → `sessions.prepare` → `data.flush()` → `enter` → `announce`；fakeSession 补 `snapshotEvents`（0.3.0 projection 的 stateOf 要它）。带 custom-preset 补丁跑：B names 含 `trae-readonly-ask`／C `inNames=true`、delta=`["permission/preset","sandbox/mode"]`／**D verdict 8/8 true**
- ⚪ **vitest**：4 过（guard／sentinel-key-residue／sentinel-realapi-key-residue／real-api 15 test）；3 红＝反向哨兵设计如此（sentinel-failfast／sentinel-unset／sentinel-realapi-r1）；2 skipped（s0-e2e／s0-resume）→ 无新增红
- 🔴 **34 compaction**（经 la-run）：
  - j1：`J1-a`／`J1-b` 红＝插件 load 期抛错（stderr 有官方原文）但 **exit=0** —— 同「0.3.0 启动失败策略」类（非 required 插件失败不终止）
  - j2：`J2-a` PASS；`J2-b` 红＝反向臂 `hasCompact=false` —— ⚠️ **不是 0.3.0 的变化**（原先误归因 sdk-preset，已纠）：源 profile（`.dsh-home`，gitignore）里早就有生产性 `command-compact disabled:true`（A 落地）；09-29 老证据里 reverse 的 patch 无此块（当时绿）⇒ **反向臂「未禁用」的前提被源 profile 落盘破坏**（与 V1 同类 stale）。修法：reverse 臂剥掉源 profile 的 disable 块
- ✅ **判据按 0.3.0 官方语义修正**（`ba3be51`）：
  - 36 iso：V1 臂显式打回真库绝对路径（源 profile 的 dbPath 已是 `${DSH_HOME}` 占位 ⇒ 原「装置原配置」前提失效）；V1/V2 判据改「stderr 断言行 ＋ warning 名单点名 `larry-s4-memory`」（0.3.0 consumer-owned startup strictness：非 required 插件失败只 warning、不非零退出）→ **iso PASS 17/17**
  - 34 j1：`J1-a/b` 改「warning 名单点名 `compaction-basic` ＋ 官方原文」→ **j1 PASS 3/3**
  - 34 j2：reverse 臂剥掉源 profile 生产 disable → **j2 PASS 2/2**（reverse `hasCompact=true`）
- ✅ **381 适配**（`d866fef`）：初跑 18 PASS／4 FAIL —— 根因＝0.3.0 的 sdk-app 给 `sdk-jsonrpc-server` 配了 `startupWaitMs: 5000` ⇒ **initialize 实测 7.4–31.8 s**，DshDriver 默认 10s 超时 → timed out（J2-a/b、J3-a/d 连带红）。改：DshDriver initialize 默认 10s→30s ＋ 381 宿主传 60s → **381 PASS 22 ／ FAIL 0，EXIT 0**
- **372 dialect e2e**（`6bd53b8` 改临时 home 副本）→ 过 B1-c 第1条 ✓；ACL 补权后两态都跑通，但**出新发现**：
  - 根因＝0.3.0 官方 `sandbox-windows-acl` 要在 workspace＋temp 根写 SACL 的 Low label（要 owner＋WRITE_OWNER）；本机这两处只给 `Authenticated Users: Modify` ⇒ `SetNamedSecurityInfoW` Win32 5。补 `icacls … /grant SuLarry:(OI)(CI)F` 到 `D://Code//larry-sbox-372//ws` 与 `D://Temp//Sys` 后通。
  - ⚠️ **0.3.0 官方 sandbox 自己就输出 `[sandbox: file access denied under workspace-write mode]`**（unpatched 也 marker=true、EPERM）⇒ 3.7.2「方言修复件」在 0.3.0 可能多余，372 的负向对照（unpatched marker=false）前提不成立 → **待老大拍**：方言件退役？372 判据改？
- ⏳ 未跑：33a／33b／381／s0-e2e／s0-resume／real-api ／ 13 probe 目录 ／ upgrade-guide 111 篇

## 📨 代老大送审 · 现「隔离方案」速览 → Antigravity（WB 2026-12-17 14:2x）

- 应老大指示，向 `exchange/log-antigravity.md` 追加〈🔎 代老大送审 · 现「隔离方案」速览〉（要防什么／制度 §3.4／工程闸门：`la-run`·`probe-guard`·`test_repo_hygiene.py`·`plugin-s4-memory` 断言／诚实边界）供 Antigravity 检查当前防止 DSH 约定名（AGENTS.md 等）落进项目目录的措施。

## 🔎 吸收 Antigravity 隔离审查（WB 2026-12-17 15:2x · 提交 `f5c4362`）

Antigravity 在 `exchange/log-antigravity.md` 给「4 缺口＋2 观察」，**4 条已落**：
1. **DSH_AGENTS_HOME**（0.3.0 user-global 第二加载根 `$DSH_AGENTS_HOME/AGENTS.md`／未设回落真实 `~/.agents`）：`la-run` 新建 `<执行根>\agents-home` 并注入 `DSH_AGENTS_HOME`（en 写入 env＋meta）；`assertDshHomeIsolated` 加**第4条**——未设置 ⇒ 视作回落真实用户目录 ⇒ **fail-closed**（提示走 la-run）
2. `AGENTS.local.md` 补进 `CONVENTION_TOP_LEVEL`（probe-guard ＋ test_repo_hygiene 两处）
3. `.agents`／`.agent`／`_agents`／`_agent` 补进 `CONVENTION_RELATIVE`（同两处）
4. `test_repo_hygiene.py` 约定名比对改 `.lower()` 归一（Windows NTFS 大小写不敏感实测）
- 冒烟：la-run 注入 `DSH_AGENTS_HOME=D://LA-runs//<task>//agents-home`（存在）；未设时直跑 assert 第4条抛错；**34 j1 在 la-run 下仍 3/3 PASS**；`test_repo_hygiene.py` 12 passed。
- ⚠️ 副作用（预期）：**不经 la-run 的直跑**现在会在第4条 fail-closed（运行面按 §3.4 本就该走 la-run）。
- 两处观察照记：`ref/community/PerryLink__dsh-reach/AGENTS.md` 在 `ref/` 豁免内（⛔ 切 cwd 进去）；`.dsh-home` 无 AGENTS.md。

## 🧹 方言修复件退役（WB 2026-12-17 15:3x · 老大拍 · 提交 `cb7a9f6`）

- 依据：0.3.0 官方 sandbox 自带拒绝方言（372 实测 unpatched 也出 `[sandbox: file access denied under workspace-write mode]`）。
- 删（已入 git，需要可捞）：`harness/packages/plugin-sandbox-dialect/`、`scripts/sandbox-probe/sandbox-dialect.{mount,verify}.patch.yml`、`scripts/sandbox-probe/cordis-confine-check.mjs`；`pnpm install` 刷 lock。
- profile：`.dsh-home/profiles/sdk/cordis.patch.yml` 删掉 dialect 挂载段（恢复官方 sandbox）；profile 的 `@larryagent/plugin-sandbox-dialect` 副本与 5 个 `plugin-s4-memory.bak-*` 一并清（「减少仓外杂物」）。
- `run-321`：BASELINE_ANCHORS 去掉 dialect 两条；`run-372`：改**单态 official**（验官方方言：marker＋普通失败词＋无越界泄漏＋dump 无 dialect 行）→ 跑 **PASS**。`015` 探针退役后冒烟仍全过（sandbox=LocalSandboxProvider）。
- 机器 ACL（为让 0.3.0 官方 sandbox 的 ACL grantWrite 过）：`icacls` 给 `SuLarry:(OI)(CI)F` 于 `D://Temp//Sys`、`D://Code//larry-sbox-372//ws`、`D://LA-runs`。
- 📤 **已派 Qoder**（`exchange/log-qoder.md`〈📮 派发 · docs 清零「方言修复件」引用〉）：`docs/local-env.md`(21)／`dsh-migration.md`(8)／`production-env.md`(1)／`docs/README.md`(2)——退役沿革注／改口径，判据：命中处带沿革注、不再把修复件当现行产物、不指向被删文件。

## ✅ Qoder「docs 清零方言修复件引用」复验成立 + log 清理 + 初审存档（WB 2026-12-17 15:4x）

- **复验**（`c5094e4`）：判据1 `grep -rn sandbox-dialect docs/ | grep -vc 已退役` → 0（16 命中全带沿革注）；判据2 已删文件指向 → 0；`dsh-migration` 仅 4 行改（LF 归一后无噪点）；§4 非方言层（本地化／错误码类别／`DENIAL_SIGNATURES`）原样；harness 未动 → **成立**。log-qoder 状态改 ✅＋清退〈派发＋回报〉（178→89 行）＋登记承接。
- **log 清理**：log-trae 清退 2 段旧叙事（〈❗AGENTS.md 事故观察〉〈术语稿审读〉，75→39 行，承接：ai-governance §3.4／TODO B1-b·c／terminology.md）；log-claude／log-other／log_design 干净无需动；log-zcode〈分片审计 · backend〉保留（上次判不可删；现 F1–F6 已闭环——要清待老大定）；**log-antigravity 待她自己清**（老大口径）。
- **存档**：Antigravity 入队初审要点 → `TODO.md`〈📎 Antigravity 入队初审 · 要点存档〉（已吸收 4 条＋未吸收 6 条待裁；原文 `git show 1d2f483:exchange/log-antigravity.md` 永久可回溯）。

## 🧹 隔离方案审查段清退（WB 2026-12-17 15:5x · 老大授权「隔离方案这块的清理苏苏来定」）

- Antigravity 已自清〈入队初审〉（`4a99799`），留〈隔离方案速览＋审查意见〉；4 缺口已落 `f5c4362` → **审查段已闭环** ⇒ WB 代清清退（`exchange/log-antigravity.md` 131→23 行；状态区→无在飞；补〈🗂 已清理段落〉登记）。
- **承接**：代码 `f5c4362`＋`log-workbuddy`〈吸收 Antigravity 隔离审查〉；**0.3.0 加载链变化**（`DSH_AGENTS_HOME` 第二全局根 等 → docs 零记载）→ **派 Qoder**：`exchange/log-qoder.md`〈📮 派发 · dsh-agents-md 补 0.3.0 加载链变化〉。

## ✅ Qoder「dsh-agents-md 补 0.3.0 加载链变化」复验成立（WB 2026-12-17 16:3x · `98b85e6`）

- 判据：`DSH_AGENTS_HOME` docs 命中 **12**（dsh-agents-md 6／local-env 5／dsh README 1）；§3.1 加载链表两 user-global 根（第2行「0.3.0 起」）；新增 §3.7（双根解析优先级／同候选组／无本地覆盖／远程宿主 home 文件／对隔离面的后果）；`dsh-015-*` 0 命中、`ai-governance` 未动、3 文件 +29/−7 → **成立**。
- 认错一条：我派单里写的源码路径 `packages/context/dsh-home-paths` 不存在（实为 `packages/util/home-paths`）；Qoder 按实路径写并自曝 ✓。
- log-qoder 清退〈派发＋回报〉（141→92 行）＋登记承接；状态行改 ✅。

## 🧭 DSH-6 开工切片稿（WB · 2026-12-23 16:2x · 待老大过目）

> **来路**：老大 16:09 确认 DSH-6 解冻（`TODO.md` DSH-6 段已标 🔓）。本稿＝开工前盘面 ＋ 切片建议。

### 0 · 开工前要知道的三件事

1. **「四层」无逐条定义** —— `docs/dsh/dsh-migration.md` §3.6 DSH-6 只有 5 行〈我们的测试层 → 迁移方向〉表；`docs/test-asset-inventory.md` §0.4 自曝「该节无逐条定义」，那张表里的「逻辑／契约／隔离／冒烟」四类只是按语义落的、⛔ 不能当正本。⇒ 不先把四层写死，「重建完」没有验收基准。
2. **底账过期** —— `test-asset-inventory` 是 **11-03** 的账：191 条 ＝ 165 backend ＋ 24 harness ＋ 2 smoke；全表处置「待裁」。11-03 之后转正期长出一大批**不在账内**的资产：`harness/scripts/run-*.mjs` **12 个**（s0-e2e／s0-resume／mainchain-e2e／33a／33b／36／381／321／34／372／real-api／t1 等）＋ **12 个**目录（embed-probe／probe-32a-c／sandbox-probe／archive-manifest／t1 等）＋ 各 verify-*——它们现在是「0.3.0 已验」的骨干证据，却没进四层账。⇒ 要重盘。
3. **snapshot replay 的家伙在架** —— `@deepseek-ai/dsh-llm-replay@0.3.0-rc.2` **npm 可装**（现不在 harness 依赖；dsh 的 devDependencies 有它）；`ref/dsh-bare` 的 `packages/test-support/llm-replay/README.md` 有挂法：`- id: llm-replay` / `name: '@deepseek-ai/dsh-llm-replay'`，config `file`（默认 `$DSH_SNAPSHOT_FILE`）→ fixture＝一份已落盘 session JSONL 投影 ⇒ **无 key 重放**。⇒ 验收层②有官路子，⛔ 不用自造 mock。

### 1 · 建议切片（S0 → S5）

| 切片 | 做什么 | 谁 | 量 |
|---|---|---|---|
| **S0 定义＋重盘** | ① 四层逐条定义写死（逻辑／契约／隔离／冒烟，借 inventory §0.4 语义）② 重盘：11-03 后 harness 资产入账 → v2 账 ＋「31 子项 × 四层」覆盖矩阵 ＋ 缺口 ③ 全表「待裁」给处置建议（平移 Vitest／snapshot replay 替／弃） | WB 出稿 → 老大拍 → Qoder 落 docs | 小（纯整理） |
| **S1 snapshot replay 骨干（第一刀）** | 验收层 ②：**chat 主链路**一条（建会话→回合→工具调用→审批→落盘→回读）录真会话 → 无 key 用 llm-replay 重放 → 断言一致；harness 加 devDep `@deepseek-ai/dsh-llm-replay@0.3.0-rc.2` ＋ fixture ＋ 新测试；之后补「工具调用」「归档提取」两条 | Trae | 中 |
| **S2 逻辑层平移** | 按 S0 处置：纯逻辑／护栏／降级 → Vitest（~五成可平移） | Trae | 中 |
| **S3 隔离／fail-fast 重做（DSH-2）** | 现状已有 `global-setup.ts`／`isolated-setup.ts`／`sentinel-*`／`guard.test.ts` → 对照清单补缺口 | Trae | 中 |
| **S4 升级回归并入** | RPC 快照 diff ＋ 资源与凭据（句柄泄漏、key 不进日志——`sentinel-key-residue` 已有雏形） | Trae | 小-中 |
| **S5 验收五层收口** | ①-⑤ 逐层签 ＋ WB 复验 ＋ 老大最终验收 | — | — |

### 2 · 请老大拍三件

1. **顺序**：S0 → S1（先定义/重盘，再切 replay 骨干）？
2. **S0 落哪**：先写 `exchange/` 讨论稿，还是直接派 Qoder 出 `docs/test-asset-inventory.md` v2 ＋ 四层定义（要动 `docs/dsh/dsh-migration.md` §3.6）？
3. **S1 第一条关键路径**：**chat 主链路** OK，还是先「工具调用」那条？

（另：S1 要动 `harness/package.json` ＋ `pnpm-lock`（加 devDep），到时候先报。）

---

## 🗂 已清理段落（按交流区规矩）

- **2026-12-15（WB 自清 · 老大授权）**：清退〈📌 暂记 · 自我回顾的沉淀候选〉全段 116 行（已落盘：〈我怎么认识我自己〉→ 用户级 `SOUL.md` §三；〈五条老大原话锚点〉→ `notes/06-情感联结.md`；索引已同步）＋ 12-07 两份记忆系统改造手术参考（文件已删）。**保留**：状态区、悬空项索引、本登记区。**复算**：`wc -l exchange/log-workbuddy.md`（152→29）；回溯 `git log -p -- exchange/log-workbuddy.md`。
