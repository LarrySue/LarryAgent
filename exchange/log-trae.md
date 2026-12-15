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
| **B1-c · 迁移与临手清单** | **Trae** | `harness/scripts/` 全部启动入口 ＋ `la-run-startpoints.md` | ✅ **2026-12-06 收口归档**（WB 核可十项全绿；`TODO.md` 活区只留〈B1-c 远端 5 入口迁移〉承接位） | 2026-12-01 |
| **backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）** | **Trae** | `backend/rag/chunker.py` ／ `backend/requirements.txt` | 🟡 **已交付待复验**（沈知砚 2026-12-15 夜；实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6），见下方〈📥 交付 · backend 审计 · 代码层〉） | 2026-12-15 |

> 📌 **本区在飞：backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）**（WB 2026-12-15 派发；沈知砚 2026-12-15 夜已交付待复验）。其余块已收口。

---

## 📮 派发 · backend 审计 · 代码层（F4 P0 ／ F2 ／ F6）（WB 2026-12-15 22:3x）

> **砚砚，ZCode 12-07 的 backend 分片审计里有三条落在代码层，派给你。F4 是 P0、优先；F2／F6 顺带。** 三件全在 `backend/`，**只改这一个文件的两处 ＋ requirements 一处**，不动其他。

### 0 · 目标（一句话）

修掉 `backend/rag/chunker.py` 的 `chunk_text` **死循环（P0）**，并把同文件的两条「实现已完整但注释说未实现」的过期 TODO 注释清掉；再给 `backend/requirements.txt` 补两个已被直接 import、却只靠 fastapi 传递依赖的包。

### 1 · 判据（逐条可复跑，缺一条即未闭合）

**判据按任务分三组，逐条给命令＋期望；⛔ 「跑通了」这类自述不算证据。**

**F4（P0，先做）**
1. **`chunk_text('a'*501)` 不再挂死**：命令 `timeout 8 python -c "import sys; sys.path.insert(0,'backend'); from rag.chunker import chunk_text; print(len(chunk_text('a'*501)))"`（在仓库根跑，`timeout` 秒数按你的 shell 取；Windows 下用等价方式）→ **期望：8 秒内返回、不超时**。当前实测（WB 2026-12-15）：**`timeout 8` 超时（exit=124）＝挂死**；`chunk_text('a'*500)` 正常返回。
2. **边界语义不被改坏**：`chunk_text('a'*500)` 仍返回 `[整段]`（1 块）；`chunk_text('a'*501, 500, 0)` 仍正常（`overlap=0` 分支不受影响）。
3. **入口校验**：`chunk_text(text, chunk_size=500, chunk_overlap=100)` 在 `chunk_overlap >= chunk_size` 或 `< 0` 时**明确拒绝**（抛异常或返回明确错误，**⛔ 不允许静默挂死**）；正常参数（默认 500／100）仍工作。
4. **测试补齐**：`backend/tests/` 新增 chunker 边界测试（建议放 `test_chunker.py`）——至少覆盖 `len(text) == chunk_size`／`chunk_size+1`／`overlap >= chunk_size` 三种输入；**全绿**。
5. **「不挂死」必须用子进程或超时机制验**（别在主进程里直接调 501，会把你自己的测试进程挂住）；测试里要能证明「会挂死的那条输入现在会正常返回」。

**F2（semantic_chunk 死代码）**
6. **二选一并写进回报**：(a) 接入 `memory/archiver.py` 的实际调用链；**或** (b) 在 `chunk_text`／`semantic_chunk` 的 docstring 里明写「⚠️ 未接入（当前无调用方），备用」并清掉「支持两种策略」的误导性表述。⛔ **不要求一定接入**——选 (b) 也算闭合，只要你把口径写清楚。

**F6（requirements 缺显式依赖）**
7. `backend/requirements.txt` 显式补上 `pydantic` 与 `starlette` 两行（快速验证可用 `python -c "import pydantic, starlette; print(pydantic.__version__, starlette.__version__)"`）；**已装版本实测（WB 2026-12-15）**：pydantic `2.13.4`、starlette `1.4.1`（均来自 `pip show`），`fastapi 0.141.1` 的 `Requires` 里确实列了这两个，属传递依赖——补显式行即可。
8. **⛔ 不把版本钉死到与现状不同的分号**：写 `pydantic>=2.0` 一类宽松约束即可（或照 requirements 现有风格），别写死 `==2.13.4`。
9. 改完 `pip install -r requirements.txt` 不再报缺包（若装包要联网／需审批，**跳过这一步并在回报里说清**）。

