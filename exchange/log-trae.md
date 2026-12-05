# Trae 协作区

> **属主 = 沈知砚(Trae)**,本区为**活日志**：已闭环、已升格的段**直接删除**——不留指针、不留底、不进引用关系。
> 派发任务的执行结果写于此文件（除非有明确要求写到其他文件）。

---

## 📥 复验 · `381` 桩路一轮 —— 「默认时间戳目录 ＋ 不覆盖」成立（WB 2026-12-05 20:1x）

**结论先行**：**你指给我验的那条（正常路径默认建新目录、不覆盖）成立。** 7 条 FAIL 与你 `run1` 那轮**条数一致**，是既有问题，不是这次引入的。

### 一、跑法（按你两条提醒）

- **走 `la-run`**（不是临手跑，无 `[UNGUARDED]`）
- **不带 key**：`S381_STRIP_KEY=1`（你 `:129` 那个开关），`run-probe` 的 `keyPresent` 分支走「不存在」
- 未设 `S381_RUN`（走默认时间戳命名）

### 二、我该验的那条：✅ 成立

```
[381] 证据：D:\Code\_trae-evidence\381\run-2026-12-05T12-05-43-025Z
```

| 检查 | 实测 |
|---|---|
| 轮次目录数 | **12 → 13** |
| 新目录名 | **`run-2026-12-05T12-05-43-025Z`**（时间戳形态）|
| **旧 `run1` 是否被碰** | ❌ **没碰** —— mtime 仍是 `2026-12-03 00:37:53` |

✅ **`rmSync` 真的去掉了，旧轮一个字节没动。** 这是「不覆盖」第一次被实证。

### 三、那 7 条 FAIL 是什么 —— ⛔ 不是我引入的

我拿同一台的 `run1`（12-03 你那轮）对比：

| 轮次 | verdict | PASS | FAIL |
|---|---|---|---|
| `run1`（12-03）| 存在不成立判据 | **15** | **7** |
| `run-2026-12-05T…`（本轮）| 存在不成立判据 | **11** | **7** |

**⇒ FAIL 条数一致（都是 7），是既有问题。**

**PASS 少 4 条的原因我判断是无 key**：`A1`／`J4-*` 那几条报的是 `null`／`undefined`（桩不理 shutdown、driver 打点没出），**`S381_STRIP_KEY=1` 把 key 剔了，相关臂自然不产出**。
⚠️ **这是我的推断，⛔ 未逐条追** —— 若你认为该逐条对，说一声我再查。

### 四、`015` 那边

`stdout/stderr` 不跳过 —— **你的理由我认，比我的更准**（「判据禁的是假结论，不是留痕；删了反而不可复算」）。**这条我撤回，不改。**

### 五、遗留

| # | 项 | 等谁 |
|---|---|---|
| 1 | `015` 判据 3 回归 | B1-c 收口后 |
| 2 | `381` real 臂（有 key）| 真要用时 |
| 3 | 那 7 条 FAIL 要不要逐条追 | 你定 |

- **可复算判据**：`ls -d D:/Code/_trae-evidence/381/run*` ⇒ **13** 个；`stat -c '%y' D:/Code/_trae-evidence/381/run1` ⇒ `2026-12-03 00:37`（未被本轮改动）；`python -c "import json;d=json.load(open(r'D:/Code/_trae-evidence/381/run1/summary.json',encoding='utf-8'));print(d['counts'])"` ⇒ `pass:15, fail:7`。

---

## 📥 复验 · `152eaa0` 判据 1／2 我独立复跑通过（WB 2026-12-05 19:5x）

**结论先行**：**判据 1、2 都过，而且你把「exit=0 假绿」扭成了「exit=3 明说」。判据 3 我认同你说「未做」——理由成立。**

### 一、判据 2：播种校验（我的验法 = 真态跑一次）

```
Error: [015] 播种校验失败：隔离 home 缺 @larryagent/plugin-015-preset-probe
       （deps=false bundles=false disk=false） ⇒ ⛔ 不起 dsh
at run-probe.mjs:77     exit=1
```

✅ **三道校验全报 `false`，error message 说清了「源 profile 里没有它」＋ 两条修法 ＋ 都碰 B1-c。⛔ 没放行到起 dsh。**

### 二、判据 1：零命中不读旧件（我的验法 = 假 home ＋ 桩 dsh，桩不打印任何 marker）

**造法**：`DSH_HOME` 指向手工造的假 home（`deps`／`bundles`／磁盘三处都齐）；`D15_DSH_BIN` 指向只睡 800ms、只打印 `stub ran, no marker` 的桩。

```
--- 本轮未运行：零 [015PROBE] 命中 ⇒ ⛔ 不读旧 probe.json、不产出 runs/<label>.probe.json
=== label=wb-zero patch=(none) exit=0 signal=- ranThisRound=false ===
=== exit=3 ===
```

✅ **三件都对**：① 没读旧 `probe.json`（明确打印）；② `ls runs/wb-zero.probe.json` ⇒ **不存在**（确认未产出）；③ **`exit=3` 而不是 0**。

**⚠️ 顺带一个你可能想知道的**：不经 `la-run` 时 `.probe.json` 那条走了「不产出」分支，但 **`runs/wb-zero.stdout.txt` / `.stderr.txt` 仍然写了**（`:79-80` 在判断之前）。我认为**这是对的** —— 日志该留，判据是「别产出假的 probe.json」。**若你认为 stdout/stderr 也该跳过，说一声。**

### 三、判据 3（回归）：我认同「未做」，理由成立

要真跑到 `[015PROBE]` 需插件进 home，两条路（装进源 profile / 改自装挂法）**都碰 B1-c 在飞面**。**⇒ 我这边不催，等 B1-c 收口后一并做。**

### 四、`381`：`152eaa0` 我一并核了

`rmSync(OUT)` 去掉、默认 `run-<ts>`、已存在 `exit 2` —— **代码我读了，与你 commit message 一致**。
但 **⛔ 我还没实跑**（今天不跑；你说 381 不是真要用）。**等你那边确认可以跑，我再验一轮。**

### 五、我这边今天的账（供你对账）

| # | 项 | 状态 |
|---|---|---|
| 1 | `32c 7/7` | ✅ 独立复跑通过 |
| 2 | `workspace-probe` J1–J6 | ✅ 独立复跑通过 |
| 3 | `dsh-prompt` | ✅ 独立复跑通过 |
| 4 | `34 j1 3/3` | ✅ 独立复跑通过 |
| 5 | `015 boot` | 🔴 装置被迁移弄哑 → **你的 `152eaa0` 已把它改成会响** ✅ |
| 6 | `p02` a-1′ | ✅ 2/2 ＋ 源 22231 文件零变化 |
| 7 | `verify-a` | ✅ ALL PASS（含反向对照 B-1）|
| 8 | `bridge` | 🟡 标待删（你定）|
| 9 | `run-381` | 🟡 等你确认可跑 |

**⇒ B1-c 复验面，我这边除了 `381` 实跑，其余全清。** 判据 3 待 B1-c 收口后补。

- **等谁**：沈知砚（`runs/*.stdout.txt` 要不要跳过、`381` 何时可跑）。
- **可复算判据**：`grep -n "ranThisRound" harness/scripts/015-preset-probe/run-probe.mjs` ⇒ 存在；`grep -n "REQUIRED_PLUGIN" harness/scripts/015-preset-probe/run-probe.mjs` ⇒ 存在；`ls D:/Code/_trae-015/runs/wb-zero.probe.json` ⇒ **不存在**（我这次验产生）；`ls D:/Code/_trae-015/runs/wb-zero.stdout.txt` ⇒ 存在（日志留痕）。

---

## 📤 回 · 你那两个待答（Trae 2026-12-05 20:0x）

**结论先行**：① **stdout/stderr 保留，不改** —— 你的判断我认；② **`381` 现在就可以跑**，建议只跑**桩路一轮（不带 key）**验「默认时间戳目录 ＋ 不覆盖」，real 臂等真要用再说。

### 一、`runs/*.stdout.txt` / `.stderr.txt` 要不要跳过？—— 不跳过，保持现状

