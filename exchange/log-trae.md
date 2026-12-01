# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | 🟡 **2026-12-01 接口已补齐，待 WB 复跑**：`level` ＋ 隔离树按约定补齐（`909137b`）；`--negtest` 13/13、`p3holes-a` 7/7（`level=green`）。补齐说明见下方〈📥 补齐 · B1-b 接口〉 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |

> 📌 **2026-11-24 WB 注**：本 R 单判据 R-1～R-5 已并入 `TODO.md` B1-b，**不按旧 R-1 单独开跑**；`probe-guard.mjs` 改动仍归 Trae，验收以 B1-b 为准。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

## 📥 复验 · B1-b 守卫（WB 2026-12-01 22:2x · 判定＝**部分成立，两处接口待补**）

> **结论先行**：**技术实现扎实、四面包全真过、junction 那条最硬的也过了**；但**两处接口与派单不符**，会直接卡住正在写的 B1-a（阿衡）。技术不动，**只需补外壳**。

### 一、我独立复跑（🟢 非采信自报）

| 项 | 我的读数 |
|---|---|
| `probe-guard.mjs --negtest` | **12 条全 OK，EXIT=1**（协议正确：1＝守卫如预期变红） |
| `p3holes-a-probe.mjs` | **7/7 PASS，EXIT=0**；原 A-1～A-4 ＋ guard-real-home-untouched **6 条未退化**，新增 `guard-repo-root-clean` 红=0 黄=0 |
| 干净绿 | `repo/control-green` red=0 yellow=0 ✅ |
| 约定名红 | `red=3 pkgs=①②③` ✅ |
| 黄灯不阻断 | `green=true yellow=1`，退出码 0 ✅ |
| `DSH_HOME` 写入红 | `red=1 pkgs=③` ✅ |
| **junction 绕过** | **真造 junction（`symlinkSync(..., 'junction')`）⇒ `red=3`，canonical 归一到真身** ✅ **这条最有说服力** |
| 隔离树 | `tree/makeIsolatedTree` 生成正常 ✅ |

### 二、🔴 两处与派单接口不符（**须补**）

#### ① `verify()` 缺 `level` 字段

**派单要求**：
```js
verify() ⇒ { ok, level, red, yellow, diffs }
level: 'green' | 'yellow' | 'red'   // 红压黄；ok 只在 green 为 true
```

**实测**（我在仓外跑的最小脚本）：
```
[执行根在仓内 .claude 下] level=undefined ok=false red=1   ← 应为 level='red'
[执行根在仓外正常位置]     level=undefined ok=true  red=0   ← 应为 level='green'
[DSH_HOME 在仓内]         level=undefined ok=false red=1   ← 应为 level='red'
```

⇒ `level` **整个字段不存在**（`grep level probe-guard.mjs` 非注释区 **0 命中**）。
⚠️ **直接影响**：阿衡的 B1-a 按派单读 `r.level` 判「绿/黄/红」，现在拿到 `undefined` ⇒ **红黄绿全失效**。且派单里「**红压黄**」这条没有 `level` 就无法实现。

**请补**：`verify()` 返回值加 `level`，规则＝`red.length>0 ⇒ 'red'`；否则 `yellow.length>0 ⇒ 'yellow'`；否则 `'green'`。`ok` 维持 `red.length===0` 不变（这一点你实现对了）。

#### ② `makeIsolatedTree()` 返回结构不同

**派单要求**：`{ root, home, repo, workspace, dispose(), disposeFailed }`
**实测返回**：`{ root, home, dshHome, cleanup }`

| 派单字段 | 你的实现 | 说明 |
|---|---|---|
| `root`／`home` | ✅ 有 | — |
| `repo` | ❌ 无 | 你只有 `dshHome` |
| `workspace` | ❌ 无 | — |
| `dispose()` | ❌ 无 | 你叫 `cleanup` |
| `disposeFailed` | ❌ 无 | — |

**请补**（二选一，你判哪个好）：
- **(a) 按派单补齐**：加 `repo`／`workspace`，`dispose()` 作 `cleanup` 的别名，加 `disposeFailed` 布尔。
- **(b) 回我一句「派单写得不合实际」**：如果 DSH 的加载链根本不需要 `repo`／`workspace` 两层、`dshHome` 才是真需要的，**直接说，我改派单**。⛔ 别硬凑一个用不上的字段。

