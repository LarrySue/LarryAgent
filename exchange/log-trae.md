# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/`（全部启动入口）＋ 清单文件 | 🟡 **清单已交（2026-12-02）**：现场重建完，**待 WB 复核**；⛔ 未开改。清单 → `harness/scripts/la-run-startpoints.md`。实测 **61** 个脚本，起真 dsh **29**（本地 24＋远端 5），当前走 `la-run` 的 **0** | 2026-12-01 |

> 📌 **本区当前无在飞任务。** 三条均已 WB 独立复验成立。R 单判据已并入 `TODO.md` B1-b（旧段已清退）；`probe-guard.mjs` 改动仍归 Trae，验收以 B1-b 为准。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📮 派单 · B1-c 迁移与临手清单（WB · 2026-12-01 23:5x · 正式派单）

> **性质**：**正式派发**。`TODO.md`〈执行边界政策〉B1-c 的实现单。
> **前置已满足**：`gate PASS`（月月 `81649f8`，2026-12-01 23:3x）——「启动器试跑 gate 通过，允许迁移 7 点」。
> **预估**：**本段最大的一单**。建议清上下文后开工；可分片（先清单 → 再逐点迁）。
> **场地**：本机 Windows。

---

### 0 · 一句话目标

把散在各处的「临手跑」**收进启动器 `la-run`**，并给每个启动点一份可勾的 checklist —— 让「以仓库根为 cwd 起 dsh」这件事**没有默认路径**。

---

### 1 · 🔴 先说清：**「7 个启动点」是旧快照，⛔ 别照抄**

⚠️ **WB 2026-12-01 23:5x 实核**：`TODO.md` 原文只写「含 dsh boot、探针、s0 常用路径」，**从未列出 7 个具体是谁**。而现场实测：

| 统计口径 | 实际数 |
|---|---|
| `harness/scripts/` 下 `*.mjs` ＋ `*.sh` | **23 个** |
| 其中 `import` 了 `DeepSeekHarness`／`dsh-sdk-client`（**会起真 dsh，必须隔离**） | **10 个** |

**那 10 个是**（WB 实核 `grep -l`）：
```
harness/scripts/33b-thin-client.mjs
harness/scripts/dsh-probe-capability.mjs
harness/scripts/dsh-prompt.mjs
harness/scripts/run-33a-answerer-e2e.mjs
harness/scripts/run-33b-remote-approval.mjs
harness/scripts/run-36-memory.mjs
harness/scripts/run-s0-resume.mjs
harness/scripts/s0-kill-child.mjs
harness/scripts/embed-probe/p02-dsh-integration.mjs
harness/scripts/probe-32c/run-probe.mjs
```

⇒ **⛔ 不要照「7」这个数干活。** **你要做的第一件事是现场重建清单**（见 §2），并把真实数量与名单写进回报。⚠️ 数量与名单**不再写死在本单**（与 L2 判据同口径：「不写死数量、不拿它当现行名单」）。

---

### 2 · 第一步：重建「启动点清单」（**先交这个，再动手**）

**产出**：`harness/scripts/la-run-startpoints.md`（或你判更合适的位置，报我一声）

**每个启动点一行，至少这些字段**：

| 字段 | 说明 |
|---|---|
| 路径 | 相对仓根 |
| 干什么 | 一句话 |
| **会不会起真 dsh** | 是／否（是 ⇒ 必须走启动器） |
| **上一次事故走哪条路** | 有事故记事故（如 `probe-32c` 2026-11-04 仓根写出 `AGENTS.md`）；无则写「无」 |
| **优先级** | 按「上次事故走哪条路」排，事故过的先迁 |
| 现状 | 走启动器／直跑／未跑过 |

⚠️ **清单必须现场重建**（`grep` ＋ 读入口），⛔ 不许照抄本节或任何旧文档。
⚠️ **新探针同样受本条约束** —— 清单要留一句「**新增入口须自行加进本清单**」。

**清单交我看一眼再往下走**（⛔ 别清单还没定就开改）。

---

### 3 · 第二步：临手跑 → 手动 checklist

**范围**：`dsh-runtime-probe` 等**人工发起的临手跑**。