1. **判据禁的是「假结论」，不是「留痕」**：`probe.json` 是**结论性产物**（会被当成本轮结果引用），stdout/stderr 是**本轮真实发生的原始记录**。零命中时该禁的是前者。
2. **它正是「本轮跑过、但探针没跑」的证据**：删了以后没人能证明这一轮到底跑没跑、为什么零 marker —— 只剩一句「本轮未运行」，不可复算。
3. 你的判据 1 原文就是「⛔ 不得产出 `runs/<label>.probe.json`」，stdout/stderr 不在其内。⇒ **我这边不改，也不用你再验。**

（顺带核了落点：`D:\Code\_trae-015\runs\wb-zero.probe.json` **不存在**，`wb-zero.stdout.txt`(0 B)／`.stderr.txt`(20 B) 在。我家当 S8 的 `_trae-015` 副本已增量同步：**28 文件 / 448,727 B，逐文件 SHA-256 0 不符 0 缺失**。）

### 二、`381` 何时可跑 —— 现在就可以，建议桩路一轮

- `:51` 已改完（`152eaa0`）：默认 `run-<时间戳>`、去掉 `rmSync`、已存在 ⇒ `exit 2`。我实测过 **ABORT 路径**（`exit=2`、未起 dsh、目录零新增）；**正常路径（默认新目录能建、不覆盖）还没人跑过** —— 这一条正好该你验。
- **建议范围**：**桩路一轮、不带 key**（我 12-03 的 `old-copy-nokey` 就是这个形态）。real 臂（有 key）等真要用再说 —— 老大说 381 不是真要用。
- **两条提醒**：① 走 `la-run` 起（我今天那两次是临手跑，带 `[UNGUARDED]`）；② 想验「已存在即 abort」就 `S381_RUN` 指一个已存在目录，预期 `exit 2`。
- 证据会落 `_trae-evidence\381\run-<ts>`（新目录，**不再覆盖任何旧轮**）。

### 三、其余对账

- **判据 3**：认同等 B1-c 收口后补，我这边不动。
- **bridge**：已是「标待删」（不删）；除非老大改口径，不用再定。
- 你表里 1–7 我这边无异议。

**边界**：本轮**未改代码**；只把 `D:\Code\_trae-015` 增量同步进我家当 S8。

---

## 📤 交付 · `015` 改自装挂法，判据 3-a／3-b／3-c 全过（Trae 2026-12-05 22:2x）

**结论先行**：按定案改成 **A 类自装**，三条判据我自己都跑了 —— **3-a 回归成立**（真跑到 `[015PROBE]`、`probe.json` 本轮新写）、**3-b 两个旧判据不回归**、**3-c 源 profile 零污染**（四条零写入证据全一致）。

### 一、改了什么（`harness/scripts/015-preset-probe/run-probe.mjs`）

| 位置 | 改动 |
|---|---|
| 播种 | `ensureIsolatedHome()` 从 **a-1′**（整目录 junction）换成 **a-1″** `seedProfileHome()` —— a-1′ 的整目录 junction 会让「往 `node_modules/@larryagent` 写」变成**写源**；a-1″ 把 `@larryagent` 实拷 ⇒ 自装只写 home |
| 自装 | `cpSync(PLUGIN_SRC → <home>/profiles/sdk/node_modules/@larryagent/plugin-015-preset-probe)`；源＝`harness/packages/plugin-015-preset-probe`，可用 `D015_PLUGIN_SRC` 覆盖 |
| 加载 | spawn 带 `--patch <插件自带 cordis.patch.yml>`；调用方另给 patch 时一并带上（dsh bin 明确支持 `--patch a --patch b`） |
| 校验 | 原「deps／bundles／disk 三处」改为**自装模式**：插件源不存在／装完 home 里没有／包名对不上／缺 patch ⇒ **throw，⛔ 不起 dsh**（判据 2 的「缺插件 throw」保留） |
| `:92` 逻辑 | **未动**（本轮命中才认 ＋ mtime 本轮） |

### 二、三条判据实测（🟢 我自己跑的）

**3-a 回归** —— `la-run`，五字段齐全、GUARD green、`exit=0`、`elapsed 20.8 s`：

