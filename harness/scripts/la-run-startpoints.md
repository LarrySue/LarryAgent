# la-run 启动点清单（B1-c · 现场重建）

> **生成**：2026-12-02，沈知砚（Trae）。**性质**：B1-c 第一步交付，**待 WB 复核后**才动代码。
> **口径**：只登记「会直接或间接起真 dsh 的入口」。组件（被别的入口拉起的脚本）也列，但标注归属调用方。
> ⚠️ **新增入口须自行加进本清单**（本清单没有强制拦截，只靠自查）。
> 📌 **2026-12-03 状态**：§1／§2 表中计划内本地入口**均已接入** `assertDshHomeIsolated` ＋ `markUnguarded`（表内「现状」列保留迁移前口径，便于回溯）。

## 0 · 结论先行

| 统计 | 数 |
|---|---|
| `harness/scripts/` 下脚本文件（`*.mjs`/`*.sh`/`*.cjs`/`*.cmd`） | **61** |
| 判定会起真 dsh 的入口（直接＋间接） | **29**（本地 24 ＋ 远端 CVM 5） |
| 已接入断言/标记的本地入口 | **23／23**（计划内全量；2026-12-03） |
| 内置自调 `la-run` 的入口 | **0**（走启动器是调用方式，不是脚本内自调） |
| 本轮计划迁移（本地） | **23**（24 − 例外 1） |
| P0 实跑状态 | ✅ **已实跑**（2026-12-02，测试 key）：7/7 PASS、守卫 `green`、entry 126.9 ms、真实 home 零变化 |
| 例外（不迁） | **1**：`run-372-dialect-e2e.mjs`（`DSH_HOME` 是靶子本身） |
| 远端（只登记，本轮不迁） | **5** |
| 旧口径「7 个启动点」 | **作废**，与现场不符 |

复算命令（本机 Windows，仓根执行）：

```powershell
Get-ChildItem -Recurse -File harness/scripts -Include *.mjs,*.sh,*.cjs,*.cmd | Measure-Object
# SDK 直起：13 个文件；CLI spawn：15 个文件；两者并集＋间接包装、去掉纯工具，得 29
```

## 1 · 本地入口（24）

字段说明：`cwd 现状`＝dsh 子进程实际工作目录；`DSH_HOME 现在`＝当前指向；`迁移后`按 `la-run` 口径为 `<执行根>\home`，例外见 §4。

### P0 · 事故过（先迁）

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 1 | `probe-32c/run-probe.mjs` | 32c 草稿/审批流探针 | 是（SDK） | 临时 workspace ✅ | 临时 home ✅ | **2026-11-04 仓根写出 `AGENTS.md`**（已修 `:136-137`） | 直跑 |

### P1 · 起真 dsh 且危险面最大（真实 home 或 cwd=调用者 cwd）

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 2 | `dsh-prompt.mjs` | SDK 通道单轮 prompt（Tauri 客户端同源） | 是（SDK） | 调用者 cwd ❌ | 真实 `~/.dsh` ❌ | 无 | 直跑 |
| 3 | `dsh-probe-capability.mjs` | SDK 能力边界探针 | 是（SDK） | 调用者 cwd ❌ | 真实 `~/.dsh` ❌ | 无 | 直跑 |
| 4 | `015-preset-probe/run-probe.mjs` | 在真实 profile 内 boot 探针 | 是（CLI） | 调用者 cwd ❌ | `~/.dsh`（env 可覆盖）❌ | 无 | 直跑 |
| 5 | `probe-32a/run-probe.mjs` | 32a 探针 | 是（SDK） | 调用者 cwd ❌ | 临时 ✅ | 无 | 直跑 |
| 6 | `probe-32b/run-probe.mjs` | 32b 探针 | 是（SDK） | 调用者 cwd ❌ | 临时 ✅ | 无 | 直跑 |
| 7 | `run-33a-answerer-e2e.mjs` | 3.3-a 审批接入验收 | 是（SDK） | 调用者 cwd ❌ | 临时 ✅ | 无 | 直跑 |
| 8 | `run-33b-remote-approval.mjs` | 3.3-b 跨进程审批验收 | 间接（起 peer） | `HARNESS`（仓内）❌ | 临时 ✅ | 无 | 直跑 |
| 9 | `33b-thin-client.mjs` | 33b 薄客户端（被 #8 拉起） | 是（CLI） | `S33B_CWD`＝调用者 cwd ❌ | 父进程传入 ✅ | 无 | 直跑 |
| 10 | `run-36-memory.mjs` | 3.6 记忆验收 | 是（SDK） | 调用者 cwd／子进程 `HARNESS` ❌ | 临时 ✅ | 无 | 直跑 |
| 11 | `embed-probe/p02-dsh-integration.mjs` | P0② 真实装配面验证 | 是（SDK） | 调用者 cwd ❌ | 临时 ✅ | 无 | 直跑 |
| 12 | `archive-manifest/live-smoke.mjs` | 存档清单 live 烟测 | 是（SDK） | 调用者 cwd ❌ | 临时 ✅ | 无 | 直跑 |
| 13 | `s0-kill-child.mjs` | S0 kill-client 子进程 | 是（SDK） | 父（测试）决定 | 参数传入 ✅ | 无 | 直跑 |