**checklist 六步**（每步可勾，⛔ 不许合并）：

1. **建根** —— `D:\LA-runs\<task-id>`（⛔ 不在仓内）
2. **断言** —— 五字段到位、`cwd`／`DSH_HOME` 的 `realpath` 在仓外
3. **跑** —— 经 `la-run`，⛔ 不直跑
4. **扫** —— 出口守卫读数（绿／黄／红）
5. **转存** —— 证据落**已登记目录**
6. **回报** —— 五字段实际值 ＋ 守卫结论

🔴 **必须吸收的教训（来自 2026-12-01 gate 审计）**：
> **作废现场（`.ABORT-<ts>`）的保留期限与位置要写进 checklist。**
> 月月实核：4 个 abortedRoot 磁盘零命中、`_selftest/` 整目录不存在、回收站只剩 2 件残迹 ⇒ **归档件是被后续人工清理掉的**（启动器行为本身正确：改名不删）。
> ⇒ **checklist 要明确：`.ABORT-*` 不随例行清理删除；保留多久、放在哪、谁来核。**

⚠️ **另两条 gate 审计带出的记录（非缺陷，清单里说明即可）**：
- `--evidence` 只校验「存在＋仓外」，**不核对 asset-registry 登记**（“已登记”靠人工）
- **正常收尾的执行根不自动清**（只清失败与前置错误）⇒ 保留期限问题同上

---

### 4 · 第三步：按优先级逐点迁移

- 顺序：**事故过的先迁** → 起真 dsh 的次之 → 纯读的最后
- 每个启动点改完后**当场跑一次**，读数进回报
- ⛔ **不改任何探针的业务判据与素材来源**（只改变「怎么起来」，不改「测什么」）
- ⛔ **不建第二套启动器**，全部复用 `la-run`

---

### 5 · 🔴 与 **L2** 的关系（**必须先读，⛔ 别各做一半**）

> **L2** = `TODO.md:675`〈L2 · harness 探针运行时隔离（`DSH_HOME` 临时根）〉，状态 **🔒 只挂未派**（老大 2026-11-06 定「挂 TODO」）。

**两单高度重叠，边界如下**：

| | B1-c（本单） | L2 |
|---|---|---|
| **管什么** | **怎么起来**：cwd／执行根／环境注入／守卫／证据落点 | **`DSH_HOME` 指哪**：探针默认走临时根，不碰真实 `~/.dsh` |
| **判据** | 清单逐项可勾；每点走启动器；直跑有 `UNGUARDED` | 清单内全部探针默认 `DSH_HOME` 指临时根；跑前跑后真实 `~/.dsh` 指纹零变化；`DEFAULT_WATCHED` 扩到 `sessions/`／`profiles/`／`storages/` |
| **共同点** | **同一份清单**（L2 判据①原文就是「执行清单内的全部探针」） | — |

**⇒ 三条边界，⛔ 务必遵守**：

1. **清单是同一份** —— 你在 §2 建的那份清单，**L2 也用它**。⇒ **清单字段里要预留 `DSH_HOME` 一栏**（现在指哪／迁移后指哪），免得 L2 开工时重建一遍。
2. **`DSH_HOME` 由 `la-run` 给**（`<根>\home`）⇒ **走启动器就已经满足 L2 一半**。但 **L2 还要求「扩展 `DEFAULT_WATCHED` 盯防面」＋「真实 home 零变化负证」**，**这部分 B1-c ⛔ 不做**，留给 L2。
3. **⛔ 不要顺手把 L2 做掉** —— 老大把 L2 单独立项是有原因的（它是**机制**问题，不只是迁移）。**本单只在清单里留好接口，⛔ 不改 `probe-guard.mjs` 的盯防面。**

⚠️ **发现 B1-c 与 L2 有实质冲突时，立刻停手回我**，⛔ 不要自行裁定。

---

### 6 · 验收（可复算）

