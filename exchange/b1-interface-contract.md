# B1-a／B1-b 接口约定（WB 2026-12-01 定 · 并行开发共用）

> **为什么要有这份文件**：B1-a（启动器）与 B1-b（守卫）**并行开发**，B1-a 在入口／出口各调一次守卫。
> 若两边对签名／返回值的理解不一致，**任一方自作主张改接口，另一方立刻崩**。
> ⇒ **本文件是两边唯一的接口依据**。⛔ 任何一方要改签名，**必须先回 WB**，⛔ 不得边做边改。
>
> **落点**：本文随 `exchange/log-trae.md`／`log-claude.md` 的派单引用。⚠️ 属交流区临时件，定稿后由 Qoder 决定是否升格进 `docs/local-env.md`（B1-d）。

---

## 一、`createRepoGuard(opts)` —— 检测（B1-b 实现，B1-a 调用）

### 签名

```js
export function createRepoGuard(opts = {}) → GuardInstance
```

### 入参 `opts`

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `repoRoot` | `string` | ✅ | 仓库根**绝对路径**。⚠️ 由调用方传入，⛔ 不由守卫 `process.cwd()` 猜 |
| `execRoot` | `string \| null` | ⬜ | 执行根绝对路径（`<根>`）。传 `null` 表示「还没建根」，此时跳过第 ③ 包 |
| `dshHome` | `string \| null` | ⬜ | `DSH_HOME` 绝对路径。传 `null` 则跳过「`DSH_HOME` 内部」这半个包 |
| `privateDirs` | `string[]` | ⬜ | 私有目录**相对 `repoRoot`** 的路径；默认 `['.claude','.trae','.zcode','.qoder']` |
| `conventionalNames` | `string[]` | ⬜ | 「约定名」清单；默认取 B1-b 判据里的那套（含 `AGENTS.md`／`CLAUDE.md` 等），**须与 Python 半共用同一份清单** |
| `label` | `string` | ⬜ | 输出标签，默认 `'repo'` |

⚠️ **`repoRoot` 必填且有类型校验**：缺失／空串／非绝对路径 ⇒ **立即 `throw`**，⛔ 静默降级。
（沿用 `createHomeGuard` 的既有做法：`root` 必填、空则 throw。）

### 返回值 `GuardInstance`

```js
{
  label: string,
  repoRoot: string,          // realpath 归一后的实际值
  before: Snapshot,          // 入口快照，结构见「三」
  verify(): VerifyResult,    // 出口比对
}
```

⚠️ **只做「入口取快照 ＋ 出口比对」两件事**，⛔ 不主动 kill、⛔ 不改名、⛔ 不转存证据 —— 这些是**调用方（B1-a）的处置动作**，守卫只负责**判定**。

### `verify()` 返回 `VerifyResult`

```js
{
  label: string,
  ok: boolean,               // true = 绿（无红）
  level: 'green' | 'yellow' | 'red',   // 见「二」
  red: Violation[],          // 红项明细，绿时为空数组
  yellow: Violation[],       // 黄灯明细，可为空
  diffs: string[],           // 人类可读的一行一条，直接可打印
  before: Snapshot,
  after: Snapshot,
}
```

### `Violation` 结构

```js
{
  pkg: 'repo-root' | 'ancestor-chain' | 'untracked-md' | 'exec-root' | 'dsh-home' | 'private-dir',
  path: string,              // 归一后的绝对路径
  detail: string,            // 一行说明（谁、什么、为什么判这条）
}
```

---

## 二、判定等级（**唯一权威，⛔ 别各解各的**）

| 情形 | 等级 |
|---|---|
| 四面包全部干净 | **`green`** |
| 仓根存在**未跟踪的顶层 `.md`**，且**不是约定名** | **`yellow`**（附快照，⛔ 不阻断） |
| 仓根存在**未跟踪的顶层 `.md`**，且**是约定名** | **`red`** |
| 祖先链上出现约定名文件／目录 | **`red`** |
| `execRoot` 内部出现约定名 | **`red`** |
| `DSH_HOME` 内部出现约定名 | **`red`** |
| 私有目录（`.claude` 等）内出现任何新增／变化 | **`red`** |

⚠️ **`yellow` 与 `red` 同时存在 ⇒ `level = 'red'`**（红压黄）。
⚠️ **`ok` 只在 `level === 'green'` 时为 `true`** ⇒ 调用方判「要不要作废会话」只看 `ok`，⛔ 不要自己去比 `red.length`。

---

## 三、`Snapshot` 结构（入口／出口一致）

```js
{
  repoRoot: string,          // realpath 归一
  takenAt: string,           // ISO 时间
  entries: {                 // key = 归一后的绝对路径
    [absPath: string]: {
      pkg: string,           // 所属包，见 Violation.pkg
      kind: 'file' | 'dir' | 'absent',
      mtimeMs: number | null,
      size: number | null,
      sha256: string | null, // 只对大文件以外算；⚠️ 不做全树 hash（B1-a 明令）
    }
  }
}
```

⚠️ **不做全树 hash** —— B1-a 明令「⛔ 不做全树 hash」。守卫只对**命中包内**的条目算指纹，⛔ 不遍历整个仓库。

---