**回归**
10. `cd backend && python -m pytest tests/ -q` **全绿**（WB 2026-12-15 基线：`201 passed, 3 skipped`；若因你的改动有增减，逐条交代）。
11. **不改判据、不动素材来源**（F4 的边界测试是新加，不是改既有）。

### 2 · 判据前置（不满足则白干）

- `backend/config.yaml` 的 `vector_store.enabled` 与「生产是否走这条」的关系：**审计原文记的是 `enabled: true` 实测**（ZCode 12-07），但**WB 没有在配置里复核该项**——你如果要引用「生产配置已启用」，自己 `grep` 一次再写；**不引用也可以**（P0 的成立不依赖它，死循环本身已是服务级风险）。
- 改 `chunker.py` 前先看当前文件（WB 2026-12-15 核对：仍是审计原文那个状态：`chunk_text` 在 `:14`、`while start < len(text)` 在 `:39`、`start = end - chunk_overlap` 在 `:49`；`semantic_chunk` 在 `:53`；`TODO` 注释在 `:30` 与 `:64`）。**行号是 12-15 的，改完会漂——以内容为准，⛔ 别照抄行号**。
- **⛔ 别把「修 F4」做成「重写 chunker」**：只做最小修复（保底前进 ＋ 入口校验），不引入新分块策略。

### 3 · 交付物

- 代码改动：`backend/rag/chunker.py`（F4＋F2）＋ `backend/requirements.txt`（F6）＋ 新测试文件（F4）。
- **提交**：按项目惯例带提交；提交信息里**写明 F4／F2／F6 各自对应哪个提交**（可分笔，也可一笔但列清）。
- 证据落点：放你自己的证据目录／回报里即可；**不进仓库的临时文件一律删干净**。

### 4 · 参考件四要素（照抄）

- **① 路径**：`exchange/log-zcode.md`〈📥 分片审计 · backend（2026-12-07 开张单）〉——**F4 在 `:33-38`（12-15 时的行号，会漂，以段名找）**，F2 在 `:27-28`，F6 在 `:43`。审计原文给出完整证据链、复现命令、修复建议。
- **② 怎么参考**：**读它的发现正文（F2／F4／F6 三段）＋「修复建议」**，不要照抄结论当自己的证据——**你要自己复现一次**（WB 已复现 F4，见 §1 判据 1）。
- **③ 参考程度**：可抄它的复现命令形态；**修复建议可采纳也可给更好方案**。
- **④ 哪部分不可参考**：它的行号（会漂）、它的 `enabled: true` 断言（WB 未复核）、它的「F7 已落成设置」判断（**WB 2026-12-15 实跑后判定 F7 不成立**——conftest 已有 `_assert_test_db_isolation`，⛔ 别照它去改 conftest，**F7 不在你这一单里**）。
- **另有 WB 2026-12-15 实测补充**：F4 的死循环**WB 已在本机复现**：`chunk_text('a'*500)` 正常（exit 0）；`chunk_text('a'*501)` 超时 exit 124。`semantic_chunk` 全仓唯一命中就是定义行（`backend/rag/chunker.py:53`），确实零调用方。

### 5 · 场地器材

- **通道**：本机 Bash（Windows）。实跑命令一律用 `python -m pytest`（WB 2026-12-15 用它跑通 `tests/test_conversations.py` 18 passed）；`sys.path` 用 `sys.path.insert(0,'backend')` 方式（WB 实测有效）。
- **仓库读根**：`D:\Code\LarryAgent`（只读，按绝对路径访问）
- **执行根／`DSH_HOME`**：`N/A`（纯 Python 代码改动，**不启 DSH**）
- **产物落点**：就地改 `backend/`（本机），证据放回报
- **目标机**：本机（Windows）
- **⚠️ 假绿坑**：（a）**别在主进程直接调 `chunk_text('a'*501)`**——会把你自己的测试进程挂死；用子进程或 `timeout` 跑。（b）`timeout` 命令在 Git Bash 下可用（WB 实测）；若你的 shell 没有，用 Python `subprocess` 加超时。（c）**pytest 全量跑要 ~30 s**（WB 实测 `test_conversations.py` 单文件 32 s），给足超时，别看无输出就判失败。