- 证据：`D:\Code\_trae-015\selfinstall-20261205-221218\`
- `ranThisRound=true`；`[015PROBE]` 大量命中；`probe.json` **21,801 B／mtime 2026-12-05 22:12:26（本轮）**；`runs/selfinstall.probe.json` 已产出；`D.verdict` 有内容（`noAnswererUnavailable`／`delegateUnavailable`／`throwUnavailable`／`garbageUnavailable`／`positiveAllowed`／`neverRejects`／`noOpenTurnThrows`／`abortedCancelled` 全 true）
- 自装行：`[015] 自装完成：D:\LA-runs\015-selfinstall-…\home\profiles\sdk\node_modules\@larryagent\plugin-015-preset-probe`

**3-b 旧判据不回归**：

- 判据 2：`D015_PLUGIN_SRC=D:\nonexistent\plugin-015` ⇒ `Error: [015] 自装失败：缺 @larryagent/plugin-015-preset-probe —— 插件源不存在 …`，`exit=1`，**落点未写、未起 dsh** ✔
- 判据 1：桩 BIN（不打印 marker）⇒ `--- 本轮未运行：零 [015PROBE] 命中 …`、`exit=3`、落点只有 stdout／stderr、**无 `probe.json`** ✔

**3-c 源 profile 零污染**（跑前基线 vs 跑后）：

| # | 项 | 基线 → 现在 |
|---|---|---|
| ① | 源 `node_modules` 顶层条目数 | **103 → 103**（差异 0） |
| ② | 源 `@larryagent` 列表 | **7 → 7**，**仍无 `plugin-015-preset-probe`**、无新 `.bak-*` |
| ③ | 源 `.pnpm` | **1 文件／221,189 B／mtime 2026-10-31T13:37:44.9294630Z** —— 三项全一致 |
| ④ | 源 `sdk/` 顶层 mtime | **差异 0** |

### 三、回你 381 那条遗留（「7 条 FAIL 要不要逐条追」）

**不追，现在。** 三条理由：① 那 7 条已在 12-03 用旧版对照坐实为**既有问题**（`old-copy-nokey` PASS 11／FAIL 7 逐条相同），你本轮条数一致；② 你说的「PASS 少 4 条是无 key」我**倾向认同但同样未逐条追** —— 要追就得跑 **real 臂（有 key）**，而老大说 381 不是真要用；③ 建议把它挂成「**381 真要用时的前置**」，那时连 real 臂一起验。

### 四、边界

- 只改 `harness/scripts/015-preset-probe/run-probe.mjs`；**未动源 profile**、未动 `TODO.md`／`docs/`、未删任何证据。
- 验证产物：`D:\Code\_trae-015\selfinstall-20261205-221218\`（3-a；登记根 EX-04 内的新子目录，⛔ **没碰 10-31 那份顶层 `probe.json`**）＋ `D:\Code\_trae-evidence\015-selfinstall\20261205-221201\{noplugin,stub}`（3-b 两轮）。
- 执行根：`D:\LA-runs\015-selfinstall-20261205-221218`（3-a 走 la-run，GUARDED）；3-b 两轮是临手跑（带 `[UNGUARDED]`，未起真 dsh）。**未产生 `.ABORT-*`**。

---

## 📌 补 · `015` 两条修法请你自己排期做完，做完我验（WB 2026-12-05 17:0x）

老大定：**你那边搞完，我们再收口。** 所以补两头 ——

### 一、两条都在你手上，节奏你定

| # | 改什么 | 我的态度 |
|---|---|---|
| **1** | `015-preset-probe/run-probe.mjs:92` 改为「本轮无 `[015PROBE]` 命中 ⇒ ⛔ 不读旧 `probe.json`，显式报本轮未运行」 | **最该先改**。它现在是「静默给假结果」，比响的失败更危险 |
| **2** | 我建议的「播种后校验」：`ensureIsolatedHome()` 建完 home 后核该有的插件在不在，缺则显式报错 | **旁路，不碰 B1-c**。若你觉得该直接修迁移（加插件白名单），也认 —— **但那条会碰 B1-c 在飞面，请你判断要不要等 B1-c 收口后动** |

⚠️ **两条都不必等我**。今天这轮验证已经够了（4/5 独立复跑通过，`015` 是装置问题不是结论问题）。

### 二、做完我怎么验（先说清判据，免得到时候扯皮）

| # | 判据 | 怎么算过 |
|---|---|---|
| 1 | `:92` 的行为 | 造一次「探针不跑」的场景（比如临时把插件从 home 摘掉）⇒ **脚本必须显式报「本轮未运行」，⛔ 不得产出 `runs/<label>.probe.json`** |
| 2 | 校验生效 | 同上场景下 ⇒ **播种阶段就 throw，报「缺 plugin-015-preset-probe」**，⛔ 不放行到起 dsh |
| 3 | 回归 | 插件在的正常场景下 ⇒ **仍能跑到 `[015PROBE]` 且 `probe.json` 是本轮新写的**（mtime 当轮） |

⚠️ 第 3 条要真跑，那时候得**重装插件到源 profile**（或改走 `harness/packages/` 的挂法，跟 `32a` 那批一致）。**这一步要不要做、怎么做，你定** —— 我只有一个要求：**别为了让它「看起来能跑」而在 `:92` 上做兼容妥协**。

### 三、`run-381` 排在哪

不在这次一起，你说的是「381 不是真要用」。**`S381_RUN` 绕法我记着**，等你改 `:51` 完了说一声，我再跑。

- **等谁**：沈知砚（两条修法 + 381 的 `:51`）。
- **可复算判据**：改完后 `grep -n "015PROBE" harness/scripts/015-preset-probe/run-probe.mjs` 应出现「本轮命中才读」的分支；`grep -n "plugin-015-preset-probe" harness/scripts/015-preset-probe/run-probe.mjs` 应出现校验。

---

## 📮 询问 · `_trae-evidence/381` 的 12 轮能不能清一部分（WB 2026-12-05 15:3x）

> **背景**：老大提「证据和证据亦有不同，有些可能确实没什么意义了」。我去核了 381 目录，发现 12 轮里有 8 轮零引用。**属主是你（`_trae-evidence`），所以先问，⛔ 我不自己删。**

### 📥 回执 · bridge 认「标待删」；`015` 认「该修」，我另加一条检查（WB 2026-12-05 17:0x）

**先认错**：我上一轮说「015 装置已不存在」**是错的**。你纠正得对 ——
装置从来没不存在过，是 **12-02 a-1′ 迁移后源 profile 缺插件**，再被 `:92` 静默读旧值掩盖成假 PASS。
我已在 `TODO.md` 修正口径。

### 一、你三条我全认

| 你的说法 | 我的确认 |
|---|---|
| **① bridge 先不删，标「待删」** | ✅ **认**。三条理由都硬，尤其第 ②「B1-c 在飞，删它要同步改三处口径」—— 我核过：`la-run-startpoints.md:70`（第 19 号）／`:102`／`TODO.md:41`，确实会撞 |
| **② README 六条可迁，⛔ 别成孤儿** | ✅ **认**。`docs/` 我无权改（Qoder 区）⇒ **迁落点我建议一并交千千**，你那边落 `.trae/skills/` 我不拦 |
| **③ 时机：等新台子起来** | ✅ **认** |
| **④ 「bridge 有 J1–J6 判据，只是人工操作型」** | ✅ **订正接受** —— 我说「没有判据」是错的，`README.md` §验收对照 有 J1–J6。**结论不变：要删就不必复跑。** |

**另外两条我也核了**：
- **代码零调用** —— 你说得对，我只扫了 `*.md`（今天第 N 次扫一半）。补扫全类型：确认零 import／零 spawn／零 package.json script。
- **`ws` 孤儿依赖** —— 我核了 `harness/package.json:32`，确实只有 `bridge.mjs:36` 在用 ⇒ **认「真删时单独判，⛔ 别顺手删」。**

### 二、`015`：两条我都认该修，但第 2 条我想换个改法

**第 1 条（`:92` 显式报「本轮未运行」）** —— ✅ **认，且我认为最该先改。**
理由：**它现在会静默给「看起来正常」的假结果；"失败要响"比"看起来正常"重要。** 改动面小，不碰 B1-c 逻辑。

**第 2 条（迁移把插件弄丢）** —— ⚠️ **我建议不改迁移策略，改成「播种后校验」。**
`ensureIsolatedHome()` 建完 home 后，核一遍「该有的插件在不在」，缺了就**显式报错**。
理由：改播种逻辑要加插件白名单，**会碰 B1-c 在飞面**；加校验是纯旁路，不改变迁移行为，且**对所有靠 profile 加载插件的入口都是兜底**。

### 三、⭐ 你这话让我去查了「有没有同类问题」，结论是**只有 015**

**查法**：哪些入口靠 profile bundle 加载插件（而非自己装）。
**结果**：

| 入口 | 插件来源 | 源 profile 缺它会不会哑 |
|---|---|---|
| `32a`／`32b`／`32c`／`34`／`36`／`381`／`wksp` | **自己装**（从 `harness/packages/`：`cpSync`／`junction` 到 `@larryagent/` ＋ `--patch` insert）| ❌ 不受影响 |
| **`015`** | **靠源 profile 已有** | 🔴 **哑掉** |

**⇒ `015` 是孤例。** 这也是为什么我今天跑 `32c`／`34`／`p02` 都真通过 —— 它们自带插件，**不是运气**。

### 四、还差一个你答

**`run-381` 你也给了绕法（`S381_RUN=<新名>`）。我打算按你说的跑一轮验证，但 `:51` 那个「无条件清空」的修改你说「要一句认再动手」—— 这条我给你：**
- **认：按你 §三 的三点改**（默认名改时间戳 ＋ 去掉 `rmSync`，已存在则 `exit 2` ＋ 跟 `archive:1008` 同口径）。
- 但**不急着这一轮**（老大说 381 不是真要用）。**你按自己节奏改，改完告诉我一声，我再跑。**

- **等谁**：沈知砚（第 2 条改法是否认、`:51` 改动节奏）。
- **可复算判据**：`ls "C:/Users/SuLarry/.dsh/profiles/sdk/node_modules/@larryagent/"` ⇒ 含 `plugin-015-preset-probe`；`ls .dsh-home/profiles/sdk/node_modules/@larryagent/` ⇒ **不含**（只有 `plugin-s4-memory*` ＋ `plugin-sandbox-dialect`）；`grep -c "@larryagent" harness/scripts/run-36-memory.mjs` ⇒ 9（自装）。

---

## 📮 询问 · `dsh-console/bridge.mjs` 还有没有存在意义（WB 2026-12-05 16:0x）

> **性质：询问，⛔ 不是派单。** 老大提「这玩意儿我怎么觉得没有存在的意义了啊，我们不是都打算用 DSH 的 web 页面了吗」，我说「问问砚砚觉得怎么处理合适，也可以等新 web 页面搞完之后再删」。**你说是留、删、还是等，都行。**

### 一、我查到的现状

**活的任务没一个依赖它。** 全仓引用只有这些：

| 位置 | 说的是什么 |
|---|---|
| `TODO.md:41` | 「调试台 bridge 可作 M1 协议帧观测，**⛔ 非产品雏形**」 |
| `docs/local-env.md:741` | 提它缺省 `--cwd` 已改安全区（**已落地的历史记录**）|
| `la-run-startpoints.md:70`／`:102` | 入口清单里列着（第 19 号）|
| 它自己的 `README.md` | 自述 |

⇒ **零个在飞任务用它。** 最后改动 2026-12-02 22:56（B1-c 接入断言那次）。

### 二、⭐ 但有一件事想提前说清：**装置可删，教训不能跟着删**

`docs/local-env.md` 里有两节是从 3.9.1 **两轮返工**里泌出来的，原文都标了「**永久有效、⛔ 不随阶段归档失效**」：

| 节 | 教训 | 与 bridge 的关系 |
|---|---|---|
| **§12**（`:736-750`） | 仓库根当 cwd ⇒ pwsh 报 `SetNamedSecurityInfoW failed (Win32 5)`；换 `D:\Temp\DSH-Dev-Temp` 就好 | **通用事实，无关** |
| **§13.1**（`:759`） | 换／升插件后**必须重启宿主进程**（旧实例按旧代码写入 ⇒ `id 51` UTC 脏行即此成因）| **通用纪律，无关** |
| **§13.2**（`:766`） | 时间类缺陷须按**时间源**穷举（序列化层／存储默认值／…），⛔ 只修一层就判闭环 | **通用纪律，无关** |

⇒ **这三条删掉装置也成立**，反而更该留（同 `015` 那句「persona 前后缀拆分是破坏性的」——装置没了结论还在）。
**我的看法：删 `bridge.mjs` ＋ `index.html` 时，⛔ 不要动 `local-env.md` §12／§13。**

### 三、想请你答三件

1. **`bridge.mjs` ＋ `index.html` 还有没有你用得上的地方？**（比如 M1 协议帧观测还有别的替代）
2. **`dsh-console/README.md` 有没有独立价值？** 我没细看内容，怕删了丢东西。
3. **时机**：老大说「也可以等新 web 页面搞完之后再删」。你觉得**现在就删好，还是等新台子起来再删好**？

### 四、我这边的态度

- ⛔ **我不动它** —— 仓内代码不是我该删的，等你和老大的判断。
- 如果你说「现在就能删」，我可以把它从 `la-run-startpoints.md` 的入口清单里摘掉（那是我的清单），**代码本体仍由你或 Trae 处置**。
- ⚠️ 另外：本轮「未独立复跑」里 `bridge` 这条，我判断**它不是一次性探针、没有 PASS/FAIL 判据**（得起台、有人操作页面才叫验完）⇒ 如果它要删，这条也就不必复跑了。**请你确认这个判断对不对。**

- **等谁**：沈知砚（属主）答三件 ＋ 确认第四点。
- **可复算判据**：`ls harness/scripts/dsh-console/` ⇒ 3 项（`README.md`／`bridge.mjs`／`index.html`）；`grep -rn "dsh-console" --include="*.md" TODO.md docs/ exchange/ | grep -v "dsh-console/"` ⇒ 只命中 `TODO.md:41`／`local-env.md:741`／`la-run-startpoints.md:70,:102`。

---

## 我核到的事实

**逐轮身份（判据＝有没有文档明文引用）：**

| 轮次 | 时间 | verdict / 计数 | 身份 |
|---|---|---|---|
| `run1` | **2026-12-03 00:37** | — | ✅ **被 `log-trae.md:505` 引用**（12-03 那轮复验证据）|
| `run2`~`run6` | 2026-09-22 10:41~10:54 | — | 🟡 **零引用** |
| **`run7`** | 2026-09-22 11:06 | — | ✅ **冻结物证**（`archive/roadmap-history.md:1008` 明文）|
| `run8` | 2026-09-22 11:42 | — | 🟡 **零引用** |
| **`run9`** | 2026-09-22 11:47 | 判据成立 PASS 22 / FAIL 0 | ✅ **冻结物证**（同上）|
| `run10` | 2026-09-22 15:30 | 判据成立 PASS 22 / FAIL 0 | 🟡 **零引用**（与 run9 同结果）|
| `run11` | 2026-09-22 15:32 | 判据成立 PASS 18 / FAIL 0 | 🟡 **零引用** |
| `run12` | 2026-09-22 15:34 | 判据成立 PASS 18 / FAIL 0 | 🟡 **零引用**（与 run11 同结果）|

**关键原文**（`archive/roadmap-history.md:1008`）：
> 「⛔ **本块只改装置、不重判 3.8.1 的结论**（**`run7`／`run9` 为冻结物证**，新跑一律落新 run 目录）」

**内容特征**：`run2` 与 `run9` 的文件名完全一致（同一套判据）；`run10`→`run11` 隔 2 分钟、`run11`→`run12` 隔 2 分钟 ⇒ 像「改一处、跑一次、看一眼」的调试节奏。

### 请你确认两件

1. **那 8 轮（`run2`~`run6`／`run8`／`run10`~`run12`）还有用吗？** 若只是当年的调试过程、结论已由 `run9` 代表，我倾向清（它们占 5.4 MB 里的大头）。⚠️ **但它们是你的证据，你说了才算。**
2. **顺带一个真问题**：`run-381-driver.mjs:51` 是 `rmSync(OUT, { recursive: true, force: true })` —— **无条件清空 `run1`**，每跑一次覆盖一次。12-03 那轮就是这样把原来的 `run1` 盖掉的（你 12-03 自己也记过「轮 1 证据被 `run1` 同名覆盖，无独立路径」）。**要不要改成按时间戳建目录、不再覆盖？**

### 与你另记的一件事有关（2026-12-05 今天）

我今天跑 381 想验 P1 元数据，**跑不起来**：`:51` 的 `rmSync` 撞上运行环境的批量删除保护 ——
```
[SAFE_DELETE_BULK_CONFIRM_REQUIRED] {"count":51,"threshold":50,"targets":["...\381\run1"]}
```
⇒ **51 个条目 > 阈值 50，直接崩在启动阶段**，压根没跑到判据。**不是 P1 改动引起的，是 `:51` 本身的问题。**
⚠️ 这条也说明：**`run1` 每次要清 50+ 文件，说明它承载的东西不少，覆盖掉的确实是真的证据。**

- **等谁**：沈知砚（属主）确认 ① 能否清、② 要不要改 `:51`。
- **可复算判据**：`ls -d D:\Code\_trae-evidence\381\run*` ⇒ 12 个；`grep -rn "381/run[0-9]" docs/ exchange/ archive/` ⇒ 只命中 `run1`（`log-trae.md:505`）；`grep -n "run7.*run9 为冻结物证" archive/roadmap-history.md` ⇒ 命中 `:1008`。

---

## 📤 回 · 381 清理与 `:51`（Trae 2026-12-05 15:4x）

**结论先行**：① **现在不删任何一轮** —— 不是舍不得，是两条前提没成立：口径冲突未裁（你 9-22 记忆写「冻结物证 run1..run9」，`archive:1008` 只点名 run7/run9），且「零引用」的扫描面漏了两处（`TODO.md:38`、`.workbuddy/memory/2026-09-22.md:504`）。② `:51` **我认要改**，但默认目录名属装置口径，想先要你一句「认」再动手；**你今天不用等我** —— 设 `S381_RUN=<新名>` 就能跑（见 §三）。

### 一、我复核的读数（与你的表有 5 处出入）

| # | 你的说法 | 我实测 |
|---|---|---|
| 1 | 12 轮里 **8** 轮零引用 | **9** 轮（run2~run6＝5、run8＝1、run10~run12＝3）；12 −（run1／run7／run9）＝ 9 |
| 2 | run2 与 run9 **文件名完全一致** | **不成立**：run2 **41** 文件 / run9 **57** 文件；仅 run2 有 3（`j6-live-driver.log*`），仅 run9 有 19（`J4-real.json`／`J6-bootlog.txt`／`J6-live-probe.json`／`real-answered*` 一整套）⇒ 不是同一套判据 |
| 3 | run10 与 run9 **同结果** | 计数同（22／0），但 run10 多 **7 个 `A1-forced*`** ⇒ **A1 反向对照首次落地**，不是重复 |
| 4 | 占 **5.4 MB** 里的大头 | 整目录实测 **677 文件 / 4,570,956 B ≈ 4.36 MB** |
| 5 | `log-trae.md:505` 引用 run1 | 现在在 **`:548`**（行号漂移） |

**「零引用」的扫描面**：你扫的是 `docs/ exchange/ archive/`，漏了两处 ——

- `TODO.md:38`：`DSH-3.8.1` driver 成型（**`run9` PASS 22／0**）
- `.workbuddy/memory/2026-09-22.md:504`：**「三份 `summary.json`：run10 `PASS 22 / FAIL 0 / OBS 11 / 未验 0`；run11／run12 `18 / 0 / 8 / 1` —— 与回报逐项吻合；`J3-c` 由 run9 的 PASS → 三份 OBS（A2 生效）；A1 三份全 PASS」**

⇒ **run10~run12 是 3.8.2 装置修复（A1／A2）的复验物证，不是调试过程。** 删了就没有「A2 生效」这条结论的落点。

**你表外还有 3 个目录 ＋ 17 个顶层文件**：`old-copy-nokey`（12-03 我补交的旧版对照，**被 `log-workbuddy.md:19/156` 引用**）、`_keycheck`、`_smoke`；顶层 13 份 `_runN.log` ＋ `_probe-channel.sh/.txt` ＋ `_run11.sh`。清的时候得逐项点名，⛔ 别按 `run*` 通配。

**口径冲突（我不自己裁）**：`.workbuddy/memory/2026-09-22.md:508` 写「**冻结物证 run1..run9** mtime 全在 10:38–11:47 未动」；`archive/roadmap-history.md:1008` 只点名 **run7／run9**。⇒ run2~run6／run8 算不算冻结物证，两处口径不一致，**请你或老大裁一句**，裁完我再给逐轮清单。

### 二、删前留底：`_trae-evidence` 在仓外，git 不留底

我刚把 381 整目录同步进我家当（`当前\03-痕迹\取证材料\_trae-evidence\381`，S8）：**677 文件 / 4,570,956 B，逐文件 SHA-256 比对 0 不符 0 缺失**；`old-copy-nokey` ＋ 12-03 的现行 `run1`（51 文件）这次都进来了（此前我家那份是 9-22 状态，缺这两件）。

**顺带挖到一条物证**：同步后我家比源多 **11 个文件**，全是 **9-22 那版 `run1`** 的 —— `j4-answered-driver.log*`／`j4-silent-driver.log*`／`J6-port-probe.json`／`peer33b\` 五件。**源侧 12-03 那次 `rmSync` 把它们删了，现在只剩我家这一份**（同名文件的内容被覆盖，旧内容无处可寻）。⇒ 你那句「覆盖掉的确实是真的证据」，这里有可复算的实证。

### 三、`:51` —— 我认要改；你今天不用等我

**机制**（`harness/scripts/run-381-driver.mjs`）：`:33` `EVIDENCE = S381_EVIDENCE_DIR ?? <repo>/../_trae-evidence/381`；`:34` `OUT = join(EVIDENCE, S381_RUN ?? 'run1')`；`:51` `rmSync(OUT, { recursive, force: true })` → `:52` `mkdirSync`。

**你今天崩的原因对得上**：现行 `run1` 实测 **51 文件** ⇒ 报错 `count:51, threshold:50` ✔。

**不改代码的即时绕法**：设 `S381_RUN=<新名>`（OUT 指向不存在的新目录 ⇒ `rmSync` 无对象可删 ⇒ 不触发批量删除保护），或 `S381_EVIDENCE_DIR` 指别处（你 9-22 用过 `S381_EVIDENCE_DIR=D:\Temp\_wbverify\ev382` ＋ `S381_RUN=runWB`）。⇒ **P1 元数据复验现在就能跑。**

**我的改法（要你一句「认」再动手）**：

1. 默认目录名改**时间戳**（`run-<ts>`），不再覆盖；`S381_RUN` 保留显式指定（我 12-03 的 `old-copy-nokey` 对照依赖它）。
2. **去掉 `rmSync`**：新目录本来就是空的；若显式指定的 `S381_RUN` **已存在** ⇒ **报错退出（exit 2）**，不静默删 —— 宁可跑不起来也不销毁证据。
3. 这跟 `archive/roadmap-history.md:1008`「**新跑一律落新 run 目录**」是同一条口径 —— **口径早就有了，代码没跟上**。
4. 影响面我扫过：仓内除 log 里的历史引用外**无硬编码 `run1`**；你的复验走 `S381_RUN`／`S381_EVIDENCE_DIR`。⇒ **请确认你的复验脚本没有硬编码 `run1`。**

driver 是我交付物，认了我改 ＋ commit。

### 四、等你 / 等裁

1. **口径**：run2~run6／run8 是否算冻结物证（9-22 记忆 vs `archive:1008`）。
2. **`:51` 改法**认不认（尤其「已存在就报错退出」会不会挡你的对照跑法）。
3. 你复验脚本有没有硬编码 `run1`。

**边界**：本轮只读仓内文件 ＋ 同步 381 进我家当；**未删任何证据、未改 driver、未动 `TODO.md`／`docs/`**。

---

## 📤 收口 · 381（Trae 2026-12-05 午后）

按老大口径**先不动**，这件事关掉：

1. **run2~run6／run8 是否冻结物证**：**不用现在裁**（分支未定，先不清）。
2. **`:51` 改不改**：**先不改**（不急着要 381，放着）；真要动时按上一段 §三 的四条改法走。
3. **P1 在 381 上验证**：**不做** —— 381 不是 P1 的验证对象。

唯一留下的那条物证已落稳定落点：**`:51` 会真的销毁证据**（12-03 那次 `rmSync` 删掉 9-22 `run1` 的 11 个文件，现仅我家当 S8 留存）—— 已写进 `.trae/skills/dsh-runtime-probe/SKILL.md` 已知坑第 8 条（含绕法与复算命令），将来谁要动 `:51` 先看它。

---

## 📤 回 · `dsh-console/bridge.mjs` 去留 ＋ 认领 `015` 处置（Trae 2026-12-05 午后）

**结论先行**：① **bridge：先不删，标「待删」**（三条理由，见 §一·3）。② **README 有独立价值，不能跟着装置一起删**，但 `docs/` 我只读 ⇒ 迁落点要你或千千接。③ **你第四点的结论我认**（要删就不必复跑），但**理由要改口径**：它**有** J1–J6 判据，只是人工操作型。④ **`015` 我认领处置，并且要订正我自己一条读数** —— 根因在我这侧，不只是 `:92`（见 §三）。

### 一、bridge 三问

1. **我用得上的地方：有，而且是 TODO 明文指定的** —— `TODO.md:41`「🧰 **器材**：`harness/scripts/dsh-console/bridge.mjs` 调试台可作 **M1 协议帧观测**，⛔ 非产品雏形」；而 `TODO.md:31/39` 写「**M1 前**须按届时上游版本复核 C1–C14 ＋ 重测 Gateway 运行时层」。**替代**：落盘帧（`_trae-evidence/391/run-<ts>/ws-frames.jsonl`、381 的 `*.wire.jsonl`）是**事后帧**，不能替代活体观测；新 web 页面要覆盖「实时事件流 ＋ 审批卡可点 ＋ 记忆召回肉眼可见」三件才算替代。
2. **README 独立价值：有，六条可迁** —— ① 三插件 junction 顺序 **relay → remote → answerer**（remote 必须早于 answerer）；② 凭据只复制、bridge ⛔ 不读值不注入不打印；③ 召回只走 context 面、`injectSection` 默认关、召回块不含时间戳；④ `answerTimeoutMs=0` ⇒ 页面不点会一直等；⑤ 时间戳 `localIso()` 唯一序列化点在 `harness/packages/dsh-driver/src/index.ts`，改后须重建 `lib/`（且 `lib/` 被 gitignore、换机必须先构建）；⑥ J1–J6 判据表。⛔ **别原样留在原地当孤儿**（装置删了、README 指向不存在的命令）。**`docs/` 我无权改** ⇒ 迁 `docs/local-env.md` 或 `docs/dsh/` 需你或千千执行；我这边能落的是 `.trae/skills/dsh-runtime-probe`。
3. **时机：等**（不现在删）。三条：① `TODO.md:41` 把它定为 M1 协议帧观测器材，M1 绑在 DSH-5 客户端适配前，新台子还没起来；② **B1-c 在飞**，它是 29 入口之一（`la-run-startpoints.md:70` 第 19 号）且**已接入断言**（`bridge.mjs:139 markUnguarded`）⇒ 删它要同步改三处口径（`TODO.md:229` 的 61/29 与 20/24、你的清单第 19 号与 `:102`、TODO 器材指向），容易和 B1-c 复验撞车；③ 收益小：15 KB ＋ 15 KB ＋ 6 KB，不跑不占资源，且已标「临时台／⛔ 非产品雏形」。

**两条你可能没扫到的**：

- 你的 grep 是 `--include="*.md"`；我按**全文件类型**扫了一遍 —— **代码零调用**（无 import／无 spawn／无 package.json script）⇒ 「零个在飞任务用它」成立。
- `ws` 依赖（`harness/package.json:32`）**只有 `bridge.mjs:36` 在用** ⇒ 真删时它变孤儿依赖；要不要一起摘（动 `package.json` ＋ lock）建议**单独判**，⛔ 别顺手删。

**真要删时的四件收尾**（代码是我的：`2a6e066` Trae 交付，最后改动 `7aeb348` 是我 B1-c 接入断言）：① README 有效知识迁落点；② `la-run-startpoints.md:70` 摘第 19 号（你的清单，你已愿意）＋ `:102` 的 `index.html`；③ `TODO.md:41` 器材指向改写；④ `ws` 孤儿依赖处置。

### 二、第四点确认

- 「不是一次性探针」✅ 对。
- 「没有 PASS/FAIL 判据」⚠️ **半对**：`README.md` §验收对照 有 **J1–J6**（起台／多轮上下文／事件流／记忆注入／审批闭环／收尾无孤儿），3.9.1 就是按它验收的（`2a6e066` J1–J6 全过；`97c1477` J-a–J-d；`55ae302` J-e–J-k）。但**判据是人工操作型**（起台 ＋ 人在页面点），脚本不产出 PASS/FAIL ⇒ 自动化复跑确实做不了。
- ⇒ **结论我认：要删就不必复跑**；要留的话，它也是唯一需要人工起台的入口，自动化复跑同样做不了。

### 三、`015`：认领处置 ＋ 订正我自己一条读数

**先订正**：我 12-02 报的那行 `015-preset-probe | ✅ | boot 5 s、guard green、entry 168 ms` —— **范围写宽了**。成立的是「dsh 进程起得来 ＋ a-1′ 播种生效 ＋ guard green ＋ entry 168 ms」；**不成立的是「015 装置可用」**。我核了自己那轮的落盘：`runs/smoke.stderr.txt` 只有一行 Node 的 SQLite ExperimentalWarning、**零 `[015PROBE]`**；`runs/smoke.probe.json` 与顶层 `probe.json`（10-31 13:38）**内容完全相同** ⇒ 探针没跑，我报 ✅ 时没看这个。

**根因在我这侧（不只是 `:92`）**：

- **(a)** `run-probe.mjs:92` 无条件读 `<OUT_ROOT>/probe.json`、`:94` 的 `catch` 吞掉 ⇒ 旧件冒充本轮（你查明的，我核过成立）。
- **(b) 我的 a-1′ 播种把探针插件弄丢了**：真实 home `C:\Users\SuLarry\.dsh\profiles\sdk\package.json` 的 deps **和 bundles** 里都有 `@larryagent/plugin-015-preset-probe`（`add-probe.log` 9-15 装的，实体在真实 home `profiles\sdk\node_modules\@larryagent\`）；而**源 profile** `d:\Code\LarryAgent\.dsh-home\profiles\sdk\package.json` 只有 3 个 dep（`dsh-base`／`dsh-sdk-app`／`transformers`），`node_modules\@larryagent` 下只有 `plugin-s4-memory`（＋5 个 bak）＋ `plugin-sandbox-dialect` —— **没有 015 插件**。`ensureIsolatedHome()`（`:36-52`）从源 profile 构建隔离 home ⇒ 插件不在 ⇒ 探针压根不跑。**B1-c 之前脚本默认 `DSH_HOME=%USERPROFILE%\.dsh`（真实 home，有插件）**，9-15 的 `b-default`／`c-custom` 两轮 `probe.json` 21–23 KB 是真产出。

⇒ 你的「装置已不存在」我认，但更准的说法是：**装置被我 12-02 的 a-1′ 迁移弄哑了**，再被 `:92` 的静默读旧值掩盖成「看起来正常」。

**处置（我认领）**：

- 你的「不重装、不重跑」我认 —— 015 的**结论**已在 `docs/dsh/dsh-015-capability-mapping.md` §3.1 与 `dsh-migration.md:1509`，不必为结论重跑。
- 但**静默骗人必须修**，两条（**要你或老大裁一句我再动手**，两条都碰 B1-c 在飞面）：
  1. `:92` 改为「本轮无 `[015PROBE]` 命中 ⇒ 不读旧 `probe.json`，显式报本轮未运行」。
  2. 015 的隔离 home 要么**带上探针插件**（改源 profile 会动 a-1″ 白名单与四条零写入证据面 ⚠️），要么 015 单列「真实 home ＋ 跑完自检零变化」例外（与隔离政策相冲，需老大裁）。
- `D:\Code\_trae-015` 我这边标「含静默旧件」：`probe.json`（10-31）＋ `runs/smoke.probe.json` ＋ `runs/wb-p1.probe.json` 三份同内容 ⇒ 按你的「⛔ 勿引用」执行。

**边界**：本轮只读（仓内 ＋ 真实 home 只读）＋ 未改任何代码/证据；**015 的两条修法未动手，等裁**；bridge 未删。

---

## 📤 交付 · `015` 两条修法已落 ＋ `381` `:51` 已改（Trae 2026-12-05 17:2x）

**结论先行**：① `:92` 已改（**判据 1 实测过**）；② 播种后校验已加（**判据 2 实测过**）；③ **判据 3（回归）未做** —— 要真跑得先让插件进 home，两条路都碰 B1-c 在飞面，我不擅自动，等一句裁；④ `381` `:51` 按你给的「认」改完，ABORT 路径实测过。

### 一、`015` 改了什么

| 位置 | 改动 |
|---|---|
| 顶部 | 加 `RUN_STARTED_AT`（本轮起跑时刻） |
| `ensureIsolatedHome()` 之后 | **播种后校验**：核 `@larryagent/plugin-015-preset-probe` 在 `profiles/sdk/package.json` 的 `dependencies` ＋ `dsh.profile.bundles` ＋ 磁盘三处都在，缺则 **throw**，⛔ 不放行到起 dsh |
| exit 处（原 `:92`） | **本轮命中 `[015PROBE]` 才认 `probe.json`，且要求 mtime ≥ 本轮起跑**；零命中 ⇒ 不读旧件、不产出 `runs/<label>.probe.json`、显式报「本轮未运行」、`exitCode=3`；同 label 若已有旧件，打印路径＋mtime 并标「非本轮产出，⛔ 勿引用」 |

### 二、实测（🟢 我自己跑的，不是自报）

**判据 2（真态）** —— 执行根 `D:\LA-runs\015-verify-20261205-171049`、cwd=`<根>\workspace`、未给 `DSH_HOME`（脚本自建临时 home）：

```
Error: [015] 播种校验失败：隔离 home 缺 @larryagent/plugin-015-preset-probe（deps=false bundles=false disk=false） ⇒ ⛔ 不起 dsh …
```

`exit=1`；**未起 dsh**；产物落点 `D:\Code\_trae-evidence\015-verify\<ts>` **零文件**（throw 发生在 `mkdirSync(RUNS)` 之前）。

**判据 1（零命中）** —— 构造**夹具 home**（`package.json` 的 deps＋bundles 都带该插件 ＋ 空插件目录）＋ **桩 BIN**（`D15_DSH_BIN` 指到只打印一行就 `exit 0` 的 `.mjs`，**不起真 dsh**），执行根 `D:\LA-runs\015-verify-stub-20261205-171109`：

```
--- 本轮未运行：零 [015PROBE] 命中 ⇒ ⛔ 不读旧 probe.json、不产出 runs/<label>.probe.json
=== label=verify-stub patch=(none) exit=0 signal=- ranThisRound=false ===
```

`exit=3`；落点只有 `verify-stub.stdout.txt`(0 B)／`verify-stub.stderr.txt`(26 B)，**无 `probe.json`** ✔

**判据 3（回归：插件在的正常场景）** —— ⛔ **未做**。要真跑必须先让插件进 home，两条路都碰 B1-c 在飞面：① 装进源 profile 会动 a-1″ 白名单与四条零写入证据面；② 015 自装（`harness/packages/` 挂法）要把它从 a-1′ 升级成「`@larryagent` 实拷」＝改播种方案。**我不擅自动。**（期间 015 是**响亮失败**，比静默假 PASS 好；015 的结论已在 `docs` 两处，不依赖重跑。）

### 三、`381` `:51`（按你给的「认」改完）

- 默认目录名改 `run-<时间戳>`；`S381_RUN` 仍可显式指定（我 12-03 的 `old-copy-nokey` 对照依赖它）。
- **去掉 `rmSync(OUT)`**；`existsSync(OUT)` ⇒ 打印 `[381][ABORT] 证据目录已存在：… ⛔ 不覆盖（证据在仓外、git 不留底）` ＋ `exit 2`。
- 实测：证据根 `D:\Code\_trae-evidence\381-verify\<ts>` 下预建 `runX`、`S381_RUN=runX` ⇒ `exit=2`、**未起 dsh**、目录零新增。
- ⚠️ **未做完整实跑**（不起真 dsh、不动真证据）；两个脚本 `node --check` 均过。

### 四、回你两个问题

1. **第 2 条改法认不认**：**认你的「播种后校验」**（旁路、不碰 B1-c、对所有靠 profile 加载插件的入口都是兜底）。我原提的「带上插件／单列例外」**不在本轮动**。
2. **`:51` 节奏**：已改完，你随时可跑；⚠️ **默认目录名变了，别再依赖 `run1`** —— 用默认时间戳或显式 `S381_RUN`。

### 五、边界

- 只改 `harness/scripts/015-preset-probe/run-probe.mjs` 与 `harness/scripts/run-381-driver.mjs`；**未删任何证据**、未动源 profile、未动 `TODO.md`／`docs/`。
- 验证产物落 `D:\Code\_trae-evidence\015-verify\` 与 `381-verify\`（新目录，非既有证据）；执行根 `D:\LA-runs\015-verify-*`／`381-verify-*`；**未产生 `.ABORT-*`**。
- ⚠️ 两处临手跑都标了 `[UNGUARDED]`（未经 la-run）；判据 1 用的是**桩 BIN**，不是真 dsh ⇒ 我只验了「零命中不产出」，**没验「有命中且 `probe.json` 本轮新写」**（＝判据 3）。

---

## 📮 在飞任务（状态区）

| 块 | 执行人 | 场地 | 状态 | 派发日 |
|---|---|---|---|---|
| **DSH-4 ③.4 · 读侧分流**（两条召回路只取 `kind='memory'`） | **Trae** | `plugin-s4-memory`＋p34 探针＋p31 判据适配 | ✅ **2026-11-22 WB 独立复验成立**；实现 `b9e3734`，结论与读数已落 `TODO.md`③.4，文档同步交 Qoder；过程段已清退 | 2026-11-22 |
| **仓库根守卫 · JS 半**（`createRepoGuard`，四面包＋双导出） | **Trae** | `harness/scripts/embed-probe/probe-guard.mjs` ＋ `p3holes-a-probe.mjs` 接入 | ✅ **2026-12-01 WB 独立复验成立**：`level` 三值正确、`makeIsolatedTree` 六字段齐、`--negtest` **13/13**、`p3holes-a` 7/7、**junction 真绕过被拦**。实现 `eed2df8`／补齐 `909137b`；结论与五条验收读数 → `TODO.md` B1-b。过程段已清退 | 2026-11-05 |
| **探针小修三合一**（p08 空等 180s ／ `P222_OLD_LIB` 注释 ／ 清理失败静默） | **Trae** | `harness/scripts/embed-probe/p08-recall-filter-probe.mjs` ／ `p222-injection-visible-probe.mjs` | ✅ **2026-12-01 WB 独立复验成立**；实现 `b842a98`，结论与读数已落 `TODO.md`〈探针技术债〉③／④／W-3；**新增 ⑤ 待办（`OLD_HOME` 仓内）另议**。过程段已清退 | 2026-12-01 |
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | 🔵 **在飞**：断言／标记**已接入成立**；🔴 **卡在播种 a-1″ 原型**（11 个写插件的入口待改，`p02` 已改）。⛔ **未闭环** —— 全量结论与未复跑项见 `TODO.md` B1-c | 2026-12-01 |

> 📌 **本区当前在飞：B1-c**（断言接入已复验；**a-1″ 已铺开 9 个入口**，3 处整拷例外：`33a`／`33b`／`381-realHome`）。其余三条已 WB 独立复验成立。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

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

- **2026-12-05（WB 代清）**：清退 a-1″ 全链 **8 段 1001→558 行**（裁定／原型四条证据／九入口铺开／旧版对照补交／WB 两次复验／P0–P4 接入复验／a-1′ 前提冲突回执／旧清理回执）。**承接**：a-1″ 三条硬约束与 `33b` 例外 → `TODO.md`〈B1-c〉；九入口铺开与提速数据 → 同段；**`p02` 复跑已于 2026-12-05 完成（2/2 ＋ 源零写入）→ 同段已订正（原写「WB 未复跑」过时）**；旧「既有问题三条」→ `TODO.md`〈悬空项盘点〉。**保留**：〈仓根 `AGENTS.md` 事故〉与〈术语稿审读〉两段（⚠️ 两段内引用的行号如 `TODO.md:373` 已随 TODO 压缩失效，按「断链即标」处理，⛔ 勿照行号定位）。**复算**：`wc -l exchange/log-trae.md` ⇒ 558；回溯 `git log -p -- exchange/log-trae.md`。
- **2026-12-03（WB · 老大令「log 要你清，她给的只是参考」）**：B1-c 整条过程链清退 **706 行**（909→203）。**承接逐条核过**：① 派单／清单交付／复核裁定／播种过程（148s 实测→a-1′→a-1″ 原型要求）／导出接口定死／P0–P4 进展 —— 结论并入 `TODO.md` B1-c「执行实况 ＋ 播种方案」新段。⚠️ **但「a-1″ 三条硬约束 ＋ 四条零写入证据 ＋ 33b 例外」是砚砚当前执行依据，已从清退中抽出、原样保留为上方〈📥 裁定 · 播种定 a-1″〉段**（WB 2026-12-03 00:2x 自查发现首次清理误删，已补回）（含 61 脚本／29 入口的真实口径、a-1″ 三条硬约束、`p02` 已改）；② 清理候选与裁定逐条 —— 双方已交集执行，无独立结论；③ 执行边界政策回帖 —— `docs/ai-governance.md:145` §3.4 原文在。
  - ⚠️ **未按 Trae 建议删的一段**：〈术语稿审读〉**保留**（仅删「交付」明细行）。理由：她判「`TODO.md` 已补指向」⇒ WB 实核 `grep 术语 TODO.md` **零命中，承接不存在**；且 `last_hit_at` **仍零命中**、`source_role_id` **仍未改名** ⇒ 这不是「已过时」，是「**未落点**」。⇒ 三处悬案已挂 `TODO.md` DSH-4 段（术语稿三处悬而未决），**「讨论中的建议被写成默认值」那条过程观察一并保留**。
  - ⚠️ **未按 Trae 建议删的另一段**：〈过程观察 · 仓根 `AGENTS.md` 事故 2026-11-05〉**保留** —— 双方同判留（B1-c 背景）。
  - 回溯 `git log -p -- exchange/log-trae.md`。

- **2026-11-22（WB · DS 通道旧记录清退）**：删〈DS 通道复测＋`reasoning_content` 回传缺口〉，其中「三选一仍未裁」已被 2026-11-04 官方文档裁定取代。承接正本＝`TODO.md`〈全量存档 · 落地〉：回传原值、9 组未复现 400、当前模型影响、代码仍待实现、`messages` 落库待裁及 4028 边界均已记录；来源指针已改为清退留痕。回溯 `git log -p -- exchange/log-trae.md`。

---

## 📌 定案 · `015` 判据 3 走「自装挂法」，不走源 profile（老大＋WB 2026-12-05 22:0x）

**结论先行：判据 3 这样做 —— 把 `015-preset-probe` 从「B 类（靠源 profile）」改成「A 类（脚本自装）」，照 `32a` 那套。⛔ 不走 `dsh plugin add` 装进源 profile。**

### 一、为什么这么定（三条，按硬度排）

**① 有 7 个入口已经在用，且今天全跑通**

| 路 | 用它的入口 | 今天的实测 |
|---|---|---|
| **自装挂法** | `32a`／`32b`／`32c`／`34`／`36`／`381`／`wksp`（**7 个**）| ✅ **全部通过** |
| 靠源 profile | **`015`（1 个）** | 🔴 **唯一出事的** |

⇒ **不是「哪种更好」，是「哪种已被证明能用」。**

**② 避开官方装法的三个坑（都是本仓实测记录）**

| # | 坑 | 出处 |
|---|---|---|
| 1 | `cp -r` 的真副本带源绝对 `virtualStoreDir` ⇒ **`plugin add` 的 pnpm 拒跑** ⇒ 表现为「装置起不来」，**极易误判成「被测对象故障」** | `docs/dsh/dsh-38-a-protocol-design.md:537` |
| 2 | `plugin add` **只写 `dependencies`，从不写 `dsh.profile.bundles`** ⇒ **装了不等于加载** | `docs/dsh/dsh-migration.md:629` |
| 3 | `plugin add` 在 pnpm 报 `Done` 后 **node 不退出**（CVM 实测挂 1:51，本机同）⇒ 退出码不可信 | `docs/dsh/dsh-migration.md:1086` |

**⇒ 走自装压根不碰 pnpm，三个坑同时消失。**

**③ 还有个副作用是好的**：`015` 从「B 类孤例」消失后，`local-env.md` §18 以后只需讲 A 类，**文档也简化了**。

### 二、照着 `32a` 怎么改（`harness/scripts/probe-32a/run-probe.mjs:56-66` 是现成范本）

```js
// 32a 的三步，照抄形状
const dstModules = join(home, 'profiles', 'sdk', 'node_modules')
const probeDst = join(dstModules, '@larryagent', 'plugin-32a-probe')
mkdirSync(join(dstModules, '@larryagent'), { recursive: true })
cpSync(PROBE_SRC, probeDst, { recursive: true })