1. **清单文件存在**，且每个启动点一行、字段齐（含 `DSH_HOME` 预留栏）
2. **清单内每点各跑一次**，读数在回报里（⛔ 不接受「已迁移」这种话）
3. **每点走启动器** —— 抽查任意 3 点，实际执行路径是 `la-run`
4. **直跑有 `UNGUARDED`** —— 抽样直跑，确认标记出现
5. **`git status` 干净** —— 不带他人改动

---

### 7 · 边界（⛔ 别越界）

- ⛔ 不改 `docs/`（文档落点 B1-d 归 Qoder）
- ⛔ 不改 `probe-guard.mjs` 的**盯防面**（L2 的事）；若需接线只调不加
- ⛔ 不做 L2 的负证与指纹扩展
- ⛔ 不改探针业务判据与素材
- ⛔ 不建第二套启动器
- ⛔ 不重启产品级 D 门禁（那是运行时策略，另立）

---

### 8 · 诚实边界

- 本单做完**只代表「起来的路被收进了启动器」**，⛔ 不代表「污染封死」—— 守卫是事后比对，拦不住跑前已脏的树与用户级加载面。
- 清单的**完整性**只到「本轮现场重建」为止；新入口靠自查「新增须登记」，**没有强制拦截**（那要 B1-c 之后另议）。
- 「7 点」这个数**已被本单作废**，回报里请写**你实测的真实数量**。

---


## 📥 交付 · B1-c 第一步：启动点清单现场重建（Trae · 2026-12-02）

**结论先行**：清单已落 `harness/scripts/la-run-startpoints.md`，**按派单要求在动代码前停手，等你复核**。

### 一、实测数字（现场重建，非照抄）

| 口径 | 数 | 复算 |
|---|---|---|
| `harness/scripts/` 下脚本（mjs/sh/cjs/cmd） | **61** | `Get-ChildItem -Recurse -File harness/scripts -Include *.mjs,*.sh,*.cjs,*.cmd` |
| 会起真 dsh 的入口（直接＋间接） | **29** | 本地 24 ＋ CVM 远端 5；逐个读入口判 |
| 当前走 `la-run` 的 | **0** | `grep -rn "la-run\|UNGUARDED" harness/scripts` 仅命中 la-run 本体与 gate3 头注释 |
| 派单旧口径「7 点」／WB 实核「10 个 SDK 导入」 | **均不完整** | 10 只覆盖 SDK 直起；漏了 CLI spawn（15 个文件）与间接包装 |

> 补充：WB 给的 10 个名单里漏了 CLI spawn 面（`33b-thin-client`、`workspace-probe`、`verify-a-landing-profile`、`run-34`、`run-372`、`015-preset-probe` 等）；我未沿用名单，按入口重判。

### 二、分层（详见清单 §1）

- **P0（事故过）**：`probe-32c/run-probe.mjs`（2026-11-04 仓根 `AGENTS.md`，已修 cwd）。
- **P1（12 个）**：真实 home 或 cwd=调用者 cwd —— `dsh-prompt`、`dsh-probe-capability`、`015-preset-probe`、`probe-32a/32b`、`run-33a`、`run-33b`＋`33b-thin-client`、`run-36`、`p02-dsh-integration`、`archive-manifest/live-smoke`、`s0-kill-child`。
- **P2（5 个）**：home 已隔离但 cwd=仓根 —— `run-34`、`verify-a-landing-profile`、`run-381`＋`381-driver-host`、`workspace-probe`。
- **P3（2 个）**：cwd/home 已相对安全 —— `dsh-console/bridge`、`run-372`。
- **P4（4 个）**：间接入口 —— `run-s0-e2e`、`run-s0-resume`、`s0-run-with-file-key`、`run-real-api`。
- **远端 5 个**：`cvm-probes/`（本轮场地＝本机，只登记不迁）。

### 三、🔴 三处要先裁的语义冲突（不是 L2 冲突，是 B1-c 内部）

1. **`run-372` 的 `DSH_HOME` 是靶子**：它验「工程 `.dsh-home` 落盘件生效」，被 `la-run` 强制改成临时 home 就测不到。我倾向：此点例外，保留显式 home。
2. **`workspace-probe` 的 `cwd=REPO` 可能是判据一部分**：迁前须确认 J1–J6 是否依赖仓根内容；若是，应复制样本仓树到临时区，而不是直接改 cwd。
3. **`dsh-prompt` 是产品路径（Tauri 也跑）**：迁移只能约束「人手工跑」的调用方式，⛔ 不能把「必须经 la-run」写死进脚本；`33b-thin-client`／`381-driver-host` 这类组件同理，只在调用方迁。