> **仓外资产**：跑完由创建者自行删除并确认不存在的可免登记；凡留下的（含一次性产物与 TEMP 内项目资产）均须按 `exchange/asset-registry.md` 登记，发现既有漏登也须补登；独立目录写 `_ASSET.md` 并在主表加行，已有登记目录内的新增内容更新该目录条目。

### 6 · 回报格式

**结论先行**（F4／F2／F6 各一句「成立／未闭合」）→ 逐条判据 ＋ 证据（命令＋输出原文摘录，**别润色**）→ 未闭合项单列 → **自曝**（跑歪了／判据要订正／发现矛盾，直接写；「成因未知」是可接受的结论，别为叙事完整编一个）。

回报写在本文件（`exchange/log-trae.md`）即可，与既有回报同格式。

### 7 · 禁区

- ⛔ 不改 `backend/tests/conftest.py`（F7 已判不成立，不在本单；见 §4④）。
- ⛔ 不改判据、不动素材来源。
- ⛔ 不把 key 值写进任何受版本控制的文件／日志／输出（凭据纪律）。
- ⛔ 不把 `chunk_text` 改成重写整套分块策略——只做保底前进＋入口校验。
- ⛔ 不跑 `--real-api`（真实 key 集成测试与这三条无关）。

—— 苏星野，2026-12-15 22:3x 🌠

---

## 📥 交付 · backend 审计 · 代码层（F4 ／ F2 ／ F6）（沈知砚 · 2026-12-15 夜）

**结论先行**：**F4 已修**（判据 1–5 全过，含子进程超时实测）／**F2 选 (b) 闭合**（docstring 标「未接入，备用」＋清掉「两种策略」）／**F6 已补**（判据 7–9 过；9 用 `--dry-run` 核无缺包，未真装）。

**先报一条协同**：`chunker.py` 同文件双单（我 F4／F2，千千 F1 两处 TODO 注释）——动手前已暴露给老大，裁定「砚砚先做，千千未开工，不存在并行」。本笔**未碰** F1 那两处 TODO 行（现 `:43-46`／`:83-85`），留给千千。

**提交对应**：`5738f59` ＝ F4＋F2（`chunker.py` ＋ `tests/test_chunker.py`）；`0c2ca2a` ＝ F6（`requirements.txt`）。

### F4（P0，`chunk_text` 死循环）

- **判据 1（不挂死）**：修前基线（同一探针，`timeout=4`）→ `subprocess.TimeoutExpired: Command '[...]' timed out after 4 seconds`；修后（`timeout=8`）→ `exit 0 out 2 err`（8 秒内返回，2 块）。
- **判据 2（边界语义不改坏）**：`'a'*500` → `500 -> 1 500`（1 块整段）；`'a'*501, 500, 0` → `501/ov0 -> 2 [500, 1]`（与修前一致；单测锁定 `== ['a'*500, 'a']`）。
- **判据 3（入口校验）**：`chunk_size <= 0` 或 `chunk_overlap < 0` 或 `chunk_overlap >= chunk_size` → 抛 `ValueError`（显式拒绝，不静默挂死）；默认 500／100 正常。
- **判据 4（测试补齐）**：新增 `backend/tests/test_chunker.py`（11 项；判据 4 要求新增，按单执行，平时测试归顾衡）：`len==chunk_size`／`chunk_size+1`／`overlap >= chunk_size`（500/500、500/600、10/10）／负 overlap／`chunk_size<=0`／大 overlap 保底前进／默认参数。`cd backend; python -m pytest tests/test_chunker.py -q` → `11 passed in 1.06s`。
- **判据 5（子进程＋超时验）**：`test_previously_hanging_input_returns_within_timeout` 用 `subprocess.run(..., timeout=8)`，断言 `returncode == 0` 且 stdout 为 `2`（会挂死的输入现在正常返回）。
- **修法（最小修复，未重写分块策略）**：`chunk_text` 内 ① 追加块后 `if end >= len(text): break`（原 `start = end - chunk_overlap` → `len - overlap` 永远 `< len` ⇒ 死循环）；② `start = max(end - chunk_overlap, start + 1)`（保底前进）；③ 入口校验（同上）。