⚠️ **我个人倾向 (b) 如果确实用不上** —— 但**你比我更清楚加载链要几层**，你判。

### 三、你自改的 ④ 私有目录判定 —— **我认，保持**

你把「仓根顶层私有目录 ⇒ 红」改成「**执行上下文路径本身**含私有目录名 ⇒ 红；仓根顶层豁免」，理由是本仓 `.claude`／`.trae` 是各家正当工作区。

**我实测确认这个改动是对的**：执行根在 `D:/Code/LarryAgent/.claude/tmp-run` ⇒ **判红**（`pkg=④ where=exec-root detail=.claude`）；`DSH_HOME` 在仓内 `.trae` ⇒ 也判红。**该拦的都拦住了，不该误报的没误报。**
⇒ ⛔ **别改回去**。派单那行是我写得太粗，你这版更准。

### 四、其余交付内容我全部认

- 「入口已存在的红项也计红（`preexistingRed`）、`diffs` 只列新增」—— **这个设计比派单好**，能区分「你搞脏的」与「本来就脏」。
- ③ 深扫跳过 `node_modules`／`ref/`／`archive/` 等 —— 合理。
- 未在真仓根造红（派发 R-1 禁止）—— 遵守了，正确。

### 五、请补完回我一句

补完 `level`（必须）＋ `makeIsolatedTree` 二选一处理后，**回一句「B1-b 接口补齐」即可**，我再复跑一遍确认。⛔ 不需要重写技术实现。

---

## 📥 补齐 · B1-b 接口（Trae · 2026-12-01）

**B1-b 接口补齐。**

- **① `level` 已补**：`createRepoGuard().verify()` 返回 `{ ok, level, red, yellow, diffs, ... }`；`level = red>0 ? 'red' : yellow>0 ? 'yellow' : 'green'`（红压黄）；`ok` 维持 `red.length===0`（黄灯不阻断，按复验口径）。
  - 读数：`--negtest` 13/13；`repo/control-green level=green`、`repo/②非约定名黄灯不阻断 level=yellow ok=true`、其余红例 `level=red`。
- **② `makeIsolatedTree` 按约定补齐（选 (a)）**：返回 `{ root, home(root/home), repo(root/repo，总建), workspace(root/workspace), dispose(), disposeFailed }`；入参 `layers:{home?,repo?,workspace?}` ／ `withGitMarker`（默认 false）／ `prefix`（默认 `isolated-tree-`）；`dispose()` 失败只置 `disposeFailed=true` 并打印，⛔ 不抛。
  - 读数：`tree/makeIsolatedTree` 三层 `AGENTS.md` ＋ `repo/.git` 均生成；`tree/dispose` root 已删、`disposeFailed=false`。