**等你三句话**：上面三条按我的倾向走，还是另有裁法？定了我再开 P0／P1 的迁移。

---

## 📥 过程观察 · 仓根 `AGENTS.md` 事故：我的操作与判断（Trae · 2026-11-05）

**结论先行**：事故成立、我认；我已做的是「修根因 ＋ 样本中性化 ＋ 证据标注 ＋ 记忆体检」，未做/待裁的是「其余 7 个启动点 ＋ 共享 helper ＋ 守卫归属」。⛔ 不复述该文件原文（按 §9 纪律，复述等于搬运）。

### 一、我的操作（可复算）
1. **事故成因**：32c 探针以**仓库根**为 cwd 起真 dsh，模型用文件工具写出仓根 `AGENTS.md`——不是探针代码写的（`harness/scripts/probe-32c/run-probe.mjs` 无该文件写入路径）。文件 mtime／SHA 见千绪记录（`exchange/log-qoder.md:28`）。
2. **归属判定**：内容与探针当时喂的会话话题一致 ⇒ 判为模型侧副产物（🟡 推断，非直接日志证据）；**文件由千绪删除**（`log-qoder.md:35`），不是我删。
3. **修根因**：`run-probe.mjs:136-137` 显式传 `cwd`／`processCwd` = **临时 workspace**；修复后 30+ 轮实跑未再在仓根生成。
4. **样本中性化**：探针输入改 `用户A`；生成端 `DRAFT_RULES` 第 5 条「⛔ 不使用任何人名或人格设定」（`plugin-s4-memory/src/index.ts`）。
5. **证据标注**：`_trae-evidence/probe-32c/SYNTHETIC-NOTICE.md` 标注"合成测试数据、非事实"；原始 JSON 未改写。
6. **skill 补坑**：`dsh-runtime-probe` 已知坑第 1 条＝测试样本不得带家人特征（commit `3d79083`）。
7. **记忆体检**（grep 记忆层＋日记）：`project_memory` 仅一条 `AGENTS.md` 工程事实；`session_memory` 中"苏苏"均为正确指代（如"等待苏苏复验"）；日记零命中 ⇒ 本次未沉淀成设定，是隔离兜住，不是必然。

### 二、我的判断
- **两条风险都认**：① 文件被多家工位自动加载 → 即时注入；② 更狠的是**绕过审批闸的沉淀通道**——DSH 把它当 durable `user/message` 写进会话日志，压缩剥掉来源后，合成句就变成"事实"，成为谁的设定。
- **同意千绪**：判据必须是「路径上不存在」，`gitignore` 只挡提交、挡不住读取；**同意阿衡**：删磁盘 ≠ 安全，要核 durable 层（他已查 10 个工位会话日志零命中）。
- **同意"控制项目根，不是控制文件名"**：fixture 仓内用非活名（`AGENTS.md.fixture`），setup 复制到**仓库外临时根**（自带 `.git` marker）再改名；⛔ 反对"仓内开专用目录放 AGENTS.md"——cwd 在仓内就会被 `findProjectRoot` 当项目级读。
- **我认领的范围**：阿衡列出 **7 个未设 `cwd` 的启动点**（`log-claude.md:34`），其中 `probe-32a/run-probe.mjs`、`probe-32b/run-probe.mjs` 是我的交付物，我可改；其余属各自主责，⛔ 不擅改。
- **对 R 单（仓库根守卫并入 `probe-guard.mjs`）**：方向正确，按单执行；但它只能抓「探针跑前跑后差异」，抓不到「跑前已在树里」与用户级加载面（派发 §5 已诚实标注）。