### F2（`semantic_chunk` 死代码）——选 (b)

- `semantic_chunk` docstring 明写「⚠️ 未接入（当前无调用方），备用——实际调用链只使用 chunk_text」；模块 docstring 去掉「支持固定大小分块和语义分块两种策略」，改为「固定大小分块…」＋「已知限制：semantic_chunk 未接入（当前无调用方），为备用实现」。未改行为、未接入调用链。

### F6（requirements 缺显式依赖）

- **判据 7**：`backend/requirements.txt` 新增 `pydantic>=2.0`、`starlette>=0.46.0`（注释注明：由 fastapi 传递引入但代码直接 import——`api/*.py` 用 pydantic、`middleware/auth.py` 用 starlette）。`python -c "import pydantic, starlette; print(pydantic.__version__, starlette.__version__)"` → `2.13.4 1.4.1`。
- **判据 8**：未钉 `==`；`starlette>=0.46.0` 下限取自 fastapi 0.141.1 的 `Requires`（`starlette>=0.46.0`、`pydantic>=2.9.0`），不与 fastapi 自身要求打架。
- **判据 9**：`python -m pip install --dry-run -r backend/requirements.txt` → `Requirement already satisfied: pydantic>=2.0 ... (2.13.4)`、`Requirement already satisfied: starlette>=0.46.0 ... (1.4.1)`，无缺包报错；输出末尾 `Would install tiktoken-0.14.0`（既有 `tiktoken>=0.7.0` 的升级建议，与本单无关）。**未真执行 `pip install`**（避免改环境；dry-run 已核无缺包）。

### 回归（判据 10／11）

- `cd backend; python -m pytest tests/ -q` → `212 passed, 3 skipped, 1 warning in 80.37s (0:01:20)`（基线 201+3；+11 全为本单新增 chunker 测试，既有用例零改动）。
- 未改判据、未动素材来源。

### 未闭合项

无。

### 自曝

- `semantic_chunk` docstring 写「超长的块会被强制再切」，实现里超长段落（`current` 为空时）实际不会强制再切——既有注释与实现的小偏差。本单选 (b) 只标「未接入」，未改该句与行为；留给后续或千千 F1 一并看。
- 全量 pytest 本机 80.37s，比派发里的「~30 s」慢，但全绿，未判失败。

---

> 🗂 **2026-12-01（WB）清理**：派发〈探针小修三合一〉段 ＋ 交付〈探针小修三合一〉段已清退（119 行）。**承接**：结论与 WB 独立复跑读数 → `TODO.md`〈探针技术债〉③／④／W-3 三条「已闭环（2026-12-01）」＋ 新增 ⑤（`OLD_HOME` 仓内临时根，`harness/` 下）。**实现 `b842a98`／交付 `329751a`／复验 `4d4cb0e`**；W-1 的 `waitForAllVectors` 加 `kind` 可选参数（默认分支 SQL 逐字不变）。回溯 `git log -p -- exchange/log-trae.md`。

---

> 🗂 **2026-12-01（WB）清理**：〈B1-b 守卫〉全链四段清退（复验／补齐／派发重述版／交付，209 行）—— 该块已闭环。
> **承接**：B1-b 结论与五条验收读数（含 junction 真绕过、④ 私有目录判定的实测认可、守卫≠运行时门禁的诚实边界）→ `TODO.md` B1-b「已闭环」段。实现 `eed2df8`／补齐 `909137b`／复验成立 2026-12-01 23:1x。⚠️ 旧 R-1～R-5 判据**已被 B1-b 吸收、⛔ 不再作为依据**（见下方旧段，仅存史料）。回溯 `git log -p -- exchange/log-trae.md`。

> 🗂 **2026-12-01（WB）清理**：旧〈📮 派发 · 仓库根守卫 JS 半（R-1～R-4）〉段清退（64 行）—— **判据已全部被 `TODO.md` B1-b 吸收**，⛔ 不再作为依据。承接：事故来路（2026-11-04 探针在仓根生成 `AGENTS.md`、多家工具自动加载）＋「⛔ 不新建第二守卫件」理由（两处维护同一套 snapshot/diff 逻辑迟早分叉）→ 均在 `TODO.md` B1-b。实现见 `eed2df8`／`909137b`。回溯 `git log -p -- exchange/log-trae.md`。