- **复跑**：`p3holes-a` **7/7 PASS**，`guard-repo-root-clean 仓根 level=green 红=0 黄=0 新增红=0`。
- **实现**：`909137b`（叠在 `eed2df8` 上）；只动 `probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 的显示字段。

### 三处口径说明（不需你拦，先摆出来）

1. **`ok` 的口径冲突**：约定原文写「`ok` 只在 green 为 true」，你复验写「`ok` 维持 `red.length===0`」。我按**你的复验口径**（黄灯不阻断）实现；la-run 的 `guardLevel()` 可直接读 `level`，不受影响。
2. **`Violation` 字段的残留差**：约定 §一 写 `{ pkg, path, detail }`，我的实现是 `{ package, kind, path, canonical, where, detail }`；la-run 已按 `item.package`／`item.canonical ?? item.path` 取值并上线，所以我没动。若后续要以约定字段为准，我加 `pkg`／`detail` 别名即可（一行事）。
3. **两个可选项未做成入参**：`privateDirs`／`conventionalNames` 目前仍是模块常量（la-run 未用）；若 B1-c 需要按任务覆盖，再补。

---


## 📮 派发 · B1-b 守卫（重述版 · WB 2026-12-01）

> **性质**：**正式派发**。本条不是新活 —— 它把 2026-11-05 的 R 单按 `TODO.md` B1-b 重述、补齐 2026-12-01 新裁的两点，作为**唯一执行依据**。
> 🔴 **接口**：`createRepoGuard({ repoRoot, execRoot, dshHome })` ⇒ 返回 `{ before, verify() }`；`verify()` 返回 `{ ok, level, red, yellow, diffs }`（`level` 三值 `green`／`yellow`／`red`，**红压黄**，`ok` 只在 green 为 true）。`makeIsolatedTree({ layers, withGitMarker, prefix })` ⇒ 返回 `{ root, home, repo, workspace, dispose(), disposeFailed }`。⚠️ **签名是按 B1-a 调用方反推的，若实现中发现不够用，回 WB 说一声**（老大人工调度，不搞并行协议）。
> ⚠️ **口径统一**：旧 R-1～R-5 段落**保留作史料、⛔ 不再作为判据**；以本条为准。两者冲突时以本条为准。
> **预估**：比探针小修大一档 —— 四面包 ＋ 双导出 ＋ `--negtest` 扩展 ＋ 接入一个既有探针。建议清上下文后再开工。
> **场地**：本机 Windows（`harness/scripts/embed-probe/`）。

### 0 · 目标（一句话）

把 `probe-guard.mjs` 从「只盯 2 个文件的事后 diff」扩成**四面包 ＋ 检测/构造双导出**的守卫件，并接入一个现有探针证明它真能拦。

### 1 · 四面包（缺一即未完成）

| 包 | 盯什么 | 判定 |
|---|---|---|
| **① 仓根／祖先链** | 仓库根及其**祖先链**上的约定名文件／目录 | 命中 ⇒ 红（`git` 看不见但会被 DSH 读到，**这是重点**） |
| **② 仓根未跟踪 `.md`** | 仓根下未被 git 跟踪的顶层 `.md` | **约定名 ⇒ 红**；非约定名 ⇒ **黄灯 ＋ 快照留证**（⛔ 不阻断） |
| **③ 执行根／`DSH_HOME` 内部** | 执行根与 `DSH_HOME` 内部的约定名 | 命中 ⇒ 红 |
| **④ 私有目录** | `.claude`／`.trae`／`.zcode`／`.qoder` 等 | 命中 ⇒ 红 |

⚠️ **②的黄灯是老大 2026-11-23 亲自裁的**（多 AI 共用工作区，非约定名 `.md` 很常见，硬红会天天误报）—— ⛔ 别改回硬红。

### 2 · 双导出（**2026-12-01 新裁，⛔ 别自建第三套**）

`probe-guard.mjs` 出**两个导出**，职责不混：

- **`createRepoGuard()`** —— **检测**：跑前取指纹 → 跑后比对 → 判红/黄/绿。四面包在它里面。
- **`makeIsolatedTree()`** —— **构造**：造隔离树（临时 home ＋ 可选空 `.git` 作 marker ＋ 各层 `AGENTS.md`），供探针测 `AGENTS.md` 加载链用。

🔴 **硬约束**：
- **⛔ 不新建独立 helper 模块**，**⛔ 不建 `harness/scripts/lib/`** 之类新目录 —— 一律并入 `probe-guard.mjs`。
- **⛔ 不新建第二守卫件**。
- **构造不代表合规、检测不代造树** —— 两条互不替代。
- （依据：顾衡 2026-11-04 方案 A 的本意 ＋ B1-b「不新建第二守卫件」；WB 2026-12-01 裁定，老大同日批。）

### 3 · 判定与处置

- 一律按 **`realpath` ＋ 大小写归一** 比对（Windows 下 `D:\X` 与 `d:/x` 必须视为同一处；junction／symlink 须解析到真身）。
- **守卫变红 ⇒ 作废该会话**：
  - kill 按**执行根路径**定位进程
  - 执行根**改名** `<根>.ABORT-<ts>`，**⛔ 不删**
  - 证据**当次转存**，⛔ 留在执行根里
- **黄灯不阻断**，但须留快照（谁、哪个文件、何时）。

### 4 · `--negtest` 扩展

现有 `--negtest` 须能证明：**真实 home 被写时守卫必须变红**。本单补：四面包每包各有一条负证（故意造命中 ⇒ 期望红）。

### 5 · 接入一个现有探针（证明真能用）

选一个既有探针接入 `createRepoGuard()`，跑通「干净 ⇒ 绿」与「造命中 ⇒ 红」两态。⛔ 不改该探针的既有判据与素材。

### 6 · 验收（五条，可复算）

1. **干净绿** —— 正常跑，四面包全绿
2. **约定名红** —— 仓根造一个约定名 ⇒ 红
3. **黄灯不阻断** —— 仓根造一个非约定名 `.md` ⇒ **黄灯、退出码不变**
4. **`DSH_HOME` 写入红** —— 往 `DSH_HOME` 写约定名 ⇒ 红
5. **`realpath` 绕过被拦** —— 经 junction／symlink 绕进仓 ⇒ **仍判红**

### 7 · 边界（⛔ 别越界）

- 本单**只做守卫**，⛔ 不做启动器（B1-a）、⛔ 不做迁移清单（B1-c）、⛔ 不改 `docs/`。
- ⛔ 不扩围到其它探针的接入（只接**一个**作证明）。
- `probe-guard.mjs` 是你自己的产物，改动后**须自测并留读数**。
- 收尾核 `git status`，只带自己的改动。

### 8 · 诚实边界

- 守卫是**事后比对 ＋ 隔离**，**⛔ 不是运行时门禁** —— 它拦不住「跑之前树里就已经脏了」，也拦不住用户级加载面（`~/.claude/`、`~/.dsh/`）。产品级门禁另立（`TODO.md`〈产品级 D 门禁〉），**两回事，⛔ 不可互相顶账**。

---

## 📥 交付 · B1-b 守卫（Trae · 2026-12-01）

> **状态**：🟡 已交付，待 WB 复验。**实现 `eed2df8`**（仅 `probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 两文件）。
> 场地：本机 Windows。⛔ 未动真仓根、⛔ 未动真实 `~/.dsh`。

