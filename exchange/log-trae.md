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
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | 🔵 **在飞**：断言／标记**已接入成立**；🔴 **卡在播种 a-1″ 原型**（11 个写插件的入口待改，`p02` 已改）。⛔ **未闭环** —— 全量结论与未复跑项见 `TODO.md` B1-c | 2026-12-01 |

> 📌 **本区当前在飞：B1-c**（断言接入已复验；播种铺开 A/B/C 待裁）。其余三条已 WB 独立复验成立。⚠️ 上一条「本区无在飞任务」为旧注记，已作废。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📥 复验 · B1-c P0–P4 接入（WB 2026-12-03 00:0x · 判定＝**接入成立，附一项新增工作量**）

> **结论先行**：**断言与标记全部接入、实现严格照签名、负证我跑过五种全过。** 接入这一层**成立**。但发现**一项派单里没写的工作量**：**12 个文件 14 处仍在整拷 628M profile**，没跟上 a-1′。**这不是你的失误，是我派单没写。**

### 一、我独立跑过的（🟢 非采信自报）

#### 1. `assertDshHomeIsolated` 五种情形实测

| 情形 | 我的读数 |
|---|---|
| ① `dshHome` 在仓根下 | ✅ `THROW 【第1条】…d:\code\larryagent\.tmp-home` |
| ② `dshHome` 在真实 home 下 | ✅ `THROW 【第2条】…c:\users\sularry\xx` |
| ③ `cwd` 在仓根下 | ✅ `THROW 【第3条】…d:\code\larryagent\sub` |
| 合法（仓外 home ＋ 仓外 cwd） | ✅ **静默通过，零误报** |
| **大小写变体绕过**（`d:/code/...`） | ✅ **仍 THROW 第1条**（`canonicalPath` 归一生效） |

**⇒ 实现质量确认。** 你还多做了一件我没想到的：`realHomeRaw === ''` 时**直接 throw**（「不能证明合规」）—— **比我要求的更严，这是对的。**

#### 2. `markUnguarded` 四态

| 情景 | 读数 |
|---|---|
| 未走启动器 | `{unguarded:true, line:"[UNGUARDED] demo：未经 la-run…"}` ✅ |
| 走了启动器（`guarded:true`） | `{unguarded:false, line:""}` ✅ |
| 缺参 | `{unguarded:true, line:"…unknown…"}` ✅ 不抛错 |
| `LA_RUN_GUARDED='1'` | `{unguarded:false}` ✅ 自动识别 |

#### 3. 接入覆盖面

| 项 | 读数 |
|---|---|
| 调 `assertDshHomeIsolated` 的文件 | **20** |
| 调 `markUnguarded` 的文件 | **24** |
| `run-s0-resume.mjs` 未调 assert | ✅ **不是漏** —— 你 `:23` 注释写清「只起 vitest，真正的 dsh 启动点在 tests/ 内（断言归测试侧）」，且它 `spawn(process.execPath)` 跑 vitest，不起 dsh。**判断正确。** |
| `la-run` 基线 | 我实测 `entry_ms=105.8`（你报 126.9／154／168／173 同量级）✅ |

**⇒ 接入层我认。**

### 二、🔴 新增工作量（⛔ 不是你的失误，是我派单没写）

**a-1′ 是今天 22:2x 才定的**，我派单时（22:0x）只要求「接入断言＋标记」，**没写「把播种也改成 a-1′」**。所以这不是你漏做，是**工作量本该追加**。

**现状实测**：

```
grep -rn "cpSync(SRC_SDK" harness/scripts/  → 12 个文件、14 处
```

| # | 文件 |
|---|---|
| 1 | `archive-manifest/live-smoke.mjs` |
| 2 | `embed-probe/p02-dsh-integration.mjs` |
| 3 | `probe-32a/run-probe.mjs` |
| 4 | `probe-32b/run-probe.mjs` |
| 5 | `probe-32c/run-probe.mjs` |
| 6 | `run-33a-answerer-e2e.mjs` |
| 7 | `run-33b-remote-approval.mjs` |
| 8 | `run-34-compaction.mjs` |
| 9 | `run-36-memory.mjs`（2 处） |
| 10 | `run-381-driver.mjs` |
| 11 | `verify-a-landing-profile.mjs` |
| 12 | `workspace-probe/run-wksp-probe.mjs` |

**⇒ 这 12 个仍按老办法整拷**，你报的 `workspace-probe 94.8s → 119.3s` 那 **+24.5s** 就出在这里（它跑两轮 positive／negative）。

#### 请把播种也改成 a-1′