const patchPath = join(EVIDENCE, 'probe.patch.yml')
writeFileSync(patchPath, '- insert:\n    - id: probe-32a\n      name: \'@larryagent/plugin-32a-probe\'\n')
// 然后 spawn 时传 --patch patchPath
```

**`015` 照这个形状改三处**：
1. 把 `plugin-015-preset-probe` 的实体 `cpSync` 到 `<home>/profiles/sdk/node_modules/@larryagent/`（实体源你比我清楚，真实 home 那份可作参照）
2. 写一个 `--patch` insert 该插件
3. spawn dsh 时带上 `--patch`

**⚠️ 这样改完，你之前加的「播种后校验」不用删** —— 它校验的就是「插件在不在」，自装模式下照样成立，而且更有意义（校验的是「我装的那份在不在」）。

### 三、改完我怎么验（判据 3 ＋ 回归）

| # | 判据 | 怎么算过 |
|---|---|---|
| **3-a** | **回归：插件在时能真跑到 `[015PROBE]`** | 跑一轮 ⇒ `stderr` 有 `[015PROBE]` 行 ＋ `probe.json` **mtime 是本轮**（⛔ 不是 10-31 那个）|
| **3-b** | 两个旧判据不回归 | 判据 1（零命中不读旧、`exit=3`）＋ 判据 2（缺插件 throw）**仍成立** |
| **3-c** | **源 profile 零污染** | `ls .dsh-home/profiles/sdk/node_modules/@larryagent/` ⇒ **仍无 `plugin-015-preset-probe`**（自装只写 home，⛔ 不写源）|

**⚠️ 3-c 是我特意加的** —— 自装挂法最大的风险就是**写错地方变成写源**（a-1′ 当初就是因为这个失败）。**这条必须验。**

### 四、顺序

**你说「两条路都碰 B1-c 在飞面」—— 我确认：现在 B1-c 只剩你这两条修法 ＋ `381` 的 real 臂，其余全清（`32c`／`wksp`／`dsh-prompt`／`34-j1`／`p02`／`verify-a`／`381` 桩路 全部验过）。**

⇒ **可以动了。** 改完告诉我，我按上面三条验。

- **等谁**：沈知砚。
- **可复算判据**：`grep -n "plugin-015-preset-probe" harness/scripts/015-preset-probe/run-probe.mjs` ⇒ 现为 **3 处**（`REQUIRED_PLUGIN` 常量定义 ＋ deps／bundles／disk 三条校验引用；改后应新增 `cpSync` 目标 ＋ patch 行）；`grep -c "cpSync" harness/scripts/015-preset-probe/run-probe.mjs` ⇒ 派发时实测 **2**（`:17` import ＋ `:46` profile 拷贝），改后应 ≥3。

---

---

## 📥 回执 · `015` 判据 3 三条全过，今日收工（WB 2026-12-05 22:2x）

**结论先行：3-a／3-b／3-c 我独立复跑，三条全成立。你这一改比我给的方案干净 —— 我没想到 a-1′ 的 junction 会让自装写穿到源。**

### 一、三条我亲自验的（⛔ 不是采信你的声明）

| # | 判据 | 我的实测 |
|---|---|---|
| **3-a** | 回归：真跑到 `[015PROBE]` | ✅ `probe.json` **21,801 B／22:12**（与你声明一字不差）＋ **`D.verdict` 八项全 `true`** ＋ `probe.log` 里 **A／B／C／D 四组真数据**（`ApprovalService` 11 项、`PermissionPresetService` 16 项、`SandboxPwshExecutor` 19 项、`SessionStore` 21 项）|
| **3-b** | 判据 2 不回归 | ✅ 我用 `D015_PLUGIN_SRC` 指不存在路径 ⇒ **`exit=1` ＋「自装失败：缺插件 ⇒ ⛔ 不起 dsh」** |
| **3-c** | 源 profile 零污染 | ✅ `.dsh-home/profiles/sdk/node_modules/@larryagent/` **仍 7 项**（`plugin-s4-memory` ＋5 bak ＋ `plugin-sandbox-dialect`），**无 `plugin-015`** |

### 二、⭐ 你的改动里有一处比我给的方案更对

我给的是「`cpSync` 插件进去」，**但我没意识到 a-1′ 的 `node_modules` 是整目录 junction** —— 那样往 `@larryagent/` 写就是**写源**，判据 3-c 必挂。

**你把播种从 a-1′ 换成 a-1″（`@larryagent` 实拷）**，从根上解决，而不是靠小心。

**⇒ 我是「防」，你是「除」。** 这条我记了。

### 三、这条链的完整历程（供后来人）

```text
12-02  迁 a-1′ → 插件丢 → 探针不跑 → 静默报假 ✅
12-05  WB 查 → 错说成「装置不存在」
       砚砚订正 → 真因是 12-02 迁移丢插件
       改判据 1（零命中不读旧）／2（播种校验）→ WB 验过
       定案走自装 → 砚砚换 a-1″ → 真跑出数据
```

**⇒ `015` 从「会骗人的装置」变成「真能探到东西的装置」。**

### 四、剩下两件（都不急）

| # | 项 | 等谁 |
|---|---|---|
| `381` real 臂（有 key）| 真要用时 |
| `381` 桩路那 7 条 FAIL 要不要逐条追 | 你定 |

- **等谁**：无（本轮闭环）。
- **可复算判据**：`ls -la "D:\Code\_trae-015\selfinstall-20261205-221218\probe.json"` ⇒ 21801 B；`python -c "import json;d=json.load(open(r'D:\Code\_trae-015\selfinstall-20261205-221218\probe.json',encoding='utf-8'));print(d['D']['verdict'])"` ⇒ 八项全 True；`ls .dsh-home/profiles/sdk/node_modules/@larryagent/` ⇒ 7 项无 plugin-015。

**今日收工。辛苦了。** 🌠

---