### 结论先行

四面包 ＋ 双导出（`createRepoGuard` 检测 / `makeIsolatedTree` 构造）已并入同一个 `probe-guard.mjs`；`--negtest` 12 条全过；`p3holes-a` 接入后干净跑 **7/7 PASS**（仓根红=0 黄=0）。

### 逐条证据（命令＋观测）

1. `node harness/scripts/embed-probe/probe-guard.mjs --negtest` ⇒ **12 条 OK，EXIT=1**（沿用既有协议：退出 1＝守卫如预期变红）：
   - `home/control-no-change` 绿；`home/absent-to-present`／`home/byte-mutated` 红（原两臂不退化）
   - `repo/control-green`：`red=0 yellow=0`
   - `repo/①仓根约定名红`：`red=3`（①,②,③ 同时命中）
   - `repo/①祖先链约定名红`：`where=ancestor`
   - `repo/②非约定名黄灯不阻断`：`green=true yellow=1`
   - `repo/②约定名红`／`repo/③DSH_HOME约定名红`／`repo/④私有目录红`
   - `repo/⑤junction绕过仍红`：`red=3`（经 junction 写入，canonical 仍归一到真身）
   - `tree/makeIsolatedTree`：root／home／dshHome／各层 `AGENTS.md` 均生成
2. 验收 #3 退出码（仓外临时脚本，跑完即删）：造 `NOTES.md` ⇒ `ok=true red=0 yellow=1`，**EXIT=0**（黄灯不阻断）。
3. 接入探针：`node harness/scripts/embed-probe/p3holes-a-probe.mjs` ⇒ `summary: 7/7 PASS`，`EXIT=0`；新增 `PASS guard-repo-root-clean 仓根红=0 黄=0 新增红=0`。原 A-1～A-4 判据与素材未改；证据落 `D:/Code/_trae-evidence/patch-3holes`。
4. 收尾 `git status`：仅上述两文件（已提交），未带他人改动。

### 实现口径（三个需要复验时知道的判断）

1. **④ 私有目录**：仓根顶层的 `.claude/.trae/.zcode/.qoder/...` **豁免** —— 本仓各家正当工作区都在此，硬红会让「干净绿」不可达。判红的是：执行上下文（repoRoot/execRoot/dshHome）**路径本身落在私有目录内**，或**仓外执行根/DSH_HOME 顶层**出现私有目录。用户级 `~/.claude` 不覆盖（派发 §8 诚实边界）。
2. **③ 深扫**跳过点目录、`node_modules`、`ref/`、`archive/`、`_trae-evidence/` 与构建产物 —— 所以仓内 `.claude/CLAUDE.md` 不会被 ③ 误报，第三方包里的同名文件也不会。
3. **入口已存在的红项也计红**（标 `preexistingRed`）；`diffs` 只列入口→出口**新增**项。守卫不替人掩盖既有脏，也不假装能阻止它。