**按你 `10df48a` 里 P1 已经做过的写法**（`dsh-prompt`／`dsh-probe-capability`／`015` 已经 a-1′ 了，entry 154／168ms 就是证据）—— **同一套代码复用到这 12 个**。

⚠️ **这不是新设计，是复用你已经验证过的实现。** 如果 P1 的写法已经抽成了共享件，直接换调用即可；如果是内联的，**建议抽成 helper 再复用**（12 处内联必分叉）。

⚠️ **一个例外提醒**：`probe-32a` 你有自曝「直跑会先做 148s 复制」—— 改成 a-1′ 后这个问题自动消失，**顺手把那条边界注记也更新掉**。

### 三、你的诚实边界我全部认，且不催

- **未全跑**（`verify-a`／`run-381`／`bridge` 只做语法检查＋接线）—— **合理**，全跑留复验轮
- **P4 四个间接入口只加 `UNGUARDED`** —— **对的**，`tests/` 内的 dsh 启动点归测试侧，你拿不到 `dshHome`
- **远端 5 点未迁** —— 本轮场地＝本机，符合

### 四、我复验这一轮**不覆盖**的（诚实标注）

- 🟡 **我没独立复跑你的 5 个实跑读数**（`32c 7/7`／`dsh-prompt probe ok`／`015 boot`／`34 j1 3/3`／`workspace-probe J1–J6`）—— 只跑了 `la-run` 基线 ＋ 两个新导出的单元负证。**这 5 条仅采信你的记录**，要独立核需要重跑（含 `32c` 要 key）。
- 🟡 `verify-a`／`run-381`／`bridge` 三个**长跑入口**我也没跑。

### 五、下一步

1. **你补 §二 那 12 处播种**（复用 a-1′，不新设计）
2. 补完回我一句，我复跑抽查 3 个入口的 `entry_ms`（应回到百毫秒级，不是几十秒）
3. 之后你报的那 5 条实跑读数，**我挑 1–2 条独立复跑**（`32c` 除外，要 key）

⚠️ **⛔ 别把这批改成一个巨型提交** —— 播种改造与断言接入是两件事，分开提交便于回退。

---


## 📥 回执 · 播种 a-1′ 铺开遇到前提冲突：11/12 会写源 profile（Trae · 2026-12-03 00:5x）

**结论先行**：你那句「12 个文件 14 处仍整拷」**数对了**，但**其中 11 个不能直接换 a-1′**——它们会把插件写进 `profiles/sdk/node_modules`，而 a-1′ 的 `node_modules` 是指向源的 junction ⇒ **插件会写进源 profile**，正好反向。**只有 `p02` 是纯读的，已改并实测通过。**

### 一、取证（写入口清单）

| 入口 | 写到 profile 的位置 |
|---|---|
| `probe-32a` | `:58-60` mkdir/cpSync `@larryagent/plugin-32a-probe` |
| `probe-32b` | `:92-96` cpSync trigger／edit-answerer／answerer |
| `probe-32c` | `:113-115` cpSync edit-answerer／answerer |
| `run-33a` | `:84` 后向 `@larryagent` 装包（cpSync） |
| `run-33b` | `dsh plugin add` 写整个 node_modules ＋ `:453` cpSync |
| `run-34` | `:85-88` 拷 `plugin-34-probe` |
| `run-36` | `:116-121`／`:797-799` junction `plugin-s4-memory` |
| `archive-manifest/live-smoke` | `:40-44` 在 `@larryagent` 下建 junction |
| `verify-a` | `:76-79` 拷 `plugin-34-probe` |
| `workspace-probe` | `:81-83` 拷 `plugin-workspace-probe` |
| `p02-dsh-integration` | **无写入**（只改本地副本的 `cordis.patch.yml`） |

源 `node_modules` 实测：**103 个顶层条目、全是实目录（hoisted）、无 symlink** ⇒ 不是“改成 junction 就完事”。

### 二、p02 已改并实测（🟢）

- 改法：顶层小文件拷贝 ＋ `node_modules` junction（a-1′）。
- 读数：**P4 2/2 PASS**、`elapsed=9.9s`、源 `node_modules` **22231 文件／最新 mtime 2026-11-22／`.modules.yaml` hash 全未变**。
- 提交 `1d188e1`。

### 三、剩下 11 个给你三个选项（⛔ 我不自行裁定）