## 四、`makeIsolatedTree(opts)` —— 构造（B1-b 实现，探针调用）

### 签名

```js
export function makeIsolatedTree(opts = {}) → IsolatedTree
```

### 入参 `opts`

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `layers` | `{home?, repo?, workspace?}` | ⬜ | 各层 `AGENTS.md` 的内容（字符串）。缺省则**不建该层文件** |
| `withGitMarker` | `boolean` | ⬜ | 是否在 `repo/` 下建空 `.git` 目录作 marker；默认 `false` |
| `prefix` | `string` | ⬜ | 临时目录前缀，默认 `'isolated-tree-'` |

### 返回值 `IsolatedTree`

```js
{
  root: string,           // mkdtemp 出来的根（在 os.tmpdir() 下）
  home: string,           // root/home
  repo: string | null,    // root/repo（withGitMarker 时才有意义，但目录总建）
  workspace: string,      // root/workspace
  dispose(): void,        // 删 root（⛔ 不判红；失败见下）
  disposeFailed: boolean, // dispose 是否失败
}
```

⚠️ **`root` 必须落在 `os.tmpdir()` 下，且祖先链上没有 `.git`** —— 这是整个隔离的前提（顾衡 2026-11-04 方案 A）。
⚠️ **⛔ 不许建在仓库内部**（会向上锚到真实 `.git`）。
⚠️ `dispose()` **失败时只置 `disposeFailed = true` 并打印**，⛔ 不抛、⛔ 不判红（环境问题 ≠ 测试失败）。

---

## 五、B1-a 怎么用这两个（**调用顺序，⛔ 别调换**）

```
1. 建仓外根       → mkdtemp / <指定根>
2. 入口守卫       → const guard = createRepoGuard({ repoRoot, execRoot: 根, dshHome })
3. 注入环境       → LA_REPO_ROOT=<仓根> ／ PYTHONPATH=<仓根>/backend
4. 以 <根>/workspace 为 cwd 起命令
5. 出口守卫       → const r = guard.verify()
6. 处置           → r.ok ? 正常收尾 : 作废（kill 按执行根 → 根改名 .ABORT-<ts> → 证据当次转存）
7. 打印五字段＋pwd -P
```

⚠️ **第 2 步必须在第 4 步之前**（入口快照要在任何命令跑之前取）。
⚠️ **第 5 步必须在第 6 步之前**（先判定，后处置）。
⚠️ **`verify()` 不负责 kill／改名／转存** —— 那是第 6 步的事，⛔ 别塞进守卫里。

---

## 六、两边分工与交付顺序

| | B1-b（砚砚） | B1-a（阿衡） |
|---|---|---|
| 实现 | `createRepoGuard()` ＋ `makeIsolatedTree()`，都在 `probe-guard.mjs` | 启动器本体（la-run），**调**上面两个 |
| 交付物 | 守卫＋双导出＋`--negtest` 扩展 | 启动器脚本 ＋ 一份真实试跑读数 |
| **依赖** | 无（先做） | **可先写骨架，守卫接口按本文约定调** |

⚠️ **阿衡可先开工**：按本文签名写调用方，守卫没做完时可用一个**桩**（返回 `{ok:true, level:'green', diffs:[]}`）跑通启动器骨架，**待砚砚交付后换成真的**。
⚠️ **桩不得进最终交付** —— 交付前必须换成真守卫并跑通验收。

---

## 七、验收判据（两边各自的）

### B1-b（砚砚）
1. 干净绿
2. 约定名 ⇒ 红
3. 非约定名 `.md` ⇒ **黄灯，退出码不变**
4. `DSH_HOME` 写入 ⇒ 红
5. **经 junction／symlink 绕进仓 ⇒ 仍判红**（⚠️ 必须真造 junction，⛔ 不许只读代码判断）

### B1-a（阿衡）
1. 真实试跑输出**五项实际值**（仓库读根／执行根 `cwd`／`DSH_HOME`／产物落点／目标机）
2. `cwd` 与 `DSH_HOME` 的 `realpath` **都在仓库外**
3. 直跑（不经启动器）出现 **`UNGUARDED`** 标记，且**未成为默认路径**
4. 入口耗时 **≤ 1s**
5. Windows 下 `.sh` 与 `.cmd` **共用同一份实现**（⛔ 两份逻辑各写一遍）

---

## 八、诚实边界

- 守卫是**事后比对 ＋ 隔离**，⛔ **不是运行时门禁**：拦不住「跑之前树里就脏了」，也拦不住用户级加载面（`~/.claude/`、`~/.dsh/`）。产品级门禁另立（`TODO.md`〈产品级 D 门禁〉），**两回事**。
- 本约定只定**接口**，⛔ 不定实现细节（怎么扫、怎么算指纹，由实现方定，只要返回结构对得上）。
- ⚠️ **改接口须回 WB** —— 本文是并行开发的唯一依据，两边各改一版就必崩。

---

> **WB 2026-12-01**：本约定依 `TODO.md` B1-a／B1-b 原文 ＋ 顾衡 2026-11-04 方案 A ＋ 老大 2026-11-23 黄灯裁定写成。
> 任一方发现本约定与 `TODO.md` 冲突 ⇒ **以 `TODO.md` 为准**，并立刻回 WB 修本文。