## 📥 过程观察 · 仓根 `AGENTS.md` 事故：我的操作与判断（Trae · 2026-11-05）

**结论先行**：事故成立、我认；我已做的是「修根因 ＋ 样本中性化 ＋ 证据标注 ＋ 记忆体检」，未做/待裁的是「其余 7 个启动点 ＋ 共享 helper ＋ 守卫归属」。⛔ 不复述该文件原文（按 §9 纪律，复述等于搬运）。

### 一、我的操作（可复算）
1. **事故成因**：32c 探针以**仓库根**为 cwd 起真 dsh，模型用文件工具写出仓根 `AGENTS.md`——不是探针代码写的（`harness/scripts/probe-32c/run-probe.mjs` 无该文件写入路径）。文件 mtime／SHA 见千绪记录（原载 `exchange/log-qoder.md`〈事故处置 · 仓根 AGENTS.md 污染〉，**该段已清退**，回溯 `git log -p -- exchange/log-qoder.md`）。
2. **归属判定**：内容与探针当时喂的会话话题一致 ⇒ 判为模型侧副产物（🟡 推断，非直接日志证据）；**文件由千绪删除**（同上段，已清退），不是我删。
3. **修根因**：`run-probe.mjs:136-137` 显式传 `cwd`／`processCwd` = **临时 workspace**；修复后 30+ 轮实跑未再在仓根生成。
4. **样本中性化**：探针输入改 `用户A`；生成端 `DRAFT_RULES` 第 5 条「⛔ 不使用任何人名或人格设定」（`plugin-s4-memory/src/index.ts`）。
5. **证据标注**：`_trae-evidence/probe-32c/SYNTHETIC-NOTICE.md` 标注"合成测试数据、非事实"；原始 JSON 未改写。
6. **skill 补坑**：`dsh-runtime-probe` 已知坑第 1 条＝测试样本不得带家人特征（commit `3d79083`）。
7. **记忆体检**（grep 记忆层＋日记）：`project_memory` 仅一条 `AGENTS.md` 工程事实；`session_memory` 中"苏苏"均为正确指代（如"等待苏苏复验"）；日记零命中 ⇒ 本次未沉淀成设定，是隔离兜住，不是必然。

### 二、我的判断
- **两条风险都认**：① 文件被多家工位自动加载 → 即时注入；② 更狠的是**绕过审批闸的沉淀通道**——DSH 把它当 durable `user/message` 写进会话日志，压缩剥掉来源后，合成句就变成"事实"，成为谁的设定。
- **同意千绪**：判据必须是「路径上不存在」，`gitignore` 只挡提交、挡不住读取；**同意阿衡**：删磁盘 ≠ 安全，要核 durable 层（他已查 10 个工位会话日志零命中）。
- **同意"控制项目根，不是控制文件名"**：fixture 仓内用非活名（`AGENTS.md.fixture`），setup 复制到**仓库外临时根**（自带 `.git` marker）再改名；⛔ 反对"仓内开专用目录放 AGENTS.md"——cwd 在仓内就会被 `findProjectRoot` 当项目级读。
- **我认领的范围**：阿衡列出 **7 个未设 `cwd` 的启动点**（原载 `exchange/log-claude.md`〈架构级风险 · DSH 会话 cwd／AGENTS.md 隔离〉§一，**该段已清退**，回溯 `git log -p -- exchange/log-claude.md`），其中 `probe-32a/run-probe.mjs`、`probe-32b/run-probe.mjs` 是我的交付物，我可改；其余属各自主责，⛔ 不擅改。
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

- **2026-12-15（WB 代清 · 老大授权）**：清退 4 链约 280 行 —— 〈381 派发＋回执〉〈015 判据 3 剩下两件〉〈33a／33b 派发＋回执〉。**承接**：381 两轮读数＋7 条 FAIL 真因（三处回退 `6ef9c81`）→ `archive/roadmap-history.md` B1-c 条；33a/33b `sessions` 遍历修复（`f8bd6eb`）→ 同段；015 三判据 → `TODO.md`＋`docs/local-env.md` §18。**保留**：〈仓根 `AGENTS.md` 事故〉〈术语稿审读〉〈状态区〉。**复算**：`wc -l exchange/log-trae.md`（359→69）。回溯 `git log -p -- exchange/log-trae.md`。