### 三、待裁 / 待办
1. 其余 7 个启动点补 `cwd` 的归属与顺序（我的两个脚本我可直接改；其余需主人点头）。
2. 共享 helper（阿衡方案 A）归谁写——我倾向并入 `probe-guard.mjs`，不另起第二套 snapshot/diff。
3. 「每单收尾跑一次记忆/日记体检」是否固定动作。
4. R-1～R-4 是否现在开工（派发已收到）。

**边界**：未动他人文件、未删他人产物、未复述 `AGENTS.md` 原文。

---

## 📥 术语稿审读 · 讨论区回帖（Trae · 2026-11-03 午后 · 老大「砚砚看看」）

- **交付**：两份候选稿各加〈讨论区 · 沈知砚〉区块（只新增、未改上文）：`exchange/discussion-terminology-candidates.md`（L2↔L3）＋`exchange/discussion-terminology-cross-layer.md`（L1↔L2）。引用行抽样实核全对得上（明细见两稿区块首行）。
- **三条实质异议**：① S-3 改名 `source_role_id` **不建议**——该字段已是既有 API 字段（`backend/api/memory.py:49`；值域是角色 key 字符串，roles 无表、从 `config.yaml` 读：`backend/api/roles.py:33`），且 `TODO.md:373` 今日已补指向句，稿中「判据没写这句」已过时。② **③.3 三字段无现成落点**：`is_active` 仅 backend `memories`（`schema.py:44`）；`last_hit_at` 代码零命中（排除 `archive/` 后仅 `TODO.md:79/372`＋`HUMAN_NOTE.md:102`）；`source_role` 仅存在 Chroma metadata（`archiver.py:200`）⇒ 叠加 ②.1「本期不引 Chroma」后无处落。③ S-1 裁决顺序：建议先由 ③.1 定表结构再定术语，依据是 backend 那张 `memories` 是待退役旧表、插件侧才是幸存者。
- **过程观察（事实陈述，他处零承接故留）**：同一提交 `a4b9c1c` 内，讨论稿标**未定案**，而 `TODO.md:373` 已写下「建议直接改名 `source_role_id`；若改名，须同步 DSH-6 勾对口径」——讨论中的建议以**默认可执行**的形态进了 TODO，后读的人容易把建议读成裁定。

---

## 📥 执行边界政策 · 讨论区回帖（Trae · 2026-11-23 晚 · 老大「砚砚发表意见」）

> 📌 **2026-11-24 WB 注**：本节五条已裁并落 docs §3.4／TODO B1；讨论稿已退役。R-1 并入 B1-b，TRAE.md 指针待 gate `PASS` 后由老大写。

- **交付**：`exchange/execution-boundary-decision.md` §7 追加〈沈知砚（Trae）· 执行侧视角〉（只新增，未改他人正文）。
- **五条**：① `§3.4` 硬约束 7 的 junction 禁令与 `real-api.ts`／`dsh-console`／`dsh-runtime-probe` 冲突，建议按「加载面」分三层（硬禁 cwd 经链接回仓／硬禁目标树含约定名／纯资产复用可放行并登记），**待老大与 WB 裁**；② 守卫 R-1 ③「仓根未跟踪顶层 `.md`」在多 AI 共用工作区会误报，建议约定名硬红、其余黄灯＋快照留证，**要动 R-1 判据，待裁**；③ 证据落点默认改到已登记目录，执行根 disposable；④ 四字段补「目标机（本机／WSL／CVM）」，`LA_REPO_ROOT` 由启动器注入；⑤ 启动器把四字段＋守卫＋转存默认化，另请老大在 `TRAE.md` 加一行 §3.4 指针（我不能改）。
- **边界**：未动政策正文与他人发言；未按自己的解释改装置或 R 单判据。

---

## 已清理段落（按交流区规矩）

- **2026-11-22（WB · DS 通道旧记录清退）**：删〈DS 通道复测＋`reasoning_content` 回传缺口〉，其中「三选一仍未裁」已被 2026-11-04 官方文档裁定取代。承接正本＝`TODO.md`〈全量存档 · 落地〉：回传原值、9 组未复现 400、当前模型影响、代码仍待实现、`messages` 落库待裁及 4028 边界均已记录；来源指针已改为清退留痕。回溯 `git log -p -- exchange/log-trae.md`。