### P2 · 起真 dsh，home 已隔离但 cwd=仓库根

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 14 | `run-34-compaction.mjs` | 3.4 compaction 验收 | 是（Driver） | `REPO` ❌ | 临时 ✅ | 无 | 直跑 |
| 15 | `verify-a-landing-profile.mjs` | A 落地生产 profile 验收 | 是（Driver） | `REPO` ❌ | 临时 ✅ | 无 | 直跑 |
| 16 | `run-381-driver.mjs` | 3.8.1 driver 验收 | 是（Driver） | `REPO` ❌ | 临时 ✅ | 无 | 直跑 |
| 17 | `381-driver-host.mjs` | 3.8.1 驱动宿主（被 #16 拉起） | 是（real 模式） | 继承 `REPO` ❌ | 参数传入 ✅ | 无 | 直跑 |
| 18 | `workspace-probe/run-wksp-probe.mjs` | workspace 插件行为实测 | 是（CLI） | `REPO` ❌（可能有意） | 临时 ✅ | 无 | 直跑 |

### P3 · 起真 dsh，cwd/home 已相对安全

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 19 | `dsh-console/bridge.mjs` | 调试台 bridge | 是（Driver） | `D:\Temp\DSH-Dev-Temp` ✅ | 临时 ✅ | 无 | 直跑 |
| 20 | `run-372-dialect-e2e.mjs` | 3.7.2 拒绝方言 e2e | 是（CLI） | `<S372_ROOT>\ws` ✅ | 工程 `.dsh-home` ⚠️ | 无 | 直跑 |

### P4 · 间接入口（经 vitest／包装器起 dsh）

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 21 | `run-s0-e2e.mjs` | S0 e2e 一键复跑 → vitest | 间接 | `HARNESS`（测试侧决定） | 测试侧临时 | 无 | 直跑 |
| 22 | `run-s0-resume.mjs` | 3.2 resume 复跑 → vitest | 间接 | 同上 | 测试侧临时 | 无 | 直跑 |
| 23 | `s0-run-with-file-key.mjs` | 凭据文件→env 桥（包装 #21/#22） | 间接 | `HARNESS` | 测试侧 | 无 | 直跑 |
| 24 | `run-real-api.mjs` | 真实调用 vitest 入口 | 间接 | `HARNESS` | 测试侧 | 无 | 直跑 |

## 2 · 远端入口（CVM／WSL，5，本轮不迁只登记）

| # | 路径 | 干什么 | 起真 dsh | cwd 现状 | DSH_HOME 现在 | 上次事故 | 现状 |
|---|---|---|---|---|---|---|---|
| 25 | `cvm-probes/cvm-step0.sh` | CVM step0 stdio PoC（调 `dsh-prompt`） | 是 | `~/harness` | `~/.dsh`（unset）❌ | 无 | 远端直跑 |
| 26 | `cvm-probes/cvm-task1-probe.sh` | storage-sqlite 探针（调 `dsh-prompt`） | 是 | `~/harness` | `~/.dsh` ❌ | 无 | 远端直跑 |
| 27 | `cvm-probes/cvm-task1-verify.sh` | 落盘核对（调 `dsh-prompt`） | 是 | `~/harness` | `~/.dsh` ❌ | 无 | 远端直跑 |
| 28 | `cvm-probes/cvm-acp-probe.mjs` | ACP 契约探针 | 是 | 远端 cwd（session cwd=`/home/ubuntu/acp-work`） | 调用者 | 无 | 远端直跑 |
| 29 | `cvm-probes/cvm-acp-resume.mjs` | ACP resume 行为 | 是 | 同上 | 调用者 | 无 | 远端直跑 |

## 3 · 排除清单（32 个，不起真 dsh）

| 组 | 文件 | 排除理由 |
|---|---|---|
| 启动器/守卫本体 | `la-run.mjs`／`la-run.sh`／`la-run.cmd`／`embed-probe/probe-guard.mjs` | 不是被迁对象 |
| 假 ctx／直接打函数 | `embed-probe/` 其余 11 个（p02-recall、p02b-score-dist、p08、p31、p34、p221、p222、p223、p3holes-a、ts-embed、compare） | 不起 dsh 运行时 |
| 直接驱动持久化层 | `run-321-semaphore-release.mjs`、`321-lease-child.mjs`、`probe-32c/migration-check.mjs`、`archive-manifest/probe.mjs` | 不经 dsh，直接打库 |
| 无模型验收件 | `gate3-write-probe.mjs` | 不调模型，只验启动器 cwd |
| sandbox 探针 | `sandbox-probe/` 4 个 | 只起沙箱 runner/cordis，不起 dsh |
| CVM 安装/配置 | `cvm-setup-profile2.sh`、`cvm-task1-setup.sh`、`cvm-acp-setup.sh`、`cvm-sqlite-probe.cjs`、`cvm-landlock-verify.mjs` | 只装插件/验锁，不起模型 |
| 桩／界面 | `381-stub-dsh.mjs`、`dsh-console/index.html` | 桩 dsh／页面 |