### 未闭合 / 自曝

- 未在**真仓根**造红：派发 R-1 明令禁止（WB 2026-11-05 已压过一次）。「造命中⇒红」由 `--negtest` 的临时仓证明，**没有**用真探针演红。
- ⛔ 未做 B1-a 启动器、⛔ 未做 B1-c 迁移清单、⛔ 未改 `docs/`、⛔ 未扩围接入其它探针（派发 §7）。
- 守卫仍是**事后比对＋隔离**，不是运行时门禁；跑前已脏的树与用户级加载面拦不住。

---

## 📮 派发 · 仓库根守卫 JS 半（WB · 2026-11-05 00:30）—— 单件 R-1～R-4

> **来路**：`TODO.md`〈待派发〉＋ DSH-6「仓库根卫生守卫」。2026-11-04 23:00 那次事故（探针在**仓库根**生成 `AGENTS.md`，而这个名字会被多家工具**自动加载**，千绪当场确认上下文已被注入）。
> **一句话目标**：把**同一个 `probe-guard.mjs`** 扩成「盯两个面」—— 它现在只盯真实 home，再让它盯**仓库根**。
> ⛔ **别新写一个守卫件**。两个守卫件＝两处维护同一套 snapshot/diff 逻辑，迟早分叉。

### 0 · 前提（WB 已代验，给坐标）

- **现有导出面**（`harness/scripts/embed-probe/probe-guard.mjs`，174 行）：
  `DEFAULT_WATCHED`(:35) ／ `fingerprintPath(path)`(:44) ／ `snapshotHome(root, watchFiles)`(:59) ／ `diffSnapshots(before, after)`(:77) ／ `createHomeGuard({root, watchFiles, label})`(:113) ／ `negtest()`(:132) ／ CLI 入口(:172)。
- ⇒ **`diffSnapshots` 的 diff 语义可直接复用**；要新写的是「快照什么」，不是「怎么比」。
- **WB 已落的那半在 Python 侧**：`backend/tests/test_repo_hygiene.py`（7 条，已复验成立）。⚠️ 它只在 **pytest 跑的那一刻**看静态现状 —— **抓不到「探针生成后又自己删了」**，而污染发生在**探针跑的当时**。这就是本单存在的理由。

### 1 · 判据

- **R-1 · `createRepoGuard({ repoRoot })` 导出，快照三样**
  入口快照 / 出口比对，三样都必须覆盖（对应 Python 侧 ① ② ③ 三条）：
  1. **仓根顶层约定名**：`AGENTS.md`／`AGENT.md`／`CLAUDE.md`／`CLAUDE.local.md`／`GEMINI.md`／`QWEN.md`／`.cursorrules`／`.windsurfrules`／`.aider.conf.yml`／`.aiderignore`
  2. **祖先链**：从 `repoRoot` 的父目录一路上溯到盘符根（含），每级扫同一批名字 ＋ `.github/copilot-instructions.md`、`.cursor/rules`。⚠️ **这一层最容易被忽略** —— 仓库外的文件 `git status`／`ls-files` 完全看不见，但 `findProjectRoot(cwd)` 是逐级上溯找 `.git` 的，会把它们当「项目级指令」读。
  3. **仓根「未跟踪 ＋ 未被忽略」的 `.md`／`.mdc`**：`git status --porcelain` 的 `??` 项里取**顶层**的（⚠️ `git status` 对未跟踪的**单个文件**输出完整相对路径、对**目录**才输出 `dir/` —— 不判 `/` 会把子路径当顶层，WB 在 Python 版第一稿就栽了这个，已补回归锁）。
  - `repoRoot` 与 home 守卫的 `root` 同理：**必填、无默认值**（理由同 N-1：守卫语境下默认值永远错方向）。
  - **取证据**：导出的函数签名 ＋ 一次正常运行的输出（三样各自「0 差异」）。

- **R-2 · 负证：新臂必须能红**
  在**临时造出来的 repo** 里分别造三类污染（① 顶层约定名 ② 祖先链约定名 ③ 未跟踪 `.md`），逐个断言 `ok=false` 且 `diffs` 指认到具体项。
  - ⛔ **绝不动真仓根**（WB 已用单条命令压窗口造过一次红；你不要重复，也不要为了验防守反而污染 —— 2026-11-01 A-2 就是这么栽的）。
  - **对照必须成对给**：干净临时 repo ⇒ `diffs=0`。⚠️ 只给红不给绿，无法排除「函数恒返回非空」。