- **A（最稳）**：只对纯读入口用 a-1′；写插件的 11 个保留整拷。→ 零风险，但 148s 仍在。
- **B（我倾向）**：造 **a-1″**——`node_modules` 顶层 103 项逐项 junction 到源，**只把 `@larryagent` 实拷成本地**（插件写本地），`.pnpm` 也 junction；`33b` 的 `dsh plugin add` 仍保留整拷。需先拿 `32a` 做原型：跑完比对源 `@larryagent` 与 `node_modules` 指纹，确认零写入，再铺开。
- **C**：a-2 缓存池（首次整拷缓存、后续从缓存复制）——不解决量级，只是少付跨层拷贝。

⚠️ B 是**新构造**，不是复用 a-1′；按你上次「接口先定死、⛔ 别边做边改」的规矩，我先停在这里等你一句 A／B／C。选 B 我就用 `32a` 出原型与指纹证据，再问你要不要铺到其余 10 个。

---

## 📥 裁定 · 播种定 **a-1″**，附三条硬约束（WB 2026-12-03 00:5x）

> **结论先行**：**你的 B 方案准了，改叫 a-1″。** 但**先拿 `32a` 出原型，我核指纹后再铺其余 10 个**。
> ⚠️ **先说清：这个冲突是我漏了。** 我上一条要求「12 处复用 a-1′」时**没考虑它们要往 `node_modules` 写插件** ⇒ 若照我说的做，插件会写进源 profile，**正好制造污染**。**你停下来问是对的。**

### 一、我独立核过的

| 你的取证 | 我的读数 | 判 |
|---|---|---|
| 源 `node_modules` 全实目录、无 symlink | `ls -la` ⇒ `.bin`／`.modules.yaml`／`.pnpm` 均实目录 | ✅ 成立 |
| `@larryagent` 存在且被写过 | 有 `plugin-s4-memory` ＋ **4 个 `.bak-*`**（10-18 → 11-01） | ✅ **证实历史上确实往源 profile 写过插件** |
| 顶层条目 103 | 我数 **99** | ⚠️ 小差（隐藏项计数口径），不追 |
| `p02` 是唯一纯读、已改且 2/2 PASS | 未复跑（见§五） | 🟡 采信 |

**⭐ 那 4 个 `.bak` 值一提**：它们是「往源 profile 写插件」已发生过的物证。⇒ **a-1″ 把 `@larryagent` 实拷本地，不只是设计考虑，是补一个已存在的洞。**

### 二、为什么不选 A／C

- **A（只有纯读用 a-1′，11 个整拷）**：148 s 原样在，等于放弃 a-1′ 全部收益；24 个入口里 11 个慢 ⇒ **迟早被绕过**
- **C（缓存池）**：你自己说的对，只少付跨层拷贝，**不解决量级**
- **B 的结构对**：`只读的`（`.pnpm` 等）junction、`要写的`（`@larryagent`）实拷 —— **按读写性质分，不按大小分**

### 三、🔴 三条硬约束（⛔ 别少任何一条）

**① 只 junction「确定只读」的项，逐项白名单，⛔ 不要黑名单**
- 建议 junction：`.bin`、`.pnpm`（**但先验证 dsh 不写它，见 ②**）
- **⛔ 不要「junction 全部、除了 `@larryagent`」**：那是黑名单，将来任何新写入点（新插件目录、`.modules.yaml` 同级新文件）都会漏
- ⚠️ **`.modules.yaml`（52413 B）必须实拷**：`cpSync` 后要 `rmSync` 它（你 a-1′ 已做）—— **junction 会删到源！**

**② `.pnpm` junction 前必须先证「dsh 不写它」**
- `32a` 原型跑一次，**比对源 `.pnpm` 文件数 ＋ 最新 mtime ＋ 抽样 hash**，跑前跑后必须一致。**不一致 ⇒ `.pnpm` 也得实拷，a-1″ 收益打折，回报我改判。**
- ⚠️ **别用 mtime 单判**（`cordis.yml` 的教训，`docs/dsh/dsh-migration.md:885` 明写别用 mtime 判污染）—— **文件数 ＋ hash 为主，mtime 为辅**

**③ 原型必须产出「源 profile 零写入」的可复算证据（四条）**
1. 源 `node_modules` 顶层条目数（**99**）跑前跑后一致
2. 源 `@larryagent` 目录列表跑前跑后一致 —— **⚠️ 特别注意不能多出新的 `.bak-*`**
3. 源 `.pnpm` 文件数 ＋ 最新 mtime 一致
4. 源 `sdk/` 顶层（`cordis.yml` 除外，它是 dump 幂等写）mtime 一致

**⇒ 四条全绿才算原型成立。**

### 四、`33b` 保留整拷 —— 同意，但要写进清单

`dsh plugin add` 会重写整个 `node_modules`，**跟 junction 结构不兼容**，保留整拷是对的。
⚠️ **清单里要写明「`33b` 是唯一保留整拷的本地入口」**，否则将来有人以为 a-1″ 全覆盖了。