## 4 · 🔴 语义冲突与裁定（WB 复核 2026-12-02）

### 已裁（WB）

1. **`run-372-dialect-e2e.mjs`：例外，保留工程 home** ✅ 采纳。`DSH_HOME` 就是靶子本身，迁走＝挪靶。⛔ 不给 `la-run` 加 `--dsh-home` 覆盖口（新功能另立单）。
2. **`workspace-probe/run-wksp-probe.mjs`：可迁**（WB 读完 J1–J6：只判插件数据模型行为，不读仓根内容）。⚠️ 验证条件：**先跑原状态取 J1–J6 → 迁到 `<根>\workspace` → 再跑一次对比**；不一致即停手回 WB。
3. **`dsh-prompt.mjs`：可迁**（WB 实核：GUI 验证入口，非主干产品链路；`client/src/api.ts` 连的是 `/api`）。脚本保持可独立运行；⛔ 不碰 `client/`（老大 2026-12-02 已定弃 Tauri、改走 DSH 客户端）。

### 已定：播种方案 a-1′（2026-12-02 实测，详见 `exchange/log-trae.md`）

4. **`dsh-prompt`／`dsh-probe-capability`／`015-preset-probe` 不自带 home 播种** → 采用 **a-1′**：
   - **拷**顶层 6 个小文件（`cordis.yml`／`cordis.patch.yml`／`package.json`／`pnpm-lock.yaml`／`pnpm-workspace.yaml`／`.dsh-module-fallback`，共约 223 KB）；
   - **junction** `profiles/sdk/node_modules` → 源 profile 的 `node_modules`（628 MB 不搬）。
   - 实测：播种 **91 ms**；无 key 起一次 `dsh-prompt`（session 建立、events=13）后，源 `node_modules` 文件数 22231／最新 mtime 仍 2026-11-22／`.modules.yaml` hash 不变；源顶层 mtime 不变。可变面（`sessions/`／`storages/`／`larry-memory.db`／`profiles/node_modules` fallback）全落临时 home。
   - ⚠️ 纯整目录 junction **不成立**：`--dump-config` 会重写 `profiles/sdk/cordis.yml`（223 B 模板，`docs/dsh/dsh-migration.md:885` 已载明幂等）⇒ a-1′ 把它拷成本地副本即可接住。
   - ⚠️ **配置取舍（WB 2026-12-02 指定写入）**：`cordis.patch.yml`（真配置，1649 B）随播种**拷进临时 home**，运行期改动随 home 一起消失。⇒ **要改配置请改源 `.dsh-home/profiles/sdk/cordis.patch.yml`，⛔ 不要在运行中的执行根里改**（正常用法没问题：下次播种自动带上）。
   - 其余入口（#5–#8、#10–#13、#19）已自带 `mkdtemp + cpSync` 播种，不受此影响。

### 🔴 所有迁移入口的共同硬约束（WB 2026-12-02 定，写进入口而非脚本开头）

1. **跑前断言三件，失败即 exit**：① `DSH_HOME` 不在仓根之下；② `DSH_HOME` 不在 `$env:USERPROFILE`（真实 home）之下；③ `cwd` 在仓外。
2. **断言打在「真正起 dsh 的那一刻」**，⛔ 不是脚本开头（开头通过、中途被覆盖也不行）。
3. **直跑标记**：未经 `la-run`（无 `LA_RUN_GUARDED=1`）时，打 `UNGUARDED`。

> ⚠️ 禁 `$home`／`$profile` 只是第 1 条的一个实例，⛔ 别把「改名」当成解。

### ⚠️ 播种方案适用边界（2026-12-03 实测）

- **a-1′ 只适用于「不写 profile `node_modules`」的入口**（当前：`p02`，已改并实测 P4 2/2、源零变化）。
- **要往 `@larryagent` 装插件／跑 `dsh plugin add` 的入口不能直接用**：`node_modules` 是 junction ⇒ 写会落到源 profile。涉及：32a／32b／32c／33a／33b／34／36／live-smoke／verify-a／workspace-probe。
- 可选方案（待 WB 裁）：A 保留整拷；B 造 a-1″（顶层逐项 junction ＋ `@larryagent` 实拷）；C 缓存池。
- ⛔ 未定前不改这 11 个的播种方式。

## 5 · 迁移后 DSH_HOME 口径（预留栏）

除 §4 的例外（#20 保留工程 home；#4/#2/#3 需先定 profile 副本方案），其余本地入口迁移后统一：

- `cwd` ＝ `<执行根>\workspace`（仓外）
- `DSH_HOME` ＝ `<执行根>\home`（仓外）
- `--evidence` ＝ 已登记证据目录（见 `exchange/asset-registry.md`）