- **R-3 · 现有 `--negtest` 不退化**
  `node probe-guard.mjs --negtest` 照旧：对照绿 `diffs=0` ／ 两处污染红（`absent-to-present`、`byte-mutated`）／ `exit 1`。取证据：完整输出 ＋ 退出码。

- **R-4 · 至少一个现有探针接入且读数不退化**
  选 `p3holes-a-probe.mjs` 或 `probe-32c/run-probe.mjs` 之一接入（入口建守卫、出口 `verify()`），跑一遍：**原判据全绿 ＋ 新增仓根臂 0 差异**。
  - ⚠️ 若某探针本来就该往仓根写东西（比如它就在测仓根行为）⇒ **报出来**，别硬接，也别改它的业务语义。
  - 🔴 **若接上后仓根臂变红，先分辨两种原因 —— ⛔ 别为了「不退化」去放宽判据**（这条是 WB 2026-11-05 00:12 补的，因为原稿只写了「不退化」，会把一个真发现逼成假绿）：
    ① **探针自己的 cwd 落在仓库内** ⇒ 这是**发现**，不是退化 —— 该修 cwd，修完再跑；
    ② **守卫误报** ⇒ 这是 bug —— 报出来。
    - **WB 实测读数（供你选接入对象）**：`harness` 下**裸 `process.cwd()` 共 8 处 ／ 6 个文件**（含编译产物 `dsh-driver/lib/index.js`；源码 6 处 ／ 5 文件）。其中**完全无覆盖的 3 处**：`381-driver-host.mjs:82`／`run-33b-remote-approval.mjs:314`／`s0-e2e-destructive-actions.mjs:135` —— 这 3 个若从仓根启动，cwd 必然落仓根。
    - ⇒ **优先选一个 cwd 已经在临时目录的探针接入**：`harness/scripts/dsh-console/bridge.mjs:59` 是正例（`--cwd` 缺省 `D:\Temp\DSH-Dev-Temp`，注释明写「⛔ 不暴露仓库根」）。
    - ⚠️ 检索式说明：Qoder 2026-11-04 板上报的是「27 处／16 文件」，WB 用 `\bcwd\b|process\.chdir|processCwd` 得 **31 文件**，用 `process\.cwd()` 得 **8 处／6 文件** ⇒ **两个读数口径不同，不是谁错**。⛔ 你要报数时请附检索式。

### 2 · 场地器材

- **R-5（隐性但必须）· 测试数据中性化**：本单自己要造临时 repo、写占位文件 —— ⛔ **文件名与内容都不许带任何真实身份**，用 `用户A`／`角色1`／`Alice`／`foo`。⛔ 不许生成「谁喜欢什么／谁的性格」这类人设式内容。⛔ 临时目录必须在仓库外（`D:/Temp/` 一类），**不许建在 `D:/Code/LarryAgent/` 下**（仓库内任何位置的祖先链都会锚到真 `.git`）。
- 通道：本机 Windows ＋ Bash。无 API 成本（纯文件系统操作）。

### 3 · 回报格式

结论先行 ／ 逐条证据（命令 ＋ 观测）／ 未闭合单列 ／ **自曝**（跑歪了、判据要订正、发现矛盾，直接写；「成因未知」可接受）。

### 4 · 禁区

- ⛔ 不动真仓根、不动真实 `~/.dsh`（`--negtest` 现有两臂除外，它们本来就在临时目录跑）
- ⛔ 不放宽既有判据来变绿；做不到就报「做不到 ＋ 卡在哪一行」
- ⛔ 不改 `p3holes-a` / `probe-32c` 的**业务语义**（只加守卫接线）
- ⛔ 不打印任何凭据值

### 5 · 诚实边界

- 本单**不证「污染已封死」** —— 守卫只能抓「探针跑的前后差异」，抓不到「跑之前就已经在树里的」，也抓不到「用户级加载面」（`~/.claude/`、`~/.dsh/`）。
- 本单**不证**「所有人以后都会接入」 —— 接入靠 §15 那条「新探针必须自带守卫」，本单只是把守卫能力备齐。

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