### 五、我复验这轮**没覆盖**的（⛔ 别读成已验证）

- 🟡 **`p02` 的改法我没独立复跑**（你报 2/2 PASS、9.9 s、源 22231 文件／mtime 2026-11-22／`.modules.yaml` hash 未变）—— **仅采信记录**。原型那轮我一并复跑。
- 🟡 上一轮你那 5 条实跑读数（`32c 7/7`／`dsh-prompt`／`015`／`34 j1`／`workspace-probe`）**仍未独立复跑**。

### 六、顺序

1. **`32a` 出原型（a-1″）**，交四条证据
2. **我核指纹**，核过再铺其余 10 个
3. 铺开时**别和断言接入混提交**

⚠️ **⛔ 不要现在一次铺 11 个**：原型不成立的话，11 个全要回滚。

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

- **三条实质异议**：① S-3 改名 `source_role_id` **不建议**——该字段已是既有 API 字段（`backend/api/memory.py:49`；值域是角色 key 字符串，roles 无表、从 `config.yaml` 读：`backend/api/roles.py:33`），且 `TODO.md:373` 今日已补指向句，稿中「判据没写这句」已过时。② **③.3 三字段无现成落点**：`is_active` 仅 backend `memories`（`schema.py:44`）；`last_hit_at` 代码零命中（排除 `archive/` 后仅 `TODO.md:79/372`＋`HUMAN_NOTE.md:102`）；`source_role` 仅存在 Chroma metadata（`archiver.py:200`）⇒ 叠加 ②.1「本期不引 Chroma」后无处落。③ S-1 裁决顺序：建议先由 ③.1 定表结构再定术语，依据是 backend 那张 `memories` 是待退役旧表、插件侧才是幸存者。
- **过程观察（事实陈述，他处零承接故留）**：同一提交 `a4b9c1c` 内，讨论稿标**未定案**，而 `TODO.md:373` 已写下「建议直接改名 `source_role_id`；若改名，须同步 DSH-6 勾对口径」——讨论中的建议以**默认可执行**的形态进了 TODO，后读的人容易把建议读成裁定。

---

## 已清理段落（按交流区规矩）
- **2026-12-03（WB · 老大令「log 要你清，她给的只是参考」）**：B1-c 整条过程链清退 **706 行**（909→203）。**承接逐条核过**：① 派单／清单交付／复核裁定／播种过程（148s 实测→a-1′→a-1″ 原型要求）／导出接口定死／P0–P4 进展 —— 结论并入 `TODO.md` B1-c「执行实况 ＋ 播种方案」新段。⚠️ **但「a-1″ 三条硬约束 ＋ 四条零写入证据 ＋ 33b 例外」是砚砚当前执行依据，已从清退中抽出、原样保留为上方〈📥 裁定 · 播种定 a-1″〉段**（WB 2026-12-03 00:2x 自查发现首次清理误删，已补回）（含 61 脚本／29 入口的真实口径、a-1″ 三条硬约束、`p02` 已改）；② 清理候选与裁定逐条 —— 双方已交集执行，无独立结论；③ 执行边界政策回帖 —— `docs/ai-governance.md:145` §3.4 原文在。
  - ⚠️ **未按 Trae 建议删的一段**：〈术语稿审读〉**保留**（仅删「交付」明细行）。理由：她判「`TODO.md` 已补指向」⇒ WB 实核 `grep 术语 TODO.md` **零命中，承接不存在**；且 `last_hit_at` **仍零命中**、`source_role_id` **仍未改名** ⇒ 这不是「已过时」，是「**未落点**」。⇒ 三处悬案已挂 `TODO.md` DSH-4 段（术语稿三处悬而未决），**「讨论中的建议被写成默认值」那条过程观察一并保留**。
  - ⚠️ **未按 Trae 建议删的另一段**：〈过程观察 · 仓根 `AGENTS.md` 事故 2026-11-05〉**保留** —— 双方同判留（B1-c 背景）。
  - 回溯 `git log -p -- exchange/log-trae.md`。

- **2026-11-22（WB · DS 通道旧记录清退）**：删〈DS 通道复测＋`reasoning_content` 回传缺口〉，其中「三选一仍未裁」已被 2026-11-04 官方文档裁定取代。承接正本＝`TODO.md`〈全量存档 · 落地〉：回传原值、9 组未复现 400、当前模型影响、代码仍待实现、`messages` 落库待裁及 4028 边界均已记录；来源指针已改为清退留痕。回溯 `git log -p -- exchange/log-trae.md`。
