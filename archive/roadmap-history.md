# LarryAgent 路线图历史归档

> 本文件为**冷存储归档**，由 `TODO.md` 于 2026-08-17 治理时迁出，当时包括P0–P3 已完成阶段全文，后续完成的工作也会持续移入本文件
> 本文件的P0-P4指项目的初版设计指标，后续均为优化迭代
> 活跃 TODO 见根目录 `TODO.md`；检索用 Grep（按阶段标题，见本文档第一部分`### 目录`）。
> 排查 BUG / 做改动前先扫本文件。

---

### 目录

1. 最小聊天闭环：`### P0`
2. 记忆系统可用：`### P1`
3. 工具调用闭环：`### P2`
4. 流式+体验优化：`### P3`
5. PC客户端可用：`### P4`
6. 功能增强：`### 功能增强`，包括归档系统、UI/UX优化、测试层完善等多项内容
7. DSH-事实校准：`### DSH-1`
8. DSH-代码形态+环境准备：`### DSH-2`
9. DSH-核心能力 prototype ✅ **整段闭环（2026-10-18）**：`### DSH-3`（3.0～3.7 全族 ＋ 3.9 收口；⚠️ **3.8 延后至 DSH-5 前、不在归档内**）
10. DSH-差异化能力迁移（部分子阶段）：`### DSH-4`（③.4 读侧分流已归档；其余子阶段仍在 `TODO.md`）
11. 执行边界政策 · B1-c 迁移 ✅（2026-12-06 归档；远端 5 承接位仍在 `TODO.md`）：`### B1-c 迁移 · 执行边界政策`
12. 2026-12-23 整理 · 已闭环块冷存（升锚转正／DSH 3.0 重判／Antigravity 报告销账／backend 审计 等）：`### 2026-12-23 整理 · 已闭环块冷存（升锚转正＋0.3.0 收尾批）`

### P0 - 最小聊天闭环 ✅

> 能发消息、收回复、存历史

- [x] 修复启动时序：DB 目录创建移到 `get_db()` 之前
- [x] Qdrant 加 `enabled` 开关 + try/except 容错，P0 不依赖
- [x] VectorStore 改为 ChromaDB 内嵌方案，无需独立进程
- [x] 新增 `db/conversations.py`：会话与消息 CRUD
- [x] 实现 `/api/chat` 非流式（短期记忆 + LLM 调用，跳过长期记忆和工具）
- [x] 修复 LLM 客户端缓存 key：按 provider 而非 model name
- [x] 新增 `logging_config.py`：统一日志格式 + 第三方库降噪
- [x] config.yaml 补 `vector_store.enabled` / `logging` 段，统一 larry 命名
- [x] chat.py 加默认 system prompt
- [x] 申请 API Key 填入 `config.yaml`，端到端测试通过（2026-08-07）

### P1 - 记忆系统可用 ✅

> 能检索上下文，多轮对话有记忆，跨会话归档

**P1.1 - Embedding 模块** ✅

- [x] 重写 `models/embedding.py`，抽象基类 `EmbeddingProvider` + 工厂函数 `get_embedding_provider()`
- [x] 实现 `LocalEmbedding`：基于 `sentence-transformers` 加载 `BAAI/bge-small-zh-v1.5`（512 维，~95MB）
- [x] 实现 `OpenAIEmbedding`：兼容 OpenAI embedding API（备用方案）
- [x] `config.yaml` / `config.py` 中 embedding 段补 `local_model_name`、`base_url`、`hf_endpoint` 字段
- [x] 安装依赖 `sentence-transformers`，验证模型可加载、可生成向量、余弦相似度正确（2026-08-07）
- [x] 测试文件归档：`tests/test_embedding.py`（基础验证）、`tests/test_embedding_enhanced_version.py`（增强版：多维度语义、多语言、长文本、边界测试）

**P1.2 - ChromaDB 向量库 CRUD** ✅

- [x] 从 Qdrant 切换到 ChromaDB 内嵌方案：无需独立进程，零外部依赖
- [x] `vector_store.py` 全量重写：`asyncio.to_thread` 包装同步 ChromaDB 调用
- [x] `config.py` / `config.yaml`：`QdrantConfig` → `VectorStoreConfig`（path + collection_name）
- [x] 实现 `insert(points)`：`coll.upsert(ids, embeddings, metadatas)` 批量插入
- [x] 实现 `search(query_vector, limit, score_threshold)`：`coll.query()` + 余弦距离→相似度转换 + 阈值过滤
- [x] 实现 `delete(point_ids)`：`coll.delete(ids)`
- [x] `ensure_collection`：`get_or_create_collection(schema-free)`，ChromaDB 无需预先指定维度
- [x] 验证 `chunker.py` 分块结果与向量库 insert 数据格式对接

**P1.3 - DB 层补全** ✅

- [x] `db/conversations.py` 补 `get_messages(conversation_id, limit)` 方法：最近 N 条消息，时间正序
- [x] `memory/engine.py` 的 `get_short_term_memory` 改为调用 `conversations.get_messages()`，消除直接 SQL
- [x] 新建 `db/memories.py`：`create_memory` / `get_memory` / `list_memories` / `update_memory` / `deactivate_memory` / `delete_memory`

**P1.4 - 长期记忆检索** ✅

- [x] 实现 `memory/engine.py` 的 `get_long_term_memory(query)`：query → embed → ChromaDB search → 返回文本列表
- [x] ChromaDB 不可用时降级返回空列表（try/except），不影响 P0 聊天功能
- [x] `api/chat.py` 接入：`long_term=await get_long_term_memory(req.message)` 注入 system prompt
- [x] `main.py` lifespan 已调整：embedding provider 初始化 → `ensure_collection(dim)`

**P1.5 - 归档流程** ✅

- [x] 新建 `memory/archiver.py`：对话全文 → LLM 摘要 → 分块 → 向量化 → 双写存储
- [x] 新建 `api/memory.py` 路由：POST archive / POST archive/confirm / GET list / DELETE
- [x] 设计摘要生成 prompt（保留需求/偏好/决策/事实信息，丢弃闲聊）
- [x] 记忆软标记：ChromaDB metadata 记录 `source_role`，检索时排序加权，不硬过滤
- [x] 端到端验证：归档 → 新会话记忆召回 → 双删（2026-08-07）

**P1.6 - 端到端测试 + 降级保护** ✅

- [x] `config.yaml` 开启 `vector_store.enabled: true`
- [x] 测试长期记忆检索：多轮对话后归档 → 新会话中验证记忆召回
- [x] 测试归档流程完整闭环
- [x] ChromaDB 降级测试（`tests/test_chromadb_degradation.py`，7 项全通过，2026-08-10）
- [x] 修复 `confirm_and_store` 降级保护：ChromaDB 写入失败时 SQLite 记录保留、会话正常归档

### P2 - 工具调用闭环

> Agent 能调用文件和 Shell。tools/ 骨架已存在（base.py / registry.py 完整，file_ops.py / shell.py / api/tools.py 仅 501 占位），各子阶段填充血肉。

**P2.1 - FileOpsTool 实现** ✅

路径沙箱用 pathlib：resolve 绝对路径 → 确认在 workspace 子树内 → 拒绝 `../` 逃逸。三动作：

- [x] `_read(path)`：`Path.read_text(encoding="utf-8")`，文件不存在返回 error
- [x] `_write(path, content)`：先检查路径在 workspace 内，同路径已存在则自动追加后缀 `_1` / `_2`（不覆盖），`Path.write_text`
- [x] `_list(path)`：目录存在返回文件和子目录名列表，不存在返回 error
- [x] `_read` 文件大小限制 100KB（`_MAX_READ_BYTES`），防止 LLM 读大文件撑爆上下文
- [x] `_list` 条目上限 1000（`_MAX_LIST_ENTRIES`），超出截断并提示总数

配置化：`_workspace_root` 从 `config.yaml` 的 `tools.file_ops_workspace` 读取，默认 `~/larry_workspace`。
端到端测试 20 项全通过（`tests/test_file_ops_tool.py`，2026-08-11）：读/写/列表三动作、路径沙箱（`../` 逃逸、绝对路径逃逸）、不覆盖写入、嵌套目录、文件大小限制、条目截断、工具注册与 schema。

**P2.2 - ShellTool 实现** ✅

- [x] `asyncio.create_subprocess_shell` 执行，`communicate()` 读 stdout/stderr
- [x] 30s `asyncio.wait_for` 超时（仅包裹 `communicate()`，不包裹进程创建）；超时后 `_kill_process()` 清理
- [x] `working_dir` 参数生效
- [x] 高危命令黑名单检测（`_blocked_patterns`：`rm -rf /`, `del /f /s C:\`, `format`, `shutdown`）
- [x] IP 白名单：从 `config.yaml` 的 `tools.shell_allowed_ips` 读取，默认 `["127.0.0.1", "::1"]`。校验逻辑下沉到 `ShellTool.execute()` 内部，从 `kwargs` 接收 `caller_ip` 比对
- [x] `config.py` `ToolsConfig` 新增 `shell_timeout` 字段（默认 30），配置驱动超时
- [x] 工具注册：`scan_and_register()` 自动发现 ShellTool，`get_openai_schema()` 生成 function calling schema
- [x] Windows 超时杀进程树：`taskkill /T /F /PID` 杀孙进程，非 Windows 用 `proc.kill()`
- [x] 端到端测试 15 项全通过（`tests/test_shell_tool.py`，2026-08-11）

注意：config 采用扁平结构 `tools.shell_allowed_ips` + `tools.shell_timeout`，而非嵌套 `tools.shell.xxx`，简化读取逻辑。

**P2.3 - Function Calling 循环（/api/chat）** ✅

> P2 核心。改造 `/api/chat` 的 LLM 调用段。

**前置依赖（已完成）：**
- [x] `llm.py::chat_completion` 改为接受 `tools` 参数，返回 `LLMResponse(content, tool_calls, finish_reason)` 结构
- [x] `messages` 表新增 `tool_call_id` 列（增量迁移），`insert_message` / `get_messages` 支持 tool_calls 序列化存储 + OpenAI 格式转换
- [x] 重构 chat.py：业务逻辑下沉到 `services/chat_service.py`，API 层只做参数校验 + caller_ip 提取 + 错误转换

**功能实现：**
- [x] `get_openai_tools()` 返回的 schema 注入 LLM 请求的 `tools` 参数
- [x] LLM 返回后检测 `finish_reason == "tool_calls"`，解析 `tool_calls`
- [x] 从 registry 取工具 → `await tool.execute(**args)`，ShellTool 自动注入 `caller_ip`（从 `request.client.host` 获取）
- [x] tool result 作为 `role: "tool"` 消息追加到 messages，带 `tool_call_id`（来自原 tool_call 的 `id`）
- [x] 循环直到 `finish_reason == "stop"`（纯文本）
- [x] 最大轮次限制（`MAX_TOOL_ROUNDS = 10`），防止死循环
- [x] 工具按角色过滤：`_get_tools_for_role(role)` 按 config.yaml 中 role 的 `tools` 列表过滤，未配置则返回全部
- [x] 每轮 tool call 记录日志（工具名、结果摘要 200 字符）
- [x] 持久化设计：每轮的 assistant 消息（含 tool_calls）和 tool 结果消息（含 tool_call_id）实时写入 DB，会话恢复时 `get_messages` 反序列化并转为 OpenAI 格式，不丢失工具调用上下文。
- [x] 端到端测试 8 项全通过（`tests/test_chat_service.py`，2026-08-11）：无工具调用、单工具调用、多工具调用、最大轮次限制、工具不存在处理、消息持久化（tool_calls + tool_call_id）、角色过滤。

**P2.4 - /api/tools 接口实现** ✅

- [x] `GET /api/tools`：调用 `list_tools()`，返回 `[{name, description, parameters, enabled}, ...]`
- [x] `POST /api/tools/execute`：从 registry 取工具 → `tool.execute(**params)`，ShellTool 自动注入 caller_ip

**P2.5 - config.yaml 扩展** ✅

- [x] 新增 `tools` 配置段（扁平结构，含 `file_ops_workspace`、`shell_allowed_ips`、`shell_timeout`、`function_calling_max_iterations`），`chat_service.py` 从 config 读取最大轮次
  ```yaml
  tools:
    file_ops_workspace: "~/larry_workspace"
    shell_allowed_ips: ["127.0.0.1", "::1"]
    shell_timeout: 30
    function_calling_max_iterations: 10  # P2.3 实现时补充
  ```

**P2.6 - 端到端测试**

- [x] 单工具调用：让 LLM 读一个已知文件，验证返回内容（`test_integration_llm.py::test_single_tool_call`，真实 DeepSeek API）
- [x] 多工具串行：先 `list` 目录再 `read` 其中某个文件（`test_integration_llm.py::test_multi_tool_serial`，真实 DeepSeek API）
- [x] Shell 工具：执行 `echo hello`，验证 stdout（`test_shell_tool.py` 已覆盖）
- [x] 沙箱拒绝：尝试 `../` 路径，验证返回 error（`test_file_ops_tool.py` 已覆盖）
- [x] 黑名单拒绝：尝试 `rm -rf /`，验证被拦截（`test_shell_tool.py` 已覆盖）
- [x] 循环上限：构造一个永远要调工具的场景，验证在第 N 轮截断（`test_chat_service.py::test_max_rounds`）
- [x] API 层：`GET /api/tools` 返回列表；`POST /api/tools/execute` 手动调工具（`test_integration_llm.py::test_api_tools_endpoint`）
- [x] 角色过滤端到端：role 只配 `tools: ["file_ops"]`，验证传给 LLM 的 `tools` 参数不含 shell schema（`test_chat_service.py::TestRoleFilterEndToEnd`）
- [x] 工具失败恢复：LLM 调 `file_ops.read` 读不存在的文件 → tool 返回 error → error 内容正确回到 messages 的 `role: "tool"` 且对话不中断（`test_chat_service.py::TestToolErrorRecovery`）
- [x] caller_ip 注入：通过 `_run_tool_loop` 调 ShellTool，验证 `caller_ip` 实际传入 kwargs（安全关键路径）（`test_chat_service.py::TestCallerIpInjection`）

### P3 - 流式 + 体验优化

> 打字机效果、Token 统计、错误处理、记忆调优
>
> 执行顺序（2026-08-12 确认）：P3.3 → P3.4 → P3.5 → P3.2

**P3.0 - 前置修补（流式实现前必须完成）** ✅

- [x] `llm.py:_resolve_provider_key` 前缀解析改显式 dict 映射（如 `{"deepseek-chat": "deepseek", "qwen-max": "qwen"}`），防止接第二个 provider 时解析断裂
- [x] `LLMResponse` 补 `usage` 字段（prompt_tokens / completion_tokens / total_tokens），`chat_completion` 解析 `response.usage` 写入返回
- [x] `config.py` 新增 `LLMConfig` dataclass（`max_retries` / `retry_backoff_base` / `max_input_tokens` / `debug_log`），`config.yaml` 和 `config.example.yaml` 同步新增 `llm` 配置段。P3.2/P3.3 的配置项统一挂在此段下

**P3.1 - SSE 流式聊天** ✅

> 通信协议保持现有 `/api/chat`，通过 Header 区分：`Accept: text/event-stream` 走流式，否则走非流式。

- [x] `llm.py` `chat_completion_stream` 补 `stream_options={"include_usage": True}`，流结束时记录 final chunk 的 usage；支持 `tools` 参数
- [x] `chat_service.py`：`_run_tool_loop` 重构为 `_chat_flow` async generator。FC 循环非流式检测 tool_calls，最终文本用 `chat_completion_stream` 真实流式输出。`handle_chat` 消费 generator 收集 delta，`handle_chat_stream` 包装为 SSE 字符串
- [x] 工具调用事件：`event: tool_call`（执行前推送，含工具名/轮次/参数）、`event: tool_result`（执行后推送，含成功/失败/结果摘要）、`event: delta`（文本流）、`event: done`、`event: error`
- [x] `chat.py`：端点复用 `/api/chat`，根据 `Accept: text/event-stream` 分支 → `StreamingResponse`
- [x] 移除 `/api/chat/stream` 501 占位端点
- [x] `client/chat.html`：SSE 流解析 + delta 文本实时追加 + 工具调用卡片（spinner→✅/❌ + 结果展示）
- [x] 测试验证：11 项 mock 测试全通过 + 3 项真实 DeepSeek API 集成测试全通过

**P3.2 - LLM 重试** ✅（2026-08-15，Trae 实现 / Claude 测试 / WorkBuddy 复验通过）

- [x] `requirements.txt` 新增 `tenacity>=8.2.0`
- [x] `models/llm.py` 新增重试包装函数（`AsyncRetrying` + `retry_if_exception_type`），参数从 config 读取
- [x] 可重试异常：`APITimeoutError` / `APIConnectionError` / `RateLimitError` / `InternalServerError`
- [x] 不可重试：4xx `APIStatusError` / `AuthenticationError` / 其他
- [x] `chat_completion`（非流式）：`create` 调用套重试包装
- [x] `chat_completion_stream_events`（流式）：`create` 调用套重试包装；流迭代中失败不重试（已部分消费）
- [x] 每次重试有日志（含 attempt 次数 + 异常类型 + 等待时间）
- [x] `max_retries=0` 时不重试（直接抛）
- [x] 测试 `tests/test_llm_retry.py`（Claude）：5 项强制——可重试异常触发重试 / 不可重试不触发 / 重试耗尽抛原始异常 / max_retries=0 不重试 / 流式 create 阶段重试
- [x] 回归：`test_chat_service.py` 16 项 + `test_auth_middleware.py` 7 项 + `test_exceptions.py` 9 项全通过

**P3.3 - Token 用量统计** ✅（2026-08-12，含 token 翻倍优化）

- [x] token 翻倍优化（方案 A）：新增 `chat_completion_stream_events` 全程流式支持 tools——每轮 FC 循环单次流式调用同时拿到 delta + finish_reason + tool_calls + usage。有 tool_calls 时进入工具循环，无工具时 delta 已实时推送。消除"非流式探测 + 流式重生成"的 token 翻倍问题（无工具调用场景 LLM 调用次数从 2 → 1）
- [x] 风险控制（交付标准）：补 `TestLLMStreamEventsStateMachine` 单测覆盖"tool_calls 参数跨 chunk 拆分"场景（多 tool_call × arguments 分段 × id/name 分 chunk 出现），验证跨 chunk 拼接状态机正确
- [x] 每次 LLM 调用后记日志：`batch_llm_call token_usage model=... total=... prompt=... completion=...`（`llm.py::_log_token_usage`，流式 + 非流式统一输出）
- [x] `llm.max_input_tokens`（config 已存在）：新增 `models/token_counter.py`，tiktoken 估算 + 未安装时回退字符数保守估算。请求前超出阈值时按策略截断并 WARNING 日志
- [x] `chat_service.py` 单次请求累计 token（`_accumulate_usage` 按 FC 循环每轮叠加），超过 `llm.max_input_tokens` 阈值告警日志（只 warn 一次避免刷屏）
- [x] `llm.debug_log` 开关（config 已存在）：`llm.py::_debug_log_request` / `_debug_log_response` 控制 raw 请求/响应正文 DEBUG 日志输出，默认关闭

> ⚠️ **tiktoken 精度问题：** DeepSeek 的 tokenizer 与 OpenAI 不同（尤其是中文），tiktoken 估算值会偏。估算仅用于**截断触发**（超了就截），不做精确计费——精确用量以 API 返回的 `response.usage` 为准。tiktoken 未安装时自动回退字符数保守估算并 WARNING 提示。
>
> **截断策略：** 保留 system prompt + 最后 N 条消息，从中间删除旧消息，不从头部截（防止丢失 system prompt 上下文），中间插入"（历史消息因超 token 限额已省略）"占位提示。

测试：16 项全通过（11 项 chat_service 端到端 + 2 项 TokenCounter + 3 项 LLMStreamEvents 状态机，其中 test_no_tool_calls 新增强断言 call_count==1 直接验证了消除双调用）。

P3 只做记录告警，DB 表和 API 留给 P4。

**P3.4 - API Key 校验** ✅（2026-08-15，Trae 实现 / Claude 测试 / WorkBuddy 复验通过）

- [x] 新增 `backend/middleware/auth.py`：`AuthMiddleware(BaseHTTPMiddleware)`，仅拦截 `path.startswith("/api/")`，非 `/api/` 天然透传；空 `server.api_key` 完全透传；非空时校验 `Authorization: Bearer <key>`，失败返回 401
- [x] `config.py` `ServerConfig` 补 `api_key: str = ""` 字段（解析逻辑已兼容，无需改）
- [x] `config.yaml` `server` 段新增 `api_key: ""`（保持空，当前不启用）
- [x] `config.example.yaml` `server` 段新增 `api_key: ""` + "P5 放开局域网前必须设置"注释
- [x] `main.py` 在 `include_router` 前 `app.add_middleware(AuthMiddleware)`
- [x] 401 响应体严格为 `{"error": "AUTH_ERROR", "detail": "Invalid or missing API key"}`
- [x] 测试 `tests/test_auth_middleware.py`（FastAPI TestClient）：空 key 透传 / 无 header→401 / 正确 Bearer→200 / 错误 Bearer→401 — 7 项全通过；回归 `test_chat_service.py` 16 项全通过，无回归

**P3.5 - 自定义异常类** ✅（2026-08-15，Trae 实现 / Claude 测试 / WorkBuddy 复验通过）

- [x] 新增 `backend/exceptions.py`：`LarryException` 基类（`error_type` + `status_code` + `detail`）→ `ConfigError`(500) / `LLMError`(502) / `ToolError`(500) / `AuthError`(401)
- [x] 改造 `middleware/auth.py`：内联 `JSONResponse(401)` → `raise AuthError("Invalid or missing API key")`；dispatch 外层加 LarryException→JSONResponse 兜底（绕过 Starlette BaseHTTPMiddleware 不进 FastAPI handler 的限制）
- [x] 改造 `api/chat.py`：三段 try/except（ValueError/APIError/Exception）→ 转为 `raise LLMError(...)` from e
- [x] 全局异常 handler 注册到 `main.py`：`@app.exception_handler(LarryException)` → `JSONResponse(status_code=exc.status_code, content={"error": exc.error_type, "detail": exc.detail})`
- [x] 扫描 `api/memory.py`：ValueError→LLMError、通用 Exception→LarryException；`api/tools.py` 无通用异常需改
  - [x] 测试 `tests/test_exceptions.py`（Claude）：9 项全通过——4 异常类型映射 + 2 中间件 raise→401 + 2 正常放行 + 1 非预期异常→500
  - [x] 回归：`test_auth_middleware.py` 7 项 + `test_chat_service.py` 16 项全通过，无回归

---

### P4 - PC 客户端可用 ✅

> 双击图标直接用
>
> **技术路线裁决（2026-08-15）**：Tauri（骨架已备 `client/`、真 exe 双击即用、体积小），否决 pywebview（无独立 exe，依赖本机 Python 环境）与 Electron（过重）。
> **P4 详细计划三方评审完成**（Trae/Claude/Marvis 意见已吸收），Q1–Q8 定案：Q1 裸 python+spawn 前探测（Windows Store stub 坑）/ Q2 首条消息截取前 20 字符 / Q3 角色切换 UI 做 / Q4 归档入口不做 / Q5 用 `CARGO_MANIFEST_DIR` 编译期推导绝对路径（不依赖 working directory）/ Q6 chat.html 保留作调试工具 / Q7 响应式设计 P4 一次做对，mobile/ 暂不动 / Q8 系统托盘不做。

**P4.1 - Tauri 进程管理（Rust 侧）** ✅（2026-08-15 派发：Trae 实现 / WorkBuddy 复验通过）

- [x] `main.rs` 实现 `spawn_agent()`：`Command::new(python_path).args(["-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"])`，backend 路径从 `CARGO_MANIFEST_DIR` 编译期常量推导，不依赖 working directory
- [x] Python 探测：spawn 前先 `python --version` 检测（Windows Store stub 会静默失败），失败再试 `py -3`，给清晰错误提示
- [x] `setup` 钩子：先对 `http://127.0.0.1:8000/health` 做签名校验（响应体含 `version` 字段，防 8000 被其他服务占用时假阳性）——已跑则复用（dev mode，同时解决端口冲突），未跑再 spawn
- [x] 轮询 health check：500ms 间隔，超时 30s 报错
- [x] `AgentProcess` state 注入 Tauri，持有 `Child` 句柄；暴露 **restart 能力**（kill + respawn + 重新 health check，供配置变更 / 崩溃恢复重启）
- [x] `on_window_event(Destroyed)`：只 kill 自己 spawn 的 child（防误杀），kill + wait
- [x] 后端崩溃感知：后台线程每 5s health check，状态变化时 emit `"backend-status"` 事件给前端（payload: `{status, error?}`），前端提示而非白屏
- [x] 注意：用 `/health` 而非 `/api/health`（前者不被 AuthMiddleware 拦截，无需 API key）

**P4.2 - 前端项目搭建（Vue 3 + Vite）** ✅（2026-08-15 派发：Trae 实现 / WorkBuddy 复验通过）

- [x] `client/` 下初始化 Vue 3 + Vite + TypeScript
- [x] `vite.config.ts`：dev server 端口 5173、proxy `/api` + `/health` → `http://127.0.0.1:8000`、strictPort（端口被占用报错而非换端口）
- [x] 基础布局 `AppLayout`（左侧栏 + 主区域），响应式（768px 断点，移动端汉堡菜单）
- [x] 路由：`/`（聊天），懒加载
- [x] 全局状态：当前会话 ID、会话列表、连接状态（Pinia）
- [x] `package.json` 更新：vue、vue-router、vite、typescript、pinia、vue-tsc
- [x] 验证 `npm run build` 通过（vue-tsc 类型检查 + vite build 41 模块）。⚠️ tauri dev 实际窗口启动链路待真机验证（需 GUI 环境）

**P4.35 - 界面基调定义** ✅（2026-08-15 派发：Marvis 出初稿 / UI Designer 精化 / 老大审定）

- [x] 产出一页设计约定：布局结构（左会话栏 + 右消息流）、配色基调（暗色为主，灰阶 + 交互锚点色 #378ADD）、字体（中文系统字体优先 + Inter fallback）、组件风格（5 个核心组件规格 + 边界状态 + WCAG AA 合规）
- [x] 定案多角色差异化呈现方案：default=亮中性灰 #9CA3AF / health=低饱和翠绿 #34D399 / finance=低饱和琥珀 #FBBF24；色点+问候语+AI 气泡色带+工具卡片 header 色，不做三套换肤
- [x] Logo 定案：C2 写意版（毛笔三笔 + 禅圆缺口 + 朱红点），老大拍板"外圈缺口是灵魂"
- [x] 完整 design token 体系（配色 / 排版 / 间距 / 圆角 / 过渡动画 5 类 token）+ 组件详细规格（MessageBubble / ToolCallCard / ChatInput / SidebarItem / TopBar）+ 响应式断点体系 + 边界状态设计 + Accessibility

**P4.3 - 会话管理 API（后端补全）** ✅（Trae 实现 / Claude 测试 / WorkBuddy 复验 ✅）

- [x] `db/database.py` 开启 `PRAGMA foreign_keys=ON`（SQLite 默认不强制外键，`ON DELETE CASCADE` 当前不生效）
- [x] `db/conversations.py` 新增 `list_conversations(limit=50)` → `[{id, title, updated_at, is_archived}]`，按 `updated_at DESC`
- [x] `db/conversations.py` 新增 `delete_conversation(conversation_id)` → 级联删除（pragma 生效后由 `ON DELETE CASCADE` 触发，测试显式验证）
- [x] `db/conversations.py` 新增 `rename_conversation(conversation_id, title)`
- [x] **ChatRequest 模型加 `conversation_id: int | None` 字段**；`_chat_flow` 开头逻辑改造：传入 id 时跳过创建直接续接，None 时自动创建（现行为）。⚠️ 对 `test_chat_service.py` 的 mock 结构有连带影响，派发规格需明确
- [x] 标题生成落地：`chat_service` 新建会话时用首条用户消息截取前 20 字符作 title；`POST /api/conversations` 手动新建时 title 空串，前端显示"新会话"占位
- [x] 新建 `api/conversations.py`：`GET /api/conversations`（列表）/ `POST`（创建）/ `GET /{id}/messages`（历史）/ `PATCH /{id}`（重命名）/ `DELETE /{id}`（删除）
- [x] 新增 `GET /api/models`：返回 `llm._MODEL_PROVIDER_MAP` 的 keys，避免前端硬编码模型列表与后端不同步
- [x] `main.py` 注册 conversations router
- [x] tool 消息处理：`GET /{id}/messages` 返回完整数据（含 role="tool"），**前端过滤**不展示，保持 API 完整
- [x] 测试（Claude）：conversations CRUD + 级联删除验证 + chat 续接会话 + models 端点（17/17 全过，临时 DB 隔离）

**P4.4 - 聊天界面（Vue 组件）** ✅（已交付 + WorkBuddy 复验通过，2026-08-19）

- [x] 严格遵循 P4.35 界面基调（design token / 配色 / 组件规格 / 多角色差异）实现下列组件
- [x] `ConversationSidebar.vue`：会话列表 + 新建 + 删除 + 选中高亮
- [x] `MessageList.vue`：消息气泡（user/agent/error）+ 自动滚动；过滤 role="tool" 消息
- [x] `ToolCallCard.vue`：工具调用卡片（spinner→✅/❌ + 参数 + 结果摘要），从 chat.html 移植
- [x] `ChatInput.vue`：Enter 发送 / Shift+Enter 换行 + 禁用状态
- [x] `ModelSelector.vue`：从 `GET /api/models` 拉取列表
- [x] `RoleSelector.vue`：角色切换下拉（health/finance/default），传 role 给 `/api/chat`
- [x] `StatusBar.vue`：连接状态 + 当前会话 ID + token 统计
- [x] SSE composable `useChatStream`：移植 chat.html 的 `consumeSSEStream` + `parseSSE`
- [x] 会话切换：侧栏点击 → 加载历史 → 切换 conversation_id
- [x] 错误处理：网络错误 / 后端 500 / SSE error 事件统一展示（解析 JSON 错误响应）
- [x] 前端请求带 `Authorization: Bearer <key>`（P3.4 兼容）：实际未实现 header 构造，留待上云前补
- [x] 前端逻辑层测试基建（Claude，Vitest 31/31 全绿，零 Tauri 依赖）：`client/tests/` 下 `api` / `useChatStream` / `toolCallCard` / `chatInput` 四个测试文件，覆盖错误体解析 + SSE 解析 + 组件状态机
- 已知项：错误响应 `error` 类型名当前被 `detail` 覆盖（如 `NOT_FOUND` 不直接显示），是否展示类型名待产品裁定（非缺陷，属信息展示选择）
- [ ] **前端集成层测试（遗留待补）**：会话切换加载 / 角色切换传参的集成测试（mock RouterView + store 联动）。已于 2026-08-20 移出归 TODO「工程债务」待补，不阻塞 P4 完结（功能闭环已达成）

**P4.6 - P3.5 遗留增强：异常出口统一** ✅（Trae 实现 / Claude 更新测试 / WorkBuddy 复验 ✅）

- [x] `main.py` 新增 `@app.exception_handler(Exception)` 兜底 handler：server 端记完整 traceback，客户端返回 `{error: "INTERNAL_ERROR", detail: "Internal server error"}`（不泄漏内部信息）
- [x] 测试：非 LarryException 未预期异常 → JSON 格式（非 Starlette 纯文本 500）
- [x] Claude 同步更新 `test_exceptions.py::TestUnexpectedException` 断言（body 从纯文本变 JSON，Claude 自己的文件自己改）

---

### 功能增强（P4 之后）

**归档系统：会话归档 + 记忆归档 两层合一** ✅（2026-08-27，WB 设计 / Trae 实现 / Claude 测试 / WB 复验）

> 原 P4 定案"归档入口不做"，本次补齐：把"会话软隐藏（is_archived）"与"记忆提取入库"合成显式「归档」动作，落地"越来越懂你"主线——用户显式归档时逐条把关记忆价值。

- [x] 会话 `⋮` 菜单加「归档」→ 确认弹窗(取消/归档/删除) → 归档触发记忆提取 → 可编辑摘要面板(确认存入/仅归档/取消)；确认存入=写记忆+标记归档，仅归档=只标记归档(记忆可弃)
- [x] 后端：schema `deleted_at` 列 + 启动 ALTER 迁移；会话侧 archive/unarchive/trash(软删)/restore/purge + `DELETE` 语义改软删；`list_conversations` 过滤 archived/trash
- [x] 记忆可再提取：放宽 `archiver.generate_summary` 对 `is_archived` 硬卡（仅 `deleted_at` 非空拒提），支持仅归档会话后再提取
- [x] 重复提取幂等（Marvis 评审纳入）：`confirm_and_store` 按 `source_conversation_id` 查重 → 命中覆盖更新(删旧向量重写)、未命中新建，防 unarchive→再归档复制重复记忆
- [x] P3.5 语义修复：回收站/无消息/不存在会话拒绝提取透传 4xx（`ValidationError(400)`/`ResourceNotFoundError(404)`），不再包 `LLMError→502`
- [x] 前端：api.ts 全套客户端函数；AppLayout.vue 菜单+弹窗+面板；ChatView.vue 列表过滤 `is_archived=0`；已归档/回收站 Vue 页面按约延后
- 测试：Claude `tests/test_archive.py`(11) + `test_conversations.py` 改写，后端 29 项全绿（隔离临时库 + mock LLM/ChromaDB，零真实 key）；WB 读码复验通过
- 提交：`43213e3`(实现) / `2db9130`(测试) / `ffa3683`(WB复验闭环) / `50ed895`(P3.5语义修复)

**UI/UX优化**

> 长期项目，已完成的优化项目酌情归档于此

- [x] **BUG（Claude 测出 · WB 读代码复验 2026-08-24 · ✅ 已修复闭环）会话重命名输入框自动聚焦失效**：根因 `AppLayout.vue` `ref="renameInput"` 落 v-for 作用域被 Vue3 收为数组 → `startRename` 的 `.focus()` 在数组上抛 `TypeError`，点重命名后不自动聚焦/全选。修复：v-for 内改函数 ref `:ref="(el) => (renameInput = el)"`（Trae commit `e2fbb74`）；Claude 移除测试兜底、45/45 全绿；WB 读代码复验通过（ref 已为单值绑定）。

**vector_store.enabled 开关贯通（召回 + 归档写入双路径）** ✅（2026-08-30，WB 发现+复验 / Trae 修召回 / Claude 测试 / WB 补修写入+终验）

> 来源：WB 用专用测试 key 实测 `--real-api` 时发现（稳定复现 2/2）：开关关闭后代码不看开关照跑 embedding + 建 ChromaDB 客户端，降级设计形同虚设；且 chroma 句柄不释放，正常退出也残留含 key 临时目录（原"仅强杀才残留"说法同轮证伪）。

- [x] **召回路径**（Trae `b382b22`）：`memory/engine.py::get_long_term_memory` 入口加 `if not get_config().vector_store.enabled: return []`，与 `api/memory.py:136` 写法一致；engine 层拦截覆盖全部调用方（召回路径仅 chat_service.py:142 一处）
- [x] **行为测试**（Claude `45a0625`，3 项）：enabled=false → spy 断言零触碰 embed/search；enabled=true → 正常召回返回记忆；检索异常 → 降级 [] 不中断
- [x] **归档写入路径**（WB 补修，复验时同语义调用方扫描发现）：`memory/archiver.py::confirm_and_store` 同样不判开关——enabled=false 时手动归档仍跑 `embed_batch` + 建 ChromaDB 客户端。修复：开关关闭时跳过向量三件套（删旧向量/向量化/写入），SQLite 记忆记录 + 会话归档标记照常（与 api/memory.py 删记忆守卫语义对齐）；配套 `tests/test_archiver_switch.py`（2 项 spy 断言）
- [x] **WB 复验**：代码逐行核对 + 全套亲跑 `2 failed / 155 passed / 3 skipped`（基线 +5 新增，2 failed 均为已知存量债务）+ `--real-api` 终验 `3 passed`、key 零泄漏、config.yaml 字节级还原、`larry_test_*` 残留 0（修复前 2/2 残留，此为验收标准第 4 条铁证）
- 提交：`b382b22`（召回修复）/ `45a0625`（行为测试）/ `c19cbe1`（交付说明）/ 收尾本轮提交（写入路径修复 + 归档）

**前端角色清单改为后端下发** ✅（2026-09-03，WB 派发 / Trae 实现 / Claude 测试 / WB 复验）

> 背景：前端硬编码角色清单（RoleSelector + app.ts 各一份 `type Role` 联合类型 + tokens.css `--role-*` 三变量），与后端 config.yaml roles 段双份靠人工同步；已脱节实锤——本地 config 有 code 角色、前端选不到。

- [x] **后端**（Trae `8946d97`）：新建 `api/roles.py` `GET /api/roles` → `[{key,label,color}]`（顺序=config 书写序，label/color 缺省兜底 label→key / color→#9CA3AF）；`main.py` include_router；`config.example.yaml` 补全 4 角色 + label/color
- [x] **前端动态化**（8 文件）：`type Role` 联合类型 → `string`；`listRoles()` + `fetchRoles()`（失败兜底 FALLBACK_ROLES）；RoleSelector 从 store 读动态列表；三处颜色引用（AppLayout/MessageList/ToolCallCard）`var(--role-*)` → `currentRoleInfo.color` hex 直用；tokens.css 删 `--role-*` 三变量；ChatView onMounted 拉取
- [x] **测试**（Claude `0e10537`）：后端 `test_roles_api.py` 5 项（清单顺序/缺省兜底/缺 default/空 roles/鉴权透传）+ 前端 `roles.test.ts` 13 项（listRoles/store 兜底/RoleSelector 动态渲染）
- [x] **WB 复验**：代码逐行核对（4 验收标准全坐实）+ 后端全套 `2f/160p/3s`（基线 155+5 新增，2 failed 均已知存量：chromadb mock / windows_dir 编码）+ 前端 `58/58` 全绿 + `vue-tsc --noEmit` 通过（Claude 仅 grep，WB 实跑类型检查）
- **遗留（不阻塞验收）**：本地 `config.yaml` roles 段实为 5 角色（default/code/health/finance/science，science 为老大新增）且均无 label/color → 前端显示英文 key + 灰色兜底；补 label/color 由老大决定
- 提交：`8946d97`（实现）/ `0e10537`（测试）/ `fe8372d`（交付说明）

**测试层完善（测试环境修复 + 集成测试层恢复）** ✅（2026-08-30 启动，2026-09-03 闭环；老大拍板合并派发 Claude，WB 复验）

> 老大 2026-08-30 拍板：测试环境修复（pytest-asyncio 不兼容）+ 集成测试层恢复合并派发 Claude。原派发规格原载交流区 `log-claude.md`（**该日志内容此后已轮换，不可再查**）。

- [x] **合并任务**（Claude `0e8d52a`）：① 修复 pytest 9.1.1 ↔ pytest-asyncio 1.4.0 不兼容（插件未加载）② 恢复 `test_integration_llm.py` 3 用例并改 assert/raise 去假绿 ③ `--real-api` marker + conftest 开关（默认跳过防误烧 key）④ 分层原则 + mock 覆盖清单写入 `.claude/CLAUDE.md`
- [x] **33 个失败事件循环污染评估**（`0e8d52a`）：实为跨文件事件循环污染——FastAPI TestClient 退出销毁当前线程事件循环，后续 sync 测试 `asyncio.get_event_loop()` 抛 RuntimeError，与 pytest-asyncio 无关；conftest `_ensure_event_loop` autouse fixture 重建循环修复，42 failed → 2 failed
- [x] **`--real-api` 注入路径实测**：老大授权专用测试 key，WB 亲跑 2 轮——对照组占位符 / 实验组真实 key，注入生效；3 用例 ~34s 通过，进程不再挂起（原 17.5min aiosqlite BUG 已修复）；config.yaml 跑后原样还原
- [x] **atexit 清理告警改 stderr 直写**（Claude `aa17ebe`）：`_cleanup_session_tmpdir` 3 处 `logger.*` → `print(file=sys.stderr)`（atexit 阶段 logging 句柄已关，原抛 ValueError 夹 traceback 噪音）；保留原告警文案（含 --real-api key 明文警示）
- [x] **conftest 键名判定改模式匹配**（Claude `aa17ebe`）：抽 `_is_secret_key(k)`，`_redact_keys`/`_inject_keys` 两处共用，覆盖未来新增 provider key；未用子串匹配（`llm.max_input_tokens` 安全）
- **WB 裁决（2026-08-30）**：冒烟频率 = 发版前 + 大改动后；Brave 真实搜索暂不纳入冒烟；`--real-api` 跑挂不阻塞交付（真实 API 不稳定属外部因素，该层定位"契约哨兵"）
- **最终基线（2026-09-03 WB 实测）**：`2 failed / 160 passed / 3 skipped`。2 failed = `test_chromadb_degradation`（mock 已不存在的 `archiver.get_db`）+ `test_windows_dir`（中文 Windows 编码断言），均为独立存量，已转「工程债务」待处理
- 提交：`0e8d52a`（合并任务 + 污染修复）/ `aa17ebe`（两处小修）/ `c3db75a`（交付说明）
**网络搜索能力（web_search + Tool 框架底座）** ✅（2026-08-20 逻辑层收口 / 2026-09-04 真机验收闭环，Trae 实现 / Claude 测试 / WB 复验 + 终验）

> 耗时约半月（2026-08-20 → 09-04），其中半月挂起非技术原因：Brave 绑卡需信用卡，老大为此申办万事达卡（制卡 → 邮寄 → 银行激活）。此类外部行政依赖与上云的域名备案同性质，均非代码可解——引以为记录，防后续误读为拖延。

- [x] **web_search Tool（Brave provider，可插拔）**：对话内 AI 自主发起搜索，实时性问题自动搜并整合，回答标注来源 URL；首版数据源用 Brave（$5/月信用 ≈1,000 次、需绑信用卡——额度口径 2026-09-04 老大实测校正，原记「2000 次/月免费层」有误，8-29 写稿时 QoderWork 亦先写错、老大当场纠正）；provider 封装可插拔，原「后续替换 SearXNG」方案已作废（2026-09-04），后续换 provider 待 `exchange/web-search-design.md` 讨论定案
- [x] **Tool 框架底座**：BaseTool 护栏基类（超时强制 + 错误归一 ToolError + 执行日志）；SSRF/caller 校验钩子；配置驱动启用；第三方挂载契约留接口
- [x] **安全边界**：目标 URL 内网拦截（SSRF）+ 硬性超时，不阻塞 SSE 流
- [x] **降级策略**：失败/限流 → 指数退避 → 降级为正常回答 + 「未能联网核实」提示，不报错不中断（**2026-09-04 真机实测通过**，见下条）
- [x] **前端展示**：复用 P4.4 ToolCallCard 展示搜索过程与来源
- [x] **真机端到端验收（2026-09-04，成功路径 + 降级路径双双实测通过）**：Brave key 已配置（WB 只读核验非占位 + enabled_tools 含 web_search）→ 老大前端实测能搜到（此前汇率/比特币查询正常）；**降级路径**老大关梯子复刻单边挂（LLM 国内通道照常、Brave 走梯子断供）→ 搜索连续超时 → AI 降级为正常回答（如实告知搜不到 + 建议替代渠道），对话全程不崩。附带验证：断网全场挂场景为伪命题（LLM 也没了无从降级），单边挂才是降级路径的真实触发面
- [x] **搜索服务归属标注（about 弹窗末行已添加"Web Search Powered by Brave"，2026-09-04 老大直接落地）**：Brave 现款「$5/月信用」在**条款上**以公开归属为条件（官方要求标注于 project's website / about pages）。先前拟「待 provider 选型定案再填、不写死 Brave 名」，最终老大决定直接写死——本地应用一行字，换 provider 也就改一个词
- **未随本段闭环（转出）**：本地计数器软上限**经核实不写**（Brave 后台自带 Usage limits / Spending Limit，平台侧硬限优于代码软限，逃熊不重复造）
- 提交：实现与测试见 2026-08-20 交付（Trae），逻辑层复验 WB 通过；口径校正与闭环 `795d1ed` / `9969e59` / `2a786d1` / `baaf41c`

---

### DSH-1 - 事实校准 ✅（2026-09-08）

> **DSH 迁移线（A-framework）第 1 阶段**。编号说明：**DSH 线用独立 `DSH-N` 序列，与 P0–P5 主线无关**，与决策稿 `docs/dsh/dsh-migration.md` §3.6 的阶段号一一对应。
> 背景 / 判定依据 / 后续阶段（DSH-2 ~ DSH-6）见 `docs/dsh/dsh-migration.md`；在飞待办见 `TODO.md`「DSH 迁移」区。

- [x] **DSH 主仓 packages/ 盘点**——本地实测锁定版顶层 **50 个包目录**（另有嵌套子包）。早期"54 个包"/"37 家族 / 72 嵌套包"口径均作废（前者为网页推断，后者为 config-catalog 配置项口径）
- [x] **AGENTS.md 阅读**（capability seam / session JSONL / LLM provider / 安全性声明）
- [x] **releases 阅读**（版本线 / 性能回退官宣 / 无 GA 时间表）
- [x] **第 0 项：Py SDK 一等 / 二等判定** ✅ 2026-09-08 终裁——三方并行实测（Trae / Claude 判一等、QoderWork 判二等）→ **判二等，老大确认 → 定 A-framework**。三份实测报告（`dsh-pysdk-probe*.md`）永久保留于 `docs/dsh/`；判定与证据见决策稿 §3.5

---

### DSH-2 - 代码形态 + 环境准备 ✅（2026-09-08 → 2026-09-11 整体归档）

> **DSH 迁移线（A-framework）第 2 阶段**，阶段号与决策稿 `docs/dsh/dsh-migration.md` §3.6 一一对应。
> **本段性质 = 冷历史快照**：只记结论 / 状态 / 转出项。**活跃权威仍留在 `docs/dsh/`**（不被本段覆盖）：环境规格表 / 8 项证据表 / 5 项退出条件 / 通信面定型（含 T1/T2/T3 触发线）见 `dsh-migration.md` §3.4 / §3.6；本机环境基线见 `docs/local-env.md` §4 / §6 / §8 / §9 / §10；上云结论见 `docs/production-env.md`。
> **原始独立报告均已"吸收再删"**（`dsh-form-probe-claude.md` / `dsh-b1-plugin-probe-trae.md` / `dsh-23-vue-tauri-connect-trae.md` / `dsh-24-vitest-isolation-claude.md`）——内容等价落位 `docs/dsh/`，交流区不留报告文件。

**子任务结论速览**

| 子任务 | 状态 | 结论 / 落位 |
|---|---|---|
| **2.0** 代码存在形态判定 | ✅ | **A 案成立**：独立仓库 + 构建 Cordis bundle 挂载，**不 fork**；8 项必需能力全可经公开挂载面获得，无一项需改上游 → 决策稿 §3.6（WB 复核机制 8/8 属实）。附带：`larry` profile 的 `patchReload` 实测为 **`live`** |
| **2.1** 配套 TS 工程 | ✅ | `harness/`（pnpm workspace）+ 包名前缀 `@larryagent/`；首个自做 Cordis 插件经 **B1 通道**挂载成功 → `docs/local-env.md` §8 |
| **2.2** 跑通官方 demo | ✅ | Windows 下 **npm 全局 `dsh@0.1.2-rc.1` 全部可用**（plugin add / `--dump-config` / `--help` / 完整会话 exit 0）；仅源码 `bin.ts` + tsx 入口会卡 → **默认走 npm 全局 `dsh`**。⚠️ 完整会话为交付方（Trae）证据，WB 未独立复跑 |
| **2.3** Vue/Tauri → DSH 连通 | ✅ | 经 sdk profile（stdio JSON-RPC + 官方 TS SDK）发消息并收真实回包。**能力边界结论**：上行事件面宽（19 类）/ 下行方法面窄（`initialize` · `session.prompt` · `shutdown`）→ 通信面定型输入 → 决策稿「sdk 面实测能力边界」 |
| **2.4** 测试隔离基建（Vitest） | ✅ | 详见下节（本段唯一保留全量详情者） |
| **2.5** 退出条件实测（5 项） | ✅ | **5/5 全通过**（2026-09-10），见下 |
| **2.6** 阶段收口复核 | ✅ | 上游最新已到 `0.1.5-rc.2`；**老大拍定不升基线** → 决策稿 §3.4 |

**DSH-2.5 五项退出条件（✅ 全通过 · 主验证环境 = CVM）**

1. `storage/` 外接 SQLite —— ✅ **可行**（`path` 可指任意绝对路径；反向哨兵证数据走 SQLite 非默认 json）→ `docs/production-env.md` §2 / §5。副产品：联合 RSS 峰值 **192MB**
2. `acp/` 契约稳定性 —— ✅ **通过**（`initialize` / `session.new` / `list` / `close` OK；`fork` / `load` / `delete` = `-32601`，对照 `resume` = `-32602` 证为方法缺失）
3. Windows 端 `ctx.sandbox` provider —— ✅ **可用**（三档哨兵 + fail-closed；`enforcement=partial`）。⚠️ 方言缺口三层须修 → 修复件 + 挂载范式落 `docs/local-env.md` §4 / §4.1 / §4.3
4. Vue/Tauri → sdk profile 连通 —— ✅ 真实回包 `PROBE-OK-2026`；四组对照判据矩阵 → `docs/local-env.md` §6
5. TS 跑通 `bge-small-zh` 本地 embedding，与 Python 侧漂移比对 —— ✅ **无需全量重嵌**（漂移 `2.2e-7`，cosine ≥ 0.9999999999）。硬前提：预处理须严格对齐（否则产生 0.77 级假漂移）

**DSH-2.6 收口复核（2026-09-11）**

- 锁定 `0.1.2-rc.1`（09-03）vs 上游最新 `0.1.5-rc.2`（09-10）——**7 天 2 个 rc**。
- **重跑形态测绘**：`packages/` 顶层目录 50 = 50；全仓 8,854 → 10,178 文件（+15%）；**8 项证据文件全在、机制签名 1:1 存续** → **A 案在 0.1.5-rc.2 上仍成立**。
- 0.1.5 破坏性清单（Session 格式 V2→V3 / 移除 `ctx.agent` / persona 前后缀拆分 / Web slot `conversation`→`main` 等）→ 决策稿 §3.4。
- **升级闸门未满足**（"性能回退修复"出处未找到 + 破坏性窗口未消化）→ **老大 2026-09-11 拍定：不升基线**（升级门槛太低会导致频繁升级适配）；DSH-3 写码按 `0.1.2-rc.1` API 走，升级当独立动作。

**转出项（未随本次归档闭环，仍须执行）**

- ① **沙箱方言修复件生产挂载落盘**（承 2.5③）→ DSH-3（见 `TODO.md` DSH-3 同名条；范式见 `docs/local-env.md` §4.3）
- ② **②「跨进程 resume 成功」定性**（原为 Trae 单方声明）→ DSH-3「首验 id collision 定性」
- ③ **parentId**：**已裁——按线性记**（2026-09-11，不采纳会话树结构）
- ④ 其余隐性欠账：Vue→Tauri IPC 自动化覆盖 = 老大定「后续推进中慢慢补」；⑤ 适用边界（量化 dtype / >512 token 截断 / 其他模型）= 归 DSH-4

**关键判据（可复用）**：判据必须取自真实运行时；「机制存在」≠「实现真的走这条路」（须正反两组 + 反向对照）；`patchReload` 不可跨 profile 外推（`larry` = live / `sdk` = startup）。

#### DSH-2.4 - 测试隔离基建（Vitest）✅（2026-09-09，Claude 实现 / WB 复验）

> **DSH 迁移线第 2 阶段（DSH-2）子任务 4**。原文为 Claude 交付报告 `exchange/dsh-24-vitest-isolation-claude.md`，2026-09-10 归档吸收至本区（交流区不留独立报告文件）。
> **本节为本任务唯一事实源**（TODO 侧已精简为一行状态指针）。保留：WB 复验结论 / 关键判据 / 原始输出（§2）/ 七原则对照表（§3）/ 可复跑步骤（§4）/ 踩坑清单 / 产物清单。
>
> **WB 复验结论（2026-09-09 独立实跑，未采信声明）**：① `pnpm test:isolated:sentinel` → **fail**，且失败原因正是白名单 throw；② `pnpm test:isolated` → **绿**；③ **R1 反向哨兵**：人为写 key 明文 → teardown **确实告警**（输出 `KEY RESIDUE` + `creds.txt` 路径）；④ **R2 反向哨兵**：`delete DSH_HOME` → **fail**（解析为 cwd 不在 tmpdir 下）；⑤ 真实库零触碰（`.dsh-home` mtime 停在 10:31、`larry.db` 停在 08-30）。
>
> **关键判据（可复用）**：首版是「**结论对、机制不存在**」——结论（真实库无残留）成立，但自检挂在 `process.on('exit')`，该钩子在 Vitest worker 下**不触发**（即便触发也是先删后扫）。→ **护栏类验收必须加反向哨兵：人为制造违规、看是否报警**；只查"结果达标"会放过从未运行的护栏。

- **返工背景**：原交付 `8796b0c` 经 WB 复验 → 硬验收 ①② 通过、③ 结论成立但**机制从未执行**（key 扫描挂在 worker 下不触发的 exit 钩子）。返工修复 R1/R2/R3 并补 2 组反向哨兵，提交 `fb30d77`
- **验收口径**：五条全部达成 —— ① fail-fast 真的会拦 ② 正常用例绿 ③ R1 反向哨兵（人为写 key 明文 → teardown 告警）④ R2 反向哨兵（`DSH_HOME` unset 被白名单拦）⑤ 真实库零触碰

**§2 三条硬验收原始输出**

```
# 硬验收 1 — fail-fast 真的会拦
 FAIL  tests/sentinel-failfast.test.ts > ... > 污染 DSH_HOME 指向真实库时应被隔离守卫拦截
Error: [test-isolation] FAIL: DSH_HOME 解析为 D:\Code\LarryAgent\.dsh-home，不在临时根 D:\Temp\Sys 下。
测试必须运行在临时 DSH_HOME 内——请勿覆盖 DSH_HOME 为真实路径或删除该环境变量。
（正常路径 tests/guard.test.ts 同文件全绿——护栏存在且不误伤）

# 硬验收 2 — 真实数据未被触碰
跑前 mtime: backend/data/larry.db 1788027498
跑后 mtime: backend/data/larry.db 1788027498   ← 未变
.dsh-home/sessions/ 子目录数：3（Trae DSH-2.x 产物，本次零新增）

# 硬验收 3（R1 反向哨兵）— 人为写 sk-abcdefghijklmnopqrstuvwxyz123456 到临时目录
[test-isolation] ⚠️ KEY RESIDUE: 临时目录残留疑似 key 明文（1 处）——可能 --real-api 模式泄漏，须人工检查: ...larry-test-VpPXZI
[test-isolation]   at ...larry-test-VpPXZI\simulated-leak\creds.txt
[test-isolation] global teardown 清理: ...larry-test-VpPXZI
（告警先于清理行 = 先扫后删顺序生效；干净路径 0 告警；真实 .dsh-home grep sk-{16,} 零命中）
```

**§3 七原则 Vitest 等价对照表**（参照物 `backend/tests/conftest.py`，平移原则不平移代码）

| # | Python 原则 | Vitest 等价实现 | 状态 |
|---|---|---|---|
| 1 | 会话级临时配置（真配置为基底只换持久化路径） | `isolated-setup.ts`：mkdtemp 临时 `DSH_HOME`（sessions/storages 全落临时）；**平移说明**：A-framework 下配置源是 profile 而非单一 yaml，本阶段隔离对象 = `DSH_HOME`（数据落点），配置基底平移推迟到 DSH-4 有真实 config 时 | ✅ 等价 |
| 2 | 环境变量时序（conftest 先于收集） | **setupFiles 先于测试文件静态 import**——已实测（时序探针：setupFiles 设的 env 在 import 时可见） | ✅ 实测确认 |
| 3 | key 一律占位符 | 基建不注入任何 key（DSH key 走环境变量，测试Key不受限制）；**key 残留自检在主进程 teardown 内、rmSync 之前**（R1 修复：原挂在 worker exit 钩子从未触发；先扫后删顺序写死，命中高警） | ✅ R1 |
| 4 | 密钥判定模式匹配（`endswith("_api_key")` 禁子串） | 平移说明：本阶段基建无密钥字段替换需求（不生成配置）；**该原则在 DSH-4 生成临时 config 时生效**——已记录为后续实现的硬约束（勿用 `"token" in k` 子串） | 📌 推迟生效（本阶段无配置生成） |
| 5 | 断言"行为"非"动作" | `assertIsolated()`：**正向白名单**——resolve(DSH_HOME) 必须位于临时根（tmpdir）之下（R2 修复：原"≠真实库"精确比对有 unset 盲区——resolve('')=cwd 被放行，而 unset 时 dsh 向上查找写仓库根 .dsh-home；白名单一次覆盖：指向真实库 / 位于真实库内 / unset 落 cwd） | ✅ R2 |
| 6 | `--real-api` 开关 | 平移说明：本阶段无真实 API 用例（无 LLM 测试）；开关语义在 DSH-6 接 e2e 时实现（默认跳过 + 显式开注入 key + 残留高警） | 📌 推迟（无真实 API 用例故无开关需求） |
| 7 | 清理失败告警不静默 | **globalSetup 返回 teardown 函数**（主进程，唯一可靠位）：先扫 key 残留（命中高警）后删全部 `larry-test-*`，删除失败打 stderr。（原 setupFiles 的 `process.on('exit')` 在 worker 下不触发——实测失效已移除） | ✅ |

**关键时序发现（原则 2 的实测答案）**：setupFiles 先于测试文件静态 import 执行（Vitest 保证）——等价 conftest 先于 pytest 收集。**但 `process.on('exit')` 清理钩子在 Vitest worker 下不触发**（线程/子进程模式差异），必须用 globalSetup 返回值做 teardown——这是 Python conftest 的 atexit 平移时**不成立**的一条，已用 globalSetup 兜底。

**§4 可复跑步骤**

```bash
cd harness
pnpm add -D vitest               # 已装
npx vitest run tests/guard.test.ts              # 正常路径：绿
npx vitest run tests/sentinel-failfast.test.ts  # 哨兵：红（护栏在）
npx vitest run tests/sentinel-unset.test.ts     # R2 反向哨兵：红（unset 被拦）
npx vitest run tests/sentinel-key-residue.test.ts # R1 反向哨兵：绿 + teardown 告警 KEY RESIDUE
# package.json 已加 test:isolated / test:isolated:sentinel
```

**§4 踩坑清单**

1. **Vitest 5 无 `globalTeardown` 配置项**——用 globalSetup 返回值 teardown 模式
2. **`process.on('exit')` 在 worker 下不触发**——清理钩子须放主进程（globalSetup teardown）
3. **`import.meta.dirname`** 可用（Node 20.11+），但哨兵文件里 `resolve` 等须显式 import（首版哨兵因漏 import 报 ReferenceError 而非守卫拦截——教训：哨兵自身也要先能跑）
4. vitest 临时目录前缀用 `larry-test-`（与 Python `larry_test_` 区分避免误清）

**§5 未解决的技术不确定性（当时陈述；现态：DSH-2.4 已收口，本节为本任务唯一事实源）**

1. **`.dsh-home` 向上查找机制已确认**（仓库根 .dsh-home/ 有 `--D-Code-LarryAgent-harness--` sessions 子目录 = Trae 从 harness 跑时写入的实证）——**但 DSH 内部如何定位（cwd 向上找 vs 其他）未读源码确认**；隔离基建以"强制 DSH_HOME"覆盖该机制，不依赖其内部行为，故不阻塞
   - 🟢 **数据落点结构（WB 2026-09-09 实测）**：未设 `DSH_HOME` 时默认落**仓库根 `.dsh-home/`**（已 gitignore），下有 `sessions/` `storages/` `profiles/` `.anonymous-user-id`；**`sessions/` 按 cwd 分子目录**。另有真实业务库 `backend/data/larry.db`（迁移时保留）
2. **setupFiles 的 env 是否覆盖所有 worker 并发场景**：多 worker 并行时每个 worker 独立跑 setupFiles（各自 mkdtemp 各自 DSH_HOME）——单 worker 已验证；多 worker 的目录隔离逻辑相同，但未用多 worker 实测（当前测试量小默认单 worker）
3. **哨兵测试的"污染窗口"**：哨兵在模块顶层污染 env → beforeEach 拦截。若未来业务代码在 **import 时** 就启动 DSH（比 beforeEach 更早），守卫需前移到模块加载级——当前守卫粒度（beforeEach）覆盖"测试执行前"，对"import 副作用"的保护需 DSH-6 引入真实业务模块时复核

**产物清单**（均在 `harness/` 内）

```
harness/vitest.config.ts                     # setupFiles + globalSetup 注册
harness/tests/isolated-setup.ts              # 隔离基建（临时 DSH_HOME + 守卫 + key 自检）
harness/tests/global-setup.ts                # teardown 兜底（R1: 先扫 key 后删目录，主进程）
harness/tests/guard.test.ts                  # 哨兵 1：隔离生效（绿）
harness/tests/sentinel-failfast.test.ts      # 哨兵 2：fail-fast（红=护栏在）
harness/tests/sentinel-unset.test.ts         # R2 反向哨兵：delete env 必须红
harness/tests/sentinel-key-residue.test.ts   # R1 反向哨兵：写 sk- 文件 teardown 告警
harness/package.json                         # 加 test:isolated 脚本
```

---

### DSH-3 - 核心能力 prototype ✅（2026-09-14 → 2026-10-18 · **整段闭环**；原「已完成切片归档」形态于 09-22 起分次补全）

> **DSH 迁移线（A-framework）第 3 阶段**，阶段号与决策稿 `docs/dsh/dsh-migration.md` §3.6 一一对应。
> **本段性质 = 冷历史快照**：只记结论 ／ 复验 ／ 未闭合项处置 ／ 证据路径。**DSH-3 各子阶段已全数归档入本文件**（3.0～3.2.1 ／ 3.3 ／ 3.4 ／ 3.5 ／ 3.6 ／ 3.7 全族 ／ **3.9**＝本文件末段「DSH-3.9 · 阶段收口」）⇒ **DSH-3 整段闭环（2026-10-18 · 核心链路达 P4 等价）**。⚠️ **一块例外、仍属活块不在本文件**：**3.8**（整体延后至 DSH-5 形态适配前，老大 2026-10-18 裁）⇒ 见 `TODO.md`「DSH 迁移」区。
> 🔁 **指针通则（2026-10-19 · 覆盖本文件内全部同类指针，⛔ 历史行不逐处改写）**：原「**DSH-3 贯穿规则**（负向对照矩阵／姿势自证／环境口径统一／参考件先行）」已于该日由 `TODO.md` 迁出、`TODO.md` 侧只留指针 ⇒ 本文件内凡写「见贯穿规则」「见 `TODO.md` DSH-3 段」者，一律改读：**负向对照矩阵 ／ 姿势自证 ／ 派发四要素** ⇒ `docs/dsh/dsh-migration.md` §3.6；**环境口径统一（同一环境内只用一个 DSH home）** ⇒ `docs/production-env.md` §12.7 附一；**WSL 在 DSH-3 期间不参与 ＋ 不采纳「演练场」建议的三条理由** ⇒ 同档 §12.7 附三；**三环境三把 Key** ⇒ 本文件「DSH-3.0」段。
> ⚠️ **坐标系说明**：本段正文里 `` `:N` `` 形式的引用 = **归档前 `TODO.md` 的行号**（快照的原坐标系，非本文件行号）。要定位请用 `git show <归档提交>^:TODO.md`；指向**代码 ／ 装置文件**的引用形如 `main.rs:274-291`，不受影响。
> **子阶段划分（2026-09-14 定 · 自 `TODO.md`「DSH-3」段头归位 2026-10-19）**：3.0 前置 → 3.1–3.6 主线六切片（**严格串行、逐层叠加**）→ 3.2（＋3.2.1）首验 / 3.7.1–3.7.2 方言修复件（支线）→ 3.8 设计产出 → 3.9 收口。
> ⚠️ 原详细计划稿（含四方评审附 A/A-2/B/C）的实质内容已于 2026-09-14 **全数承接入 `TODO.md` 与决策稿 §3.6**，该稿已于 `677523d` 处置（删除）；如需追溯评审原文：`git show 3362f57:exchange/dsh-3-plan.md`。〔溯源条 · 自 `TODO.md`「DSH-3」段头归位 2026-10-19〕
> **来源**：2026-09-22「TODO 初步精简」时由 `TODO.md` 逐字迁出（**迁出时正文零改动**）。

#### DSH-3.0 · 开工前置（CVM 环境 + 凭据 + real-api + 采数）✅ **全段已收口（2026-09-16）** ｜ DSH-3.0.5 已回报 · WB 复验通过（A 独立复现成功 ｜ B 已答：空壳与不完整 profile 不可分）｜ ✅ 原「1 条架构发现」已定性（09-16 二次上机 · 四组对照）：**非 DSH 缺陷 ⇒ 不立项**，真因 = `~/harness` 的 lockfile 被冻结在旧代际（跨代增量升级残留）⇒ 改记**行事规则「跨代升级须重算 lockfile」** ｜ ✅ **`~/harness` 已于 2026-09-16 修好并验收（WB 上机）**：012 物理目录 **215 → 0**、lockfile 全 015（`persistence` / `query` / `fs` 三处）；两个 home 的回退层经 heal 重建（`~/.dsh-015` 悬空 **74 → 0**、`~/.dsh` 余 24 且**修前既有**、全为 web 前端包）；`~/.dsh` 端到端 **8/8 绿**（D1 条件：不注入 env key）⇒ **修复未引入回归**。⚠️ 过程留痕 1 条：`-32603 cannot create effect on inactive context` **曾间歇出现、成因未知**（已排除「代际变化」「残留进程」两个假说），详见 `docs/dsh/dsh-migration.md` §3.6 ｜ ✅ **CVM 残留清理完成（2026-09-16）**：旧探针 3 件（landlock 正反对照 / node:sqlite 并发 / python 对照）**已回传入仓** `harness/scripts/cvm-probes/`（加 `cvm-` 前缀）、CVM 侧原件与 `~/dshprobe` 已删；家目录旧脚本 6 件（硬钉 `larry-dsh-home` 的改前版）＋ sqlite 测试库 5 件＋ 旧同步包 `larry-harness*` 已清；`~/.dsh` 余 **24 条悬空已定为当前事实（不阻塞、不根治）**，见 `docs/dsh/dsh-migration.md` §3.6

> **派发块 · 号 = 一份派发稿（2026-09-16 订正）**：**DSH-3.0.1（09-14 → Trae）已停止推进** —— A / B / C / F 四组照用（与 DSH 版本无关）；**D / E 归 DSH-3.0.3**（按 015 重做）；J1 装 profile 授权**作废**（命令钉死 `0.1.2-rc.1`）。**DSH-3.0.2（2.7.2 A-framework 契约实测）** 为插入项，已回报并经 WB 判「过」；其环境污点根因已并入本段 `:64-65` 前置。**DSH-3.0.3（装 profile + 重跑 D / E）已回报（09-16）⇒ 环境阻断**；老大裁定修复路两条都做 ⇒ **DSH-3.0.4（环境同代化修复 + 重跑 D / E）09-16 已发 Trae，当日回报「阶段 Ⅰ」**（任务 0 全层代际诊断 ✅ ／ 任务 1 隔离 015 环境 boot 验证 ✅，**未动 `~/.dsh`**）⇒ **阶段 Ⅱ 同日回报**：任务 2 ✅（**①＋④** CLI / 装置升 015 ＋ **③** 补 3 个可选 peer；**② fallback 层未动、待裁**）、任务 3 ✅ **D / E 两组三态判据全部成立** ⇒ **WB 已复验（主结论通过 · D1 证成 · 1 条订正）**（见 `:257`）。

- [x] ✅ **凭据落位**（2026-09-14）：CVM `~/.dsh/.credentials.yaml` 的 `refs.DEEPSEEK_API_KEY`（600 / 223 B，`records:` 段完好）
- [x] ⚠️ **环境核对**（2026-09-14，**同日订正**）：`dsh@0.1.2-rc.1` 双证（CLI + `package.json`）；node v22.22.2
  - ⛔ **原记"`~/.dsh/profiles/` 四个全在"是错的** —— 那是**数目录、没验依赖**。实测：`~/.dsh/profiles/sdk` 的 `dependencies` = **`{}`**、`node_modules/@deepseek-ai` = **0** ⇒ **空壳**；`larry` 有 7 包；**装齐的 profile 全在 `~/larry-dsh-home`**（sdk 101 / acp 100）
  - ⭐ **本机同一形态**（`.dsh-home/profiles/sdk` 99 包 / `~/.dsh/profiles/*` 空壳）⇒ **"凭据落一个 home、profile 落另一个 home"是系统性问题**，非 CVM 独有
  - ⇒ 纪律「CVM 以 `~/.dsh` 为准」**结论不变**（其理由本就含"裸跑默认"一条，与依赖无关），但**前提需补真**（见下）。
- [x] ✅ **同步本机 `harness/` → CVM**（Trae 2026-09-14）：**26 → 61 文件 / 566,393 → 753,485 B**，目标 `/home/ubuntu/harness/`；`SYNC-ANCHOR.txt` 已落（源 commit `57304ac` / `HEAD:harness` = `6c268877`；tar 145.6 KB / 55 条目、`scp` 1.11 s；`pnpm install` exit 0 / 18 s）
  - ✅ **卡 3.5 的那三个沙箱探针包已到位**（`plugin-sandbox-probe` / `plugin-sandbox-mount-probe` / `plugin-sandbox-dialect`）
  - ⚠️ CVM **原本无 pnpm / 无 corepack** ⇒ 已 `npm i -g pnpm@11.7.0`（3 s）
- [x] ✅ **装齐 CVM `~/.dsh/profiles/sdk`**（**归 DSH-3.0.3 → 续 DSH-3.0.4**；DSH-3.0.1 的 J1 授权**已作废** —— 那两条命令钉死 `0.1.2-rc.1`）：两条 `dsh plugin --profile sdk add`（`dsh-base` + `dsh-sdk-app` @ **`0.1.5-rc.2`**，**全程带 `DSH_HOME=$HOME/.dsh`**）
  - ✅ **已达成（DSH-3.0.4 执行 · WB 2026-09-16 上机独立复核）**：deps **恰 5 项** —— `dsh-base` ／ `dsh-sdk-app` ＋ 3 个可选 peer（`dsh-session-persistence` ／ `dsh-session-query` ／ `dsh-http-proxy`），**全 `0.1.5-rc.2`**；`node_modules/@deepseek-ai` **109 包**；CLI 亦 `0.1.5-rc.2` ⇒ **CLI ／ profile ／ 落点树三方同代**（`：65` 前置达成）。⚠️ 扫代际时勿把 `node-addon-system@0.1.2` 误判为残留（**非 `dsh-*` 体系**、与代际无关）
  - ⭐ **DSH-3.0.3 前置（2026-09-15 精确化，来自 DSH-3.0.2 的本机实测污点）**：先 `npm view @deepseek-ai/dsh versions` 确认有 `0.1.5-rc.2`，且 **CLI / hoisted 层与 profile 同代** —— 本机 `~/.dsh` 现为**跨版本混合体**（sdk 侧 105 包 @015 ｜ hoisted 根 214 包 @`0.1.2-rc.1` ｜ CLI 是 npm 全局 `0.1.2-rc.1` 经 Junction 进来）⇒ **三条 loader entry 装载失败 + `exit 1`**（`session-persistence-jsonl` / `session-query-sqlite` / `web-fetch-http`）。**015 上没有这个修**（上游 `0.1.6-alpha.1` 新增 `boot/app-boot/src/profile-resolution/` 正面修，PR `fix/profile-module-resolution`）⇒ **DSH-3.0.3 若按 015 原样重跑会重演**。规避：CLI 与 profile 同代装 015，**或**换干净 `DSH_HOME` 全量装 015。**⭐ 2026-09-16 实测：本条预言命中** —— Trae 按 015 原样重跑（CLI 仍 012）⇒ 三条 entry 重演、runtime 启动即崩。⚠️ 两条规避路当时**未同步进 DSH-3.0.3 派发稿**（派发稿只写「装前核代际、装后回核」，未写「不同代走哪条路」）⇒ 执行人只能现场推导（他独立推出了等价的 P2/P3）。**派发稿完整性教训：规格里的「前置不通过 ⇒ 走哪条路」必须一起承接。**
  - **这就是完整 composition**：本机 `.dsh-home/profiles/sdk` 的 deps 恰为这两项，`storage` / `session` 类包随传递装齐（`dsh-session-persistence-jsonl` / `dsh-session-query-sqlite` / `dsh-storage-json`）⇒ **无需**手工补 `storage-sqlite`
    - ⚠️ **2026-09-16 存疑（CVM 实测反例）**：`~/larry-dsh-home/profiles/sdk` 的 deps 是**四项** —— 上述两项 ＋ **`dsh-storage-sqlite`** ＋ **`@larryagent/plugin-storage-probe`(link)** ⇒「两项 = 完整」**未经 CVM 验证**，待核（可能与 `session-query-sqlite` entry 的装载相关）
      - ✅ **已核（2026-09-16 DSH-3.0.4 任务 2 / 3）：原判「两项 = 完整」实测不成立** —— 缺 **3 个「可选 peer」**（`dsh-session-persistence` / `dsh-session-query` / `dsh-http-proxy`）。它们在锁文件里是 `peerDependenciesMeta.optional: true`，而 profile 配 `autoInstallPeers: false` ⇒ pnpm 把 32 条列进 `transitivePeerDependencies` **并不安装** ⇒ 运行时回落 fallback 层（**这正是 DSH-3.0.3 崩的机制**）。⇒ **015 的完整 composition ＝ base ＋ sdk-app ＋ 这 3 个 peer**（⚠️ 若 fallback 层与 profile **同代**则可省）。旁证：dsh 对 `web-fetch-http` 那类另给 warning —— *"declares no dsh.bundle — installed as a plain dependency, not a profile layer"*
  - ⛔ **2026-09-16 实测（DSH-3.0.3 回报 + WB 复核）**：**装了但不足以 boot** —— deps 已非空（106 包），但 **`dsh-session-persistence` / `dsh-session-query` / `dsh-http-proxy` 三个可选 peer 未装**（profile 配 `autoInstallPeers: false`）⇒ Node 解析回落 hoisted 根（012）⇒ 导出名不符 / 包缺失 ⇒ `plugin tree failed to load`、`exit 1`。**根因 ＝ 跨代，不是漏装**（反证：`~/larry-dsh-home` 同样缺这 5 包、但**同代** ⇒ 不崩）。另缺 `dsh-app-boot` / `dsh-scope`，**未致败**（**缺 ≠ 致败**）
    - ⭐ **WB 补充：跨代是「三方」，CLI 侧也在关键路径上** —— D 组崩栈首行 = `harness/…/dsh-sdk-protocol@0.1.2-rc.1`、rt-real boot 栈首行 = `harness/…/dsh-app-boot@0.1.2-rc.1` ⇒ **boot 器与装置侧协议库都是 012** ⇒ 评估修复路时须把 CLI 层纳入（P1 / P2 只动 profile 侧）
  - ⛔ ~~**`larry` 本次不动**：CVM `~/.dsh/profiles/larry` 现 composition（api-gateway + host-webserver）与本地（base + headless）**不同**，属 3.5/3.7 派发时单独定的事~~ ⇒ **〔2026-09-17 复核推翻：该面已退役并于同日真删（原备份名 `larry.RETIRED-20260917-1818`）；原判「有主」系照抄本行旧登记、未上机核 —— ⚠️ 本行曾是误判源头，勿再据它判断。详见 `docs/production-env.md` §12 附一之补〕**
  - ⛔ **软链方案不采纳**（两个 home 缠在一起 = 正是要消灭的重叠环境）
  - ⭐ **`~/larry-dsh-home` 降级为「负向对照器材」**：有完整 profile、**无凭据** ⇒ D 组"无 key 态"的理想对照（只变凭据一个变量）。**它不是运行 home**，拿它跑出"绿"即无 key 假绿（D2 已实证）
- [x] ✅ **凭据层验真（2026-09-14 查实后新增，本步最重要）** —— 证明 `~/.dsh/.credentials.yaml` 的 `refs.DEEPSEEK_API_KEY` **确实被读取且真用于调用**：用 `harness/scripts/dsh-prompt.mjs` **裸跑**（它**不覆盖 `DSH_HOME`** ⇒ 落 `~/.dsh`），三态 = 真 key（**不注入** env）/ 无 key（`DSH_HOME=~/larry-dsh-home`：有 profile、无凭据）/ 错 key（隔离 home + 伪造值 + 600）；判据 = **三态互不相同** + 每态记 `(DSH_HOME, profile, 凭据来源层)` 三元组
  - ⚠️ **为什么必须新开这条路径**：`run-real-api.mjs` → vitest → `vitest.config.ts` 的 `setupFiles: ['tests/isolated-setup.ts']` **强制把 `DSH_HOME` 覆盖为临时目录**（该文件 `:31-33`）⇒ **real-api 读不到凭据文件**，其 key 只能来自 env（`tests/real-api.ts:28`）。⇒ `production-env.md` §12.5 原写"真生效待 3.0 real-api 复跑"**是错的，已订正**（该文档 §12.5 第三条订正）
  - ⚠️ **不得改动** `~/.dsh/.credentials.yaml`（负向两态一律用隔离 home 造）；回报只写键名 / 是否存在 / 长度
  - 🔴 **DSH-3.0.1 首次尝试 ⛔ 未闭合**（2026-09-14）：D1 ≡ D3（同为 `-32603 cannot create effect on inactive context`，**崩在启动期、不是鉴权**）、D2 exit 0 + stdout 全空（**无 key 假绿**）⇒ **三态不互异，判据不成立**。根因 = `~/.dsh/profiles/sdk` **空壳**（**与凭据无关**）⇒ **装齐后重跑，归 DSH-3.0.3**（DSH-3.0.1 的 J1 钉版授权已作废；规格与判据照用，只换版本）
  - ✅ **已达成（DSH-3.0.4 阶段 Ⅱ · 3.0.5 独立复现 · WB 复验）**：三态**互不相同** —— **D1** 真 key（`~/.dsh`，凭据文件 223 B / 600，值 35 字符非占位）→ `turn/end.kind=completed` ＋ 回复 12 B；**D2** 无 key（隔离 home）→ `errorCode=MISSING_CREDENTIAL`；**D3** 错 key（伪造 600）→ `errorCode=AUTH` ＋ `status=401`。⇒ **D1 首次证成「凭据文件层真被读取且真用于调用」**（两套装置全程 `delete env.DEEPSEEK_API_KEY` ⇒ 唯一变量 = 凭据文件）。每态三元组 `(DSH_HOME, profile, 凭据来源层)` 已记 —— 原始件 `D:\Code\_trae-cvm-evidence\304\004\d-codes.json` ／ 独立复现 `D:\Code\_claude-cvm-evidence\305\`
  - ⛔ **判据已被证不敏感的一件**（裁定 J2 采纳为口径）：`dsh --profile <p> --help` **不校验 profile 依赖**（三 home 全绿，1 s 内 exit 0）⇒ **不得**用于"profile 可用性"判定（与 `--dump-config` 同类假绿源 —— 后者只组配置树、不激活）
- [x] ✅ **real-api 在 CVM 侧复跑**（**归 DSH-3.0.3 → 续 DSH-3.0.4**：DSH-3.0.1 那轮是按 `0.1.2-rc.1` 跑的，结论**跨版本失效**，只留下"通道 / 环境自证"这一层效力）—— ⭐ **三态对照：无 key / 错 key / 真 key，同一脚本跑**，判据 = **三态表现互不相同**（⚠️ 无 key 态正是已证会假绿的那一态）
  - ✅ **Trae 2026-09-14 跑通三态**（互不相同 ✔）：**E1 不注入** → guard **显式失败**（"开关 `DSH_REAL_API=1` 但环境变量未提供"；有效 Key 用例 **5 ms 即抛 = 未发起调用**）/ **E2 错 key** → 走了 API、**AUTH·401** / **E3 真 key** → **OK**（`verdict=OK … turn/end.kind=completed`；`Tests 14 passed | 1 skipped`）。三态各 ~2 s（网络好，**未触发看门狗、无 124**）
  - ⚠️ **夹具声明**：`real-api.ts` 默认 profile 源是 `<repo>/.dsh-home/profiles`（**本机约定**），CVM 上不存在 ⇒ Trae 用 `DSH_REAL_API_PROFILE_HOME` 指到**唯一装好的** `~/larry-dsh-home/profiles`。**这是夹具来源、不是 home 决定** ⇒ 装齐后**重跑并把夹具改指 `~/.dsh/profiles`**
  - ✅ **已达成（DSH-3.0.4 阶段 Ⅱ）**：三态 = `e1` 无 key（exit 1，guard 显式失败）／ `e2` 错 key（exit 1，`AUTH·401`）／ `e3` 真 key（**exit 0** ＋ `Tests 14 passed | 1 skipped`）—— **三态互不相同**。**夹具已按 `：81` 改指 `~/.dsh/profiles`**（`e-summary.json` 的 `facts.profileHome` = `/home/ubuntu/.dsh/profiles`；`profileHomeSdkDeps` 5 项全 015）⇒ `：81` 的「装齐后改指」要求同时达成。原始件 `D:\Code\_trae-cvm-evidence\304\003\e-summary.json`。｜ **遗留**（老大 2026-09-16 裁**并入下一单**）：3.0.5 侧「丙样本干净重测」「E 组未走 vitest 夹具」（见 `：263`）
  - ⚠️ **本组只代表「环境变量层」**，**不得**用于宣称"CVM 凭据文件生效"
- [x] ✅ **顺手采数**（白捡的规格账；**老大 2026-09-14 拍：纳入 3.0 验收**，口径见 `docs/dsh/dsh-migration.md` §3.6〈采数口径〉）：cgroup v2 为主口径 + 免轮询三件（`memory.peak` / `memory.events` / `memory.pressure`）+ 带宽（记工具/目标/时段）
  - ✅ **已闭合（Trae 2026-09-15）**：`mem-sample-full.csv` = **240 点齐**，`2026-09-14T17:06:18 → 19:05:50+08:00`（30 s × 240 ≈ 2 h），**`oom_kill` 全程 0**；已回传本机 `D:\Code\_trae-cvm-evidence\`（仓库外）。采样器 = CVM `/home/ubuntu/trae-evidence/sampler.sh`
  - ⭐ **口径发现：`memory.peak` 是 cgroup 生命周期峰值、不是窗口峰值** —— WB 复核 CSV：峰值在 **17:07:18 由 30.8 MB 跳到 255.5 MB**（= E 组测试运行窗），此后**每行都停在 255.5 MB 再不回落**。⇒ ① 255 MB **有出处**（E 组 vitest/node），**非"原因未知"**；② **引用 `peak` 必须同时给 cgroup 起点 / boot 时间**，否则"这轮没吃紧"是假结论
  - ⚠️ **与 Claude 昨日读数（`peak≈1234 MB`）对不上**（本机 uptime 4d20h、`peak` 单调不减 ⇒ 今日 17:06 的 30.8 MB 不可能小于昨日值）⇒ 两种解释：① 两次读的**不是同一个 cgroup**；② user slice 在两次读之间被重建过（全登出即销毁）⇒ **并列留痕不合并**，待 Trae 写明取值路径
  - ⚠️ **采数窗口内冻结 CVM 其他活动**（2G 机器；OOM 会把曲线**断掉**、事后被误读成"内存稳定"）
  - ⚠️ 采样窗**受第三方会话干扰**（Trae 记 `pts/0` 14:01 起；**WB 17:26 实测该会话已不在**、机器空载 load 0.00）⇒ 曲线须标"受干扰"
  - 📊 带宽实测（17:06）：`registry.npmmirror.com` **784 KB/s**（2.27 MB / 2.90 s）/ `github.com` **121 KB/s**；工具 = 远端 curl 经 ssh
- [x] ✅ **执行说明就位**（Trae 2026-09-14 出）：`node` / `dsh` **都不在 PATH**（`export PATH=$HOME/node/bin:$PATH`）+ **四条范式实测通过**（PATH 前置 / 后台长任务 `setsid nohup` + 完成标记 + `rc` / 前台长任务 / 非阻塞轮询 30 s 精确）
  - ⚠️ **Trae 通道独有坑（他自记）**：内联引号 / `$VAR` / 反引号会被本地吃掉（本轮又踩 6 次）⇒ **命令一律走 base64 载体；本地文件操作用字面路径、不用变量**

- [x] 🔴 **前置件 1 — `--real-api` 等价物（真实调用断言机制）已就位**（Claude 提交 `0e2a7e9`；**WB 2026-09-10 独立复验通过**）—— ⭐ **为什么必须补**：文档 §3.6 原话「…须在 DSH-2 设计到位——**不提前设计，DSH-3 起每步验证都裸奔**」；**DSH-2.5 ④ 已实证：无 key 时 `exit 0` + session 建立 + 12 条事件，与成功完全一致** ⇒ S0 的验收口径（消息往返 / 事件落盘 / 回读）**每一项都能在假绿灯下通过**
  - 🟢 **WB 独立复验（真 Key 实跑，不采信声明）**：有效 Key → `verdict=OK assistant/message=1 turn/end.kind=completed` **3 s**（**绿灯是真的**）；错误 Key → `FAIL / error.code=AUTH / 401`（**红灯也是真的**）⇒ 两侧均复现，判据有效
  - ⚠️ **判据订正（2026-09-10）**：成功判据是 **`turn/end.reason.kind === 'completed'`**，**不是**「`turn/end.reason` 不存在」—— 后者是 WB 字段路径取错（`turn/end.data.reason`）写下的错误表述，**照字面实现会假红**。`docs/local-env.md` §6 已订正
  - ✅ **退回件已收口（2026-09-10 晚，WB 复验）**：原报「进程不退出**必现**」**撤回** —— 实测为**偶发**（Claude 独占 6 次 + WB 干净 1 次全部正常；WB 另 3 次复现，**均在其自己环境被污染的条件下**）。⚠️ **WB 原归因（"teardown 没跑"）是错的**，日志显示 teardown 跑了
  - 🟢 **根因已收窄**：复现日志证明**挂点在「teardown 跑完之后、vitest 主进程真正退出之前」**，且 **EXIT-NET 安全网（teardown 布防）全程未触发** ⇒ **实测印证了 Claude 的"两层互补"判断**：该层救不了，**只有入口脚本墙钟看门狗能兜住**
  - ✅ **防护已就位（Claude 交付，WB 判通过）**：① 启动期清扫过期残留（>2h）；② teardown 退出安全网（方案 A：真实退出码 + 诊断，**不因残留判红**——假红比没护栏更糟）；③ **入口脚本墙钟看门狗 20 分钟**（超时杀进程树 + exit 124，与测试失败的 1 区分）。CI 不会再挂死
  - 🔒 **收口裁定（老大 2026-09-10 拍板）：不验，按偶发收口。** 接受「偶发、根因未定位」，靠入口脚本 20 分钟墙钟看门狗兜住（**CI 不会再挂死**）。三个候选方向（本机 dsh 并发争 profile ／ Bash 管道 stdio 非 TTY ／ 进程组语义）**均不验** ⇒ **将来若在生产真撞到**（后端跑着 dsh 时并发跑测试 = 同一场景）→ **按当时现场重启这条线**，不预先投入
- [x] ✅ **S0 环境已拍（老大 2026-09-11）：CVM 单跑，本机对照省** —— 原三选一（① CVM（Linux，与生产形态一致，顺带回答"云上跑 DSH + 自做工具"这个上云核心未知）／② 本机 Windows／③ 双跑互为对照）**收窄为 ① 单跑**。理由：S0–S4 的判定标的全在 Linux 侧（`sandbox/` 判定环境 = Linux、生产形态 = Linux），S0 目的是"能力接入"而非跨 OS 兼容；**Windows 侧的差异数据不丢** —— 由「生产挂载落盘（Windows 方言修复件）」在同机复跑时天然覆盖，不另开对照跑
  - 🔴 **时间窗**：CVM 有效期至 **2026-10-09**（2026-09-09 起算）→ 到期前须把产出搬回本地/入库，**机器上任何产出不得是唯一副本**（`docs/production-env.md` §1 行事规则）
  - ✅ **开工第一卡点已解（2026-09-14）**：三环境三把专用 Key（`larry-dev` / `larry-wsl` / `larry-cvm`），**按环境分不按轨分**（同环境内 backend 与 DSH 填同一把）；CVM 那把已落位（见上「凭据落位」）

#### DSH-3.1 · S0 基础链路

- [x] ⭐ **`harness/packages/plugin-tool-readfile/`**（**首个"产品"插件**，此前 5 个 `packages/*` 全是探针）+ 可复跑 e2e 脚本 —— ✅ **已交付**（Trae 2026-09-17，提交 `713c103`）：插件本体（零外部 import ／ 注册走 `ctx.inject` 回调 ／ 标准 JSON Schema）＋ `tests/s0-e2e.test.ts`（四项判据 ＋ 四条负向对照，`S0_VARIANT` 开关）＋ `tests/s0-session-log.ts`（多帧 zstd 回读）＋ `scripts/run-s0-e2e.mjs` 一键复跑
- [x] 四项硬判据**同时**成立：① 消息往返 + **nonce 内容断言** ② plugin **确实被激活**（⭐ 以 boot 时 `activate` 打点为准；⚠️ **`--dump-config` 是假绿源**——只组配置树、不激活） ③ 真实回包非空 + `turn/end.reason.kind === 'completed'` ④ session 落盘 + **回读可查到同一 nonce** —— ✅ **WB 独立复跑（2026-09-17，CVM，非采信其日志）**：`base` 全绿（新 home `/tmp/larry-s0-olL5t5`、`1 passed`、exit 0；`①_toolNameInLog=["read_file"]`｜`② activate·inject-fired·tool-registered` 齐｜`turn/end.reason.kind=completed`｜`④_sessionContainsNonce=true`）；**四条负向对照**核其回传证据自洽（负向 1 里模型改用官方 `read` 仍读到 nonce ⇒ 反证环境存活）
- [x] ✅ **S0 通道已定（老大 2026-09-14）：走 `sdk`** —— 它走的就是 **B 段**（09-09 已定型 SDK/stdio），**非新开面**；前置件 1（`harness/tests/real-api.ts`）已用 `dsh-sdk-client` + `profile: 'sdk'` 且绿/红两侧经 WB 独立复验 ⇒ **零新增器材**；S0 四项判据在〈sdk 面实测能力边界〉逐条覆盖。理由与 ACP 用途的定位见 `docs/dsh/dsh-migration.md` §3.6〈通信面选型分析〉落定块
- [x] 📚 **参考件**（登记表 3.1 行）：`ref/community/kun2-5code__dsh-plugin-template` —— 插件脚手架（`dsh.bundle.patch` + `dsh.client` 清单形状、`service` / `hook` / `commands` 三个半边、**假 ctx 单测范式** `test/smoke.mjs`）；e2e 台可参照 ✅ 借鉴点已回填（事实表 5 / 8 / **9 / 10**，2026-09-17）｜ `iiwish/dsh-testkit`（Docker 隔离真宿主生命周期测试）/ `PerryLink/dsh-test-drive`（一次性 profile 冒烟）
- [x] 🧹 **清退代码内的 log 指针**（**3.1 顺带项**，WB 2026-09-17 发现；原则见 `exchange/README.md` 协作规则末条）：三处**均已失活**（`log-claude.md` 内容此后整体轮换）——① `harness/tests/global-setup.ts:75-77` 引「防挂死安全网」节 ⇒ **就地自足化**（把「方案 A：真实退出码 ＋ 诊断，不因残留判红——假红比没护栏更糟」的语义 ＋ 裁决日期写进注释本体；内容源 = `TODO:40`，原出处已消失）；② `harness/tests/global-setup.ts:127` 运行期输出串内嵌「见 exchange/log-claude.md 裁决记录」⇒ **删该括注**，其余不动；③ `backend/tests/test_integration_llm.py:48`「排查记录见 exchange/log-claude.md」⇒ **改指** `archive/report-2026-08-30.md`（该事故复盘的永久落点，内容在）。

- ✅ **3.1 复验发现 3 条 —— 均已处置（WB 2026-09-17，老大授权 WB 直接改）**：
  1. **构建链**（原判"复跑说明缺一步 `pnpm build`" —— **实情更重，已订正**）：`harness/package.json` 的 `build` 此前只 filter `plugin-probe` ⇒ **新插件与 `plugin-sandbox-probe` 都不在构建链内**（不是"说明漏写"，是脚本没跟上）。**已修**：`build` 改为 `pnpm --filter "./packages/*" --if-present run build`（本机实测：选中 7 项目、3 个有 build 的包全 Done、rc=0）；`run-s0-e2e.mjs` 补**构建前置检查** —— 缺被测包 `main` 指向的产物即报错退出 **2**（与"测试失败 1"／"看门狗 124"区分）。⚠️ 刻意**只检查、不自动 build**：自动构建会在被测环境造副作用，且与 `package.json` 的 build 入口形成两套逻辑 —— 不是遗漏。
  2. **负向对照 3 / 4 补"破坏动作生效"锚 —— 已补 ＋ CVM 实跑验证**：负向 3 加 `②_activated === true` ＋ `logPresent === false`；负向 4 加 `logPresent === true` ＋ `bytes > 0` ＋ `killedBy !== 'child-exited-first'`（为此把 `killClientRun` 改为返回结构化，另把 `④_killedBy` / `④_bytesAtKill` 落进证据）。**实跑**：两变体均 exit=0（`no-session-dir` 7s、`kill-client` 9s），实证 `killedBy=first-session-log-byte`、`bytesAtKill=636` → 终值 995 B（与 Trae 那次独立跑**同值**，变体行为稳定）。
     - 📌 顺带订正一条**过度声明**：负向 3 的真实破坏面**大于其名** —— 实测下 **③ 也红**（`turnEndKind=error` / `errorCode=UNKNOWN` / `finalResponse` 空）⇒ 只读 sessions 目录令 **session 创建即失败**，模型根本没被调到。已在该变体注释里写明"**别断言 ③ 必须绿**"（那是当下实现的副作用，非判据要求）。
  3. **`smoke.mjs` 用例 ② 写真实 home —— 已修**：改为临时把 `DSH_HOME` 指到临时目录（`finally` 还原），并把"缺省打点跟随 `DSH_HOME`"钉成断言。**本机实测**：`smoke ok`，且真实 `~/.dsh/plugin-tool-readfile.activate.log` 前后**完全未变**（3784 B / mtime 07:55:09）。

#### DSH-3.2 · 首验：跨进程 resume 的 id collision 定性

> ✅ **已收口（Trae 2026-09-17 交付 ／ WB 2026-09-17 复验）**｜场地 = **CVM 单环境**；**Windows 侧的锁子项已拆出** → **3.2.1（未派）**。
> **结论 = 真缺口（不是姿势问题）**：对**框架自产、已真 `completed` 并落盘**的会话，第二个进程复用同 ID **一样被拒**（`JsonRpcResponseError` / `code=-32603` / `session "<id>" already exists`）⇒ 缺口在 **runtime 的 session 物化路径**（`session/prompt` 对"日志已在盘上"的 id 走 **create**，而 jsonl 后端自己注明**该走 open**），**不在 SDK 的 API 面**（两套 SDK 的"指定 id"入口**都在**）。
> ⭐ **产品影响**：**跨进程 resume 在 015 上不可用** ⇒ `2.4.1` / `2.8.2` 的 fork / resume 叙事**必须改口径**（走「同进程内复用」—— 已证可用 —— 或「用 `sessionPersistence.load/inspect` 自建重放」）。
> **交付物** = 可复跑复现脚本（与 3.1 同族：一行复跑 ＋ 明确退出码）＋ 定性结论；退出码沿用 3.1 约定（`0` 通过 ／ `1` 测试失败 ／ `2` 前置缺失 ／ `124` 看门狗超时）。
> **本项要回答的一件事**：「固定 ID 撞车 ⇒ 换个 ID 就好」（**姿势问题**）与「同 ID 复用被系统性拒绝」（**真缺口**）**是两回事，且可能同时存在** —— 定论前不得只报其中一支。

- [x] ✅ **四变体装置已交付并跑通**（WB 复跑：CVM 4/4 exit 0；证据 `D:\Code\_trae-cvm-evidence\s0-resume*`）｜反向组（固定 ID 复现 `id collision`）+ 正向组（新 UUID）+ **关键组**（真实 completed 会话、跨进程复用同 ID）
- [x] ✅ **已答：两套 SDK 的「指定 session id」入口都在、都不叫 resume**（TS `dsh-sdk-client` `lib/types/api.d.ts:55/62/78-83`；Python `api.py:120-131`）⇒ 下述检索式/遍历范围要求已满足（详见 3.2 回报 §2）｜原项：grep SDK client 源码确认**是否存在显式 resume 入口** —— 若不存在，"SDK 不支持 resume"与"固定 ID 会 collision"是**两个独立的 bug**，可能同时存在。⚠️ **在 015 实物上核**（参考件锚在 harness master，签名可能漂）；⚠️ 说"没有"须附**检索式 ＋ 遍历范围**，否则不可验
- [x] ✅ **已照办**（骨架照 `run-s0-e2e.mjs` 抄；临时 home 建法 ＋ `listSessionLogs`/`readSessionLog` 复用）｜原要求：复用 3.1 产出的 nonce 会话，不另造（否则两处会话构造法会漂）—— 落实为：**复用 3.1 的会话构造法**（`harness/tests/s0-e2e.test.ts` ＋ `s0-session-log.ts` 的多帧 zstd 回读 ＋ 临时 home 建法）；⚠️ **不要求**复用 3.1 那次的**会话实体**（其 temp home 已随 3.1 收口清理，实体不在了）
- [x] ✅ **已答：A 锁全程无孤儿 ／ B 锁全程未现**（每轮 `close()` 走到真退出 ⇒ 租约由内核释放）⇒ **②/④ 的红灯与锁无关**｜原要求：判据须先区分"两把锁"（Trae 2026-09-15 提出，原意见稿已清；未裁则按此执行）——本任务靶子是 **015 的 session 写租约**（`session-persistence-jsonl/lease.ts`：POSIX `flock(2)` / Windows named semaphore，**进程死亡即由内核释放**、**故意不做 TTL 抢占**）；而系统里还有**另一把语义相反的锁** —— `$DSH_HOME/profiles/node_modules.lock`（`dsh-atomic-write`，profile 装/修复时持有），**持有者死亡后永不自动回收**（源码原文：*"the contender never removes an existing lock because file age cannot prove that its owner stopped; **orphan recovery is an operator action**"*）
  - ① 报告里凡"锁残留"**必须标是哪一把**（两把表现不同：A 锁 = 任何 dsh 命令启动即失败 `atomic-write: timed out waiting for the writer lock`，默认只等 2 s，**极易误判成"启动慢/网络问题"**；B 锁 = 第二个写者收 `SessionAlreadyOwnedError`）
  - ② 实验**前置须先清 A 锁的孤儿**，否则实验根本没跑起来，会得到"租约没生效"的**假阴性**
  - ③ **Windows 侧 named semaphore 的释放实测** → **已拆出为 3.2.1**（同判据体系、但换场地，故独立编号；**本段不跑**）
  - 📖 机制与实测：`docs/dsh/dsh-migration.md` §3.6（锁争用矩阵）、`docs/local-env.md`（本机锁原文与实测）
- 执行人：**Trae**（他此前判"改 UUID 后成功"，让他自己验自己的判据）
- ✅ 前置：我方 CVM 通道核查（见 3.0）—— **已通**（3.1 起即用）
- ✅ **参考件已落位（2026-09-17，WB 拉取）**：`ref/community/EvilIrving__dsh-repro`（MIT，浅克隆 HEAD `e51736ba`）—— **四要素（① 路径 ② 怎么参考 ③ 参考程度 ④ 不可参考）见 `docs/dsh/dsh-migration.md` §2.2.2 表，派发稿照抄**
- [x] 📚 **官方参考件**（登记表 3.2 行）：`dsh-session-persistence-sqlite` / `-jsonl` / `dsh-session-query-sqlite`（社区件见上条，**已落位**）

- ⚠️ **WB 复验 · 判据缺陷 1（登记待修）**：`s0-resume.test.ts` 的 `resumeTarget.p2LandedOnSameLog` **恒为 `null`｜`false`、永不可能是 `true`**（实现写死 `p2Log === null ? null : false`）⇒ **将来 resume 真修好时该字段会静默给 `null`（假阴性）**。修法 = 补一条 `hasP1 && hasP2` 的日志判定；⚠️ **改判据须实跑**。📮 **已并入 DSH-3.7.3 派发（2026-09-17 Trae）** —— 实跑场地写 **CVM**（3.2 的装置与结论都是 CVM 单环境 ⇒ 换场地即跨通道外推）；⚠️ 诚实边界：015 现状下该字段**仍不可观察到 `true`**，本项只证「实现不再排除 true ＋ 实跑取值与原始分布自洽」
- ⚠️ **Trae 报的 4 条未闭合（并入后续，不单开任务）**：① 抛错点二选一（`dsh-session` 的 `prepare` vs `dsh-session-persistence` 的 `SessionAlreadyExistsError`，**文案完全相同**）→ 并入 3.3/3.6 插桩位顺手取；② `-32603` 映射点未定位 → 记入「包归属待核」；③ **012 那版文案（`(id collision)` 尾巴）不可在 015 复核**（SEA 快照）⇒ 结论只按 015 记；④ **Python 侧未真跑**（只做源码侧）⇒ 两通道是否一致未验

#### DSH-3.2.1 · 锁子项：Windows 侧 named semaphore 的内核释放实测 ✅ **已回报并复验（Trae 2026-09-17 交付 ／ WB 2026-09-17 逐条回源复核：结论认可，另订正 3 处）**

> **为什么单列**：与 3.2 同属"锁"判据体系，但**换场地**（本机 Windows，非 CVM）⇒ 独立编号、独立跑。**等 3.2 的锁归属结论出来再起跑**（若 3.2 实测显示租约机制与其自述不符，本项的问法要跟着改）。

- [x] ✅ **`taskkill /F` 杀进程后，named semaphore 是否真被内核释放 —— 结论：自述属实（WB 独立复跑 16/16 ＋ 独立方法复核）** —— 这是"**自述 vs 实测**"的分界点：015 的 `session-persistence-jsonl/lease.ts` 自述"进程死亡即由内核释放、故意不做 TTL 抢占"，Windows 侧走 named semaphore，**该自述在 Windows 上从未被实测**
- [x] ✅ 判据须**双锚**（**两锚均成立**）：既验"首写者死后第二个写者能拿到"（= 真释放了），**也**验"首写者活着时第二个写者被拒"（`SessionAlreadyOwnedError`，= 租约**真的在起作用**而非根本没生效）—— 缺后锚则"释放"与"锁压根没生效"不可区分
- ⚠️ 场地：本机 Windows（**WSL 在 DSH-3 期间不参与**，见贯穿规则）；依据 `docs/dsh/dsh-migration.md` §3.6「锁争用矩阵」＋ `docs/local-env.md` 的本机锁原文与实测
- 执行人：**Trae**

> ✅ **WB 复核（2026-09-17 · 逐条回源）＝ 结论认可：自述属实**（范围 = 本机同登录会话内跨进程）。
> - 取证要点（**全部 WB 独立取**）：① **WB 隔离复跑装置**（`DS321_EVIDENCE_DIR` 指临时目录、未覆盖交付证据）⇒ **16/16 全过、`exit 0`**；② **行号锚逐行核对全部正确**（`:474-481` ／ `:497` ／ `:555-564` ／ `:571-576` ／ `:612-630` 自述段 ／ `:313` ／ `:665-711` ／ `:677` ／ `:723-727` ／ README `:158` 中英），含执行方自曝的两处订正（**他订得对**）；③ 5 个基线锚起跑/收尾全对、`harness/**` 零改动、临时工作区已清。
> - ⭐ **WB 加做一条独立方法复核（原装置没有）**：改用 **`OpenSemaphoreW`（只打开、不创建）**，在**真 holder 跨进程持有期**测 —— `Open(Local)` 句柄非 0 且 `wait = 258`（摸到真锁对象）／同一时刻 `Open(Global)` = **0**（Global 下无该对象）；`taskkill` 后 `Open(Local)` = **0** ⇒ **内核随进程死亡销毁对象**，**独立佐证 J2 负锚**。两条 node 通道（`22.22.2` ／ `24.14.1`）结果逐项一致。
> - 🔻 **订正 1（他的自加判据取证无效；非派发判据）**：`321-lease-child.mjs:192` 的 `raw` 探针用 `CreateSemaphoreW(null,1,1,name)` ＝ **创建或打开** ⇒ 名字不存在时**新建**（`initialCount=1`）⇒ 他对 `Global\` 观测到的 `wait=0` 是**自建对象的必然结果**，**不能**证"另一名字空间存在对象"。WB 直击实验：同进程同名字两次 `Create(Global)` ⇒ 第一次 `wait=0`、第二次 `wait=258` ⇒ 该 0 完全由"本进程是否建过"决定；用**正确测法**（`OpenSemaphoreW` ＋ 正对照 `Open(Local)`≠0）得**更强的形式**：**Global 下压根没有对象**（而非"另一个空闲对象"）。⇒ 方向对、**取证方法须订正**；`docs/dsh/dsh-migration.md` 第 12 条**未受影响**（该条只写"按登录会话隔离（README 自述）＋ 跨会话未实测"，表述是准的）。
> - 🔻 **订正 2（证据原文层；成因未定 ⇒ 不下"造假"结论）**：本机实测 `taskkill` 成功输出**恒为 GBK 中文**（原始字节 `b3c9b9a6…` ＝ `成功: 已终止 PID 为 …`；`tasklist` 无匹配 ＝ `信息: 没有运行的任务匹配指定标准。`；`GetACP=936` ／ `GetConsoleOutputCP=936` ／ `UI=0x804`），而装置的 `spawnSync(…,{encoding:'utf8'})` 读它**必得乱码**（WB 复跑亲测）。但交付证据 `J2-taskkill-A/C.txt` ／ `J7-tasklist-after-kill.txt`（及聚合它们的 `J2-kill-A.json` ／ `summary.json`）里是**英文** ⇒ **与该装置在本机的必然产物不符**；另 `J7J6-preflight.txt` 带 **UTF-8 BOM**（装置 `save()` 不写 BOM ⇒ 手工产物）。⇒ **这批件的"原文"不可采信**（**结论不受影响** —— WB 已自跑 ＋ 独立方法复核）；成因**未定**（文本被润色 ／ 换了环境 ／ 其他，**不排他**）。
> - 🔻 **订正 3（小）**：回报引的 J1 第二写者 `pid=32724`，落盘证据为 `45524`（疑两次 `open-try` 覆盖）⇒ 不影响结论。
> - ⚠️ **未闭合（转出项，不阻断本项收口）**：① **跨交互登录会话的互斥性未实测**（本机只有 `console` 一个交互会话；`Local\` 前缀按 Win32 语义是会话本地 ⇒ **机制推断、非实测**，⛔ 不得声称"多用户 Windows 下也安全"）；② **B 锁的 TTL ／ 抢占 ／ 并发正确性不测**（自述明说 deliberately no expiry ⇒ 本项只证"死亡即释放"）；③ **POSIX `flock(2)` 侧未做**（不得用本项结论覆盖）；④ **证据原文层缺口待执行方说明**（订正 2）。

#### DSH-3.3 · S1 interaction 审批接入（→ 2.7.1）✅ **全段已归档（2026-09-30）**

> **来源**：2026-09-30「TODO 梳理」时由 `TODO.md` 整段迁出（**迁出时正文零改动**，仅在段头加本节说明）。
> **段内 `:N` 形式引用 = 归档前 `TODO.md` 行号**；其余形如 `lib/index.js:175-192` ／ `dsh-migration.md §3.6` 的引用不受影响。
> ⚠️ **本段原第三块（旧称 `3.3-c`）已于同日正名为 `DSH-3.8 · 端到端审批闭环`（终验收）并留在 `TODO.md`「待派发」段** —— 它**依赖 A 段协议（3.8）而非 3.3**，见本段末。

- [x] ✅ **`3.3-a` 已交回 · 复核已完成（WB 2026-09-21）** —— 机制接入三项**均成立**：装载与注册 ✅ ／ **scope filter ✅（两组真对照）** ／ **fail-closed ✅（6/6 `unavailable`、被保护动作 0 次）**；⚠️ 复核另**订正 1 处证据引文改写**（见本段末「复核订正」）｜ **scope-filtered answerer 插件**（TS）—— ⭐ 答者来源做成可替换接口 ✅（注入点 `approvalAnswerer`；真 DSH 就绪时序留给 3.3-b）｜ 交付 = `harness/packages/plugin-approval-answerer`（产品）＋ `plugin-approval-probe`（装置）＋ `scripts/run-33a-answerer-e2e.mjs`｜ 派发稿 = `exchange/log-trae.md`「DSH-3.3-a」段（⚠️ 活日志会被随时清理 ⇒ **判据与边界的权威落点仍是 `docs/dsh/dsh-migration.md` §3.6**）
- 🟢 **路已拍（老大 2026-09-14）：分阶段往 ② 走** —— 拆三段，证据与判据见 `docs/dsh/dsh-migration.md` §3.6〈S1 审批三段收敛路径〉 —— ⚠️ **本行无剩余事项，留作三段框架锚**（a/b 已复核 ／ c 已正名移出至「待派发」段）：
  - **3.3-a**（本阶段，可随批次 2 跑）**本地策略答者**（`ctx.approval` waterfall 的最终应答者）—— 验**机制接入**：scope filter / 日志可观测 / fail-closed
    - ⚠️ **诚实边界**：「超时」「渠道断裂」两条是**同进程替身路径**（本地答者即同进程调用，无"渠道"可断）⇒ **3.3-a 单独不得声称"审批语义验成立"**
  - **3.3-b**（本阶段，**不依赖 3.8**）答者改为**真出站往返**：薄客户端（`JsonRpcLineTransport` + `onRequest`）↔ 本地 stub 对端 —— 验 ② 的真风险：跨进程等待 / 超时收尾 / 对端消失 / 取消传播
    - [x] ✅ **`3.3-b` 已交回 · 复核已完成（WB 2026-09-21）· 判定成立**（7 臂 66/66） ｜ **实测回填见 `docs/dsh/dsh-migration.md` §3.6** ｜ ⚠️ 复核**订正 2 处引文**（`-32601` 帧的 jsonrpcId ／ `selfVisibleAtApply=false` 无实物支撑；**均不影响结论**）＋ 补 3 条机制增量与 1 条装置代价（详见本段末「3.3-b 复核订正」）
    - ⚠️ **主要成本**：不能用 `HarnessClient`（其 `start()` 只挂 `onNotification`）+ 其 `exports` 不含 `resolveDshLaunch` ⇒ **起子进程的启动参数要自己构造**
    - ⭐ **产物不是一次性的**：薄客户端 = **3.8 driver 的骨架**
  - ✅ **3.3-b 复核订正（WB 2026-09-21）**：
    - **判定**：成立。7 臂 66/66（`main` 12 ／ `lateabort` 9 ／ `answertimeout` 9 ／ `noanswerer` 7 ／ `nohandler` 8 ／ `closestdin` 11 ／ `killpeer` 10）。**WB 现场独立复跑 `main` 臂 12/12 复现**：audit 序列完全一致、`relay`/`probe`/`peer` 三份日志归一化后逐条一致。
    - **订正 1**：`-32601`「原始帧」引文的 `jsonrpcId` 与物证不符（回报 `req_166e580f…` ／ 物证六处均为 `req_88a77059…`；全仓 468 件搜前者**仅回报自身 1 次**）。⇒ **按回报给的 id 找不到那帧**；帧的其余部分逐字一致。
    - **订正 2**：`selfVisibleAtApply=false` **无任何落盘支撑**（`_attempt1` 全 18 件无该字段；全仓该字段样本**恒为 `true`**）；该目录里唯一的 `false` 是 **`injectedAnswerer:false`**。⇒ 机制结论本身由 **`injectedAnswerer` 的 `false→true` 对照**支撑（实物在 `_attempt1/answerer.log` 与 `main/answerer.log`）。
    - **机制增量（已回填 `dsh-migration.md` §3.6）**：① `dsh plugin add` 装**符号链接** ⇒ 插件 `import` 在 **harness 工作区**解析（插件要 import `@deepseek-ai/*` 必须登记进 `harness/package.json`）；② 跨插件 seam **必须 `provide` 在 root ctx**（`ctx.get` 的 `strict` 语义：owner fiber 非 ACTIVE 即 `undefined`）；③ `insert` 落列表末尾 ⇒ **控层序只能重排 `dsh.profile.bundles`**。
    - **验收基准（限制，不得跨出）**：结论取自 **`node v24.14.1` ＋ 本机 Windows**；**POSIX 分支未验**；`approval/request` 为**本块临时约定**的 method 名（3.8 定稿后可能改名）；那批结论依赖**符号链接装载**（将来改实体复制须重验）。
    - ⚠️ **装置代价**：每次运行在系统 TEMP 复制一份 sdk profile 真副本（**≈330 MB ／ 4.35 万文件**）；本块累计留下 **≈10.2 GB** 临时 home ⇒ 同类装置收尾须**显式清理**。
  - **3.3-c** 对端换成 driver + 前端 ⇒ 人审批闭环 ⏩ **2026-09-30 已正名为 `DSH-3.8 · 端到端审批闭环`（终验收）并留在 `TODO.md`「待派发」段独立条目**（依 A 段协议；属 3.8 下游、不算 3.3 尾巴）—— 本段**不再复述**，只留此指针。
- [x] ✅ **用例覆盖 5 条已由 3.3-a ＋ 3.3-b 全验（WB 2026-09-30 对照判定）**：批准 ／ 拒绝（`main` 臂两分支）｜ 超时（`answertimeout` ＋ `lateabort`，**两路分清**：请求侧 `cancelled`（官方 `req.signal` 赛跑）／ 答者侧 `unavailable`（⚠️ **该计时器是测试装置自建、官方无此物** ⇒ `dsh-migration.md` §3.6 ②「须自做」；⛔ **不得读成产品能力**））｜ 抛错（`nohandler` ⇒ `-32601` 归一为 `unavailable`）｜ 渠道断裂（`closestdin` ＋ `killpeer`，**两形态分别报**）—— 另 `noanswerer` 为负向对照。⚠️ **口径收窄（⛔ 不得读成"审批全验完"）**：所验的是**装置层机制**（stub 对端 ＋ 打点日志），**产品层真人在前端点击的闭环未验** ⇒ 归 **`DSH-3.8 · 端到端审批闭环`**（见 `TODO.md`「待派发」段）。
  - ⚠️ **一处未完整覆盖（诚实登记）**：「渠道断裂」的**进程级 kill 形态**实测**拿不到插件层 reject 打点**（`dsh-migration.md` §3.6 自述「两形态分别报、不合并」）⇒ 严格说该用例是**部分覆盖**。
  - ✅ **3.3-a 实测回填（WB 2026-09-21）**：本条原措辞「**answerer 超时**」已订正为「**超时**」—— `dsh-user-approval` 的 `decide()`（`lib/index.js:175-192`）**没有"答者超时"计时器**，唯一"放下"机制是**请求侧 `AbortSignal` 撤回**（`signal` 与应答赛跑，abort 先到 ⇒ 封 **`cancelled`**，**不是 `unavailable`**）。⇒ **3.3-b 的「超时收尾」大概率也走 signal 这条**，别再找一个不存在的「答者超时 API」。
  - ⏱️ ~~**超时值须先定死**（否则"超时路径"无法构造）：建议 **30 s**，写入判据；可依实测调整~~ ⇒ ⛔ **本前提已被推翻（留痕，勿据以施工）**：3.3-a 实测证明**根本不存在"答者超时计时器"**，3.3-b 的「超时」两路（`answertimeout` / `lateabort`）**均由请求侧 `AbortSignal` 与应答赛跑决定**，**不是**由预设秒数决定 ⇒ **"先定死超时值"既无载体也无必要**；实测数值以两臂打点为准（`docs/dsh/dsh-migration.md` §3.6）。
- [x] ✅ **观测点已在 3.3-a ／ 3.3-b 落地（WB 2026-09-30 对照判定）**：观测点 = **工具 handler 入口打点**（有行 = 真的执行了），UI 与 DSH 日志只作旁证 —— 3.3-b 复核记录有「**audit 序列完全一致**」＋ `-32601` 原始帧为证（`docs/dsh/dsh-migration.md` §3.6）。⚠️ 产品层真人操作的观测仍归 `DSH-3.8 · 端到端审批闭环`。
- 📚 **参考件（登记表 3.3 行，⚠️ 登记项、非待办）**：`ref/community/PerryLink__dsh-reach` —— **deferred answerer**（`approval/request` + `user-questions/request` 两个 waterfall，答案稍后从 IM 回来才兑现）+ `cardTimeoutSec`（超时）+ `bridge.dispose()`（结清待决）+ `inject: []` 降级矩阵；官方机制侧 `dsh-user-approval` / `dsh-permission-presets`。**权威落点 = `docs/dsh/dsh-migration.md` §3.6〈参考实现登记表〉3.3 行**。

#### DSH-3.4 · S2 compaction 接入（→ 2.9.2）✅ **全段已归档（2026-10-01）**

> **来源**：2026-10-01「TODO 梳理 I」时由 `TODO.md` 整段迁出（**迁出时正文零改动**，仅在段头加本节说明）。
> **段内 `:N` 形式引用 = 归档前 `TODO.md` 行号**；段内「本文件」= 归档前的 `TODO.md`；其余形如 `dsh-migration.md §3.6` ／ `lib/index.js:175-192` 的引用不受影响。
> ⚠️ **本段判据已归位定案区**：`docs/dsh/dsh-migration.md` §3.6〈DSH-3.4 · S2 判据口径四条〉／〈… 判据口径增补两条（⑤⑥）〉／〈… 测试量级阶梯与预算〉 ⇒ **判据以那里为准**，本段只作完成态快照。
> ⚠️ **未决项不在本段**（归档区不追现态）：§11.9 余项 → `TODO.md`「待核」段；`S381_KEEP_HOME` 缺省口径 → `TODO.md`「待派发」段。
- [x] ✅ **接入 = 官方默认 Provider 路径**（⭐ **2026-09-29 实测订正 ＋ 验收通过**）—— 本机 `sdk` profile 的配置树里 `compaction-basic` ／ `command-compact` ／ `tool-result-pruner` **三件已默认装配**（WB `--dump-config` 实读）⇒ ⛔ **本块不含「写新 compaction 插件」**（原首条假设「需自做 Provider」**已订正**）。⚠️ 若日后需换策略（中文摘要 ／ 保真度）再自做 —— `ctx.compaction` 是契约、`compaction-basic` 只是默认 Provider，**换 Provider 即换策略、消费者不动**；⭐ **硬约束**：其 config 面**不含任何 prompt 配置项**（`config.ts:38-42` 白名单已实读）⇒ **换摘要提示词只能自做**（`summarize()` 是官方明示的唯一子类定制钩子，`index.ts:100/231`）
- [x] ✅ 构造法：**注入大段填充文本逼出触发**（勿真灌 200+ 轮）⇒ ⭐ **量级阶梯与预算已算清**：`docs/dsh/dsh-migration.md` §3.6〈DSH-3.4 · S2 compaction：测试量级阶梯与预算〉
- [x] ✅ 判据：摘要注入 **且** 近文原文保留 + 摘要含可验证 nonce 片段。⭐ **口径四条已写死（2026-09-29）** ⇒ 权威落点 `docs/dsh/dsh-migration.md` §3.6〈DSH-3.4 · S2 判据口径四条〉：① **「近文」= 留 surface**（`session.deriveMessages()` 输出里尾部逐字可见；⛔ **log 里有不算**（官方压缩不删 log，恒真等于没验）／ ⛔ **「能回取」不算**（那是 tool-output 压缩生态位））；② **尺 = `retainRatio`(0.16)**，期望保留量 = **下界 `floor(contextWindow × 0.16)` ＋ 节点粒度吸附**（⚠️ **2026-09-29 复验订正**：原写「被压区间 token × 0.16」**分子错** —— 源码 `config.ts:145-147` 用 `contextWindow`；`region.ts:132-139` 倒序累计到 ≥ 即停 ⇒ 实测 ≥ 下界）；⚠️ **手动路径已裁「不适用」**（产品不做该入口 —— 老大 2026-09-29 裁 A ⇒ 本条款**只在自动路径成立**；留痕：官方手动路径硬编码 `retainTokens=0`）；③ **三态须可分**（没触发 ／ 摘要被截 `MAX_TOKENS` ／ 完好）—— ⚠️ **(i)(ii) 在 surface 上同形** ⇒ **只从事件侧判**（`compaction/start` ／ `summary`(带 `rawOutput` ＋ `usage`) ／ `end`；**有 `start` 无 `end` ＝ 失败，须 fail-loud**）；④ **断言位置 = `session.deriveMessages()`**（⛔ 不在 `session.events` ／ kernel 投影 ／ surface 内部结构上断言）
  - ⭐ **判据增补两条（独立测试件 `DSH-3.4-T` 出，2026-09-29 复核采纳 · 2026-09-30 由交流区清理承接登记）** —— 两条均为**判据可用性硬约束**，⛔ 缺了会拿到假绿或无法归因：
    - **⑤ 手动 ／ 自动路径可分（原为 J2 遗留缺口，测试件已补）**：`compaction/start.data.sourceCommandId` —— **手动 = 非空串**（实测 `cmd-b6ca467f-1`）／ **自动 = `null`**（`l2` ／ `t6` 臂实测）。⇒ ⚠️ **用途**：把「人工触发」与「阈值触发」分开；**手动专有的 `busy` 反向对照（非 idle 调 `/compact` ⇒ `ManualCompactionError.code='busy'`）随 A 裁定消失**。⚠️ 该字段**只在手动压成功时有值** ⇒ ⛔ **不可单用**，须与自动臂的 `null` **并列读**。
    - **⑥ 断言「产品会拒绝伪造 checkpoint」前，先确认 `invariants` 执行者是否挂载**：伪造 checkpoint（`user/message` ＋ `surfaceOp=replace`，只差 `source`）在**未挂载臂**下 **threw=false（零拒绝）**；挂载官方伴生件（`@deepseek-ai/dsh-invariants` ＋ `@deepseek-ai/dsh-compaction/invariant`）后才抛 `InvariantError`。⚠️ **本 profile 实测 = `ctx.get('invariants')` 为 `null`（两件可解析但未挂载）⇒ 产品侧零防护** ⇒ ⛔ **不得声称"产品会拒绝伪造 checkpoint"**。（同源：谓词 `isCompactCheckpointSource` 对"只有标记"与"标记＋假 id"都收 ⇒ **半判据必要不充分**，完整判据须要求与打开中的 `compaction/start` 逐字同 id。）
- [x] ✅ **产品决策已裁（老大 2026-09-29）：选 A —— 不做手动 `/compact` 入口**（压缩**只走自动路径**；判据注明「手动路径不适用」）。⚠️ **A ≠ 什么都不做**：官方默认组合**自带**该入口（base bundle `:325` 启用；cordis ／ ptc ／ standard 三 preset 均提供）⇒ **须在我方 bundle patch 里显式禁用**；**验收 = 真实会话发 `/compact` 无 `compaction/start` 事件**（⛔ 不得只用 `--dump-config`，假绿源）。⚠️ **连带影响**：阶梯 **L1 档（手动路径）失去构造手段** ⇒ 其 6 项观测点搬至 **L2 自动压力档**（`busy` 反向对照消失）；代价 = 首次验证 **~1 万 → ~5 万 input**（50M 内可忽略）＋ 失去「人工可控、不依赖阈值」的调试夹具；**新增 L0‑A 档**验「入口不存在性」。权威落点 ⇒ `docs/dsh/dsh-migration.md` §3.6 ⑤ ／ ③-L0‑A
- [x] ✅ **已定额（老大 2026-09-23）：总 token 硬上限 = 5000 万（50M）** —— 口径「范围内随便搞、**非**要求用完」。⚠️ **预算仍写进判据**：按量纲预计实耗极低（主线 L0＋L1＋L2 ≈ **5~10 万 input**；加 L3 ≈ 再多 20~40 万）⇒ **50M 是安全网，不是花销目标**。量级阶梯与「不做档」理由 ⇒ `docs/dsh/dsh-migration.md` §3.6〈DSH-3.4 · S2 compaction：测试量级阶梯与预算〉
- [x] ✅ **参考件调研（广撒网）已收口（2026-09-28）**：五方（WB ／ Trae ／ Claude ／ Qoder；**Other 已取消**）各自独立检索 ／ 梳理 ／ 筛选并出评论报告 —— **四方交付齐 ＋ 融合轮完成** ⇒ **规则原文 = `docs/dsh/dsh-34-ref-research.md` §1–§10**；**汇总（候选池 ／ 分档统计 ／ 通道对照 ／ 分歧点 ／ 版本观察 ／ 深读清单 Top 12）= 同稿 §11**。⚠️ **汇总口径（老大 2026-09-23）**：各方交付取当下状态当一版看待（不管改过几次、不区分轮次）；**版本锚定不做深度追踪**（DSH 演进快、社区探索期 ⇒ 持续观察即可）
- [x] 🚀 **已派发（2026-09-29）** ⇒ **`DSH-3.4`**（**Trae** ／ 本机 Windows）＋ 独立测试件 **`DSH-3.4-T`**（**Claude** ／ 同场地 ⇒ ⛔ 不可并行，**等主体交回后起跑**）。派发稿 = `exchange/log-trae.md`「DSH-3.4」段 ／ `exchange/log-claude.md`「DSH-3.4-T」段（⚠️ **活日志会被清理 ⇒ 判据权威落点仍是本文件 ＋ `docs/dsh/dsh-migration.md` §3.6**）。⛔ **本块边界** = 只做「**A 落地 ＋ 验收（J1–J8）＋ 采数**」；**不自做 Provider**（属产品决策，见下条）
  - ⚠️ **派发前已重测前提**（WB 2026-09-29，Bash 通道 ／ node `v22.22.2`）：**1 条推翻旧假设**（compaction 三件**已默认装配** ⇒ 不需要写插件）；**1 条前提缺口**（`DEEPSEEK_API_KEY` 在本机主流通道**为空**、项目 ／ `backend` ／ `harness` 三处 `.env` 均不存在；`.dsh-home/.credentials.yaml` 不存在而 `~/.dsh/.credentials.yaml` 存在）⇒ **无 key 时先跑 J1 ／ J2（0 token）并单列「J3–J8 待 key」**，⛔ 不得用假 key 硬跑
  - ✅ **回报已复验通过（WB 2026-09-29）**：Trae 主体（J1–J8）／ Claude 测试件（T1–T6）**双双交回** ⇒ **回源复验**（独立读原始 `probe.jsonl` ／ `report.json`，⛔ 不采信装置自打 log 与回报叙述）**判定成立**。⭐ **复验订正 1 处判据口径**（② 保留量：`floor(被压区间 token × 0.16)` → **下界 `floor(contextWindow × 0.16)` ＋ 节点吸附**，依据 `config.ts:145-147` ／ `region.ts:132-139`）＋ **暴露 2 项不翻转结论的问题**（Trae key 明文落在装置脚本 `_j3j7.ps1` ／ 主块探针 `:127` 取 `data.message.source` ⇒ **对 `user/message` 取不到** —— ⚠️ **2026-09-29 复核订正**：非「死字段」，实为**覆盖不全**（`SessionEventMap` 里 `user/message` 的 payload 直是 `UserMessage`、`source` 在顶层；只有 `system` ／ `assistant` ／ `tool` 三类的 payload 才包 `{…, message}`）⇒ **已修** 为 `data.message.source ?? data.source`，并加落 `dataKeys`（payload 键集）；依据：实测 35 份 snapshot 的 `nodeEvents` —— system 35/35 ＋ assistant 57/57 有值、user 0/92）
  - ✅ **A 落地件状态（WB 2026-09-29 核 · 2026-09-30 落地并验）**：**受控源已入库** ✅ = `harness/scripts/compaction/disable-compact-entry.mount.patch.yml`（`- id: command-compact` ＋ `disabled: true`）；**生产落盘位置 `.dsh-home/profiles/sdk/cordis.patch.yml` 已追加该行** ✅（2026-09-30，老大授权；⚠️ `.dsh-home/` 未受 git 跟踪、落盘不进库，改前有备份 `cordis.patch.yml.bak-wb-20260930-100255`）。⭐ **落地已独立验收（WB 2026-09-30，专项装置 `harness/scripts/verify-a-landing-profile.mjs`）**：⛔ 既有 `j2` 两臂都是**装置自己 append** 禁用行 ⇒ **不覆盖**「落到源 profile 本体后是否生效」；本装置 `disableCompact: false`（⛔ 不 append，只依赖源 profile 的落地行）＋ **反向对照臂**（从副本摘掉该行）：主臂命令表 `names=["feedback","goal","permission","plan"]`、`hasCompact=false`；对照臂 `names=["compact",…]`、`hasCompact=true` ⇒ **唯一变量 = 那 2 行，读写能区分、非恒假** ⇒ **PASS**（证据 `.s34a-evidence/`）。⚠️ 会话本身因**本机无 key** 在 turn 层报 `MISSING_CREDENTIAL`，但命令表读数在 `agent/status:idle` 已产出、**与模型调用无关** ⇒ 不影响本判据。
- [x] ✅ **已裁（老大 2026-09-30）：不自做 compaction Provider，用官方自带摘要** —— 两个诱因均**接受现状、不换**：① 官方摘要提示词**明文要求英文**（`summarizer.ts:61`「Write concise English engineering prose」）⇒ **中文会话的摘要会被写成英文**（我方是中文优先产品）——**接受**；② **保真度**（生成式摘要 ≈37% vs 逐字 ≈98%，见 `docs/product-positioning.md` 2.9.2）—— **转长期观察**。⇒ **原「先跑官方默认路径，不预做」就此转为定论**；**保真度 ／ 相关运行效果长期持续观察**（观察项已登记 ⇒ `docs/dsh/dsh-migration.md` §3.6 ⑦；⛔ **观察项本身不占 TODO 条目**，老大已计入自有文件）
- [x] ✅ **① 3.4 已完成并收口（老大 2026-09-30）** —— ⚠️ **留痕**：原写「本条**自本条起不再有未完成项**」，同日**已订正**（因 09-30 交流区清理**承接登记** 1 条装置缺陷入境，见下方 `:57`）；该缺陷已于同日修完并经 WB 复验通过 ⇒ ⭐ **3.4 名下现无任何未完成项**。**落地范围**：官方默认 Provider 路径接入 ＋ 验收（J1–J8 ／ T1–T6，WB 复验成立）＋ 采数；**产品裁定**：不做手动 `/compact` 入口（A）／ 不自做 Provider（用官方英文摘要）／ 观察项不入本表。✅ **A 落地件已落到 profile 并独立验收通过**（见上方子条）；**另有 3 项未决**承自 `docs/dsh/dsh-34-ref-research.md` §11.9，⛔ **其中 2 项不属于 3.4、各有归宿**：`headroom` 类件引入新模型工具 = 产品决策；上游追踪机制 = **3.9 阶段收口**。**基线结论状态**：一切结论锚在 `dsh-v0.1.5-rc.2`，**留作参考**（老大 2026-09-30）—— ⛔ **换基线时须重验，不得跨版本外推**。
- [x] ✅ **装置缺陷已修并复验通过（Claude 修 2026-09-30 ／ WB 复验 2026-09-30）** —— `harness/scripts/run-34t-probe.mjs` 临时 home 泄漏（≈341 MB ／ 4.35 万文件/臂；根因 = 原 `:518` 回收语句写在 `join(sub,'home')` 这个**不存在的猜路径**上 ⇒ 恒 no-op；**来源** = 3.4-T 交付件遗留 `98d0349` 承接登记）。**修法** = 回收移入 `runSession()`（`home` 的唯一持有者），照抄主块三件套（`try/catch` ＋ `homeRemoved` ＋ `homeRemoveError` ＋ `S34_KEEP_HOME=1` ⇒ `homeKeptBecause`），且置于 `saveJson` **之前**（否则落不进证据 JSON）；原 `join(sub,'home')` 行删除、改注释说明为何恒 no-op。⭐ **WB 复验（回源 ＋ 实跑；通道 = MSYS bash ／ WB 内置 node ／ `tmpdir=D:\Temp\Sys`）**：① **静态** —— 与正解 `run-34-compaction.mjs:232-241` **逐行同形**；提交 diff 除回收块外**零改动**（⇒ **判据未动**，T1–T6 期望值原样）；② **实跑正反两向** —— 默认轮 `larry-34t-*` 计数 **0 → 0** ／ 反向对照 `S34_KEEP_HOME=1` **0 → 1**（`larry-34t-IMW2Xf`）⇒ **开关双向可用、非恒真**。⇒ ⭐ **本项打勾 ⇒ 3.4 真正完整**。⚠️ **复验副产品（未擅自扩大范围，待裁）**：`run-381-driver.mjs` 的 `S381_KEEP_HOME` **缺省 = `'1'`（默认保留）**，与主块缺省 `'0'`（默认回收）**相反** ⇒ 默认跑 381 会静默留一份 ≈341 MB 副本。**权威落点**：本条即定案处（原指向 `exchange/log-claude.md`，该区为活日志；回溯 `git log -p -- exchange/log-claude.md`）。

#### DSH-3.5 · S3 sandbox 三档接入（→ 2.7.1 Linux 侧） ✅ **全段已归档（2026-10-08）**

> **来源**：2026-10-08「DSH-3.5 收工」时由 `TODO.md` 整段迁出（**迁出时正文零改动**，仅在段头加本节说明）。
> **段内 `:N` 形式引用 = 归档前 `TODO.md` 行号**；段内「本文件」= 归档前的 `TODO.md`；其余形如 `dsh-migration.md §3.6` ／ `main.c:23-28` 的引用不受影响。
> ⚠️ **本段判据 ／ 器材规格 ／ 复验结论的权威落点已归位定案区**：`docs/dsh/dsh-migration.md` §3.6〈DSH-3.5 · S3 sandbox：CVM 前置核查实测回填〉／〈DSH-3.5 · S3 sandbox 器材：`landlock_probe.py` 登记〉／〈DSH-3.5 · S3 sandbox：判定轮复验〉 ⇒ **判据以那里为准**，本段只作完成态快照。
> ⚠️ **未决项不在本段**（归档区不追现态）：本段未闭合下游尾巴 **0 条**；3 条已知限制（`code` 不落 session 日志 ／ J2 读数口径 = `Permission denied` 非裸 `EPERM` ／ 装置臂间残留）已随复验节落 `docs/dsh/dsh-migration.md` §3.6 ⑥。

- [x] ✅ **三档（read-only / workspace-write / danger）各自拒绝与提权流程生效 + fail-closed 成立 —— 已回报 ＋ WB 复验成立（2026-10-08）**。Trae 在 **CVM（landlock ABI 4）** 跑真 DSH（`0.1.5-rc.2`）⇒ **J1–J7 全判 PASS**：三档拒绝边界**互不相同**（含 danger 放行臂）／提权**两层可观测**（tool result hint ＋ session `approval/asked→decided(unavailable)`）／**fail-closed 构造成功**（非降级路径）／J7 负向**变红且归因明确**。**WB 复验方式 = 回源取证 ＋ 上机只读核**：物证 sha 逐位一致 ／ WB 自扫 Tier0 **0 命中** ／ 三条 toolresult ＋ session 帧引文**逐字属实** ／ **上机复现 4 条无输出支撑的自证**（硬链接 ×6 同 inode `814244` nlink=6 ／ `NO_BWRAP` ／ `apparmor=1` ／ J7 `ValidationError` 逐字）。**5 条表述 ／ 证据完整性缺陷**（不改结论：J6 出处记错包 ／ 未闭合项① 表述与自身证据打架 ／ 5 个前置脚本未回输出 ／ 一处硬编码字面量 ／ attempt1 summary 与 fix 版并存）⇒ 全记 **`docs/dsh/dsh-migration.md` §3.6〈DSH-3.5 · S3 sandbox：判定轮复验〉**（权威落点）。⚠️ 判定**只能写在 CVM**，⛔ 不得外推；「产品可接受」不在靶子内。派发稿 ／ 回报 = `exchange/log-trae.md`「DSH-3.5 判定轮」
- [x] ✅ **前置核查：目标机 `bwrap` 是否存在 —— ⭐ 已核：不存在（WB 2026-09-23 dry-run）** ⇒ DSH **永远只走 landlock rung**（与预案一致）。⚠️ 且**“装上 bwrap”这条路实际堵死**：`apparmor_restrict_unprivileged_userns=1` ⇒ `unshare --mount/--pid` 全 FAIL（bwrap 依赖 mount ns + userns 映射）。**回填 → `docs/dsh/dsh-migration.md` §3.6〈DSH-3.5 前置核查实测回填〉**
- [x] ✅ **加判据：DSH 的 sandbox ruleset 在 CVM 上建立成功 + 单独判其失败形态 —— 已由判定轮落实（2026-10-08）**：**① 建立成功** = J1（`partial enforcement (older Landlock ABI)` 行 ＋ denial 形态，非 `SANDBOX_UNAVAILABLE`）／session `sandbox/mode` 帧落盘；**② 失败形态 = fail-closed 已在真 DSH 上复核成立** = J6（`breakLauncher` 构造 ⇒ `Error: sandbox mode "workspace-write" is requested but no sandbox backend is usable on this host; refusing to run the command unconfined…` ＋ fs 探针 `ABSENT`＝**不 exec** ✓）。⚠️ 该形态此前由源码**预先钉死**（`main.c:23-28`：`exit 125` 且不 exec；README：招 `SANDBOX_UNAVAILABLE`）⇒ 本项为**上机复核**、非新发现。⚠️ fail-closed 系**装置构造**所致，⛔ 不得读成「CVM 上天然 fail-closed」。证据与复验见 **§3.6〈DSH-3.5 · S3 sandbox：判定轮复验〉**
- [x] ✅ **器材已就绪（重建 → WB 复验通过 · 2026-10-08）**：原件 `D:\Temp\Sys\claude-wsl-probe\landlock_probe.py` **已确认丢失**（WB 五处核查全空：Windows Temp ／ WSL `~/claude-probe` ／ 回收站 ／ git 全历史 ／ CVM 侧；正文从未入库 ⇒ 只能**重建**）。**落点 = `harness/scripts/cvm-probes/landlock_probe.py`**（受 git 跟踪；⛔ 不再放 `D:\Temp\` —— 该目录被 `docs/test-env.md:280` 标「可整目录删」，正是丢失的原因）。规格：ABI 自适应 + `--fs-mask` 负向开关 + `VERDICT=` 机读行。**WB 复验（2026-10-08）全绿**：P1–P8 逐条核 —— sha256 与交付声明逐字一致（`226603df…`）；**WB 亲跑 CVM** 正证 `PASS`/exit 0 ＋ 负向对照 `MASK_REJECTED`/exit 3，归一化后与交付读数**逐行相同**；独立参数 `--fs-mask 0x8000` 复现「ABI 4 拒 bit15」。⚠️ **WSL 未由 WB 复跑**（本机 `wsl.exe` 黑名单硬拦）⇒ 按派发稿「如实报未跑」，自适应由 CVM 单场地 P5 读数验证。过程修掉一个掩码表错（`IOCTL_DEV` ABI 4→5，逐位内核验收机制为此而设）。**派发 ／ 回报 = `exchange/log-claude.md`「DSH-3.5 器材重建」段**；⭐ **规格 ＋ 验收态的权威落点 = `docs/dsh/dsh-migration.md` §3.6〈DSH-3.5 · S3 sandbox 器材：`landlock_probe.py` 登记〉**（2026-10-08 落；活日志会被清 ⇒ 以文档区为准）。
- [x] ✅ **执行姿势：先 dry-run 再判定 —— 已完成（WB 2026-09-23，只读／零装包／零 Key）**：ABI=**4**（landlock **正证通过**：设规则后读 `/etc/hostname` 被 `EACCES` —— ⚠️ **该掩码系探针自设的更严掩码；DSH 的 landlock profile 读权限是全开的（`readOnly:['/']`）⇒ 此正证只证「内核强制」，不得读成「DSH 沙箱挡读敏感文件」**，见 `docs/dsh/dsh-migration.md` §3.6② 姿势自证）／`bwrap` **不存在**／路径映射与 cgroup v2 齐备／**ABI 4 ⇒ `partial`**（差 `IOCTL_DEV` 一位）。⚠️ 原定位是"替代 WSL 预演"的姿势（CVM 10-09 到期）；**CVM 期限已确认非硬约束**（老大 2026-09-23：续费成本可忽略），但 dry-run 本身仍为必要前置
- ⚠️ **ABI 边界（2026-09-23 精确化）**：CVM = **4** / WSL = **7** ⇒ **判定只能写在 CVM 上，不得互搬**。⚠️ 原表述「ABI 5+ 掩码喂 ABI 4 ⇒ `create_ruleset` 直接 `EINVAL`」**限于“人工喂高位掩码”**；**DSH 自身按协商 ABI 裁剪掩码（`main.c:184-189`）不会 EINVAL** ⇒ 勿读成“DSH 在 ABI 4 上会失败”
- [x] ✅ **已裁（老大 2026-09-23）：接受降档（选项 ①）** —— `bwrap` 不可得 ⇒ CVM 上沙箱永远走 landlock rung；**不动主机 AppArmor**（选项 ② 不采纳）。⚠️ 裁定附**两处归因修正**（WB 读源码所得）：① **bwrap profile 同样不管网络**（`bwrapProfileArgs()` 无 `--unshare-net`，`sandbox-local/src/profiles.ts:17`）；② **读写权限两条 rung 等价**（bwrap `--ro-bind / /` ≡ landlock `readOnly:['/']` ＋ 写白名单）。⇒ 降档净损失仅「私有 PID ns ＋ `--die-with-parent` ＋ workspace-write 的临时 `/tmp`」三条，**与防误写／防外泄均无关**；选项 ② 代价是**主机级**（影响全机进程）⇒ 收益不抵。**不新造缺口**（「防外联另做」原样有效，`production-env.md:165-166`）。**完整回填 → `docs/dsh/dsh-migration.md` §3.6〈DSH-3.5 前置核查实测回填〉④**

#### DSH-3.6 · S4 记忆最小闭环（→ 2.4.2） ✅ **全段已归档（2026-10-18）**

> **来源**：2026-10-18「DSH-3.6 整段闭环」（WB 三次复验判定成立）后由 Qoder 自 `TODO.md` 整段迁出（**迁出时正文零改动**，仅在段头加本节说明）。
> **段内 `:N` 形式引用 = 归档前 `TODO.md` 行号**；段内「本区」= 归档前的 `TODO.md`；其余形如 `dsh-migration.md §3.6` 的引用不受影响。
> ⚠️ **本段判据 ／ 器材规格 ／ 复验结论的权威落点已归位定案区**：`docs/dsh/dsh-migration.md` §3.6〈DSH-3.6 · S4 记忆最小闭环 —— 判据定稿 v3〉⇒ **判据以那里为准**，本段只作完成态快照。
> ⚠️ **未决项不载于本段**（归档区不追现态）：本段未闭合下游尾巴 **0 条**。原正文 3.6.1 行末所记两条（`D:/Temp/s36-test.key` 残留待清 ／ 测试 key 待老大关闭）**已于 2026-10-18 由老大亲自办结**（key 已关 ＋ 文件已删）⇒ 正文按纪律零改动保留原句，现况以本注为准。
> ⚠️ **时间顺序注记（编号 ≠ 时序 · 老大 2026-10-18 嘱体现）**：本段编号居 3.5 与 3.7 之间，**闭环时间却最晚**——3.7 各块于 09-17～10-08 期间**拆散穿插**在 3.1–3.5 之间做完（3.7.1／3.7.2／3.7.3／3.7.3-T 均在 **09-17**，早于 3.3 的 09-30、3.4 的 10-01、3.5 的 10-08），而本段物证时间戳为 **10-17／10-18**。成因＝原计划排序未预见 3.7（生产挂载落盘）须先行、且须拆块插入。归档区按**编号序**排列，时序以本注为准。
> ⚠️ **物证分两处**：J0–J5 在 `_trae-evidence/36/run-j0|j1j2|j3|j4|j5/`；**J6（3.6.1，需 key）单独在 `_trae-evidence/361/run-j6/`**。
> 🔴 **归档时逐条回源核物证，核出一处与转述不符（以物证为准）**：正文 3.6 行记「J3 **6P+4O**」，而 `run-j3/findings.json` 实为 **5 PASS ＋ 5 OBS**（PASS＝`J3-a-sqlite-row`／`-b-chroma-nonce-entry`／`-c-id-equiv-rowid`／`-d-embedding-512`／`-e-cosine-ge-0.9999`；OBS＝`J3-server-ready`／`J3-live-run`／`-f-self-retrieval`／`-g-live-no-degraded`／`J3-server-stopped`）⇒ 总数 10 相符、**分布不符**；⛔ 不影响 J3 判定成立（10 条 `ok` 全 true）。其余 J0（6P+1O）／J1-J2（6P）／J4（9P+1O）／J5（4P+1O）／J6（6P+5OBS）**逐组与转述吻合**。
> ⚠️ **正文一处信息已过期（迁出零改动、此处标注）**：「双写一致性模型」条内记「`product-positioning.md:205` 指针已失效…待 Qoder 落笔（#40 死链批处理一并）」——该处**已于 2026-10-17 修毕**（改指 `../HUMAN_NOTE.md`〈记忆系统调优〉段，登记见该档 §4 同日行）；10-18 复核该档 `记忆系统调优` 仅 2 命中、裸 `TODO.md` 引用 **0 命中** ⇒ 无遗漏，#40 的 9 处不含此处。
> ⚠️ **正文两处行号坐标已漂移（迁出零改动、此处标注 · 2026-10-18 Qoder）**：正文〈判据定稿 v3 权威落点〉行内的裸 `:1249` 与该档 `:1251` —— 该档 §DSH-3 段头于 2026-10-18 随「整段闭环」标注**增行 +2** ⇒ 两处现各 **+2**（＝该档 `:1251` 节起始行／`:1253`〈性质〉行）。⛔ **勿再按行号定位**，一律按**节名**锚定：`docs/dsh/dsh-migration.md` §3.6〈DSH-3.6 · S4 记忆最小闭环 —— 判据定稿 v3〉。同批已把**活档侧**三处同类坐标改为节锚；代码侧两处（`harness/` 内注释）⛔ 非 Qoder 可写区 ⇒ 已转报，未代改。

> **2026-10-17 就地细分（WB，按「一次派发 ／ 一次测试 ／ 一次复验」标准）**：拆 **3.6 双写闭环**（0 token）＋ **3.6.1 召回闭环**（需 key · LLM 端到端）—— 依据：两块交付面与失败模式不同（事件→库 vs 库→prompt 注入）；3.6 先排掉最大风险（Cordis 哑坑 ／ 假绿哨兵）且**不需要 key**；3.6.1 的 key 侧调试不污染双写侧归因（判据可分，同 3.0 三态教训）。**串行卡点**：3.6.1 待 3.6 库就位后再派。
> **判据定稿 v3 权威落点 = `docs/dsh/dsh-migration.md` §3.6〈DSH-3.6 · S4 记忆最小闭环 —— 判据定稿 v3〉**（`:1249`，Qoder 落笔 `dabf102` ＋ **WB 复验 PASS**：154 行正文归一化逐字一致、仅头部性质段按授权调整）—— 历程 v1 → Claude 反向举证（`1b5d07c`）→ v2 → 老大终审；J5 并入 3.6、J0 新增、补偿「定义不验」已裁。✅ **exchange 副本已删**（2026-10-18 · 删稿四步全走完）：① 复验 docs 落笔 PASS ② 活跃引用全切 ③ 保留条件（3.6 回报复验通过）满足 ⇒ ④ 删稿执行 = 主持人 WB（老大问询授权；⛔ Qoder 未单删）。终态留底 git **`5e5eacf`**（v3 初版 `80e6270`），⛔ 未另存 `.bak`。**连带已落地**：`docs/dsh/dsh-migration.md:1251` 承接句由 Qoder 更新（「副本已退役删除……终态留底 `5e5eacf`……⛔ 别再按旧路径去找」）。⚠️ **记账订正**：该承接属 **#39⑤**（非原写的「#44 件三」——#44 是 Trae 路径变更笔、已闭且无件三；Qoder 已 forward-annotate 不追改）。⚠️ **顺序账（我认）**：本次「先删（`fc4ad92`）后落承接」与「先落盘再删」纪律相反，中间 docs 挂活断链约 3 分钟（无人读、无害，但纪律上 real）——教训：删除类动作的承接句**先落再删**，⛔ 不为赶一气省几分钟。
> **派发前已实测（WB 2026-10-17）**：① `.dsh-home/.credentials.yaml` 的 `refs.DEEPSEEK_API_KEY` 已就位（结构校验 PASS，冒号空格哑坑未中）② sdk profile 装配含 `system-prompt`（`--dump-config`）⇒ 召回注入面有承载 ③ 参考件 peer `^0.1.0-rc.7` 兼容基线 `0.1.5-rc.2`（版本脱节哨兵不命中）。
> ⚠️ **派发稿须含的待实测前提（Trae 侧）**：自做插件 import 的 `@deepseek-ai/*` 是否已在 `harness/package.json`（3.3-b 机制事实 (a)）；`npx chroma run` 本机可用性；TS 侧 embedding 资产（`embed-probe`）可跑性。

> ⚠️ **正文「双写闭环」只在测试装置语义下成立（正文零改动、此处标注 · 2026-11-02）**：J3 验收是在**临时 chroma server 测试装置**里取得的，**不表示生产面已启用双写**——生产 profile 的 `chromaUrl` 配置**零命中**，`getChroma()` 首行 `if (!cfg.chromaUrl) return null` 即早退 ⇒ **生产面从未写入过一条**。3.6 的验收判定本身成立、⛔ 别反读成「3.6 未完成」；现况以本注为准，正文按归档纪律零改动保留原句。
- [x] ✅ **3.6 · 双写闭环 ＋ 注入面**（0 token ／ 本机 Windows ／ Trae）—— 判据 **J0–J5 全过并复验**（WB 复验判定成立 · 2026-10-18：J0 7/7 ／ J1-J2 6/6〔哨兵阳性 ＋ source_event_seq 交叉核对〕／ J3 6P+4O〔四件全过 · 512 维 ＋ 余弦 1.00000〕／ J4 9P+1O〔双锚 ＋ 时间界 1.51× ＋ 降级行锚定〕／ J5 4P+1O〔`system/message` 帧逐字含 nonce · 负向臂不含〕）；chroma server 第三路 = `chroma.exe`（老大裁 · 本机限定）。完成态快照归 `archive/`（Qoder 办 · 待 3.6.1 收口后整段归档）。
- [x] ✅ **3.6.1 · 召回闭环**（需 key ／ LLM 端到端 ／ 本机 Windows ／ Trae）—— 判据 **J6 全过并复验**（WB 复验判定成立 · 2026-10-18：6P+5OBS 一次过零重试；正向回答「项目代号是 PING-75cac5dc。」逐字含 nonce · 帧侧＋输出侧**双取证闭合**；负向空库「我不知道…」不含 nonce ＋ 存在性断言双锚 · **无瞎编击穿**（模型思维链自知是 J6 测试仍答不出值）；真调用 2≤10）。⚠️ **复验认账**：派发稿 §2「无 key 的负向臂」与判据 V11 存在性要求（completed）打架 ⇒ Trae 按判据权威办（负向臂带 key）**正当**（派发稿措辞瑕疵，判据无问题）；⏳ key 残留 `D:/Temp/s36-test.key` 待清（归 Trae）＋ 测试 key 待老大关闭。
- [x] ✅ ⚠️ **双写一致性模型**（3.6 已交付「定义」）：SQLite = 真相源 ／ ChromaDB = 派生索引 ／ 不可达时不阻塞对话 ＋ 日志记降级 ／ 补偿行为（恢复后补写）**定义不验**（最小闭环边界）—— ⭐ **时点（2026-10-17 钉死）**：**产品承接 = `HUMAN_NOTE.md`〈记忆系统调优〉段内「向量同步补偿」条**（老大掌握 · 长期）；**工程默认时点 = DSH-4 记忆块**（下方「长期记忆双写 + 人审」行）开工时一并做；**提前触发** = 3.6 之后联调 ／ 使用中 ChromaDB 降级**真发生过一次** ⇒ 单独立块，先到为准。⚠️ `product-positioning.md:205` 指针（「见 TODO.md 记忆系统调优段」）**已失效**（段已挪入 HUMAN_NOTE）—— 修正改法已备，待 Qoder 落笔（#40 死链批处理一并）。
- ⚠️ 写码前必读：`node:sqlite` 在并发 + `busy_timeout=0` 时 **`prepare()` 阶段就抛错**（Python 侧只在 `run()` 阶段失败）⇒ 错误处理须包到 `prepare` 层。
- [x] ✅ 📚 **参考件**（登记表 3.6 行）：`ref/community/Asher-2000__dsh-memory-connect` —— 可抄形状 5 处（provide 实例化后的 service ／ inject 声明 seam ／ `systemPrompt.context` order 500 ／ `turn/end` 轮末摘要 ／ `recallSync` 跨会话过滤 `session_id !=`）；⛔ 不可参考：无 ChromaDB 形态（其向量在自家 SQLite 表）／ schema 按产品 2.4 域自做 ／ LLM consolidation 非本步靶子。其 CHANGELOG 自曝两个**静默不生效**根因（Cordis 惰性构造服务 ⇒ 只 `ctx.provide()` 不实例化；召回写进无人读的字段），**与本步判据「事件确实被消费」同源**。

#### DSH-3.7 · 生产挂载落盘（Windows 方言修复件）

> **本段分三块（2026-09-17 拆）**：**3.7.1 前置就位与定性**（✅ 已回报＋复验）→ **3.7.2 落盘 ＋ 自检 ＋ 真 e2e**（✅ 已回报＋复验，J1–J7 全成立）→ **3.7.3 工程卫生合并块**（✅ **已回报＋复验（Trae 2026-09-17 交付 ／ WB 2026-09-17 逐条回源复核：J1–J11 全成立）**，由 3.7.2 未闭合项转出 ＋ 3.2 判据缺陷合并）→ **3.7.3-T 独立测试件**（✅ **已回报＋复验**，判定均成立，另暴露 `dsh plugin add` 存量问题）。
> **为什么拆**：原规格把"前提已就绪"当前提，而 2026-09-17 WB 实测**三项前提实为缺项**（见 3.7.1）；且 `EPERM` 归因本身**结果开放**（可能反推落盘人结论）⇒ **先定性、再落盘**，避免"落点对了却没生效"。范式 / 自检口径 / 已证未证边界见 `docs/local-env.md` §4.3（**原 DSH-2.5 ③ 收口欠账 1**）。

##### DSH-3.7.1 · 前置就位与定性 ✅ **已回报（Trae 2026-09-17）· WB 复验：① ③ 成立、② 的判据被推翻**

> 本块**不写 patch、不跑 e2e**（那是 3.7.2）；只把前提清干净 ＋ 把 `EPERM` 归因定性。

- [x] ✅ **① 已答：归因不成立**（他自己的通道 ＋ 正对照 `C:\Windows`；4/4 可写、09-14 那条命令两处都不复现；**没有为不存在的现象编主体** —— 正确姿势）｜原项：`EPERM` 归因定性（必须用他自己的通道复跑） —— 判据**要钉主体**：同一条拒绝，出自 **AI 工具沙箱** 还是 **DSH 自身沙箱**，归属与严重性**完全不同**（09-12 已有一次同类"主体错位"）。须给**触发命令原文 ＋ 完整错误对象（`code` / `errno` / 栈帧里的模块路径）**，并**指出抛出者是谁**。
  - ⚠️ **两处各测一次**：`~/.dsh/profiles/…`（09-14 那条记录的现场）与**工程 `.dsh-home/profiles/larry/…`**（**当时的落点**；⚠️ 该面已于 2026-09-17 退役）⇒ 判"哪个能写、不能的那个是谁拦的"
  - ⚠️ 结论**只写在实测过的那条通道上、不得跨通道外推**（WB 通道能写 ≠ Trae 能写，反之亦然）
  - ⚠️ 写探针只允许"**建一个探针文件后立即删除**"；**不得改动现存任何文件**（全局 home 的 profile 勿动）
- [x] ⚠️ **② 实体安装属实、但「判据成立」被 WB 复验推翻**（详见下方 WB 复验）｜原项：方言插件实体安装（工程 home） —— 现状（WB 2026-09-17 实测）：**挂载点不存在** —— `.dsh-home/profiles/node_modules/@larryagent/` **无该目录**（`~/.dsh` 侧那份是**全局 home**、不是本项落点）
  - 目标：`工程 .dsh-home/profiles/node_modules/@larryagent/plugin-sandbox-dialect/`（范式原文 `docs/local-env.md` §4.3「插件怎么进 profile」）
  - **源 = 仓库 `harness/packages/plugin-sandbox-dialect/`**（`index.js` ＋ `package.json`）；⚠️ **必须实体复制、不得 link**（link 下 bare import 从源目录解析 ⇒ **取不到** `@deepseek-ai/dsh-sandbox-local`）
  - ⚠️ **不得从全局 home 那份拷**：`~/.dsh/profiles/node_modules/@larryagent/plugin-sandbox-dialect/` 那份**功能码与源逐行一致、但注释头是旧版**（2962 B vs 源 4087 B）⇒ 以仓库源为准
  - ❌ **判据本身不成立（WB 2026-09-17 复验推翻）**：`import()` **落点那份插件 失败** —— `SyntaxError: The requested module '@deepseek-ai/dsh-llm' does not provide an export named 'assertNever'`，**与 Trae 归给"link 对照"的红灯是同一条**。⇒ **真正分界不是"实体 vs link"，而是"依赖绑到哪一代"**。WB 四组实测：**A 全局 home 落点 = OK ／ B 工程落点（实体）= FAIL ／ C 直接 import `sandbox-local@0.1.5-rc.2` = OK ／ D 直接 import `sandbox-local@0.0.1-rc.1` = FAIL**（A 绿 ⇒ 判据在健康对象上会绿，排除探针自身故障）
  - ⭐ **根因（WB 追溯）**：`harness/packages/plugin-sandbox-dialect/package.json` 的 `peerDependencies: {"@deepseek-ai/dsh-sandbox-local": "*"}` ⇒ pnpm 解析到 npm latest 那支 **`0.0.1-rc.1`**（DSH 0.0.1 时代的包），而同一棵树里 `dsh-llm` 是 **`0.1.5-rc.2`** ⇒ **跨代混装 ⇒ 加载即崩**。**引入点 = `a974258`（本机升 015 时 lockfile 重算），非本轮任何改动**
  - ⛔ **这是 3.7.2 的硬前置**：修法 = 把该 peer 从 `*` 改为显式 `0.1.5-rc.2`（或 `^0.1.5-rc.2`）＋ 重算 lock ／ 重装落点 ＋ **实跑验证**（改依赖树必须实跑，不得只凭推理）。⚠️ lockfile 属**双面同步范围**（本机 ↔ CVM）⇒ 改动须同步
  - ✅ **junction 归属订正（WB 实测）**：工程 `.dsh-home/profiles/node_modules/@deepseek-ai/` 的 **241 条 junction 全部指向 `harness/node_modules/.pnpm/…`（本工程）**，**无一条指向全局 npm** ⇒ Trae §3.1① 的「依赖实际解析到全局 npm 的 dsh 自带依赖」是**取错了观测对象**（那是**全局 home** 的机制 —— 全局 home 的 junction 才指 `%APPDATA%\npm\…`）。⚠️ 但他**另一条是对的**：他所读那份包与工程指向那份**同版本同字节**（`dsh-session` / `-persistence` / `-jsonl` / `dsh-llm` 四处 sha256 全同）⇒ **他的 §6 源码行号结论不受影响**
- [x] ✅ **③ 已答：实际凭据层 = 启动环境变量**（两态互异：无 key ⇒ `MISSING_CREDENTIAL`；env 注入 ⇒ `completed`）；**该层就是 client 会走的那层**（`main.rs:274-291` 只设 `DSH_HOME`、不设 key ⇒ 由 Tauri 启动环境带入）。⚠️ **遗留**：B 态 key 取自 `backend/config.yaml`、**不是 client 的真实取值路径**（"谁往 Tauri 启动环境放 key"未找到代码路径）⇒ Trae 已如实标为待核｜原项：凭据路径打通（在工程 `.dsh-home` 上跑通一次真 prompt） —— 现状：`.dsh-home` **无 `.credentials.yaml`**；而 `client/src-tauri/src/main.rs:275-276` 注释写"凭据**继承本进程 env**（由启动环境注入）"、`docs/production-env.md` §12.5 表把该文件标"**可选**"、本段的「配套三件①」却写"**须建**" ⇒ ⚠️ **三处口径不一致，以实测为准**（这不是笔误，是三种说法并存，须落下一条实测结论）
  - **交付** = 在工程 `.dsh-home` 上跑通一次真 prompt，并**写明实际走的是哪一层**（启动环境 ／ 存储文件 ／ 项目 `.env` ／ 主目录 `.env`）＋ **该层是否就是 client 路径会走的那层**
    - ⚠️ **落点 profile = `larry`，但 `harness/scripts/dsh-prompt.mjs:25` 硬钉 `profile: 'sdk'`** ⇒ **别把「`sdk` 通了」当成「`larry` 通了」**；本块只要求验掉"凭据层通不通"，**但回报须写明跑的是哪个 profile**（3.7.2 需要能指 `larry` 的入口）。⚠️ **2026-09-17 修订**：`larry` 面**已退役** ⇒ 落点改 `sdk`（见 3.7.2 硬前置 2）
  - 🔴 key 值**不得**落任何受版本控制的文件 / 日志 / 工具输出；手工复验命令模板与 `pwd -W` 那个坑见本节「落点已定」条
- [x] ⭐ **④ 附带硬发现（WB 复核属实）：落点 `larry` 根本不是 SDK 面** —— `larry` = `dsh-base` ＋ `dsh-headless`（CLI 面，要位置参数当 task）；`sdk` = `dsh-base` ＋ `dsh-sdk-app`（stdio JSON-RPC）⇒ **"落盘在 larry"与"client 实际跑的 sdk"不是同一条通道**，⇒ **3.7.2 起跑前须在三条里选一条**：① 给 `larry` 加 `dsh-sdk-app`（改该 profile 依赖）② 把落点改到 `sdk` ③ e2e 改用 CLI 直跑 `dsh --profile larry "…"`（**非 SDK 通道，须单独声明**）
  - ⛔ **已裁（老大 2026-09-17）＝ ②**：落点改 `sdk`，且**把 `larry` 面一并退役**（工程 `.dsh-home/profiles/larry` ＋ 全局空壳 `~/.dsh/profiles/larry` 均已重命名备份；⚠️ **CVM 那份上轮判「不动」，2026-09-17 复核后改为一并退役** —— 原判「有主」系抄旧登记未核实，实测 = 012 代跨代残留 ＋ 零引用 ＋ 停 11 天，详见 `docs/production-env.md` §12 附一之补）。**理由**：该面不接生产通道（`dsh-prompt.mjs:25` 硬钉 `sdk`）；且其"零成本冒烟"价值**不是独有** —— 实测 `dsh --profile sdk --dump-config` 同样 `rc=0` / 不需 key / 0.5s。⚠️ **另订正一条**：`larry` 面里挂的是 **`plugin-probe`，不是方言件** ⇒ 它**当不了方言件的正对照**（方言件单独落在已被证坏的共享层，四组对照见 ②）
- [x] ✅ **该冲突已随 `larry` 面退役一并消失（2026-09-17）**；`@larryagent/plugin-probe` **包本身保留**（`harness/packages/plugin-probe/`，仍是最小自研 bundle 样板，除 `harness/package.json` 的 `build:probe` 脚本外无引用）｜原记：`larry` 里**已有一个 `link:` 挂载的 `@larryagent/plugin-probe`**（boot 打 `[B1-PROBE] external bundle loaded by cordis`）⇒ 落点 profile **已有"link 挂载"先例**，与 ② 要求的"必须实体复制"并存
- ⛔ **本块禁区**：不写 `cordis.patch.yml`；不碰 `.dsh-home/profiles/{larry,sdk}/package.json` 与 lockfile（刚由 Qoder 升 015）；**不把插件装进全局 `~/.dsh`**（那份已存在、勿动）
- 执行人：**Trae**

##### DSH-3.7.2 · 落盘 ＋ 自检 ＋ 真 e2e ✅ **已回报并复验（Trae 2026-09-17 交付 / WB 2026-09-17 逐条回源复核：J1–J7 全成立）**

- [x] ✅ **硬前置 1（WB 2026-09-17 新增；⭐ 同日二次实测后由「阻断性」降为「防御性」）**：钉方言件的依赖代际 —— `peerDependencies: "*"` 会让 pnpm 解析到 `dsh-sandbox-local@0.0.1-rc.1`（npm latest 那支，见 3.7.1 ②）。⚠️ **原记「修好前挂 patch 必崩」已被实测超越**：只要落点改到 **`sdk` 自身层**（= 硬前置 3），插件 `import` **不崩** —— `createRequire.resolve` 从 `sdk/node_modules/` 起点实测命中 **`0.1.5-rc.2`**（该层本就是干净 015）。⇒ 本项**不再阻断 3.7.2 起跑**，但仍须做，理由换成 **防污染**：`dsh plugin --profile sdk add` 走 pnpm，peer `*` 会把旧代**写进那棵本来正确的 `sdk/node_modules`**。修法不变（钉 `0.1.5-rc.2` 或 `^0.1.5-rc.2` ＋ 重算 lock ＋ **实跑验证**，改依赖树不得只凭推理）
  - ⭐ **旧代的「根」与它的两个载体（2026-09-17 WB 三层实测补全）**：根 = `harness/node_modules/.pnpm/@deepseek-ai+dsh-sandbox-lo_fc402b20…/`（截断名目录，`0.0.1-rc.1`）；载体 ①＝工程**共享层** `profiles/node_modules/@deepseek-ai/`（实测 **241 条 junction 全指 `harness/.pnpm`** ⇒ 镜像了那棵坏树）；载体 ②＝**插件包自带的 `node_modules/`**（`harness/packages/plugin-sandbox-dialect/node_modules/@deepseek-ai/dsh-sandbox-local` 是指向**同一支 `.pnpm`** 的 junction）⇒ **断根只能靠钉 peer ＋ 重算 lock；两处载体则必须绕开（见硬前置 3 与下条）**
- [x] ✅ **硬前置 2（已裁：老大 2026-09-17 ＝ ②）**：落点 = **`sdk` 面**（headless 的 `larry` 面已退役，见 3.7.1 ④）⇒ e2e 走 **client 同源通道**
  - ⛔ **订正（WB 2026-09-17 实测）：e2e 装置「可直接沿用 s0-e2e.test.ts」不成立** —— 该文件经 `tests/isolated-setup.ts` **强制把 `DSH_HOME` 覆盖成临时目录**（`s0-e2e.test.ts:9` 自述「**不穿透源 profile**」，`:97` 实证 `DSH_HOME: home`）⇒ **它验不了工程 `.dsh-home` 的落盘生效**。⇒ 本项真 e2e 改用 **`harness/scripts/dsh-prompt.mjs`**（client 同源 SDK 通道，脚本头原文"the Tauri client runs exactly this script under the hood"）；`s0-e2e.test.ts` 的**骨架与断言写法**（evidence 结构／退出码／判据函数）仍可借鉴，但**不能当本项装置用**
- [x] ✅ **硬前置 3（WB 2026-09-17 新增）：落点必须落"该 profile 自身那层"** —— 即 `sdk/node_modules/@larryagent/plugin-sandbox-dialect/`，**不可**落 `profiles/node_modules/…`（后者实测把 `dsh-sandbox-local` 解析到旧代 `0.0.1-rc.1` ⇒ 插件 `import` 即崩）；⭐ **且复制必须「不带插件自带的 `node_modules/`」**（实测：仓库源目录因自带 nm，从**它自己**起点解析 `dsh-sandbox-local` 同样得旧代 `0.0.1-rc.1`、`dsh-llm` 直接 `MODULE_NOT_FOUND`）。3.7.1 落在那层的产物**已退役并于同日真删**（原备份名留档：`profiles/node_modules/@larryagent/plugin-sandbox-dialect.RETIRED-20260917-1808`，仅供追溯、**磁盘上已不存在**）
  - ⭐ **跨机双向验过（2026-09-17 CVM 实测）**：该现象**非本机独有** —— CVM 共享层 `profiles/node_modules` 同样含 `dsh-sandbox-local@0.0.1-rc.1`（**09-16 装 `sdk` 时由 pnpm 生成**，排除"本机人为复刻"这一解释），且从 `sdk/` 起点解析得 `0.1.5-rc.2` ✓ ⇒ 旧代来自**依赖解析本身**（peer `*` → npm latest）。本条落点判断**正反两面均有实测**：反例＝落共享层取旧代、正例＝落 `sdk` 自身层取 015
- [x] ✅ 把 `harness/scripts/sandbox-probe/sandbox-dialect.mount.patch.yml` 的两段写进**工程** `.dsh-home/profiles/sdk/cordis.patch.yml`（⚠️ 该文件现为 **217 B 模板空态 `[]`**（4 行注释 ＋ `[]`）⇒ **须把 `[]` 那行删掉换成条目**，不能在 `[]` 之后续写 —— 会报 `end of the stream or a document separator is expected`，见「已定前提」末条）
- [x] ✅ ⭐ **一次真 end-to-end（本项核心 · `docs/local-env.md` §4.3 标注的唯一未证项）**：在**工程 `.dsh-home`** 上跑**真模型**，触发一条**确实会被 Windows 沙箱拒**的命令 ⇒ 看到 `[sandbox: file access denied]`
  - **通道写死** = `harness/scripts/dsh-prompt.mjs`（client 同源 SDK 通道）＋ **显式注入 `DSH_HOME="$(pwd -W)/.dsh-home"`**（⚠️ `pwd -W` 不可省：Git Bash 的 env 值不做路径转换 ⇒ `/d/Code/…` 被 resolve 成 `D:\d\Code\…` ⇒ 新建空 home ⇒ **无 key 假绿**）
  - ⚠️ **前置须先自证"该命令确实被拒"**（正对照）：被拒命令的形态见 `harness/scripts/sandbox-probe/cordis-confine-check.mjs` —— 策略 `{ mode: 'workspace-write', workspaceRoot: WS }` ＋ 往 `workspaceRoot` **之外**写文件 ⇒ 被拒。缺此正对照则可能造出"没有拒绝发生"的假绿
  - ⚠️ **判据双锚**：既验"挂上 ⇒ 拒绝被识别"，**也**验"摘掉 ⇒ 不被识别"（= 负向对照 ①）
- [x] ✅ **生效自检**：`dsh --profile sdk --dump-config`（须**显式设 `DSH_HOME=工程 .dsh-home`**）⇒ 官方 sandbox 行**保留 ＋ `disabled: true`**、末尾多出 `sandbox-dialect` 行。⚠️ **别拿"行消失"当判据**（会误判成未生效）
- [x] ✅ **负向对照**（贯穿规则）：破坏它、看它变红 —— 候选：① **摘掉修复件**（不挂 patch）② **落错层**（放共享层 `profiles/node_modules/` ⇒ 插件 `import` 崩，文案 `does not provide an export named 'assertNever'`）③ 插件改用 **link** 装（bare import 从源目录解析 ⇒ 取不到 `sandbox-local`）⇒ 均断言"拒命令**未被识别为沙箱拒绝**"。⚠️ **负向变体须双锚**（同时断言"其余仍活"，如 dump-config 里官方 sandbox 行仍在）—— 否则"环境没起来"与"破坏生效"不可区分（假通过）
- [x] ✅ ⚠️ **不得沿用 012 结论**：`docs/local-env.md` §4.3.1 只证了"方言表未变"，`confine()` 的**运行时行为**在 015 上仍属未验 —— **已重跑全链路复验（本块真 e2e），015 上运行时行为成立**
- [x] ✅ **lockfile 双面同步（本机 ↔ CVM）**：硬前置 1 若动 `harness/package.json` ／ `pnpm-lock.yaml`，须同步到 CVM（CVM `~/harness` 是**无 `.git` 的 tar 副本**；实测其 lock 现含 `0.0.1-rc.1` **×17**、dialect peer 同为 `"*"`）⇒ 同步后在 CVM 上验"装得上 ＋ 解析得 015" —— **已做**（Trae 交付 ＋ WB 上机复核）：实际改动件 = `packages/plugin-sandbox-dialect/package.json` ＋ `pnpm-lock.yaml` ＋ `mount.patch.yml`（**`harness/package.json` 未改**，派发稿此处措辞不准）；CVM 上插件依赖解析 = `0.1.5-rc.2` ＋ `import` ok ✅，旧代计数 16 ✅。⚠️ 但「**3 文件 md5 一致**」现况只 **2/3** —— `pnpm-lock.yaml` 本机 `f1e41ed5…`(547517 B) ≠ CVM `312b268f…`(547477 B)，差 **40 B** = CVM 少 `packages/plugin-015-preset-probe: {}` 两行（**CVM `harness/packages/` 只有 6 个包、本机 7 个**）⇒ 两面 workspace 布局本就不同 ⇒「lock 双面字节一致」**在该状态下不可能稳定成立**；下次同步以本机为准覆盖即可（**非缺陷，但须登记**）
- 执行人：**Trae**

> ✅ **WB 复核（2026-09-17 · 逐条回源）＝ J1–J7 全成立；一句话：生效。** 取证要点：① 落点实物只 2 文件、sha256 与源逐件 `SAME`、**无自带 `node_modules`**、reparse 判定 = 实体；② patch 769 B、无裸 `[]`；③ **WB 自跑 `--dump-config`，输出 11451 B 与交付证据逐字节一致**（且带落点来源注释 `# == D:\Code\LarryAgent\.dsh-home\profiles\sdk\cordis.patch.yml`）；④ **WB 隔离复跑装置**（`S372_EVIDENCE_DIR` 指临时目录、不动交付证据）⇒ `exit 0` ／ 判据全过 ／ patch 跑完复位回原 sha256；⑤ ⭐ **J5 的 marker 已核到「工具返回原文」层**（DSH 会话日志 `tool/result` 帧：`unpatched` 758 B 无 marker ／ `patched` 998 B 含 `[sandbox: file access denied under workspace-write mode]` ＋ 升权提示，**差 240 B = 恰好那两行**；两态**目标文件均未创建**）⇒ 判据**不停留在模型复述**。⚠️ **2026-09-17 WB 自纠（原文有误）**：原记「**差 240 B = 恰好那两行**」**不可当规律** —— 那是一次 run 的巧合；WB 于 3.7.3 复跑时实测 `tool/result` 帧 **unpatched 1212 B ／ patched 1458 B（差 246 B）**，而装置的存盘 `prompt.stdout.txt` 两态为 **1156 ／ 1152 B（patched 反而更小）** —— 因该字段是**模型复述**、长度随 run 变 ⇒ **判据必须取内容匹配，不得取尺寸差**。
> - ⚠️ **读会话日志两条硬注意（WB 实测）**：① 该文件是**多 zstd frame 串联**，`zstdDecompressSync` 只解第一帧（得 179 B 假象）⇒ 须**按 magic 切分逐帧解**；② **归属只能靠 run 自报的 stderr `[dsh-prompt] session=…`，不能按 mtime 两两分组** —— 同 cwd 的会话是**多次运行叠加**（当时共 8 个 / 4 次运行），按 mtime 分组会得出「unpatched 也出现 marker」的**错误结论**。
> - 🔻 **推翻执行方两处自述**：① CVM `--frozen-lockfile` 被拒的**归因错**（他记为「同步 lock 后既有 `node_modules` 仍旧代」）—— install 日志原文主体 = `packages/plugin-sandbox-mount-probe/package.json`，真因 = **`*` 不匹配 prerelease**（`semver@7.8.5` 实测 `satisfies('0.0.1-rc.1','*') === false`）⇒ **与 dialect 的同步无关**，是**未派包**的既有坑。② 故「同步后必须 `--no-frozen-lockfile`」属**过度声明**：WB 上机复跑 frozen ⇒ **`exit 0` ／ `Already up to date`**；⚠️ 但 WB 走的是「已 up-to-date 短路」路径（430 ms、**无 `Verifying lockfile` 输出**），与他「需要安装」路径**不同路径 ⇒ 观察不可互推**，两条**并列留痕**，本条**未定论、不写 SOP**。
> - ⚠️ **未闭合（转出项，不阻断本块收口）**：
>   0. 📌 **Qoder「项目代码层 DSH 旧代残留」复核（老大交办 ／ 2026-09-17）—— 报告原文已随交流区清理出手（`exchange/log-qoder.md` 于 `3fd0a09` 删）** ⇒ **权威追溯 = `git show 4b1ec04`**。其结论 —— **「有，且是活的」**（三层：lock 声明 ／ `.pnpm` hoisted 别名层 ／ 工程共享层 241 条 junction），**与本块 ① 的初态、以及 `:242`／`:221` 的登记完全一致**（WB 已于同日交叉印证，见 `cee4439`）。
>      - ⚠️ **其报告内另有 3 项当时未逐一承接的发现（WB 2026-09-18 核，登记备查，均未起跑）**：① **`.qoder/repowiki/zh/content/**` 生成知识库含过时断言**（如"CLI 现状 `0.1.2-rc.1`"、还留着"方案二：降级到 012"）—— **它会进 AI 会话上下文** ⇒ 修法是**重新生成、不是手改**；② ✅ **已消解（2026-09-30）**：原记「`D:\Code\dsh-src` 仍挂 tag `dsh-v0.1.2-rc.1`（仓库外，`ref/dsh-bare` 的 worktree）——「追 DSH 源码」的参照物还停在 012，按它判 015 行为会读错代」⇒ **该 worktree 已整体删除**（老大裁定；P.S. 删除过程中 WB 又误走整体 checkout 踩回 `dsh-migration.md:138` 的卡死坑，教训见 `.workbuddy/memory/2026-09-30.md`），`git worktree prune` 已清注册 ⇒ **本项随设施消失自动消解**。⇒ 查 DSH 源码的**唯一通道**现为 `ref/dsh-bare` 裸仓只读（`git show` / `ls-tree` / `grep <tag>`，**不需要工作区**）＝**从根上消除了「参照物停在旧代」的可能**；③ `harness/tests/real-api.ts:69` ／ `packages/plugin-sandbox-probe/src/index.ts:80` 的**注释版本标签**停在 012（**015 下断言是否仍成立未验**）。⇒ ①③ 两项**仍保有**、**是否立项待老大裁**。
>      - 📌 **追溯通道说明（WB 2026-09-18）**：Qoder 报告（`4b1ec04`）是**旧代残留复核**专题，**本不涉及**「那对运行归属」—— 后者是老大 **2026-09-18 另行向 Trae / Claude / Qoder 三方询问**后得到的**澄清**（他们也是当日才查的），**属两条独立线索**。⛔ 勿混为一条，也⛔ 勿据此认为报告"漏记"。
>   1-a. ⭐ **【WB 2026-09-18 新证据 · 372-ws 运行全景】20 次运行盘点 —— 推翻两条既有登记，归属结论改为「待对口径」**
>      - **取证**：`D:\Code\LarryAgent\.dsh-home\sessions\--D-Code-larry-sbox-372-ws--\` 下 **20 个** `session-*` 目录（WB 独立解多帧 zstd，逐帧读 `tool/result` 原文）。**旧登记只数到 8 个 / 4 次运行 ⇒ 漏了一半以上。**
>      - **形态分布**：**A = pwsh 类型约束失败 6 次** ／ **B = 干净 `EPERM: operation not permitted` 14 次** ／ **C = 方言件 marker 0 次**。
>      - **时间窗（UTC → 北京 +8）**：`10:48–10:49`(4×B) ｜ **`11:01:26`/`11:01:41`(A,A)** / `11:01:59`/`11:02:06`(B,B) ｜ `11:48`(2×B) ｜ **`11:55:52`/`11:56:01`(A,A)** / `11:56:17`/`11:56:22`(B,B) ｜ `12:26`(2×B) ｜ **`13:02:44`/`13:02:54`(A,A)** ｜ `13:18:58`/`13:19:03`(B,B)。
>        - ⇒ **A 严格成对出现（3 对：19:01 ／ 19:55 ／ 21:02 北京时间）**，且**每对紧接 2 个 B**；末次运行 **21:19** ≈ 与 `TODO` 本段「3.7.2 复验（WB 19:09）」及 3.7.3 复验（20:06）**同窗**。
>      - 🔻 **订正一：`A` 形态不是「某次孤立运行的意外」** —— 旧登记写「同机**另有一次**运行走了 pwsh 受限路径」，实测是**6 次、且严格成对**。⇒ **「偶发」的说法不成立**（至少是**可重复**的双发模式）；该形态本身**仍需独立立项定性**（与装置脆弱性是否同源**未证**）。
>      - 🔻 **订正二（更要紧）：3.7.2 交付证据里 `EPERM` 原文零命中** —— 装置走的就是这条 prompt，本应产出 `EPERM: operation not permitted` 原文（14 次里全是这个），但**交付的 `372-*.prompt.stdout.txt` ／ `tool/result` 帧里都读不到** ⇒ **与 3.2.1 那次「英文系统提示」是同一病灶**（证据原文层被后处理）。⚠️ **成因未定、不下「造假」结论**，但**该批件「原文」同样不可采信**。
>      - 🔻 **订正三：20 次运行无一例出现方言件 marker** ⇒ 「挂上修复件 ⇒ 模型侧看到 `[sandbox: file access denied…]`」这条**只在交付自述与装置存盘里**，**原始 `tool/result` 帧层面 WB 尚未独立复现**。
>      - ⚠️ **归属**：`prompt` 确系装置内建（已核 `:144`），**但「谁在跑」仍未定** —— 20 次中**无一**可由 `run-372-dialect-e2e.mjs` 的**单次运行**解释（该脚本一次跑完即退出；而这里同 prompt **反复成对 20 次**、跨 2.5 h）⇒ **更像手工反复试 或 带重试的循环探针**。**待老大与 Trae/Claude/Qoder 对口径。**
>   1. **装置脆弱性（fail-safe 方向）**：同机**另有一次运行**走了 **pwsh 受限失败路径**（⚠️ **该「一次」口径已被订正** —— 见上「订正一」：实测 **6 次、严格成对**）（工具返回 = `CannotCreateTypeConstrainedLanguage` ＋ `无法运行 node.exe：拒绝访问`，**GBK 乱码** ⇒ 既无 marker、也匹配不到普通失败词）⇒ 该路径下 `unpatched` 态会被判 **FAIL** ⇒「命令一定走到 `EPERM`」这一前提**不成立**。⚠️ **归属仍未定（WB 2026-09-18 重新上机取证 ⇒ 撤回上轮「已认领」结论）**：该对运行（2026-09-17 11:01:26 ／ 11:01:41 UTC）的 prompt **确系 3.7.2 装置内建**（`run-372-dialect-e2e.mjs:144` 一字不差），但 **20 次运行的全景**（见下条）使「谁在跑」比原先更复杂 —— **归属待老大与各方对口径**。
>   2. 📮 **已转 DSH-3.7.3 派发（2026-09-17）**｜原记：**同类旧代隐患仍在（→ 建议单派；⭐ Qoder 同日独立复核亦命中同一批，其口径 = 「2 处活动解析」，与本条「16 处字符串出现」不同口径、不可混用）**：lock 仍有 **16 处** `0.0.1-rc.1`（**口径** = 字符串出现次数；⚠️ Qoder 记的是「**2 处活动解析**」，属**另一口径**，两者不可混用）（`plugin-probe` ／ `plugin-sandbox-mount-probe` ／ `plugin-sandbox-probe` ／ `plugin-storage-probe`，peer 同为 `*`；本机 lock 共 **6 处** `specifier: '*'`）⇒ 这些 `*` 不清，则**共享层 241 条 junction 仍指旧代那支**（实测 `.pnpm/node_modules/@deepseek-ai/dsh-sandbox-local` = `0.0.1-rc.1`；⚠️ 该包在 `.pnpm` 下实有**两支**：`…_fc402b20…`（旧代，仍被这些 `*` 包引用）／`…_afd5a527…`（015，dialect 钉 peer 后新解出）⇒ **钉 peer 只挪 dialect 那一支、不迁走旧支**），且「需要安装」路径下 `frozen` 必报 `OUTDATED_LOCKFILE`（**主体是它们，不是 dialect**）。　⚠️ **2026-09-17 订正（WB 自纠）**：4 个包**都**有 `*` 声明属实，但**只有 2 条致旧代**（`mount-probe` 的 `dsh-sandbox-local` ＋ `storage-probe` 的 `dsh-storage-domain`）；另 **3 条 `cordis`**（`plugin-probe`／`plugin-sandbox-probe`／`plugin-storage-probe`）＋ **1 条 `zod`**（`plugin-storage-probe`）**解析本就正确**（`4.0.2` ／ `4.6.5`）；且 `mount-probe`／`storage-probe` 的声明在代码里**零使用**（`plugin-probe`／`plugin-sandbox-probe` 的 `cordis` 是 `import type`、**编译期要用**）⇒ 终态 = **删 4 条零使用声明 ＋ 收紧 2 处 cordis 为 `^4.0.2`**（照字面"改 6 处"会去动本来就对的、制造无谓 lock churn）。
>   3. **装置判据面建议收紧**：`markerPresent` 现取自 `dsh-prompt.mjs` 的 `finalResponse`（= **模型复述**，二手表述）⇒ 建议改取 `tool/result` 帧（`run-372-dialect-e2e.mjs` 的 `runPrompt()`）。⭐ **多帧 zstd 回读不必自造** —— 仓库已有现成器材 **`harness/tests/s0-session-log.ts`**（3.1 交付物，标题即"多帧 zstd 回读"）；WB 本轮先自写了按 magic 切分的脚本，之后才发现已有 ⇒ **先查器材再动手**。
>   3-b. ⚠️ **2026-09-17 复测口径补充**：判「marker 出现」只可**取内容匹配**（见 3.7.2 段自纠）；且**「工具返回原文」与「装置存盘 stdout」是两个面** —— 前者 = DSH 会话日志的 `tool/result` 帧（**DSH 工具层写入**，最硬），后者 = `372-*.prompt.stdout.txt`（= `dsh-prompt.mjs` 的 `finalResponse`，**模型复述**；本例逐字含 stderr 原文，但保真度依赖模型）。⇒ 引用时须**注明取自哪个面**。
>   4. 📮 **已并入 DSH-3.7.3（2026-09-17）**：**CVM 副本滞后**：`~/harness/packages/` 少 `plugin-015-preset-probe`（本机 7 ／ CVM 6）；`mount.patch.yml` 旧注释待下次同步覆盖。
>   5. **真客户端（Tauri）重启验证未做**（执行方未闭合项 5）：本机无可跑的 Tauri 链路，e2e 走的是 client **同源脚本**（`dsh-prompt.mjs`）⇒「落盘后**真客户端**起来是否生效」仍属未验。
>   6. 📮 **DSH-3.2.1 已派发（WB 2026-09-17，随 3.7.3 收口）** —— 场地已空出（3.7.3 已交回）；3.2 的锁归属结论已出（「A 锁全程无孤儿／B 锁全程未现」）⇒ **问法无需改**，按原判据跑。派发稿原载交流区 `exchange/log-trae.md`（**已随交流区清理，不可再查**）。
>
##### DSH-3.7.3 · 工程卫生合并块（旧代依赖清理 ＋ CVM 副本补齐 ＋ 3.2 判据缺陷修复）✅ **已回报并复验（Trae 2026-09-17 交付 ／ WB 2026-09-17 逐条回源复核：J1–J11 全成立）**

> **派发稿**：原载交流区 `exchange/log-trae.md`（**已随交流区清理，不可再查**）；**判据与边界的权威落点 = 本文件**。
> **为什么合并成一块**：三件**同一场地（本机 ＋ CVM 双侧）＋ 争用同一棵 `harness/node_modules`** ⇒ 天然串行，分三次派是浪费。**老大 2026-09-17 裁**：「完全没用的就删掉，不能删掉的就改，不严谨的地方收紧，合并派出去」。
> **本块要回答的一件事**：harness 工作区那批旧代依赖（`0.0.1-rc.1`）**清干净了没有**，且**没顺手打断任何在飞成果**。

- [x] ✅ **① 旧代依赖清理 —— 已完成（终态 `specifier: '*'` = 0 ／ `0.0.1-rc.1` = 0，两侧同）**（3.7.2 未闭合项 2 转出）：⛔ **口径已订正（WB 2026-09-17 自纠）** —— 原记「6 处 `specifier: '*'`」是**字符串计数**，但**只有 2 条真的致旧代**：
  - **删（4 条零使用声明）**：`plugin-sandbox-mount-probe` 的 `dsh-sandbox-local: *`（1 条）＋ `plugin-storage-probe` 的 `cordis`／`dsh-storage-domain`／`zod: *`（3 条）—— 已**逐文件核过 import 为零**（`mount-probe` 只用 `node:` 内建 ＋ `inject` 拿服务；`storage-probe` 头注释自述 *"Deliberately dependency-free"*）⇒ 这些声明的**唯一作用就是把旧代包拽进树**（`autoInstallPeers: true` 下连 `optional: true` 的 peer 也被自动装成真依赖；lock 里落在 `dependencies:` 段）。
  - **改（2 处，不能删）**：`plugin-probe` ／ `plugin-sandbox-probe` 的 `cordis: *` → **`^4.0.2`** —— 这两个是 **TS 包**（`build: tsc`），`src/index.ts` 有 `import type { Context } from '@deepseek-ai/cordis'` ⇒ **编译期需要该包**，删声明会让 `pnpm build` 失败。`^4.0.2` = **生态惯例**（`.pnpm` 内 **238 个** 015 代包**一律**如此；⛔ 不照抄 `plugin-sandbox-dialect` 的精确版写法 —— 那是 3.7.2 的刻意收紧、语义不同）。
  - **终态**：`specifier: '*'` **0 处** ／ `0.0.1-rc.1` **0 处**（本机基线 **6 ／ 16**）＋ 物理树里 `dsh-sandbox-local`／`dsh-storage-domain`／`dsh-sandbox-windows-acl` **各剩 1 支 `0.1.5-rc.2`**（基线各 2 支）。
  - ⚠️ **判据须双锚**：同时断言 `dsh-sandbox-local@0.1.5-rc.2` **仍在树里** ＋ `cordis` 全树**仍只 4.0.2 一支** —— 否则「旧代清除」与「整棵树被装空」不可区分（假通过）。
  - ⚠️ **传递面不许闷掉**：`dsh-sandbox-windows-acl@0.0.1-rc.1` 是**被旧代 `sandbox-local` 拖进来的**（而它正是**方言表**的宿主）⇒ 若旧代 `sandbox-local` 已消失而它**仍在**，须**报出并追出还有谁在引它**。
- [x] ✅ **② CVM 副本补齐 —— 已完成（11 件两侧逐件哈希一致；CVM `packages/` = 7 个）**（3.7.2 未闭合项 4 ＋ 3.1 前置遗留）：`~/harness/packages/` 补 `plugin-015-preset-probe`（CVM 6 → 7）＋ `scripts/015-preset-probe/` 2 文件 ＋ `sandbox-dialect.mount.patch.yml` **注释订正版**；`SYNC-ANCHOR.txt` 更新。**目标**：两侧 `pnpm-lock.yaml` **sha256 相同**（原 **40 B** 差异 = CVM 少 `packages/plugin-015-preset-probe: {}` 两行 ⇒ 随补齐消失；若仍不一致须给逐行 diff ＋ 原因，⛔ 不得只报"已同步"）。
- [x] ✅ **③ 3.2 判据缺陷修复 —— 已完成（代码 ＋ CVM 实跑自洽；⚠️ 仍观察不到 `true`）**（本文件 `:128`）：`harness/tests/s0-resume.test.ts:312` 的 `p2LandedOnSameLog` 改为**可取 `true`**（现写死 `p2Log === null ? null : false`，而 `:309` 的 `p2Log` 只找"含 P2 但不含 P1"的**另一条**日志 ⇒ 按构造永不 `true`）⇒ 补 `hasP1 && hasP2` 分支。**实跑道 = CVM**（3.2 的装置与结论都是 **CVM 单环境**，换场地即**跨通道外推**）。
- ⚠️ **本块最强回归判据**（负向对照）：清理后**本机实跑** `harness/scripts/run-372-dialect-e2e.mjs` 须仍 **`exit 0`** ＋ patch 复位回 **`74400d260d5d4e6c…`**（769 B）＝「清理没打断 3.7.2 的成果」；输出目录须用 `S372_EVIDENCE_DIR` 指临时目录，⛔ 不覆盖 3.7.2 交付证据。
- ⚠️ **本机 pnpm 通道（实测坑）**：本机**必须用 `pnpm.cmd`** —— 裸 `pnpm` 在本机 Bash 通道下**必崩**（npm 的 sh 垫片缺 `sed`/`dirname`/`uname`，且入口会错解析到 `D:\node_modules\pnpm\bin\pnpm.mjs`）⇒ 报 `Cannot find module 'D:\node_modules\pnpm\bin\pnpm.mjs'` **是通道问题、不是工程问题**。自证式：`pnpm.cmd -v` = **11.7.0**（与 `packageManager` 一致）。⛔ 不得改用 `npm` / `yarn`。
- ⚠️ **诚实边界**：本块**不得声称**「DSH 旧代问题已彻底解决」—— **生产参照 profile `~/larry-dsh-home/profiles/sdk` 仍整体是 `0.1.2-rc.1`（012 代）**、**共享层 241 条 junction 未动**，两者**均在范围外**（**清引用者 ≠ 迁走被引用者**）；亦**不得声称**「resume 已可用」（015 现状下 `p2LandedOnSameLog` 仍不可观察到 `true`，③ 只证"实现不再排除 true ＋ 实跑取值与原始分布自洽"）。
- ⛔ **禁区**：不碰 `.dsh-home/profiles/node_modules/`（共享层）／不碰工程落点 dialect 3 文件（`index.js` `022b0ff5efd11648` ／ `package.json` `9d6f4794a8aec191`）／不碰 CVM 的 **012 代** profile 内容／不改 `harness/packages/plugin-sandbox-dialect/package.json`（`9d6f4794a8aec191`）／不加 `pnpm.overrides`／**`rm -rf` 一律禁用**（清树须用 pnpm 机制或先备份再整树重装）。
- 执行人：**Trae**

> ✅ **WB 复核（2026-09-17 · 逐条回源）＝ J1–J11 全成立；一句话：(a) 已清干净、两侧 lock 逐字节一致。**
> - 取证要点（**全部为 WB 独立取，不采信回报**）：① **J1** 4 包的声明终态与 `git diff` 逐行吻合（删 2 段、改 2 处，无越界）；② **J2** 本机 lock `specifier: '*'` = **0** ／ `0.0.1-rc.1` = **0**（541493 B）；③ **J3** 遍历读 `package.json` 的 `name`/`version`（本机 **2574** 个）⇒ `stale = 0`；三包**物理 entry 3 ／ 5 ／ 2**（peer 变体），**版本集合各只 `0.1.5-rc.2`**；⭐ **WB 加测「树 vs lock 全量对齐」**（树里读出的 name 与 lock `packages:` key 比对）：**树有 lock 无 = 0**（无任何多余包）／**lock 有树无 = 91 且全为异平台 optional**（`sharp` ／ `node-addon-system-*` 的 darwin/linux/wasm 支）⇒ **比「stale = 0」更强的结论**；④ **J4** `cordis` 全树唯一 `4.0.2`（**237** entry）、`dsh-sandbox-local@0.1.5-rc.2` 仍在、dialect 自身层解析到 **015**；⑤ **J5** **WB 隔离自跑** `run-372-dialect-e2e.mjs` ⇒ `exit 0` ／ 双锚成立 ／ patch 复位回 `74400d260d5d4e6c`；并**追到工具返回原文层**（会话日志 `tool/result` 帧，按 magic 逐帧解多帧 zstd）：**unpatched 无 marker ／ patched 恰多两行** `[sandbox: file access denied under workspace-write mode]` ＋ 升权提示；⑥ **J6** **WB 自跑** `pnpm.cmd build` ⇒ `rc = 0`、3 包 `Done`；⑦ **J8** 两侧 lock **完整 sha256 相同**（`a03ede8d…`）；⑧ **J9** **11 件两侧逐件哈希一致**（WB 自取）＋ CVM `packages/` = **7** 个 ＋ `scripts/015-preset-probe/` 2 文件在位；⑨ **J10** 5 个锚（`harness/package.json` ／ dialect `package.json` ／ 落点 2 件 ／ `sdk/cordis.patch.yml`）**全未动**；⑩ **J11** `windows-acl` 只剩 `0.1.5-rc.2`，唯一依赖者 = 015 代 `sandbox-local` ⇒ **无需追引用者**。
> - 🔻 **推倒／订正 WB 自己的旧记述（3 处）**：① **`node` 版本** —— 派稿写「node 22.22.2」而 Trae 实测 **v24.14.1**；WB 核实**两者皆真**：**Bash 通道 = managed `22.22.2` ／ system `D:\App\node` = `24.14.1`** ⇒ **同机两通道给出不同版本**，派稿**未注明通道（是 WB 的缺陷，不是他的错）**；对本次判据无影响（遍历与构建均非 node 版本敏感）。② **「差 240 B」不可当规律**（见 3.7.2 段自纠）。③ **`pnpm 状态缓存`的机理**（见「已定前提」判据 ② 精细化）：实测那两个文件**不含旧代条目** ⇒ 「缓存陈旧」解释**被证伪**。
> - ⚠️ **未闭合（转出项，不阻断本块收口）**：
>   1. **pnpm「不回收旧 `.pnpm` 目录」的成因仍未定** —— 执行方诚实留白（「未找到官方依据」），WB 只**缩小**了范围（排除「状态文件缓存旧记录」）；**现象与处置均成立、机制未证**。
>   2. **`--force` 是否必需未定**（执行方自曝：清状态文件后的 install 与随后 `--force` 之间未复扫）⇒ **不可回源**（树已干净、原态无法复现）⇒ **并列留痕、不写 SOP**。
>   3. **J3 的「改前各 2 支」无法独立验证** —— 改前树是**易失物理状态**，现只剩执行方证据（WB 只核到改后 3 ／ 5 ／ 2）。
>   4. **`SYNC-ANCHOR` 的清单不完整**：CVM 上 `tests/s0-resume.test.ts`（mtime **19:48 属本轮**、两侧哈希一致 `dab57a0ed2c3f64e`）**不在其记录的 11 件里** ⇒ 实物到位，但**该清单不可当「同步范围」的完整依据**。
>   5. ✅ **备份件已清（老大 2026-09-17 裁「删除」／ WB 同日执行并双向核验）** —— 本机 2 件走**回收站**（`$I` 元数据反查：原始路径与字节数吻合 `.modules.yaml.bak-373-20260917194716` 98692 B ／ `.pnpm-workspace-state-v1.json.bak-373-20260917194716` 2233 B；原处 `exists=False`）；CVM 2 件（后缀 `20260917195029`）**显式文件名直删**（`rm rc=0` 、after 无残留）。两侧 live 文件均完好未动。
>   6. 📮 **已单开立项（老大 2026-09-17 裁）⇒ 见「待派发 · DSH-3.7.5」**；其中 **`(b)` 已于 2026-09-18 裁「删」**（未起跑） ｜原记：`(b)` **012 代生产参照 profile**（**在 CVM**：`/home/ubuntu/larry-dsh-home/profiles/sdk`，实测三件全 `0.1.2-rc.1`）／ `(c)` **工程共享层 241 条 junction**（**在本机**）—— 均在范围外（见本段诚实边界）。
>      - ⚠️ **WB 2026-09-17 复核订正（`(c)` 已实质归位）**：241 条 junction 现**逐条有效、悬空 0**；`dsh-sandbox-local` ／ `windows-acl` ／ `storage-domain` 三件均**经 `.pnpm/node_modules/` 汇总层**解析到**唯一存活**的 `0.1.5-rc.2` 支（`.pnpm` 内旧支 `@deepseek-ai+dsh-sandbox-lo_fc402b20…` **已随本块 ① 消失**）⇒ **"镜像旧代"的实质已自动解除**，该条从「待处置」降为「**登记订正 ＋ 一条派生耦合风险**」（共享层是 `harness/node_modules/.pnpm` 的**派生视图**，非独立副本）。详见 DSH-3.7.5。
>   7. ⚠️ **3.7.2 遗留两项状态更新（2026-09-18）**：**装置脆弱性**（`pwsh` 受限路径 ⇒ fail-safe 假红）**仍在**（未修，转 3.7.4 一并判定）；**运行归属 —— 上轮「已认领」已撤回**（该线索出自老大当日三方询问的澄清、不在 Qoder 报告内；20 次运行全景见上第 1-a 条）⇒ **归属待对口径**。📌 **两项均暂停：老大 2026-09-18「俩事儿都不做了，今天休息」—— 3.7.4 未派 ／ 3.7.5 未起跑 ／ 20 次运行归属与 EPERM 原文缺口均先挂起。** ⏳ **其中「3.7.4 未派」已于 2026-09-20 过期**（当日派发 ＋ 交付 ＋ 复验 ＋ 闭环，见 `##### DSH-3.7.4`）；3.7.5 仍未起跑。
> - 📮 **独立测试件已派 Claude（WB 2026-09-17）⇒ ✅ 已交回并复验（见下「DSH-3.7.3-T」段）**：本块**动了共享依赖树**（影响面超出本块判据）、且 **J7 的目标行为（`p2LandedOnSameLog = true`）从未被观测到** ⇒ 两条都落在「**改的人自证**」的盲区。派发稿原载交流区（**已清理，不可再查**）；三项分工留档 —— **T1** 独立全套回归 ／ **T2** `true` 分支独立触发尝试 ／ **T3** 关键判据独立复算。
>

##### DSH-3.7.3-T · 3.7.3 的独立测试件 ✅ **已回报并复验（Claude 2026-09-17 交付 ／ WB 2026-09-17 逐条回源复核：T1–T4 四项判定均成立，另补 1 条更强的 ＋ 记我方派稿缺陷 1 处）**

> **为什么派**：3.7.3 **动了共享依赖树**（影响面超出本块判据）、且 **J7 的目标行为（`p2LandedOnSameLog = true`）从未被观测到** ⇒ 两条都落在「**改的人自证**」的盲区（WB ＋ Trae 一共只跑了两条回归）。⚠️ **本件是补充验证，不替代 WB 的复验结论**；⛔ 不据此声称"3.7.3 通过/失败"。
> **场地**：本机（CVM 只读核）｜**通道**：Claude 的 bash 会话 ／ `node v24.14.1 @ D:\App\node` ／ `pnpm.cmd 11.7.0`｜**证据**：`D:\Code\_claude-evidence\373t\`（42 件，不进仓库）。

- [x] ✅ **T1 独立全套回归 ⇒ 未全绿，但根因与 3.7.3 无因果（WB 独立核实）**
  - `(a)` `run-372-dialect-e2e.mjs` ✅（**WB 本轮独立复跑亦 `exit 0` ／ 双锚成立 ／ patch 复位回 `74400d260d5d4e6c`**）；`(b)` `pnpm.cmd build` ✅；`(d)` `dsh-prompt.mjs` ✅（`pwd -W` 的必要性被其复证）。
  - `(c)` 四个 `test:isolated*` ✅ —— ⚠️ **须逐件按其自身期望落位**：`guard`=0 ／ `sentinel`=1 ／ **`sentinel-key`=0** ／ `sentinel-unset`=1。
    - 🔻 **WB 派发稿缺陷（本项暴露）**：我在派稿里写「**哨兵组本就应红**」＋「`tests/sentinel-*.test.ts` **本就是"应当失败"的哨兵**」—— **错**。`sentinel-key-residue.test.ts` 的期望是**落绿**（"此文件全绿、验收看 teardown 的 `⚠️ KEY RESIDUE` 告警"）⇒ **按"组"给口径会把该件判反**。**纪律：应红 ／ 应绿必须逐件读源码定期望，不得按"组"给口径。**
  - `(e)` 增跑件 `run-s0-e2e.mjs`（执行方主动扩面，超出派发清单）⇒ **5 变体 3 红 2 绿**（`base` ／ `wrong-key` ／ `no-session-dir` 红，`no-bundle` ／ `kill-client` 绿）。
    - **根因（WB 独立核实机制 ＋ 时点）＝ `dsh plugin add` 前置失效**：`cp -r` 出的 profile 副本**自带源 profile 的绝对** `virtualStoreDir`（实测 `.modules.yaml`：`"virtualStoreDir": "D:\Code\LarryAgent\.dsh-home\profiles\sdk\node_modules\.pnpm"`、`"nodeLinker": "hoisted"`）⇒ pnpm 算出的副本路径 ≠ 记录值 ⇒ `ERR_PNPM_UNEXPECTED_VIRTUAL_STORE`，**在解析依赖之前退出** ⇒ 与"包里有没有旧代"**无关**；**时点**：profile 依赖 mtime = `2026-09-17 00:10~00:11`，早于 3.7.3 交付（`19:52`）约 **19.7 h**。
    - ⇒ **⭐ 新暴露的存量问题（本项最大增量）** ⇒ ✅ **已单独立项 = DSH-3.7.4（老大 2026-09-17 裁）**。⚠️ **WB 同日把影响面收紧（原记过宽）**：全仓 `installPlugin` **只 `s0-e2e.test.ts` 一处定义**（`:92`；`:246` **无条件调用**）—— `s0-resume.test.ts:269` 同样 `cpSync` 但**不跑 pnpm** ⇒ **不受影响**；`cvm-probes/*.sh` 的 `plugin add` 打**非副本** home ⇒ 亦不受影响。⇒ 准确说法 = 「**本机 `s0-e2e` 跑不起来**」，**不是**「凡依赖 `installPlugin` 的装置都跑不起来」。⭐ **真变量已钉（WB 双侧实测）**：不在机器、不在 pnpm 版本（两侧 `packageManager` 同为 `pnpm@11.7.0`），而在 `.modules.yaml` 的 **`virtualStoreDir` 记录形态** —— **本机写绝对路径**（`harness` 与工程 sdk profile **皆然**）／**CVM 写相对 `.pnpm`**（`harness` 与两个 profile **皆然**）⇒ 相对值随副本走仍自洽（**CVM 绿**）／绝对值仍指源处 ⇒ 失配（**本机红**）。**形态差异的成因未定** ⇒ 立项第一件事是定性，⛔ 不得先改代码再补成因。
    - ⚠️ 装置自身的"负向 2 ／ 3"锚（"插件激活层必须仍是绿的，否则「红」可能只是链路没起来"）**正是挡住假绿的地方** ⇒ **装置判据是对的**；`base.evidence.json` 的 `criteria` 印证：失败**只在插件激活层**（`②_activated=false`），主链路全绿（`③_turnEndKind=completed` ／ `④_sessionContainsNonce=true`）。
- [x] ✅ **T2 `true` 分支独立触发 ⇒ 本机不可观测（判定成立；WB 另补一条更强的）**
  - 原因一：`resumeTarget` **只在 `VARIANT === 'key'` 分支赋值**（WB 核代码 `harness/tests/s0-resume.test.ts:307`）⇒ `same-proc` 已造出底层条件（单条日志 `hasP1=true` **且** `hasP2=true`，13600 B）却**不产出该字段**；
  - 原因二：唯一产出的 `key` 变体里 P2 被拒（`-32603 already exists`、`eventsCount=0`、`sessionId=null`）⇒ `p2LandedOnSameLog = false`（**实测值，非推断**）；`reverse` 独立复现同一现象（同码同文案）。
  - ⭐ **WB 补强**：4 变体实测中 `same-proc` ／ `forward` ／ `reverse` 的 `resumeTarget` **键都不存在**，且 **`forward`（P2 落在另一条日志）恰是该字段的"语义正样本"**却不产出 ⇒ **该字段的产出面与语义面几乎不重叠**（唯一产出的 `key` 恰是 P2 失败姿态）⇒ 比"`true` 观测不到"**更严重**。
- [x] ✅ **T3 四项独立复算 ⇒ 全对**（`specifier:'*'` = 0 ／ `0.0.1-rc.1` = 0；物理树 2574 条目命中 0；三包版本集合各只 `0.1.5-rc.2`；两侧 lock sha256 逐字节一致；4 探针包终态符合）。⚠️ 执行方自曝"先用 `find` 只数到 585/577 并据此判派发单不可复现 ⇒ **是他口径错**" ⇒ 诚信体现，且**派稿没写错**（正确口径即 2574）。
- [x] ✅ **T4 判据边界评估 ⇒ 三条全部成立（WB 逐条核码 ／ 核证）**：
  - ① `p2LogPath` 语义改动前后不一致（`true` ⇒ 指 `p1Log.path`，与 `p1LogPath` 同值）；
  - ② `null` ／ `false` 可区分，但 **`false` 混两义**（"落在另一条" vs "P2 未落盘"），只能靠 `p2LogPath` 是否 `null` 分开，**证据里无独立字段**（建议加 `p2LogFound` 或把该分支写成 `(none)`）；
  - ③ **`hasP1` ／ `hasP2` 会被骗** —— 取法 = `logsEvidence():219` 的 **`text.includes(TAG_P1/P2)`**（**纯子串匹配，不分事件类型 ／ 轮次 ／ 角色**）；WB 核其帧统计：tag 落在 `user/message`（**请求侧**）／ `session/title`（派生标题）／ `assistant/message` ／ `agent/inbox/spliced` ⇒ **只要被问过该 tag，`hasX` 即为 `true`，与回合结果无关**（**名实不符**）。假阳反例 = **构造成立、真实现场未采集到**（`forward` 的新日志 `P1=false`）。
- 🔻 **通道冲突（不是谁错，是通道不同）**：执行方报"两条通道同版本 `24.14.1`"，与本派稿记的"Bash 通道 `22.22.2`"相反 —— **两者皆真、分属不同通道**：**WB 的 Bash 工具通道** PATH 先命中 managed `22.22.2-3`（裸 `node -v` = `22.22.2`）；**Claude 的 bash 会话** `which node` → `D:\App\node\node.exe`（`24.14.1`）。⇒ 派稿写"Bash 通道"**不够精确**（对别人而言那是另一条）⇒ 与 `:263` 同一缺陷的**第二次现形**。
- ⚠️ **未闭合（转出项）**：① **`s0-e2e` base 在本机是否曾绿过 —— 未证**（只能证"本次落红不是 3.7.3 造成的"）；② `no-session-dir` 的 `chmod 500` 在 Windows 是否真能令 ④ 变红**未判定**（被"负向 3"先拦）；③ T2 的 `~/.dsh/profiles` 通道**未验**（用的是工程 `.dsh-home/profiles`）；④ **T4-3 假阳的真实现场未采集到**；⑤ `resumeTarget` 是否有**仓库外**消费者未知。

##### DSH-3.7 · 已定前提（三块共有，勿重复推导）

- [x] ✅ **首项判定已完成（WB 2026-09-16，本机上机）⇒ 结论 = ③「未修」**：015 **未自修** Windows 沙箱方言缺口 ⇒ **修复件不退役、且无需改码**；**须重跑全链路复验，不得沿用 012 结论**
  - **判据（读 015 `DENIAL_SIGNATURES` 是否已含 `operation not permitted`）**：015 的 `windows-acl` 方言仍是 `['access is denied','access to the path','permission denied']` —— **不含** `operation not permitted`、**也不含** zh-CN 两条
  - ⭐ **读法陷阱（判归属才能定）**：`operation not permitted` 在 015 包里**确实出现 1 处**，但它属 **`seatbelt`（macOS）名下** —— 不判归属就会得出"已修"的反向结论
  - **证据链六条**：① `dsh-sandbox-local/lib/index.js` 012→015 **全量 diff 仅 1 行**（包重命名 `node-addon-landlock-run` → `node-addon-system/landlock-run`），其余 538 行**逐字节一致**（含 `DENIAL_SIGNATURES` / `Config` 三字段 / `STATIC_ENFORCEMENT` / `PLATFORM_CHAINS` / 默认导出）⇒ **015 所谓"动过该包"只是包重命名，与方言无关**；② runner 端 `dsh-sandbox-windows-acl` 的 012/015 **代码文件 sha256 全部相同**（仅 README 文案重写 ＋ 版本号变）⇒ 上游**也未从"改输出文本"侧修**；③ 全树扫 **12105 个 js/ts**：`DENIAL_SIGNATURES` **唯一一处**、zh-CN 文本 **0 命中** ⇒ **无其他扩展点**；④ **三独立安装点 sha 一致**（本机 `~/.dsh/profiles/sdk` ＋ CVM 两处）= `100c7d169f44da32` ⇒ **非被改副本**；⑤ 修复件依赖的接口**全部仍成立**（`super.confine()` 可调、`ConfinedArgv.denialSignatures` 字段名未变、`STATIC_ENFORCEMENT['windows-acl']='partial'` gate 仍成立、默认导出仍是 provider 类）；⑥ `PLATFORM_CHAINS.win32=['windows-acl']` 单候选不变
  - ⚠️ ~~**附带的真矛盾（待老大定，不在本项范围）**~~ ✅ **该矛盾已解除（2026-09-17）**：原记"**3.7 的落点 home = 工程 `.dsh-home`，实测整体仍是 `0.1.2-rc.1`**"（`larry` / `sdk` 各 94/99 包 = 012；回退层 213/223 = 012；建于 09-09~09-10）⇒ 当时 3.7 的 end-to-end 宿主（client ＋ 工程 home）跑在 012 上。**工程 `.dsh-home/profiles/{larry,sdk}` 已由 Qoder 升 015**（与修前基线 diff 各仅 2 行版本号、composition 未动、两个 lockfile 的 `0.1.2-rc.1` 均 0 次；详见 `docs/local-env.md` §4.3.1 末段）⇒ **宿主与判定基准（主 `~/.dsh/profiles/sdk`，015）已同代**。⚠️ 但「**修复件仍不退役**」的结论**不变**（015 未自修）
  - 📚 详见 `docs/local-env.md` §4.3「015 复核（2026-09-16）」
- [x] ✅ **落盘人已定（老大 2026-09-14）**：先由 **Trae 复跑一次**把 `EPERM` 归因定性清楚，**他通道实测可写则由他落盘**（分配明细见「待派发」段）
- [x] ✅ **落点已定（老大 2026-09-14）**：写**工程 `.dsh-home/profiles/larry/cordis.patch.yml`**（追加）；**不落 `~/.dsh/`**；**`web` profile 不补建**
  - ⛔ **⚠️ 本条已被 2026-09-17 修订**：profile 由 `larry` **改 `sdk`**（同工程 home、同样"追加不是覆盖"）。原判据（真实宿主 = client 启动的 DSH ＋ client 显式指工程 home）**不变且仍有效** —— 变的只是"client 实际用哪个 profile"这一具体值
  - 判据：3.7 的 end-to-end **真实宿主是 client 启动的 DSH**，而 client **显式指工程 home**（`main.rs:291`）⇒ 落全局只能验"手工跑生效"，属**替身路径**；且"手工跑回落全局／client 读工程"正是 09-14 刚定要消灭的重叠环境
  - ⭐ **配套三件（缺一即"落点对了却没生效"）**：① `.dsh-home/.credentials.yaml` **须建**并填 `larry-dev`（`refs.DEEPSEEK_API_KEY`）—— ⚠️ **此处"须建"与另外两处口径冲突**（`client/src-tauri/src/main.rs:275-276` 称凭据**继承本进程 env**；`docs/production-env.md` §12.5 表标"**可选**"）⇒ **改判为待实测项 → 见 3.7.1 ③**（若 client 路径确走 env 注入，则"不带该文件也无 key"不成立）；② 手工复验**须显式注入 `DSH_HOME`**（模板见下）；③ 凡启动 DSH 处**一律显式注入、不靠默认回退**
  - 🔧 **手工复验命令模板**：`cd /d/Code/LarryAgent && DSH_HOME="$(pwd -W)/.dsh-home" node harness/scripts/dsh-prompt.mjs "…"`
    - ⚠️ **`pwd -W` 不是可选的**：Git Bash 的 **env 值不做路径转换**（转换只发生在 argv）⇒ `/d/Code/…` 原样给 Windows node，被 resolve 成 **`D:\d\Code\…`**（当前盘根多一层 `d\`）⇒ DSH **自己新建一个空 home** ⇒ **无 key 假绿、判据全绿**（**与 `cvm-probes` 钉错 home 同形态**）。三写法实测对照 → `docs/production-env.md` §12.7 附二
    - ⛔ **跑 harness 测试时禁止注入真实 home**：`tests/isolated-setup.ts` 强制覆盖为临时目录 + 正向白名单守卫；注入真实路径会触发 `sentinel-failfast` 判 FAIL
  - 🔍 **落盘人待定的实况（2026-09-14 WB 实测）**：Trae 报其通道写 `~/.dsh/profiles/*/cordis*.yml` 被拒 `EPERM` —— ⚠️ **该归因待复核**（09-12 曾出现同类"主体错位"：把 **DSH 自身沙箱**的 EPERM 记成 AI 工具沙箱）；**WB 通道实测可写**（`~/.dsh/profiles/sdk/` 试写成功）。⚠️ **三通道结论不可互推**，Trae 那条须他自己复跑定性
  - ⚠️ 落盘**是追加不是覆盖**：~~`.dsh-home/profiles/larry/cordis.patch.yml` 现有 477 B，**已含一条 `- id: hmr / disabled: false`**~~ ⇒ **2026-09-17 修订**：该面已退役，**落点文件换成 `sdk/cordis.patch.yml`（现为模板空态 `[]`，无 hmr 条目）** ⇒ **"追加"的要害改为"先删 `[]` 再写条目"**
    - ⭐ **追加的正确写法 = 把模板里的 `[]` 那行删掉、换成条目**；**不能**在 `[]` 之后再续 `- id: …`（🟢 2026-09-14 用真实解析器实测：`~/.dsh/profiles/node_modules/js-yaml@4.3.2` 下前者报 `end of the stream or a document separator is expected (2:1)`、后者 OK）。模板文件内容 = 4 行注释 + `[]`（217 B）；工程 `larry` 那份的 hmr 条目就是**已删 `[]`** 的实样
  - 📚 **参考件**：模板的 `dev/cordis.yml` 记了一条开发回路坑 —— **overlay 只加载 host 半边**，`dsh.client` 包级声明发现不了（要测 client 半边必须把包装进 profile）；另：`patch` 是**行级覆盖**非深合并（与本项“追加不是覆盖”互证）；病毒式参照 `WSL & Windows Interop` 整类（37 件，登记表 3.7 行）

##### DSH-3.7.4 · 本机 `s0-e2e` 装置缺陷（`cp -r` profile ⇒ pnpm 虚拟 store 失配） ✅ **已回报并复验（Trae 2026-09-20 交付 ／ WB 同日逐条回源复核：修复成立 ＋ 成因链成立 ＋ 判据未放宽，三项全可采信）**
- 🔎 **复验判定全文**原载交流区 `exchange/log-workbuddy.md`《DSH-3.7.4 ／ DSH-3.7.4-T · WB 复验判定》（**该段已随交流区清理，不可再查**；回溯 `git show 5a1763d:exchange/log-workbuddy.md`）。**本段以下的判据与边界仍是权威落点**。
- 📮 **派发稿**原载交流区 `exchange/log-trae.md`（**已随交流区清理**；回溯 `git show 5a1763d:exchange/log-trae.md`）。派发前 WB 已复核场地**零漂移**：两处 `.modules.yaml` 仍为**绝对** `virtualStoreDir` ／ `harness/.s0-evidence/` 仍**不存在** ／ 行号锚（`:20`/`:92`/`:238`/`:246`/`:327-377`）全对。
- 🗂 **证据登记（仓外）**：Trae `D:\Code\_trae-evidence\374\` ／ Claude `D:\Code\_claude-evidence\374t\` ／ 装置自产 `D:\Code\LarryAgent\.s0-evidence\`（14 件）。
- 🗂 **证据登记（仓外 · T·P）**：Claude `D:\Code\_claude-evidence\374t-p\`（**11 件**，含 CVM 侧原件回传）／ **WB 第三方复跑** `D:\Code\_wb-evidence\374t-p\`（README ＋ 两通道 `t1-results.json` ＋ icacls 原文）。
- ✅ **同业独立测试件 `DSH-3.7.4-T` 已交付并复验（Claude，2026-09-20）⇒ 见本段之后**（两段式 `T-1` ／ `T-2` **均已跑完**）。
- **要回答的一件事**：本机 `harness/tests/s0-e2e.test.ts` **为什么跑不起来**，以及**为什么同一装置在 CVM 是绿的**。
- **现象（可复现 ／ WB 2026-09-17）**：`installPlugin()`（`:92`；`:246` **无条件调用**）在 `cpSync`（`:238`）出的临时 home 副本 profile 上跑 `dsh plugin --profile sdk add …` ⇒ pnpm 报 `ERR_PNPM_UNEXPECTED_VIRTUAL_STORE`，**在解析依赖之前退出** ⇒ `base` ／ `wrong-key` ／ `no-session-dir` 三变体落红（装置自身负向锚正常，失败**只在插件激活层**）。
- ⭐ **真变量已钉住（WB 双侧实测 ＝ 本轮新证据）**：差异**不在机器、不在 pnpm 版本**（两侧 `packageManager` 同为 `pnpm@11.7.0`），而在 **`.modules.yaml` 里 `virtualStoreDir` 的「记录形态」**：
  | 侧 | 文件 | `nodeLinker` | `virtualStoreDir` |
  |---|---|---|---|
  | 本机 | `harness/node_modules/.modules.yaml` | `isolated` | **绝对** `D:\Code\LarryAgent\harness\node_modules\.pnpm` |
  | 本机 | `.dsh-home/profiles/sdk/node_modules/.modules.yaml` | `hoisted` | **绝对** `D:\Code\LarryAgent\.dsh-home\profiles\sdk\node_modules\.pnpm` |
  | CVM | `~/harness/node_modules/.modules.yaml` | `isolated` | **相对** `.pnpm` |
  | CVM | `~/.dsh/profiles/sdk` ／ `~/larry-dsh-home/profiles/sdk` 的 `.modules.yaml` | `hoisted` | **相对** `.pnpm` |
  ⇒ **相对值跟着副本走、仍自洽（CVM 绿）；绝对值仍指源处 ⇒ 失配（本机红）**。
- ✅ **已定性（2026-09-20，Trae 与 WB 各自独立取证）**：**pnpm 的平台分支** —— `writeModulesManifest` 内（`dist/pnpm.mjs:155114-155116`）`if (!isWindows()) { virtualStoreDir = path.relative(...) }` ⇒ **Windows 写绝对 ／ POSIX 写相对**；读侧 `:155060-155064` 相对值按 `join(modulesDir, …)` 还原（⇒ 跟着副本走、自洽）；两个 throw 在 `:187869`（`UnexpectedStoreError`）／`:187876`（`UnexpectedVirtualStoreDirError`）。**读侧独立验证**：本机三处 `.modules.yaml` 的 `virtualStoreDir` **全为绝对**。⚠️ 另一层是 **pnpm store 按卷回落**（家目录 store 与 `pkgRoot` 跨卷时落 `<盘根>\.pnpm-store\<ver>`）⇒ **换源即在 `.modules.yaml` 上暴出第二个字段差异**（Trae §1.3「自我推翻」的机制）。**机制全文 → `docs/local-env.md` §12.1 ／ §12.2**。
- **影响面（已收紧，勿沿用旧口径）**：全仓 `installPlugin` **只此一处定义**；`s0-resume.test.ts:269` 同样 `cpSync` 但**不跑 pnpm** ⇒ 不受影响；`harness/scripts/cvm-probes/*.sh` 的 `plugin add` 打**非副本** home ⇒ 不受影响。⇒ 准确说法 = 「**本机 `s0-e2e` 跑不起来**」。
- **修法候选（须实测择一，勿凭推理）**：① 复制后**清 `virtualStoreDir`**（或整删 `.modules.yaml` ＋ `.pnpm-workspace-state-v1.json`）让 pnpm 重建；② 改用 `pnpm install` 替代 `dsh plugin add` 建 profile；③ 让 pnpm 写**相对**值（与本机其它树对齐）。
- **判据双锚**：修后 `base` 须**绿**，**同时** `no-bundle` ／ `kill-client` 等变体**仍按其自身期望落位**（**逐件读源码定期望**，⛔ 不得按"组"给口径 —— 见 `dispatch-ai-task` 铁律 17）。⚠️ `harness/.s0-evidence/` **派发前不存在、现已随多轮复跑落盘**；默认证据目录 = `resolve(repoDir,'.s0-evidence')`（`run-s0-e2e.mjs:36`）⇒ ✅ **已答（2026-09-20）**：「本机是否曾完整跑过」= **是** —— Trae 两轮（`run4`／`run5`，真独立运行）＋ Claude 两轮（T-2 独立复跑）＋ WB 三方字段比对，**五变体判据字段三方一致、`verdictText` 逐字符相同**（唯一差异 = 非断言项 `④_bytesAtKill` 与临时目录名）；WB 另**独立复现了 `asis`（修复前）臂的失败签名**（`ERR_PNPM_UNEXPECTED_VIRTUAL_STORE`）。
- **执行人**：**Trae**（装置代码侧）
- **未闭合（转出）· 本块承接清单 —— ✅ 两条均已判定（2026-09-20）**（⚠️ 原仅记第 ① 项，第 ② 项只在 3.7.2 段写了"转 3.7.4"而本块未回填 ＝**双向同步缺口**，2026-09-20 补登）：
  - ① `no-session-dir` 在 Windows 上 `chmod 500` 是否真能令 ④ 变红 ⇒ ✅ **判定：不成立** —— `chmodSync(dir,0o500)` 在 Windows 落成 `0o444`（只翻"只读"属性、**对目录无效**），`writeFileSync`／`mkdirSync` **照常成功**（WB 独立复跑 T-1 臂 1 ＋ 正对照）。⇒ 装置已按平台分支改走 `icacls <dir> /deny <me>:(AD,WD)`（成立、可撤销、幂等）。⚠️ ⛔ **`fs.accessSync(W_OK)` 在 `0o444` 下照样通过 ⇒ 不可当判据**。**POSIX 侧未验**（见处置表 #5）。
  - ② **装置脆弱性（fail-safe 方向）**＝`pwsh` 受限路径下 `unpatched` 态被误判 FAIL（工具返回 `CannotCreateTypeConstrainedLanguage` ＋ `无法运行 node.exe：拒绝访问`，**GBK 乱码** ⇒ 既无 marker、也匹配不到普通失败词）—— 实测**并非偶发**（2026-09-17 全景：**6 次、严格成对**，WB 09-18 取证），由 3.7.2 段「未闭合 7」转入本块判定。⇒ ✅ **判定：不成立** —— WB 逐帧解出 DSH 会话日志的 `tool/result` **原始帧**：`read-only` 臂里 **`Error: EPERM …` 与 marker 一个没少**，约束只打掉 prelude 一行 ⇒ **不存在"假红"**；Trae 的 J6 自我订正**成立**。⚠️ 但「连 `node.exe` 也起不来」那一层**成因仍未定** ⇒ 已**延后**（转出，见本文件「延后（低优先 · 待触发）」段 #3）。
- **未闭合项处置（老大 2026-09-20 裁决 · 逐条）** —— 共 9 条 = Trae §9 五条（#2–#6）＋ WB 补记三条（#1、#7、#8）＋ **Claude 本轮新暴露一条（#9）**。**#1／#7 关闭，#3／#8 延后（已转出），#2／#4／#6／#9 已办，#5 已回报并复核**（跟踪点 = `exchange/log-claude.md` 的 `DSH-3.7.4-T·P`）⇒ ✅ **9 条全部落地、本块无悬空项 —— #1–#9 于 2026-09-20 闭环，#5 于 2026-09-21 回报并复核**。

  | # | 项 | 处置 |
  |---|---|---|
  | 1 | 英文触发的机制未定 | ⛔ **关闭收口** ⇒ 降为规则「语言／编码不得作伪造判据」（`docs/local-env.md` §12.6，含**就地作废**该文 §10.2 末条那条伪判据） |
  | 2 | pnpm 默认 store `D:\.pnpm-store\v11` 的来源 | ✅ **已查清** ⇒ **按卷回落**（hardlink 不能跨卷），**非配置项**（`store-dir` = `undefined`、DSH 包内 0 命中）→ `docs/local-env.md` §12.2 |
  | 3 | J6「连 `node.exe` 也起不来」那层成因 | ⏸ **延后** ⇒ 见「延后（低优先 · 待触发）」段（执行人 **Trae**） |
  | 4 | `runner` 默认源与测试默认源不一致 | ✅ **已统一到一个源** ⇒ `run-s0-e2e.mjs` 默认改 `<repo>/.dsh-home/profiles`（与 `tests/real-api.ts:251` **同源**）＋ 日志标明「来源：env／默认」＋ **源不存在即 `exit 2`**（⛔ 不回落 `~/.dsh`）。⚠️ **由 WB 改**（装置口径修正，+1908 B，**判据零改动**），三条路径**已自证** |
  | 5 | `no-session-dir` 的 **POSIX 分支**未复验 | ✅ **已回报并复核（2026-09-21）** —— 三问**全成立**：① `chmod 0o500` 在 Linux **非 root** 下真拦（`EACCES`／`errno -13`；ext4 与 tmpfs **两通道逐字段一致**，另含 `0o700` 正对照）；② 身份 `uid=1000` **非 root**（**另加 root 对照**把因果坐实：`mode@0o500` 三通道同为 `0o500`、唯一差异是 root 绕 DAC 后写成功）；③ 装置层 `no-session-dir` **真红**（两轮复现，判据字段逐字段一致）。**WB 复核＝独立取物证（非读其结论）**：CVM 现场核**装置三件 sha 逐位一致**、交付件**本机／CVM 双侧 sha 一致**、残留全清、**Windows 侧回归由 WB 现场独立复跑**（三方逐字段比对：70 个业务字段**仅 3 处差异，全为预期**：2 处 base64 内含临时目录名 ＋ 1 处即其自曝的措辞改动）。⚠️ **三处订正（均属表述／计数，非内容不实）**：① 证据件数 **13 → 11**（CVM 与本机双侧皆 11，**未漏回传**，纯计数错）；② 交付件在 **CVM 侧的文件名是 `s0-e2e-destructive-actions-posix.mjs`**（报告写 `.mjs`；CVM 的 `.mjs` 仍是 WB 落位旧版 `9b5e1668…`）—— 附带**正面**结论：**未覆盖落位参考件**（守住了"参考件只读"）；③ 交办项**落点应为 `docs/production-env.md`**（非 `test-env.md`，后者是 WSL 专题），且其「RemoveIPC」**归因未被复现**（WB 实测 `RemoveIPC=no` ＋ 探针跨会话存活 ⇒ 见 `docs/production-env.md` §6 第 9 条，两通道分歧并列留痕）。**验收基准限制（沿用）**：结论**取自 `917f45d` 版树** ⇒ ⛔ 不得当"当前版本"外推；WB 补证：本机新版 `:311` 的 POSIX 分支与该行**行为等价**（仍未在新版树上实跑）。**派发稿／回报 = `exchange/log-claude.md`**（本块已闭环，可按交流区规矩清理）。
  | 6 | `docs/` 承接未回填 | ✅ **已落** ⇒ `docs/local-env.md`：新增 **§12**（12.1–12.8；**12.7 = `TEMP`／`Sys` 语义**，2026-09-20 追加）＋ 就地订正 §8.7 第 4 条（"未实施" → 已实施）＋ 就地作废 §10.2 末条 |
  | 7 | `④_bytesAtKill` 正常区间未定 | ⛔ **关闭（降级）** ⇒ 它**本就不是断言项**（装置只取 `exit=0`）；3 采样 308／649／652 差到 2× ⇒ 降为"仅参考"。真判据化应换**离散判据**（kill 后进程必须消失），不标定字节区间 |
  | 8 | J6 未由 Claude 独立重放 | ✅ **已回报并复验（Claude 2026-10-08 交付 ／ WB 同日逐条回源复核）⇒ 判定成立、R1–R5 全绿** ⇒ 见本段之后〈DSH-3.7.4·J6 · 独立重放〉 |
  | 9 | **Claude 本轮新暴露**（不在 Trae §9 五条内，WB 补登）：`s0-e2e.test.ts` 读 `icacls` 时硬编码 `{ encoding: 'utf8' }` ⇒ **中文 Windows 下该行原文必然乱码入盘** | ✅ **已办（ⓑ，`b82ba4f`）** —— 按 ⓑ 只加注释（写明「中文 Windows 必乱码、⛔ 禁据此行判 ACL」）。原判不变：⛔ **不承载判据**（判据是 `exit=0` ＋ 其后断言，两侧全绿）；但会**干扰日后按该行读"ACL 是否真设上"的人**。归属 **Trae**（装置代码）；ⓐ（ACP 936 解码）**未采纳**，取 ⓑ。⚠️ 与 #5 同一处代码（`no-session-dir` 变体）⇒ **已落地**（`b82ba4f`）|

##### DSH-3.7.4·J6 · 独立重放（Claude 2026-10-08 交付 ／ WB 同日逐条回源复核）✅ **成立 —— R1–R5 全绿；「逐字相同」另经 WB 一条更强路径独立证实**

> **本节定位**：收口 3.7.4 未闭合 **#8** 的下游尾巴（J6 结论的**重复性维度**）。⚠️ J6 的**判据与边界仍以 `##### DSH-3.7.4` 段为权威落点**，本节只登记**重放实况 ＋ WB 复验结论**，⛔ 不复述判据。
- 📮 **派发稿 ＋ 回报**原载交流区 `exchange/log-claude.md`（**活日志，按交流区规矩会清**；回溯 `git log -p -- exchange/log-claude.md`）。**判定与结论以本节为准**。
- 🗂 **证据登记（仓外）**：Claude `D:\Code\_claude-evidence\374j6-replay\`（**17 件**）；J6 基线（只读参考、未动）`D:\Code\_trae-evidence\374\j6\`。
- **要回答的一件事**：J6 结论「read-only 臂里 `EPERM` 与 marker 都在 ⇒ **无假红**」在**独立重放**（从零重跑 DSH 会话）下**跨环境可复现**吗 —— 本块之前只做过「原始帧解码复核」，**未重跑会话**（重复性维度空白）。
- **装置与唯一变量**：`run-j6-dsh.mjs` 复制自 J6 原件、**恰好改 1 行**（`OUT` → 新证据目录，`diff -u` 全文在案）⇒ 唯一变量仍 = **`DSH_PERMISSION_MODE`**；臂名与 `PROMPT` **原样**。重放解析出的 `tool/call.arguments` = 派发稿指定命令**原样**。
- ✅ **R1–R5 全绿**：**R1** 两臂均真跑出会话（各 `[dsh-prompt] session=… events=18`，归属**只认自报 id**）；**R2** A 臂（`workspace-write`）`EPERM` ＋ workspace-write marker；**R3** ⭐ B 臂（`read-only`）`EPERM` ＋ **read-only marker 同时在** ⇒ 非假红；**R4** 越界文件 `<SBOX>/outside/denied.txt` 两臂**均未创建**；**R5**（参考项）B 臂 `CannotCreateTypeConstrainedLanguage` ×2、A 臂 0（与 J6 同）。
- ⭐ **WB 复验方式（回源取证，不采信交付声明）**：
  - **物证**：17 件在位；`device-diff` 唯一差异 = `OUT` 一行；`dump-toolresult.mjs` 副本与原件 **sha256 逐字相同**；J6 原件 **0 改动**（自跑检索式）。
  - **独立解码**：WB 自写 `splitFrames`（按 magic 切多帧 zstd）解两臂 session ⇒ 各 **9 frame ／ 22 事件 ／ `tool/result` ×1**；`sandbox/mode` = `workspace-write` ／ `read-only`（唯一变量确生效）、`permission/preset` 同、`approval/policy` = `ask`。
  - **三方逐字比对**（去 BOM ／ 去 CR）：重放 session 段 ≡ 重放 `raw.txt` 段 ≡ **J6 `raw.txt` 段**（两臂均 `True`）；A **25 行／975 字符**、B **39 行／1734 字符**，**三方一致**；全文件 87／87 行仅 2 行不同（即两处 `=====` 路径头）。
  - ⭐ **更强一条（WB 增量）**：**J6 原始 session 日志仍在**（`_trae-evidence/374/j6/dsh/sessionlog-*`）⇒ WB **绕过 `raw.txt` 中间层**，直接比对 **J6 session ↔ 重放 session** 的 `tool/result` 段 ⇒ **逐字相同**（两臂 `True`）。⇒ 「跨环境可复现」由"对**中间产物**相同"升级为"对**原始产物**相同"。
  - **Tier0**：WB 自扫 17 件，`sk-` ／ `Bearer` ／ `key|password|secret|token=` 形态 **0 命中**（脱敏脚本、不回显值）；装置确认为「只透传 `DEEPSEEK_API_KEY` env、不读不打印不落盘」。
  - **副作用**：工程 home 跑后窗口内 **0 写**；`harness/scripts/dsh-prompt.mjs` mtime 未变（2026-09-10）；越界文件 **0**。
- ⚠️ **未闭合（沿用，均不动作）**：① **R5 成因**（`CannotCreateTypeConstrainedLanguage` 为何只在 read-only 臂）属「`node.exe` 也起不来」那层 ⇒ **已延后、工位归 Trae**（即本条未闭合 **#3**）；② 可复现强度 = **n=1 次独立重放 ＋ J6 原轮共 2 次观测** ⇒ ⛔ 别读成统计稳定；③ 耗时 5s／6s（J6 为 6s／6s）**只记墙钟、不作判据**。
- ⚠️ **结论边界**：本轮**只证"可复现"**，⛔ **不判 J6 结论本身当否**；结论**取自当前树**，与 J6 基线（`917f45d` 版树）**并列留痕、不合并**。⚠️ 「唯一变量」是**装置层面**的断言（口径同校、未逐字节校 09-20 的 profile 状态）⇒ 但**产物层已由 session↔session 逐字相同坐实**，不受此影响。

##### DSH-3.7.4-T · 独立测试件（`s0-e2e` 装置修复的第三方验证） ✅ **已回报并复验（Claude 2026-09-20 交付 ／ WB 同日复核：`T-1` 独立复跑逐条一致 ＋ `T-2` 三方字段比对一致）**
- 📮 **派发稿**原载交流区 `exchange/log-claude.md`（**已随交流区清理**；回溯 `git show 5a1763d:exchange/log-claude.md`）。**判据与边界的权威落点 = 本文件**。
- **为什么要它**：3.7.4 是"修装置"，**修的人自证是盲区**（同 3.7.3-T 的定位：Trae 实现 ／ Claude 独立测试）。且装置里两条**破坏动作**的生效性**从未被判过** —— 它们**没真生效**会造**假红**（看着像"判据抓到了问题"，其实**被测对象根本没被动到**）。
- ✅ **`T-1`（已完成；起跑时不依赖修复、也不经过坏装置）**：
  - `T-1-a` · **`chmodSync(dir, 0o500)` 在 Windows 上是否真能让写失败**（装置 `s0-e2e.test.ts:249-254`，注释写"只读 ⇒ 落盘必失败"）—— 最小装置测语义 ＋ **正对照**（同目录 `0o700` 时写成功）；⛔ 禁用 `accessSync(W_OK)` 当判据（它只查属性位）。
  - `T-1-b` · **负 PID 杀进程组在 Windows 上的行为**（装置 `:200-208`）—— 是**可行**（真带上孙进程 dsh CLI）还是**抛错回落**（只杀直接子进程 ⇒ 孙进程继续写完 ⇒ `kill-client` 变体**假绿**）。核法 = 杀后探孙进程是否还活着。
  - 📎 **与 Trae 的 `J5` 分工**：`J5` 在**装置层**（跑变体看 `logPresent`）／ `T-1-a` 在**机制层**（最小装置测语义）⇒ **互补、非重复**。
- ✅ **`T-2`（已完成）**：五变体独立复跑（`base` ／ `no-bundle` ／ `wrong-key` ／ `no-session-dir` ／ `kill-client`），**逐件**核期望 ＋ 与 Trae 报告**逐条比对**（**不一致即报，不替它解释、不自行折中**）；**证据目录必须另指**（⛔ 不得覆盖 Trae 的证据）。
  - ⚠️ **五条退出码期望全是 `0`**（负向对照由测试**内部断言"该判据变红"**）—— 该口径 WB 已在 3.7.3-T 派稿里错过一次，本稿**已逐件写清**。
- **通道要求（本块尤其重要）**：`T-1-a` ／ `T-1-b` **至少两条通道各跑一次**，结论**分列在各通道上**；两条**不一致就并列留痕、不合并**，⛔ 不跨通道外推。
- **诚实边界** ⇒ ✅ **已满足（2026-09-20）**：`T-2` **已跑**（五变体独立复跑，两轮 5/5）⇒ 本块**可以**下「3.7.4 修复成立」的结论（WB 判定：**可采信**）。
- **执行人**：**Claude**（纯测试定位）；场地 = 本机。

##### DSH-3.7.5 · 旧代残留载体处置（`(b)` CVM 012 代参照 profile ／ `(c)` 工程共享层 241 条 junction） 📌 **立项（老大 2026-09-17 裁「两项单开」）· `(b)` 已裁「删」并已执行（含 `acp` 扩围 ／ `explicit` 分支退役）⇒ 已闭环 · `(c)` 待裁（仍在 `TODO.md`「待派发」段）**
> ⚠️ **本段是 `(b)` 的完成态快照**（判据 ／ 派发实况 ／ WB 复验 ／ 派发前重测前提）；**`(c)` 的待裁条与共享层结构性事实仍留在 `TODO.md`「待派发」段**（活条目），本段不复述 `(c)` 的处置状态。来源 = `DSH-3.7.3` 未闭合项 6。
> 📮 **派发稿 ＋ 回报 = `exchange/log-qoder.md`**（**已按交流区规矩清理，2026-09-22**；回溯 `git log -p -- exchange/log-qoder.md`）。**判据与边界的权威落点 = 本文件**。
- **要回答的一件事**：3.7.3 只清了**引用者**（依赖声明 ＋ lock），**被引用者（旧代本体）是否还有活着的载体**、要不要处置。
- ⭐ **`(c)` 已实质归位（WB 2026-09-17 实测，订正原登记）**：工程共享层 `.dsh-home/profiles/node_modules` 下 `@deepseek-ai/` **241 条 junction 逐条有效、悬空 0**（`st_reparse_tag = 0xa0000003`）；关键三件 `dsh-sandbox-local` ／ `dsh-sandbox-windows-acl` ／ `dsh-storage-domain` **均不直指某一支**，而是指向 `.pnpm/node_modules/@deepseek-ai/*` **汇总层**，该汇总层现只解析到**唯一存活**的 `0.1.5-rc.2`（实测分片 `@deepseek-ai+dsh-sandbox-lo_afd5a527…` 的 `package.json` = `0.1.5-rc.2`；旧支 `@deepseek-ai+dsh-sandbox-lo_fc402b20…` **已随 3.7.3 ① 消失**）⇒ **"镜像旧代"的实质已自动解除**。
  - ⚠️ **但暴露一条结构性事实（值得登记）**：该共享层**不是独立副本，是 `harness/node_modules/.pnpm` 的派生视图**（241 条 junction 目标全为 `harness/…` 的**绝对** junction）⇒ **harness 树一旦重装 ／ 换路径，这 241 条就有悬空风险**。⇒ 处置选项应从「清 241 条」改为「**要不要让它与 harness 树解耦**」，属架构选择、非清理动作。
- ✅ **`(b)` 已裁（老大 2026-09-18）＝ ③ 删** ｜原记待裁三选项：① **升 015**（对齐 3.0.4 的处置）；② **保留作负向对照器材**（`docs/production-env.md` 已将其降级为"有完整 profile、无凭据"的对照件）；③ **删**。
  - **处置对象**：**CVM** `/home/ubuntu/larry-dsh-home/profiles/sdk`（实测**仍整体 012 代**：`dsh-base` ／ `dsh-sdk-app` ／ `dsh-storage-sqlite` 三件全 `0.1.2-rc.1`）。
  - ⚠️ **边界（照 3.7.3 同类处置的既有先例）**：只删**该 profile 目录**；**`~/larry-dsh-home` 本身不动**（它的其余内容 —— `sessions` ／ `storages` ／ 其它 profile —— **不在本裁范围内**）。⛔ **删前须先核「该 profile 是否仍被引用」**（`docs/production-env.md` 已记 `~/larry-dsh-home` 降级为**负向对照器材、不是运行 home**；但 `harness/scripts/cvm-probes/*.sh` 历史上钉过该 home ⇒ **须实测确认无脚本仍把它当运行 home**，照抄旧登记会踩 3.0.3 那个坑）。
  - ⚠️ **附带的跨代隐患随删除一并消失**：其 deps 里 `@larryagent/plugin-storage-probe` 是 `link:/home/ubuntu/harness/packages/plugin-storage-probe`，而 CVM `~/harness` 已升 015 ⇒ **012 profile 挂着 015 侧的 link**（3.0.3 混代形态的同类）—— 删后该隐患**自动解除**，**无需再单独判**。
  - 📌 **已执行（2026-09-22）**（原记：老大 2026-09-18「先不派，今天休息」⇒ 派发稿未写）；按 3.7.3 同类先例走（**先重命名备份 → 核验 → 真删**，⛔ 禁用 `rm -rf`）⇒ ✅ **实际手法 = 同分区 `mv`**（→ `sdk.bak.20260922-0948`，`rc=0`；备份内三件仍 `0.1.2-rc.1`、备份体积与删前对同路径读数**逐字节相同**）。
- 📮 **派发实况（2026-09-22）**：**`(b)` 已派发并已回报**（**CVM ／ Qoder**）—— `(b)` 自述闭合（`sdk` 真删：同分区 `mv` 到 `sdk.bak.20260922-0948`，`rc=0`、全程无 `rm -rf`）；⚠️ **§2-P2 两条待裁同日由老大裁 (A) 并已执行**（① `profiles/acp` 一并删 → `acp.bak.20260922-1007`；② `explicit` 分支退役改脚本 → `ba3e42e`，双侧 sha256 一致 ／ 纯 LF）。
- **场地**：CVM（`(b)`）＋ 本机只读复核（`(c)`）｜ **执行人**：环境整理类，历史归口 **Qoder**（**老大 2026-09-22 定**；与 Trae 不撞工位）
- ✅ ⭐ **WB 复验判定（2026-09-22 · ssh(Bash) 通道 CVM 现场独立取证）＝ 判定成立 · 回报可采信**
  - **独立取物证（非读其结论）**：① `sdk` ／ `acp` 原路径 `test -e` **均为假** —— `profiles/` 现为 `acp.bak.20260922-1007` ／ `node_modules` ／ `sdk.bak.20260922-0948`；② 备份内版本**实读** = sdk 三件（`dsh-base` ／ `dsh-sdk-app` ／ `dsh-storage-sqlite`）＋ acp 两件（`dsh-base` ／ `dsh-acp-app`）**全 `0.1.2-rc.1`**；③ 备份体积 `du -sb --count-links` = **161469045** ／ **167075668**（与自述**逐字节相同** ⇒ 纯重命名、无拷贝损耗的形态与之相容）；④ `~/larry-dsh-home` 顶层四项均在，`sessions` ／ `storages` ／ `.anonymous-user-id` 的 `size` ＋ `mtime_epoch` **与自述逐项相同**；⑤ `find ~/.dsh -newermt 09:40(+08:00)` = **0** —— ⚠️ **锚比原稿的 09:48 更早 ⇒ 结论更强**（活 home 在**整个动作窗内**未被触碰）；⑥ 四根链接 **3582 ／ 悬空 26**；⑦ 共享层 **486 ／ 97 ／ 命中 012 分片 71**（WB 以 `readlink` 逐条匹配**独立复算**，与自述一致）；⑧ 证据包 **22 件**；⑨ `~/larry-data/larry.db` **57344 B ／ mtime `09-16 18:47` 未动**。
  - ⭐ **WB 加做一条比原判据更硬的判据**：遍历四根链接**逐条 `readlink`** ⇒ **无任何链接指向 `larry-dsh-home`** ⇒ **删除这两个 profile 在结构上不可能新增悬空**（该结论**不依赖"删前计数"**，绕开了对执行方单方读数的依赖）。现存 26 条悬空**全部落在 `~/harness/node_modules/.pnpm/node_modules/`**（React ／ Lexical ／ `node-addon-landlock-run` 等）⇒ 与本块动作无关。
  - **裁决② 双侧独立核**：本机 ／ CVM `cvm-step0.sh` **sha256 同为 `f2e15f35…`**（逐字节一致，本机侧取自 `ba3e42e`）、**CR 字节双侧 0**（纯 LF）；**WB 实跑 `explicit` ⇒ `EXIT=3`** ＋ stderr 三行退役说明 ＋ **`/tmp/step0.*` 均不存在** ⇒ **拒绝发生在任何探针动作之前**；脚本内注释已写明「⛔ 不得删掉本分支 —— 会 fallthrough 到 `unset DSH_HOME`、**静默在真实库 `~/.dsh` 上跑探针**」。
  - **诚实边界（本复验结论的适用面）**：① **J6「全程无 `rm -rf`」的手法取自执行方自述** —— 现场证据（原路径消失 ＋ 备份存在 ＋ `du` 逐字节相同 ＋ 备份目录 mtime = 动作时刻）与之**相容**，但**不可独立证否**；② **J7 到期日读不到** ⇒ 按登记 `2026-10-09`（WB 通道同样读不到）；③ **"删前"读数取自其证据包（非独立）** —— 但已由上面那条更硬的结论**绕开**。
  - **对其自曝的核**：§3-2 自曝「首轮用 `find -L` 计数等价于重复计悬空数（97）、正确应为 71」**成立**（WB 独立得 71）；§3-3「P2② 无害试跑**不可做**」的理由链（跨代组合可能触发 profile 层 heal 而**写盘到待备份的那棵**、污染 J2 物证）**成立**，且裁决② 落地后已用退役脚本实跑补上确定性结论；§3-1 ／ §3-5 ／ 新增自曝（`$"\r"` 是 gettext 引用**不是 CR**）三条，WB 均**无异议**（CR 侧已独立复核为 0）。
  - ⚠️ **一句话**：`(b)` 本块**可判闭环**；但 ⛔ **不得据此声称「CVM 上 012 代残留已清干净」** —— 共享层 486 ／ 97 ／ 71 **仍在**（原判据 J5② 的诚实边界，复验同样守）。
- ⭐ **派发前重测前提（WB 2026-09-22 · ssh(Bash) 通道实测）⇒ 3 条新事实 ／ 缺口**：
  1. ✅ **旧登记成立**的：处置对象仍存在 ／ 三件仍全 `0.1.2-rc.1` ／ CVM `~/harness` 已升 `0.1.5-rc.2`（`.pnpm` 内 012 分片**已不存在**）／ 跨代 `link:` 仍在。
  2. ⚠️ **新缺口 ①（范围）**：同 home 的 **`profiles/acp` 也是 012 代**（`dsh-base` ／ `dsh-acp-app` = `0.1.2-rc.1`，**159 MB**）—— 原登记未列为处置对象 ⇒ **`(b)` 是否扩围 = 待老大裁**（WB 倾向一并删）⇒ ✅ **同日已裁 (A)：一并删，当日执行完毕**（→ `acp.bak.20260922-1007`，`rc=0`）。
  3. ⚠️ **新缺口 ②（"无脚本仍引用"不成立）**：`harness/scripts/cvm-probes/` **6 处**命中该 home —— 5 处注释 ＋ **1 处活赋值**（`cvm-step0.sh:13` 的 `explicit` 分支，自述定位 =「仅作负向对照器材」）；**且该分支实测已失效**（该 home 的 CLI 入口 `@deepseek-ai/dsh` 链接**已悬空**）⇒ 「负向对照器材」这一定位在删除**之前**就已不成立。**脚本要不要跟着改 = 待老大裁**。⇒ ✅ **同日已裁 (A)：删 profile ＋ 改脚本** —— 落地为「**显式拒绝 ＋ `exit 3`**」（⚠️ **不是移除分支**：移除后会 fallthrough 到 `unset DSH_HOME`、**静默在真实库 `~/.dsh` 上跑探针**），本机 ／ CVM 双侧 sha256 一致 ／ 纯 LF（`ba3e42e`）。
  4. ⚠️ **新缺口 ③（同族载体）**：该 home 的 `profiles/node_modules` 共享层 **486 条链接 ／ 97 条悬空**（其中 **71 条**指向已消失的 `@deepseek-ai+dsh@0.1.2-rc.1` 分片）—— 原登记只核了**本机**的 241 条（悬空 0），**CVM 侧从未核过**。
  5. 📌 **体积（统一口径 `du -sb --count-links`）**：`~/larry-dsh-home` 总 **313 MB**（`sdk` **153** ／ `acp` **159** ／ 共享层 **40 KB**）；该机余量 `39 GB ／ 50 GB` ⇒ **删除价值不在省空间**，在消除旧代载体的误用风险。

#### DSH-3.8 · 已完成切片（3.8.1 ／ 3.8.2）

> **阶段身份**：DSH-3.8（A 段自定协议设计）下属两个已完成切片——3.8.1 driver 成型、3.8.2 装置缺陷修复。
> **冷快照声明**：本段由 `TODO.md`「DSH-3.8」段迁入（2026-12-05），正文逐字保留当时的完成态与复验记录；⛔ 不再更新。
> **坐标系**：无指向本文件的 `:N` 引用；正文内的提交号、路径与读数均按当时快照读。
> **来源与边界**：迁出来源 = 2026-12-05 整理前的 `TODO.md`；3.8 本体（双向中继实现、参考件、M1–M4 等）仍留在 `TODO.md`「DSH-3.8」段，⛔ 未决项不载于本段。

**已完成切片（已闭环，勿当待办）**

- [x] ✅ 📤 **`DSH-3.8.1 · driver 成型`（2026-09-22 派发 ⇒ 已回报 · WB 复核成立）**（承接人 **Trae** ／ 场地 本机 Windows）。派发稿 ＋ 回报原文已清理（2026-09-22；回溯走 git 史）。状态「待复核」→「复核成立」（终跑 `run9` **PASS 22／FAIL 0／OBS 10／未验 0**；⚠️ 含一次返工 —— 首版漏三条判据的**字面要求**，经老大追问后补齐）。**派发前已重测前提**（8 条：**2 条推翻旧登记** —— `--patch` 通道实测验有 ／ **gateway 装配层结论翻转**；**1 条前提缺口** —— `DEEPSEEK_API_KEY` 当时不存在）。✅ **该缺口已闭合（老大 2026-09-22 确认「Key给他了」）** ⇒ J2 ／ J4 可走稿内 (a) 分支真跑。⛔ **复验时仍须回源核其回报是否真走 key 路径**（"跑过"是声明、不是证据）。**本切片内容** = 把 3.3-b 的一次性装置对端改造成产品级 driver（按 C13 形态起 ／ 常驻 ／ 事件与反向请求交给上层）—— ⭐ **核心增量 = 「能自己退出」**（3.3-b 骨架此项不合格：靠 `child.kill()` ＋ `process.exit(0)` 收尾）。⛔ **本块边界**：只交 driver；**不覆盖**端到端审批闭环（属 M2）
  - ✅ **WB 复核成立（2026-09-22）** ⇒ 详情原文已清理（2026-09-22；回溯走 git 史）。**独立复跑**（Bash 通道 ／ system node `v24.14.1`，同版本异通道）⇒ `PASS 18／FAIL 0／OBS 7／未验 1`、`EXIT=0` 自行结束 ⇒ ⭐ **核心增量「能自己退出」独立复现**；WB 加做两条（**Node 语义实证**：不调 `process.exit` 出 `beforeExit`、调了不出 ⇒ J3-b 基石成立 ＋ 把「骨架无 beforeExit」从推断升为实证 ／ **无 dsh 孤儿进程**）。⛔ **真 dsh 段（J4-real ／ J5-b）未复跑**（凭据最小接触）⇒ 判「物证多源交叉可采信、未独立复跑」。⚠️ **两处装置缺陷待修**：① **`J3-c` 的 `forced`／`killCalled` 恒真、无判别力**（宿主 `forceAfterMs: 0` ⇒ 源码该分支不可达；J3 的判别力实际来自 J3-a ／ J3-b ／ J3-d）；② **两处硬编码文本与环境脱钩**（`preflight.channel` 写死 `PowerShell/system`、`J2-b` detail 写死「本轮跑在有 key 的环境下」⇒ 异环境跑会**自相矛盾**）。ℹ️ 旧登记「≈330 MB ／ 4.35 万文件」**已过期**（实测源 profile `157.2 MB`；WB 已**排除**「统计对象不同」假说 —— 3.3-b 与本块 `cpSync` 源逐字相同）。
- [x] ✅ 📤 **`DSH-3.8.2 · 3.8.1 装置缺陷修复`（2026-09-22 完成 · WB 复核成立）**（承接人 **Trae** ／ 场地 本机 Windows）。派发稿原文已清理（2026-09-22；回溯走 git 史）。**内容** = 修上述两处装置缺陷：① `J3-c` 恒真 ⇒ 修成**双向可翻转**（加反向对照：桩 `S381_STUB_IGNORE_SHUTDOWN=1` ＋ 宿主 `--forceAfterMs` ⇒ 期望 `forced`／`killCalled` ＝ `true`）；② 两处硬编码文本 ⇒ 按实测环境**条件生成**（`preflight.channel` ／ `J2-b` detail）。⛔ **本块只改装置、不重判 3.8.1 的结论**（`run7`／`run9` 为冻结物证，新跑一律落新 run 目录）。 ⇒ ✅ **已回报 · WB 复核成立（2026-09-22）**（A1／A2／A3／B1／B2 全条成立；**WB 换通道（node `v22.22.2`）独立复跑复现 A1** ⇒ 跨运行时亦成立）

#### DSH-3.9 · 阶段收口 ✅ **已归档（2026-10-18）—— DSH-3 整段闭环**（⚠️ 3.8 依延后令不在内）

> **来源**：2026-10-18「DSH-3.9 收口 ＋ DSH-3 整段闭环」后由 Qoder 整理落档（WB 转办：`archive/` 完成态快照 ＋ `docs/dsh/dsh-migration.md` 阶段状态同步）。
> ⚠️ **本段性质 ＝ 完成态快照（整理稿），不是逐字迁出** —— 与 3.0～3.7 各段（正文零改动迁出）不同：归档时 `TODO.md`「DSH-3.9 · 阶段收口」原段**仍在其位**，且段内含 **1 个未勾选项**（「退出条件勾对 ＋ 上游漂移复核 ＋ 阶段归档」；程序化核实＝该段 21 行、**未勾选 1 ／ 已勾选 5**）⇒ 按纪律「只搬块内**未勾选项 = 0** 的块」⛔ 当时不可整段搬出。**本段承接其全部实质结论** ⇒ 原段压缩后**以本段为准**。
> ⚠️ **坐标系说明**：本段内 `` `:N` `` 形式的裸引用 = **归档时 `TODO.md` 的行号**（⛔ 非本文件行号）；「本区」= `TODO.md`「DSH 迁移」区。指向代码／装置／其他文档的引用（如 `bridge.mjs:58`、`docs/production-env.md` §13）不受影响。
> ⛔ **两样刻意不载**（老大／WB 明令）：① **上游版本漂移情报** —— 老大 2026-10-18 17:26 明示「版本漂移我一直在研究，你不必再管」⇒ 转**老大自研线**；本段只记其**处置**（不再是 DSH-3 闭环的阻塞条件、锚点维持 `0.1.5-rc.2` 不动），⛔ **不记任何版本号／发布标签／上游包内容情报**。② **3.8 A 段协议内容** —— 已整体延后至 **DSH-5 形态适配前**（老大 2026-10-18 裁）⇒ 见 `TODO.md`「DSH-3.8」段延后令 ＋ `docs/dsh/dsh-38-a-protocol-design.md`，本段不载。
> ⚠️ **编号 ≠ 时序（归档区排列说明）**：本段编号在 3.8 之后，而 **3.8 未归档**（延后、仍属活块）⇒ 归档区里 `DSH-3.7.5` 之后直接接本段，**不是缺号**。DSH-3 各子阶段的**闭环时间序**（3.7 族于 09-17～10-08 拆散穿插先做、3.6 最晚 10-18、本段收口 10-18）见「DSH-3.6」段头同主题注记。
> ⚠️ **未决项不载于本段**（归档区不追现态，现况一律以 `TODO.md` 为准）⇒ 逐条去向见末节〈转出与落点〉。**归档时曾标 🔴「转出待落位」三条，同夜全部处置完毕**：① 的**产品层口径** ⇒ WB 先移出待压段（`50a8ca1`、挂〈DSH-5〉段待办）、老大裁落点「作用域合理」、Qoder 落 `docs/product-positioning.md` **§2.3.3**；③ 的**判决登记** ⇒ 老大裁落点、Qoder 落 `docs/local-env.md` **§12.9**；③ 的**「修法」** ⇒ 回源核 `J-c` 判决书后**订正为「原表述已过期、非待修 bug」**（见〈转出与落点〉第 7 行）。⇒ **压缩阻塞已解除**（判据式见段末）。

**收口四项**（`TODO.md` 原编号 113／114／115／116 ＝ 归档时 `:108`／`:109`／`:110`／`:114`）

- [x] ✅ **CVM 产出回传核对表**（113 · WB 2026-10-18 执行）—— CVM 侧**只读枚举 216 个文件**逐个 `sha256sum`，与本机三个证据目录（`_trae-cvm-evidence`／`_claude-cvm-evidence`／`_claude-evidence`）**按内容**比对（⛔ 不按路径——两侧目录结构不同）⇒ **补回 39 件**（包 `cvm-produce-20261018.tgz`，119,239 B，sha256 `8c5f861b…a80a8`），回传后 **216／216 全匹配、缺失 0**，解包文件数 **39** 与缺口数一一对应；`~/larry-data/larry.db`（该机独有的证据原件）已落 `D:\Code\_cvm-inv\`。⇒ ⭐ **核对表全文（9 行处置表 ＋ 校验值 ＋ 闭环验证 ＋ 边界三条）的权威落点 = `docs/production-env.md` §13**（Qoder `938f7ef` 于 2026-10-18 18:05 并入；原交流区专题稿 `exchange/cvm-produce-checklist.md` 已并入该节并**退役删除**，回溯 `git log -p -- exchange/cvm-produce-checklist.md`）。⚠️ **两处事实订正（以 §13 为权威，⛔ 勿再引旧读数）**：① `larry.db` 实为 **56 KB／57,344 B**（mtime `2026-09-16 18:47`），**非「36 KB」**（那是更早时点读数、09-16 后未更新）；② 机上**无 ChromaDB 持久数据**，只有 `~/.cache/chroma/onnx_models/all-MiniLM-L6-v2`（2.4 MB **模型权重缓存**）⇒ 该项应记「**无需回传**」（可重建、非唯一副本），⛔ **不是「遗漏未回传」**。⭐ **时限压力已解除**：CVM 已续费一年（200 元）⇒ **到期 2027-10-09 21:08:53**；纪律不变（**产出不得是唯一副本**）。⚠️ §13 自记的边界：本表**只证「文件都在」、⛔ 不证「内容正确」**（内容层判定在各切片复验节），且 ⛔ **不构成「可退机」判据**。
- [x] ✅ **退出信号【主观】· 老大本人对 DSH 调试体验的可接受度确认**（114）—— **2026-10-18 17:05 老大当面确认 go**：「按照当前的目标，应该是 OK 了」；依据 = 3.9.1 体验台多轮实测（缓存命中 ~95% ／上下文缩减明显／召回与时间戳正确／审批链正常）。⚠️ **限定（⛔ 勿记成「已解决」）**：这**不是「框架完全透明」的背书** —— alpha 框架 ＋ Cordis 插件总线内部状态不透明 ＋ 跨进程 source map 的**定位难度问题依然存在**，原顾虑未消除、只是**当前目标下可接受** ⇒ 转入 **DSH-5 形态适配／后续定位工具化**时复核。
- [x] ✅ **退出条件勾对（核心链路达 P4 等价）**（115 前段 · WB 2026-10-18）—— S0–S4 五步逐条对照「步／叠加／验收／勾对子项」表（`docs/dsh/dsh-migration.md` §3.6）：S0 消息往返＋落盘＋回读／S1 审批两路／S2 compaction 摘要注入＋近文保留／S3 沙箱三档／S4 记忆双写＋跨会话召回，**均已交付并逐项复验成立**（复验节 = 同稿 §3.1–§3.6 ＋ 本文件各段）。⭐ **顺带澄清一处疑似矛盾**：3.9.1-b 复验发现「compaction 阈值 `0.8 × 1M = 800k` 恒不触发」，**⛔ 不推翻 S2** —— S2 当时已弃「灌 200+ 轮」（`contextWindow` 实测 1M、"200+" 来源不明），改用**注入大段填充文本、1 轮逼出 overflow** 验「触发时摘要注入＋近文保留」⇒ **S2 判据成立**；「恒不触发」是**日常策略空白**（长会话无自动压缩兜底），非判据失效 ⇒ 已登记 `TODO.md`〈延后（低优先 · 待触发）〉段。
- ⏸ **上游漂移复核**（115 中段）—— **老大自研、WB 不介入**（老大 2026-10-18 17:26 明示）⇒ **不再是 DSH-3 闭环的阻塞条件**，锚点维持 `0.1.5-rc.2` 不动。⛔ 情报名单不载于本段（见段头）。
- [x] ✅ **DSH-3.9.1 · DSH 调试体验台**（116 · 老大 2026-10-18 立项 · 退出信号①的器材）—— 判据 **J1–J6 全过并复验成立**（Trae 交付 `ae33325`：**B 主案**〔临时 home ＋ 审批三插件 junction ＋ memory 持久库 `.dsh-home/larry-memory.db`〕；WB 复验坐实：审批两臂帧链＋文件级因果／6 帧召回＋nonce／起台自报／`tasklist` 无孤儿；**Tier 0 零命中**）。✅ **退出信号① 已落定 ⇒ 本块闭环**；老大此轮实测体感 = 上下文缩减明显、缓存命中正常、时间戳正确、可继续用。台子入口 `node harness/scripts/dsh-console/bridge.mjs` → `http://127.0.0.1:8791/`（验收对照＋已知边界见 `harness/scripts/dsh-console/README.md`）。⏸ **归宿已执行**：退出信号①落定后**降级为「器材」**、并入 3.8 延后清单（登记 = `TODO.md`「DSH-3.8」段末 ＋「待派发」段的 3.8 终验收条）；⛔ **临时台定位不变**：不按产品形态设计、禁框架禁构建链，⛔ 别当 M1 起点或产品雏形。

**3.9.1 的两轮返工（同属本段完成态）**

- [x] ✅ **3.9.1-a · 实测反馈返工**（①②③ 已闭环／⑤ 仍挂老大）—— Trae 返工四项（`97c1477`）＋ **WB 复验判定成立**（J-a–J-d 全过，物证＋源码双查）：① 默认 cwd = `D:\Temp\DSH-Dev-Temp`（帧原文逐字，**源码根暴露面消除**）② 时间戳本地化（`localIso()` 替代 `toISOString()`，delta=61ms）③ **判决 = 仓库根目录 ACL 特例**（上游 `dsh-sandbox-windows-acl` 的 `SetNamedSecurityInfoW/grantWrite` 在仓库根被拒；**唯一变量 = cwd**；换区即修复，⛔ **根因未深挖、非代码缺陷**）④ J5 审批两臂在新配置下仍成立。⚠️ **遗留认知**：仓库根为何 ACL 授权失败未深挖 ⇒ **套壳选 cwd 时须避开此类目录**（已转 Qoder 登记 ⇒ ✅ **已登记 `docs/local-env.md` §12.9**，老大 2026-10-18 裁落点、同日执行；见〈转出与落点〉第 5 行）。⑤ 两疑点分流：**(a) 双注入面**已由 3.9.1-b 的 **D 项**承接执行（关一个面 ＋ 召回回归 J-k）；**(b) 全表含本会话（无 session 过滤）仍挂老大**（向量召回接入后联动裁 ⇒ 落点 = `TODO.md`「DSH-4 · 向量召回归档」条）。
- [x] ✅ **3.9.1-b · 缓存前缀修复 ＋ 召回块时间戳收口**（原 b／c 合单 · 老大 2026-10-18 拍板）—— **已交付并通过 WB 复验**（Trae `55ae302` ＋ 老大指令反转 `a010f1e`；WB 判定**成立 · 带订正 1／增量 3**）。⚠️ **原载交流区的派发稿已随清理不可查**（回溯 `git log -p -- exchange/log-trae.md`），而 `TODO.md` 原条目自称「**权威落点 = 本条目**」⇒ **归档后该身份由本段承接**；产品层口径另见 `docs/product-positioning.md` §1.2（取向三条 ＋ 实测回填）。
  - **根因**：召回块带 `created_at` 时间戳（`plugin-s4-memory/src/index.ts:102` DEFAULT `datetime('now')` **恒 UTC** ＋ `:203` 直写进 system prompt **第 4 行**）⇒ **新记忆写入即前缀变动、第 4 行往后缓存必 miss**；而 DeepSeek V4-Flash **缓存命中输入价 = 未命中的 1/30**（低谷 $0.05 vs $1.5／百万；工作日 9-12／14-18 双价、周末全低谷）⇒ **ROI 第一是「让前缀命中缓存」而非「减少上下文」**（后者伤体验、前者免费）。
  - **诊断四源**（`391a/run` wireLog）：① 缓存必 miss（上述）② 消息历史线性累积 ③ 工具结果滞留（整本 read 俄乌简报）④ `reasoningEffort=high` 输出侧计费；另：系统提示词 ≈ **3,400 token** 固定开销（框架＋**25 个工具说明**＋召回块）、召回块**双面注入**（`injectSection`＋`injectContext` 均 true）、**无 usage 计量帧** ⇒ 消耗黑盒。
  - **任务面**：**A 缓存前缀修复**（A-① 召回块时间戳〔⛔ 原「移除 `created_at`」方案经老大 10-18「时间戳后面有用」**反转作废**，终态 = **保留时间戳、整块移出前缀**〕｜A-② 移出稳定前缀区、前 1k token byte-identical｜A-③ 前 1k token volatile 全审计｜A-④ 存量 DB `+8h` 修正〔带备份＋抽样核对，理由 = 数据层正确性〕｜A-⑤ 第三时间源清查）＋ **B** usage 计量透传核查＋面板显示 ＋ **C** compaction 生效性核查（只查不改）＋ **D** 双面注入去重（与 A-② 同改动面 ⇒ 一次改）。
  - **判据**：J-e～J-k，其中 **J-e 已反转为 J-e′** =「召回块含**本地时刻**时间戳，且该块位于 **user 侧尾部帧**、⛔ 不进 system prompt 前缀」（沿革三转：本地时刻 → 一度重定义为「召回块内不含时间戳」→ 老大令再反转；证据 = 事件流 `seq=7` 无召回／`seq=9` 有召回 ＋ `usage.cacheRead 7296→7680`）。
  - **边界（⛔ 不在本单）**：`reasoningEffort`／工具集裁剪（留老大拍）｜召回语义（DSH-4 域）｜compaction 策略｜**全局上下文重排／排序分析**（老大 2026-10-18 定：前部稳定是**相对**命题——尾部内容同样影响命中与切点，整体重排属**迁移完成后的长期优化** ⇒ 落 `docs/product-positioning.md` §1.2 取向 3（产品层自持口径）＋ `TODO.md`〈延后〉段；老大亲记的长期项另在 `HUMAN_NOTE.md`〔**体系外收纳区、⛔ 不作口径依据**，此处只留字面供 grep〕；本单只做点状 volatile 消除）。**未派发备选**（留老大拍）：`reasoningEffort` high→medium（output 预计省 30-60%，需体感回归）｜工具集 25→核心（省 ~1-2k token／轮，影响能力面）｜分层 token 预算·工具结果 offload·sub-agent 隔离。
  - **复验遗留三条 ⇒ 已全部处置**：① 🔴 **DB `id 51` UTC 脏行** —— ✅ **已闭环**（Trae `5b9231a`；WB 复验：主库／备份逐 id diff **仅该行变化**、全表严格单调 **0 违例**）；② 🟡 **compaction 事实上恒不触发**（阈值 800k vs 实测峰值 8,328 ⇒ 上下文无兜底）；③ 🟡 **召回快照是否逐轮累积「存疑未判」**（事件流每轮新增 recall 帧、理论每轮 +~550 token，但 usage 第 2 轮总增量仅 394 ⇒ 数字对不上；卡点 = wire 层无完整 `messages`）⇒ **②③ 已移出本段**、登记 `TODO.md`〈延后（低优先 · 待触发）〉段（老大 2026-10-18 定 = **深度优化项**、迁移完成后再做）。
  - ⭐ **两条操作纪律（可复发 · 永久有效）⇒ 权威落点 = `docs/local-env.md` §13**（本段只留指针）：① **换插件／升插件后必须重启台子** —— 未重启的旧实例仍按旧代码写入，**升级窗口内的写入必脏**（DB `id 51` 即此成因，⛔ 非一次性事故）；再现同类脏行 → 先备份、按 id 定点 `+8h`、再跑全表「时间倒退」单调性复检。② **时间类缺陷须按「时间源」穷举排查**（序列化层／DB 默认值／框架帧内字段）—— 3.9.1-a 只修了序列化层、漏了 DB 默认值 `datetime('now')`，才派生本单。
  - **老大现场五项（2026-10-18 夜纠正后订正，⛔ 勿再混谈）**：
    - **① cwd = 产品决策要变（非配置错误）**：`bridge.mjs:58` 默认 `--cwd REPO` 是**有意设计**（仓库根即 AI 工作空间，老大测试时区内操作合法、创建直接成功），但 system prompt 注入「Your working directory is D:\Code\LarryAgent」**暴露源码根**（老大见路径判危险）⇒ 已建 `D:\Temp\DSH-Dev-Temp` 作替代。**修法** = 默认 cwd 改安全区（**产品层**：部署形态 cwd 应为用户授权工作区）。⚠️ **装置侧已落地**（`bridge.mjs:59` 缺省 cwd = `D:\Temp\DSH-Dev-Temp`，`:58` 注「⛔ 不暴露仓库根」）；**产品层口径**同夜已落 `docs/product-positioning.md` **§2.3.3**（老大裁落点）⇒ 见〈转出与落点〉第 6 行（✅ 已落位、双载体）。
    - **② 时间戳 UTC 错位（实锤、我们的代码）**：wireLog `t=2026-10-17T19:54:59` = 本地 10-18 03:54 ⇒ 差 8h；根因 = `new Date().toISOString()` 序列化（ISO 恒 UTC）落在 `bridge.mjs:69/:299` ＋ `dsh-driver` lib/src 五六处；⛔ **与 DeepSeek 服务器无关**（老大判断正确——事件帧内 `time` 为 epoch 中性值，纯粹显示／落盘层问题）。**修法** = 落盘＋页面显示统一转本地时区 ⇒ ✅ 已随 3.9.1-a ② 闭环。
    - **③ shell 调不动 = 独立技术 bug（沙箱 ACL 自授权失败）**：wireLog 实证 —— pwsh 工具起外部 PowerShell 子进程，DSH 沙箱放行前对它做 Windows ACL 自授权 `SetNamedSecurityInfoW → grantWrite(cwd)`，在 `D:\Code\LarryAgent` 上 **ACCESS_DENIED（Win32 5）** ⇒ shell 进程起不来（seq 25／48 同错，且 seq 47 只读的 `Test-Path` 对比也挂 ⇒ **与命令内容无关**）；沙箱内属**信任区、不走用户授权流程** ⇒ 无弹窗、**静默 fail-closed**（`approvals.jsonl` 零授权帧）；非 shell 工具（create_file／glob／read／grep）在 Node 进程内执行、不过此 ACL ⇒ 创建／列举全正常。**与老大现场逐条吻合**（区内创建成功／区外弹窗授权／区内删除静默失败／区外拒绝后失败／模型自述「shell 直接调不动」）。⭐ **关键推论：换 cwd 不保证修好 ③** —— ACL 授权对象会变成新 cwd，能否通过要实测 ⇒ **①③ 解耦**。**③ 修法**（`TODO.md` 原记）= Trae 复现（cwd 下最小 pwsh 调用）→ 定位 `SetNamedSecurityInfoW` 调用方（上游 `dsh-sandbox-windows-acl` vs 我方 `plugin-sandbox-dialect`〔已挂 `.dsh-home` 持久 profile〕）→ 修。⚠️ **归档后订正（回源核 `J-c` 判决书所得）**：该修法**已执行完毕** —— 复现（旧／新两配置对照、帧原文双取）与定位（上游包／我方源码 **0** 命中）均在 `J-c` 内完成，**判决 = 非代码缺陷 ⇒ 无可修**，⛔ 勿再当活待办派发（详见〈转出与落点〉第 7 行）。**产品层启示**：信任区操作静默 fail 无提示（fail-closed 但体感「莫名其妙」）值得记产品域 ⇒ ✅ 已记 `docs/local-env.md` §12.9 边界条。
    - **④ 同会话 8 轮 = 机制确认、非 bug**：memories 只记 `user/message`（`plugin-s4-memory/src/index.ts:177` 类型过滤）⇒ 召回条全是用户的话；`recallLimit=8`；刷新页面**不重启 bridge 进程** ⇒ sessionId 不变 ⇒ runtime 消息历史保持（老大已自查 JSON 分辨过）。
    - **⑤ 跨会话「像同一会话继续」= 召回双注入面设计疑点**：机制链 = `SELECT … ORDER BY id DESC LIMIT 8` **无 session 过滤（全表含本会话）** ＋ `systemPrompt.context` 面以 **synthetic user/message 帧**把 8 条历史注入消息流。**(a) 双注入面同文本注入两次**（section 进 system/message ＋ context 进 user snapshot）—— 重复且费 token ⇒ ✅ 已由本单 **D 项**承接；**(b) 全表含本会话** —— 本会话消息被真实流＋召回双重计入（参考件 `recallSync` 形状是 `session_id !=`，只召回别会话）⇒ **仍挂老大**；改动触及 3.6 已闭环代码 ⇒ **需判据修订流程、⛔ 不随手改**。

**〈转出与落点〉（本段未闭合下游尾巴的逐条去向 · 归档时逐条核）**

| # | 项 | 落点 | 归档时状态 |
|---|---|---|---|
| 1 | 退出信号①的「框架不透明／source map 定位难」顾虑 | DSH-5 形态适配／后续定位工具化时复核 | ⏸ 转复核（⛔ 勿记成「已解决」） |
| 2 | compaction 恒不触发（策略空白）＋ 召回快照累积存疑 | `TODO.md`〈延后（低优先 · 待触发）〉段「上下文／token 深度优化」条 | ✅ 已落位 |
| 3 | 全局上下文排序分析（长期项） | `docs/product-positioning.md` §1.2 取向 3（产品层自持口径）＋ 同上〈延后〉段 | ✅ 已落位（两处并存系**已知事实**，登记见该档 §4 变更记录同日第七笔） |
| 4 | ⑤(b) 记忆无 session 过滤／记忆归属模型 | `TODO.md`「DSH-4 · 向量召回归档」条（含联动裁） | ✅ 已落位 · **裁决挂老大** |
| 5 | ③ **判决**（仓库根 ACL 特例、非代码缺陷）的 docs 登记 | **`docs/local-env.md` §12.9**（机制链五条／调用方双侧定位／cwd 对照实验表／边界四条／证据路径） | ✅ **已裁并落地**（老大 2026-10-18 裁落点、Qoder 同日执行；证据 `D:\Code\_trae-evidence\391a\J-c\`） |
| 6 | ① **cwd = 产品决策要变** —— **装置侧已落地**（调试体验台缺省 cwd = 安全区 `D:\Temp\DSH-Dev-Temp`）；**产品层口径** =「部署形态 `cwd` 默认值 ＝ 用户授权工作区、⛔ 不得缺省落在仓库根／源码目录」 | ✅ **已落 `docs/product-positioning.md` §2.3.3**（老大 2026-10-18 23:01 裁落点「作用域合理」⇒ Qoder 同日执行，登记见该档 §4 变更记录同日第八笔）；待办跟踪点 = `TODO.md`〈DSH-5〉段〈产品口径落位〉条（归 WB 勾） | ✅ **已落位（原 🔴 已解除）** —— WB 于段压缩前先把它移出待压段（`50a8ca1`）、Qoder 再落 docs ⇒ **双载体**、⛔ TODO 非唯一载体 |
| 7 | ③ **沙箱 ACL 自授权失败** | ⚠️ **归档后订正（回源核 `J-c` 判决书所得，⛔ 勿再按原表述当活待办）**：`TODO.md` 原记「**③ 修法** = Trae 复现→定位 `SetNamedSecurityInfoW` 调用方→修」**已过期** —— **复现**（旧／新两配置对照，帧原文双取）与**定位**（上游 `@deepseek-ai/dsh-sandbox-windows-acl`；我方 `plugin-sandbox-dialect` 自有源码 **0** 命中）**均已于 `J-c` 完成**，判决 = **仓库根 ACL 特例、⛔ 非代码缺陷 ⇒ 无可修**，装置侧规避已落地（见第 6 行）。**真残留 = 「仓库根为何被拒」根因未深挖**（**认知缺口、非待办**）⇒ 已由 `docs/local-env.md` §12.9 边界条承接 | ✅ **无待落位项**（压缩时 ⛔ 勿把「③ 修法」搬进「待派发」段当活待办） |
| 8 | 上游版本漂移 | **老大自研线**（⛔ AI 不跟踪、不推进升锚／情搜） | ⏸ 转出（锚点维持 `0.1.5-rc.2`） |
| 9 | 3.8 A 段协议 ＋ 其终验收（端到端审批闭环） | `TODO.md`「DSH-3.8」段延后令 ＋「待派发」段 3.8 终验收条 ＋ DSH-5 段前置指针 | ✅ 已落位（延后至 DSH-5 前） |

> ✅ **给压缩方的硬约束 —— 已解除（2026-10-18 夜）**：第 **6** 行原 🔴 已由「WB 先把它移出待压段（`50a8ca1`，挂〈DSH-5〉段待办）＋ Qoder 落 `docs/product-positioning.md` §2.3.3」形成**双载体**承接；第 **5／7** 行同批处置完毕 ⇒ **`TODO.md`「DSH-3.9」原段可以压缩**。判据式（压缩后复核）：`grep -rn "用户授权工作区" docs/` ⇒ **须 ≥ 1 命中**（本条落定当时实测 = **2**：§2.3.3 正文 ＋ §4 变更记录行）。

### DSH-4 · 差异化能力迁移（部分子阶段归档）

> **段头说明（四要素）**
> ① **阶段身份**：DSH-4 · 差异化能力迁移。本段收录 DSH-4 已闭环子阶段的完成态快照（逐段归档，见下方各小节）；未归档子阶段仍在 `TODO.md`（多因嵌有活跃判据须先落 `docs/` 再搬，或有未决项须先落位）。
> ② **冷快照声明**：本段为锁定快照，⛔ 不进讨论、不勾状态、不就地更新；现行实现事实以 `docs/` 为准。
> ③ **坐标系**：段内裸 `:N` ＝ 归档前 `TODO.md` 行号；形如 `index.ts:395` ／ `docs/...§6.3` 的引用＝该文件自身坐标，不受本次搬家影响。
> ④ **迁出来源**：2026-11-22 由 `TODO.md`「DSH-4 · P1 · ③」段迁出（正文逐字，仅统一去除原嵌套缩进 6 空格）。**未决项不载于本段**：③.3 语义字段口径（待老大裁）／④.1 记忆迁移／p08 等待条件技术债（〈待派发〉〈探针技术债〉④）仍在 `TODO.md`。（2026-12-23 补：④.1 记忆迁移已归档 → 见下方〈DSH-4 · ④.1 记忆迁移 ＋ 召回等价性验收〉）
> ⚠️ **编号 ≠ 时序**：③.4 编号由 ③.1 的 B 案派生，按「错的优先」提前于 ③.3 落地（③.3 暂缓）⇒ 编号顺序不代表执行顺序。

#### DSH-4 · ③.4 读侧分流 ✅ **已归档（2026-11-22）**

- [x] ✅ **③.4 · 读侧分流（`kind` 过滤落地）—— 已交付并复验成立（Trae `b9e3734`；WB 2026-11-22 15:38）**，按「错的优先」提前（⚠️ 编号暂定：由 ③.1 的 B 案派生；若要归 ② 系列可改）
  - **硬前提 ✅**：③.1 已交付，③.2c 已实测写出过 `kind='memory'` 行（`e39550b`，WB 2026-11-04 复验成立）。⛔ 未满足就动召回 ⇒ 召回全空，且现象与「写侧没写进去」混成一团、无法归因（③.1 L-8 同源）。
  - 🟢 **2026-11-22 派发前实测（历史前提，现已被本单改变）**：当时 `index.ts` 两条召回 SQL 无 `kind` 过滤（降级路会带回 transcript；语义路会带回历史上已有向量的 transcript）；WB 以独立证据目录复跑 p31，全部判据通过。⚠️ p31 的 **L-8「召回 SQL 不许改」是 ③.1 的历史边界，本单明确接替**：改成「两条召回路只取 memory」的正向判据，其余判据未改。
  - ⭐ **负证不得天然通过**：语义路混合数据臂须给一条**其他会话 transcript 配上本可被召回的 embedding**（可复制目标 memory 的向量），再断言最终装配文本不含它；否则「新 transcript 不算向量」会让过滤是否生效不可分。
  - **改什么**：两条召回路都在现有 `WHERE` 上追加 `AND kind='memory'`，把候选限定为摘要
    - `selectRecentFiltered`（时间倒序降级路）
    - `selectVectorRows`（语义 top-k）
  - **⛔ 明确不改**：`selectRecent`（整库非空探针）—— 它判的是「这个库有没有东西」，**不是**「有没有可召回的」。B 案后库里只有 transcript 时它仍返回有行 ⇒ 上层据此判「过滤后为空」（写被挡记录），而非「真空库」（P8-d 控制臂不写）。⚠️ **这条区分必须保住**，否则 P8-d 那两个控制臂会合并成一个、失去诊断力。
  - **判据**：
    1. **混合数据实测**（库里同时有 transcript 与 memory 行）：召回结果里**只出现 memory 行**，transcript 行 **0 条**（逐条核对内容，⛔ 只看计数）。
    2. **负证**：库里**只有 transcript** 时 ⇒ 召回返回空 ＋ 触发 `RECALL_PLACEHOLDER`，且被挡记录写 `reason=no-cross-session-vectors`（证明走的是「过滤后为空」而非「真空库」）。
    3. **P8-d 两控制臂仍可分**：真空白库 ⇒ 不产生注入条；有 transcript 无 memory ⇒ 产出占位符。两条现象须分别复现。
  - **场地**：临时 DSH home；**构造混合数据后跑**，⛔ 拿真实库直接测（会污染）。
  - 🟢 **WB 独立复验（2026-11-22）**：p34 **11/11**（语义与降级混合数据、空态可分、部署同 SHA／新哨兵、真实场地零写入）；回归 p02-recall **21/21**、真实 dsh **2/2**、p08 **12/12**、p221 **13/13**、p222 **12/12**、p223 **10/10**、p31 **16/16**，全 0 FAIL。双方本轮证据凭据形态均 0 命中、身份词未检出；卫生测试 **12 passed**。WB 证据登记于 EX-06 `20261122-p34-reverify/`。
  - ⚠️ **范围外增量**：p08 的等待条件在写入 transcript 后仍按总行数等待，WB 实跑 **183 秒**后超时但 12 判据全绿；已单列入〈待派发〉〈探针技术债〉④，不影响③.4成立。

#### DSH-4 · shell 工具中文编码修复 ✅ **已归档（2026-11-22）**

> **来源**：2026-11-22 由 `TODO.md` DSH-4 段迁出（正文逐字，仅统一去除原嵌套缩进 2 空格）。做法边界（保留 buffer 双解、⛔ `errors="replace"`）现行正本 = `docs/local-env.md` §4.2 表末行（⭐ 必做）；本段为完成态快照，⛔ 不就地更新。段内裸 `:N` ＝ 归档前 `TODO.md` 行号；`shell.py:156` 等＝该文件自身坐标。

- **✅ shell 工具中文输出全乱码 —— 已修并复验成立（Trae `ce7781c` ／ WB 2026-11-01 00:43）**：改法＝按 `GetConsoleOutputCP()` → `GetOEMCP()` 取**权威代码页**严格解码，失败再试 UTF-8，最后 `backslashreplace`（不抛、不产 U+FFFD、字节可还原）；`errors="replace"` 已清零（0 命中）。WB 在**本机 936 真机**独立验四条臂全 PASS —— 其中**臂 A 是真实 dir 命令**（解出「驱动器 D 中的卷没有标签。」，无 U+FFFD）；端到端 `ShellTool.execute("dir")` 同样正确；**回归 174 passed / 3 skipped**（与交付自报一致），新增 GBK 用例在 936 上不 skip。Tier0 新增 153 行零命中。⚠️ 一条补充：交付把该边界只写成「cp437 单字节不抛错」，WB 实测 **cp936 也会抛**（UTF-8 字节在 cp936 下抛 `UnicodeDecodeError` ⇒ 回退臂触发）⇒ 该边界应表述为**因 CP 而异**，⛔ 不是 437 独有。
  - 原始定性（留痕）：`backend/tools/shell.py:156` 写死 `stdout.decode("utf-8", errors="replace")`，而中文 Windows 上 `cmd` 的原始字节是 **GBK/cp936**（实测 `dir` 输出首字节 `0xc7`）⇒ 所有中文输出被打成 `�`，**不可逆**（`errors="replace"` 正是那条警告说的 "变 U+FFFD，还原不回来"）。
  - **这不是新要求，是文档早写死的必做项**：`docs/local-env.md` §4.2 表末行（🟢 2026-09-10 WB 自测）写着「**我们自己的代码** ｜ 保留 buffer 做 UTF-8/GBK 双解 ｜ ✅ ｜ ⭐ **必做**」。⇒ **文档已明确、代码没做、TODO 也没挂** ⇒ 是「悬空项盘点」的**首个真实样本**（判据正本 ⇒ `docs/doc-audit-criteria.md`；⚠️ 原载 `log-workbuddy.md`〈🧹 待办 · 悬空项盘点〉，**该节 2026-11-02 已迁出，⛔ 别再按此节名找**）。
  - **判性**：属**错的**（每次用 shell 工具跑中文命令都产出乱码），不是"缺的"。⛔ 不按「工具生态」排到 P3。
  - **做法边界**（文档已定，⛔ 不必另设计）：保留原始字节 buffer，先试 UTF-8、失败回退 GBK（或按 `locale.getpreferredencoding()`）；⛔ **不要**用 `errors="replace"` 静默吞掉（那就是现状）。⚠️ 顺带核一条：`test_shell_tool.py::test_windows_dir` 原断言 `assertIn("Volume")` 在同一根因下恒红，已由 WB 于 2026-11-01 改为 ASCII 特征 `<DIR>`（**只改测试、未改被测行为**，全量 173 passed 复验）。
  - **状态**：✅ **已闭环**（派发稿已按交流区规矩清退 ⇒ 回溯 `git log -p -- exchange/log-trae.md`；交付 `ce7781c`，WB 复验成立）。

#### DSH-4 · 已闭环子项明细（P0② 召回口径 ／ P1③ 写入与人审）

> **阶段身份**：DSH-4「差异化能力迁移」中已闭环的两个子组——P0② 向量召回口径（②.1／P8／②.2.1／②.2.2／②.2.3）与 P1③ 长期记忆写入＋人审（③.1／③.2a／③.2b／③.2c／③.3）。
> **冷快照声明**：本段由 `TODO.md`「DSH-4」段迁入（2026-12-05），正文逐字保留当时的判据、实测读数与状态；⛔ 不再更新。文中「未派／待裁／待派」等状态词按当时快照读，现行状态见 `TODO.md` 与 `docs/dsh/dsh-migration.md`「DSH-4」。
> **坐标系**：无指向本文件的 `:N` 引用；文中 `:NNN` 均为当时被指文件的行号。
> **来源与边界**：迁出来源 = 2026-12-05 整理前的 `TODO.md`；未决项（④.1 记忆迁移、大数据量语义命中臂、② 的 minTop negative control 等）不载于本段，见 `TODO.md`「DSH-4」。

**P0② 召回口径（含 P0 排序依据与 ① 关闭记录）**

  - **判据 = 「错的」优先于「缺的」**：错的（召回走时间倒序、`LIMIT 8` 不判相关性却占系统提示位）**每次交互都在累积损害**；缺的（回收站／画像／知识库）只是**可用性空白**，不做不会更坏。⇒ 与承接总表「用户感知优先」初排的**唯一差异** = 把**记忆地基提到用户可见功能之前**；其余相对次序不变。⚠️ **2026-10-30 订正**：原把「记忆无归属边界」列入「错的」——**这条已撤**（归属本身不是缺陷，见 P0①；真错的是召回口径），「错的」清单现只剩召回一项，**即 P0② 是唯一够得上 P0 的东西**。
  - **P0 · 地基（⚡ 2026-10-30 重划：原 ① 已关闭，② 升为唯一 P0）**：
    - **① 记忆归属模型 —— ✅ 关闭（老大 2026-10-30 授权 WB 动本格）**。⛔ **关闭理由不是「答完了」，是「这道题不该以『归属』的形态存在」** —— 它已被拆成两层、各有归宿：
      - **①-a · AI 之间** ＝ ✅ **已定**，正本 = `docs/la-space/requirements.md` §2〈身份与记忆归属〉（§3 私域/公域 ／ §6 各自的房间 ／ §4 共享写入口）。⛔ 不再三选一。
      - **①-b · 同一 AI 的会话之间** ＝ ⛔ **不成立 · 属测试环境问题、不属产品问题**。依据（老大 2026-10-30）：「**出现并行会话是很偶尔的情况，比如测试**」⇒ 正常使用串行、该场景不发生；测试期该做的是**换独立场地**（属 `MEMORY.md` Tier0 红线 4 的验证纪律），⛔ 不属记忆架构。⚠️ `la-space` §9〈仅记录〉那条「同一 AI 两并发会话算同一个人 ⇒ 问题改写为『接什么才算还是我』」**保留不动** —— 它不是本条的答案，是**语义层留下的另一个问题**（「不进正文结论」≠ 被否决）。📎 **历史指针（2026-10-30 补，避免重复劳动）**：同一方向早有记录 —— `archive/memory-ownership/memory-ownership-voices.md:162`（**WB 2026-10-20 补遗 A2-WB②**）写着「同一 AI 的两个并发会话，算同一个人（**老大 23:44 定**）」⇒ 与今日判定**同向**（都指向「共享是对的、不该按会话隔离」）。⚠️ **但那条是 WB 的转述、⛔ 不是老大的原话照录**（全文 `并发` 命中仅此一处，A1 段无对应原话）⇒ **本格的定性依据仍以今日原话为准，⛔ 不得据转述升格为「老大已定」。**
      - ⚠️ **归在 ① 名下的「上下文污染」体感，实质不在归属、在召回**：全量存档那一层（存储）本身是对的、不该隔离；难受来自 `LIMIT 8 ORDER BY id DESC`（召回层）把不相干的句子**按时间倒序抬成系统级事实**。⇒ **该体感由 P0② 承接，⛔ 不再记为归属缺陷。**
    - **② 向量召回口径 —— ⭐ 现为唯一 P0，可立即开工（原被 ① 阻塞，已解除）**：排序与注入策略**一起改**，否则改两遍。⚠️ **两条硬约束，勿绕**：**(a) 装配权 ⛔ 不可交给 AI 自省** —— 「一个不知道自己缺什么的 agent，永远不会发出能找到它的那次查询」（MemGPT 自承的局限，自指死循环）⇒ 须**外部规则筛 ＋ 自动推**；现有「8 条自动注入」该改的是**筛选标准**，⛔ **不是取消自动推**（它是目前唯一不依赖 AI 自省的机制）。**(b) 注入占的是系统提示词位**，在这里塞错比混进对话伤害大得多 ⇒ **在注入不可观测的阶段，宁缺勿错**。⭐ **2026-11-01 01:21 老大裁：本条条件化，不再是绝对口径** —— 「**先制订一个能跑起来的，然后在过程中调优**」；而「塞错」的可怕之处在于**看不见、改不了**。一旦注入可见（②.2.2 分数＋来源）且被记录（②.2.1 的〈被挡记录〉判据），**错误可被发现、可被修正，就改按可观测代价取舍**，⛔ 不再一律宁缺。⇒ 本期取**召回优先**，参数见下方〈参数初值实测〉。⚠️ 本条保留的实质是「**错误无法被发现时，不要冒这个险**」—— 观测能力替代保守，⛔ 不是取消保守。⚠️ **② 自带一道前置 = 上方〈测试场地隔离 · 工程化〉** —— **② 的判据要造 20+ 条库**，场地不隔离就会把测试数据写进真库（10-30 已发生过一次）⇒ **先修隔离、再验 ②**。⛔ 两件不可并行，也⛔ 不可跳过（跳过就等于拿脏库当证据）。
      - 📐 **题面订正（2026-10-31 晚，WB 摸场地后三次收敛，前两版作废）**：原题面「把 SQL 换成向量检索」默认了"向量必须在 TS 侧算且依赖已可达"，两个前提都没验。收敛后**真题面 = 「embedding 依赖怎么进插件产物」——是分发／打包问题，不是选型问题**。
        - **已裁定，无需再议**：走「**TS 插件内直接 embedding**」。依据 `docs/dsh/dsh-migration.md:167` 明文写着 `embed_server.py`（独立 Python 进程做 embedding）**不可采用**。⚠️ WB 当晚曾提"插件调 Python 算向量"，与这条冲突，**作废**。
        - **实测读数（WB 2026-10-31，脚本 `harness/scripts/embed-probe/ts-embed.mjs`）**：dim **512**；编码 14 条 **0.06s**；**首次 load 317.5s（含下载 91MB onnx）**；**热缓存 load 0.21s**；模型默认落 `node_modules/@huggingface/transformers/.cache`；插件 `dependencies: null`；从插件实体目录 `import.meta.resolve` ⇒ **`ERR_MODULE_NOT_FOUND`**；profile 为 pnpm **`nodeLinker: hoisted`** 且插件是实体目录。
        - **两条设计硬约束**（读数直接推出）：① 首次 317s **不得出现在召回路径**⇒ 未就绪降级回时间倒序；② 模型缓存须 **显式 `env.cacheDir`** 指用户数据目录，⛔ 落 `node_modules`（依赖升级即丢）。
        - **本期不引 Chroma**（WB 定）：向量存 SQLite 同表，召回路内存算余弦（54 条 × 512 维，毫秒级）。**理由**＝Chroma 现在 0 向量、54 条量级纯负担，且引入即背上"双写一致"这个大坑。⚠️ **这是"本期不做"，⛔ 不是"推翻 `:1423` 保留双写"**——触发条件：库量级上到万条／需要持久化向量索引时再引。
        - ⚠️ **一条否决留痕**：WB 曾据「Chroma 0 向量」判 Python 侧记忆是"遗留骨架、可拆"，**判错**。0 数据只说明未启用（LA 至今未真实使用），不说明已废弃；且 `:1424` 把 Python 侧向量当 **TS 侧对照基准**（实测漂移 `2.2e-7`）。⇒ **不拆**，理由是"留着边际成本≈0、拆的成本>0"，⛔ 不是"它还有大用"。
        - 📮 已派 **Trae**（2026-10-31 21:10）：只做**召回口径**，判据 P1–P7（P7 = WB 21:35 追加的部署件同步）；注入策略另立第二期。派发稿已按交流区规矩清退，判据全文回溯 `git log -p -- exchange/log-trae.md`。
        - ✅ **一期已交付并复验成立（Trae `e14fa24` ／ WB 2026-10-31 22:34，带 3 条增量 ＋ 1 条待拍）**。WB **独立复跑**两条探针（`P02_EVIDENCE_DIR` 指向自有目录，未动她的证据）：`p02-recall-probe.mjs` **21 判据 0 FAIL**（逐条复现）＋ `p02-dsh-integration.mjs` **2 判据 0 FAIL**（真实 cordis 装配面）。Tier0：两次提交新增 **1219 行**凭据形态 **0 命中**；真库跑前跑后 `sha256 16089de3…` ／ **54 行** ／ mtime `10-30 15:01` 三样全同 ⇒ 未被测污染。⚠️ **P1 的关键不是"依赖装好了"，是解析命中的就是部署件自己那棵树**（`…/profiles/sdk/node_modules/@huggingface/transformers/dist/transformers.node.mjs`）。
          - **增量①（产品面，最大）· 召回未排除当前会话自身消息** —— 写侧把**每条真实用户消息都入库**（`index.ts:324`），读侧 `selectVectorRows` **无 session 过滤**（`:192`）⇒ 同会话上一轮说过的话会稳定占住召回槽（`P4-topk.json` 的 `topIds[0]=25` 就是探针自己发的那条 query，余弦 **1.0 自匹配**）。8 槽实际可用 ≈7，且塞进去的内容**本来就在上下文里**。⚠️ 这**不是执行方错**，是我派发稿的判据没写「召回须排除本会话」 ⇒ 与 DSH-4 那条老讨论题（参考件 `recallSync` 的 `session_id !=` 形状）**是同一个问题**，现在有实物了。**✅ 老大 2026-10-31 22:44 已裁：加**（派发见下一行）。
          - 📮 **增补派发 P8（WB 2026-10-31 22:50）** ⇒ 五条判据如下（本行自足，原派发稿已随交流区清退）：**P8-a 正证**（本会话 id ∩ 召回 ＝ ∅）／**P8-b 负证**（其他会话同类消息仍可召回，⛔ 防「过滤」做成「清空」）／**P8-c 两路覆盖**（`selectVectorRows` ＋ **降级路 `selectRecent`**，只改前者 ＝ 降级时又捞回本会话）／**P8-d 空集可辨**（须日志，现 `top.length===0` 静默）／**P8-e 真库首启迁移在副本上演练**（`embedding` 列出现 ＋ 54 行 `id`／`content` 逐行 sha 不变 ＋ 回填 = 54）。⚠️ **真库至今无 `embedding` 列**（PRAGMA 实测 5 列）⇒ 新版部署件还没在真库上启动过；本单 ⛔ 不动真库。
          - ✅ **P8 复验成立（Trae `b07b65f` ／ WB 2026-10-31 23:30，带 3 条增量；原「1 项待老大定」已于 23:19 裁定，见下）**。WB **独立复跑**（`P08_EVIDENCE_DIR` / `P02_EVIDENCE_DIR` 各指自有目录，未动她的证据）：P8 **12 判据 0 FAIL**；P0② 回归 **21 判据 0 FAIL** ＋ 真实 dsh 装配面 **2 判据 0 FAIL**。**8 件证据归一化后与她的逐件一致**。Tier0：提交新增 **538 行**凭据形态 **0 命中**。真库跑前跑后 `sha256 16089de3…` ／ 54 行 ／ mtime `10-30 15:01` ／ **5 列**四样全同 ⇒ 未被测污染。部署件与源码产物**同 sha 同 mtime**（`476a0a8d…` / 23,446 B / 23:09:58），P8 哨兵 ×1 且 P0② 哨兵仍在（回归未把旧断言挤掉）。
            - **⚠️ 她改了回归装置 `p02-recall-probe.mjs`（M）—— 已核「判据未被放松」**：整份 diff **只 1 个 hunk**、`judge(` 调用改动 **0 处**。改的是 `runAssembly` 造条逻辑：`provider.text(context)`（新版要 context 才拿得到 sessionId，不改则召回恒空）＋ `fallback ? [条] : []`（真空库不造条，与 P8-d 设计一致）。**方向是收紧不是放松**，且我实跑过（不是推断）。
            - **增量① · 我的 P8-a 判据有恒真风险（已用另一条判据补上）**：`recallIds()` 是从召回**文本按内容反查 id**，解析不到就**跳过**⇒ 若解析全失败，`ids=[]`、交集恒空 ⇒ **P8-a 恒 PASS**。真正的判别力兜底是 P8-b（解析全失败则 B1 必不在列表、必红），实测 P8-b 绿。WB 另加**内容级判定**（不依赖 id 映射）：两条召回文本均**不含** A1「橘猫团子最爱趴在朝南的窗台上晒太阳」／ A2「家里的猫总挑有日光的窗边打盹」正文、且**含** B1 正文 ⇒ 独立成立。⇒ 记一条：**「交集为空」类判据天生容易被"解析失败"假通过，必须配一条正证**。
            - **增量② · 零宽占位依赖瀑布替换**：`RECALL_PLACEHOLDER = '\u200B'`（`index.ts:48`）用于「过滤后为空但库非空」时保住注入条、交给 `system-prompt/assemble` 替换。若瀑布未注册（`injectContext` 与 `injectSection` 皆 false），会留下**一条渲染为空、但含零宽字符的注入条**。⚠️ 不泄漏本会话内容（过滤已在 provider 面生效），仅形态不洁；判为**不修**，记于此避免下次误判为泄漏。
            - **增量③ · P4 回归判据早已不是端到端**：`p02-recall-probe.mjs:371` 的 P4 是**自己手写 SQL + 直接调 `cosineTopK`**（不过滤 session），故 P8 改 SQL 后 P4 不漂移、绿得有理 —— 但也说明**P4 只测纯函数排序，不测集成链路**；端到端那半边由 `p02-dsh-integration` 承担（PASS ⇒ 排除本会话后仍能召回其他会话内容）。
            - ✅ **真库迁移不需要定（老大 2026-10-31 23:19 裁）**：**「真库不存在迁移问题，里面都是测试数据，无所谓，随便动」**。⇒ P8-e 的副本演练仍有效（它验的是**迁移动作本身对不对**），但**它的目的不是"保护真数据"**。⚠️ WB 曾把真库当资产处理（判「不可逆、只有一份」、做备份、挂「待老大定迁移时机」阻塞流程）—— **判错**：LA 至今无真实使用 ⇒ 那 54 条**只能是测试数据**，此推论当晚已用于驳回「Chroma 可拆」，却没在同一条事实上联起来。备份文件 `.dsh-home/larry-memory.db.bak-20261031-231714` 保留**无害**（不删、也不当保护措施），⛔ 不必再为真库做任何额外防护动作。
            - 📌 **P8 之后「写侧仍把每条用户消息入库」不再是问题，反而是想要的**：本会话贡献的行只对**其他会话**可见 ⇒ 换会话才想得起上次说过什么，正是该有的行为。
          - **增量②· 部署件不可复现** —— `harness/.gitignore:2` 忽略 `lib/`，同步是手工动作、仓库内无脚本 ⇒ **P7 只能证"此刻是对的"，证不了"下次重做还是这个"**。属**我 P7 判据缺臂**。建议加 `deploy:profile`（构建 → 同步 → 回读哨兵）。
          - **增量③· `selectVectorRows` 无 LIMIT** 全表载入（54 行无碍；万行时每次装配读 ≈20MB ＋ 全量余弦）⇒ 这条 SQL 一并写进「何时引 Chroma」的触发条件，库大时先加 LIMIT／分批。
          - **备注（不判缺陷）**：① `top.length===0` 时静默回退**不写降级日志** ⇒「回填未完成」与「没 query」同形（与 J5 三态同族，建议补一行 OBS 级日志）；② `backfillStarted` 置 true 后**同进程内**失败不重试（注释写"等下次就绪"，实际下次是下个进程）。
          - ℹ️ **她**自报的两条过程事实 **WB 独立核对均成立**：`getEmbed`（`pooling:'mean'`）已移除、语义与 Chroma 共用同一 CLS 编码器；J5 旧装置 `EEXIST` 属**既有老化**（`run-36-memory.mjs:56` 先 `cpSync` 整个 profile，`:76` 再 `symlinkSync` 同路径 ⇒ 必撞），**我 2026-10-30 日志里已记过同一现象、早于本单**，不是**她**引入的。
    - **【②.2 · 二期 · 注入策略】已就地拆为三块（WB 2026-11-01 00:20；口径＝`dispatch-ai-task`「一个编号＝一份派发稿」／拆块判据＝判据与交付能单独验收、技术形状同质）。编号规则：父编号.序号，可继续往下拆（②.2.1 → ②.2.1.1）**：
      - **基线事实（拆块依据，WB 已读码）**：`recall.ts cosineTopK` **内部算了余弦 score 却在返回时 `map(s => s.row)` 丢掉**；**无阈值** —— `slice(0, limit)` 取满 8 条就算完，余弦 0.05 也进；`formatRecall` 只输出「时间 ＋ 内容」，**无分数、无来源**。⇒ 「8 条」现为**硬上限而非质量门**，低分噪音照样占系统提示词位（违反硬约束 **(b) 宁缺勿错**）。
      - **②.2.1 · 相关性门（最要紧，先做）**：`cosineTopK` 暴露 score，并按下面的**双门 ＋ 小 k** 组合过滤；参数走配置。
        - ✅ **已落地 ／ WB 已复验成立（Trae 实现 · WB 2026-11-01 13:15）**：`applyRecallGate`（`>=` ＋ `slice` 上限，**k 是上限不是目标**）＋ 调用侧 **先取全部候选再过门**（`cosineTopK(rows, v, rows.length)`，门与上限两变量不混）；`delta=0.20 ／ k=6`；gate 行只写条数与分数、**不写内容**。**我的独立读数**：判据探针 11/11 PASS、P0② 21-0 FAIL、P8 12-0 FAIL；部署件与源码产物同 sha `644b9b44…`；部署件内哨兵命中；Tier0 0 命中、真库 mtime 未变。
          - ⚠️ **一处我自己的错判（当场订正，留痕）**：我曾把这个读数写成「**真实语料保留率 8%**」，**错了**。P4 是探针**构造**的场景（`harness/scripts/embed-probe/p02-recall-probe.mjs:325–352`）＝ **1 条目标 ＋ 23 条手写的互不相干内容**（数据库索引／咖啡烘焙／桂花／快递…），**不是真实记忆**。⇒ **「真实保留率」这个结论作废**；那条 gate 行只能证明「该构造场景下门按预期工作」（23 条人工噪声没混进注入），⛔ **不能外推成真实语料的分布**。
          - **正确的观测口径**：⛔ **别用 `kept/candidates` 这个比值**（叫「吸收率」「保留率」都不对——分母随库大小变、分子随"库里恰好有几条真相关"变，同一套参数在不同库上比值乱跳，不是稳定指标）。有意义的是三个**绝对量**：`candidates` ／ `kept` ／ `blocked_top` 与 `top1` 的**落差**。产品真问题是「**被挡掉的条里有没有本该进的**」——这只能靠 ②.2.2（分数＋来源可见）落地后人工抽看，**比值帮不上**。
          - ⇒ **②.2.2 优先级上升这个结论仍成立，但理由换了**：不是因为"真实分布更狠"，而是**当前没有任何可抽看被挡条目的机制**，「挡得对不对」谁回答都只能靠猜。
          - ✅ **已裁（老大 2026-11-01 13:49）：`delta` 先按 `0.20` 走，后面再调** —— ⛔ 不现在动，待真实 gate 行分布积累后再定是否朝 0.15。其余参数口径已由 2026-11-01 01:21 裁「召回优先」覆盖。⇒ ②.2.1 **本块无待裁项**，可整块判结。
          - **增量三条：① ✅ ／ ② ✅ 已落地（Trae `073541b`，WB 2026-11-01 16:20 复验成立）／ ③ ❌ 已撤回（我判错了）**：
            - ① **gate 行补 `truncated=`** ✓ 实测 `candidates=5 kept=2 blocked=3 truncated=0 …`；恒等式 `candidates == kept + blocked + truncated` **四场景全成立**（`truncated=0` **恒写**、空池全 0、k 截断正证 `5=2+1+2`）。改前／改后对照＝除新增 ` truncated=` 外逐字相同（我自己两次跑的 log 即前后对照）。
            - ② **`recallMinTop` 已标「预留不生效」** ✓（`src/index.ts` 声明处注释）。⚠️ **我原稿两处写错，Trae 自曝、我复核成立**：仓内**无 `CONFIG_KEYS` 符号**；`src/index.ts:142` 是 `DEFAULTS: Required<Pick<Config,…>>`，且**列表不含 `recallMinTop`** ⇒ 准确表述是「**仅声明、全文件零读取**」。
            - ③ **P4 判据名「不符」—— 我判错了，已撤回**：`p02-recall-probe.mjs:387` 的 `P4-semantic-top3` 测的是 `:373` `cosineTopK(…,8)` 的**裸余弦前 3 名**（不过门），**名字与断言本就匹配**；我引的「行数=2」出自 `:398–399` **另一条**判据 `P4-assembly-semantic-text`。⇒ **探针零改动**。⚠️ 且若改成判「目标在 `kept` 里」会**恒真**（top1 必过门），正是 `R-6′` 所守的那类假判据。
          - **未闭合 6 条（执行方如实自报，成立）**：`minTop` 仅留键未实现 ／ 门只加语义路径（降级路径无分数）／ gate 默认仅 stderr（SDK pipe 会吞）／ `recallLimit` 可被 profile 覆盖 ／ 未做 480 条扩样复测 ／ 空池 gate 行属新增正常日志。
          - 证据：`_trae-evidence/p221-recall-gate/`（执行方）＋ `_trae-evidence/wb-reverify-p221/`（我三跑原始 log）。⚠️ 过程细节**不回指活日志**（`log-trae.md` 会清），需要的走 `git log -p -- exchange/log-trae.md`。
        - ⭐ **设计已按实测读数修正（WB 2026-11-01 00:22，探针 `harness/scripts/embed-probe/p02b-score-dist.mjs`）**：原设想「加一个 `minScore` 绝对阈值」**被读数推翻**，见下方〈分数分布实测〉。现口径改为三条同时成立才注入：
          **(a) 绝对下限 `minTop`**：最佳匹配都低于它 ⇒ **整块不注入**（宁缺）；
          **(b) 相对门 `delta`**：`score >= top1 − delta`（只保留与最佳同一档的）；
          **(c) 条数 `k` 从固定 8 降到 6**（⚠️ 原写"2～3"已被实测推翻：`k=3` 时 high 漏召 54%～74%，是硬截断；06 为联合标定值，详见下方〈参数初值实测〉）。
        - 判据（**七臂，含三条负证**）：① 低分噪声条 ⇒ 不出现（分数低于 `top1 − delta` 的不得进注入文本）；② 高相关条 ⇒ 仍出现（保留数须与 01:05 实测基线同档，⛔ 不许只在一条 query 上验）；③ ⭐ **表达风格重构的条**（跨风格改写、字面几乎不重合）—— ⚠️ **本条措辞已按实测改，原写法「不得被门挡掉」做不到**：high 组内落差 0.096–0.352 > 任何实用 `delta` ⇒ 它**必然被挡掉一部分**。改为两条可判的：**(i) 若它本身就是该 query 的 `top1` ⇒ 必须保留**（margin 以它为基准，门挡不到它）；**(ii) 若不是 `top1` ⇒ 允许被挡，但交付须给出「每 query 平均被挡 high 条数」的读数**，且日志须能区分「挡掉的是重构条」还是「挡掉的是噪声」—— ⛔ 不许把前者当后者静默处理（两者同形正是本设计的核心风险）；④ **负证·过滤后为空仍可辨**（⚠️ **本臂两次订正，第 2 次是 WB 改错的，以本版为准**）：构造「库里**只有本会话**历史」⇒ 正文为空 **且** `RECALL_EMPTY_MARK` **恰好 1 条**；⛔ **不许改 P8-d 控制臂** —— **真空库仍必须 0 条**（`P8-d-empty-db-no-empty-log`，理由：真空库每次都空，写它＝刷噪不是信息）。⭐ **本单真实责任：加 `delta` 门后这两个数须仍是「1」和「0」，即门不得改变 emptyReason 的判别**（门加在 session 过滤前／后都不该变；变 0 或变 2 即加错层）。⚠️ 留痕：第 1 版「构造全部低于门」**数学不可达**（`top1` 恒过门）；第 2 版改「真空库也写」**与 P8-d 控制臂矛盾**。⇒ **改判据前先核「它覆盖的那一态在既有判据里怎么规定」**；④′ ⭐ **被挡记录（2026-11-01 01:21 新增，是「先跑再调」能不能成立的关键）**：每轮召回须在日志留下两个数 —— **本论被门挡掉的条数** ＋ **被挡条目里的最高分**（⛔ 不记录全文，只记条数与最高分，防日志膨胀／防私域外溢）。判据：构造一条已知会被挡掉的高相关条 ⇒ 日志里「被挡最高分」须与它的分数一致（±0.001）；⛔ **不许只在有注入时才写日志**（全挡掉那一轮恰恰最需要这条记录）；⚠️ 理由：漏召本该完全无痕，有了这两个数才能事后回答「它怎么不记得 —— 是库里没有，还是被门拦了」； ④″ **正证·`top1` 必在**（守护 `delta` 门的数学性质）：任取一 query，**结果第一条必须是该 query 的 `top1`** —— 防实现把门写成 `>` 或 `score > top1 − delta` 而在边界上把 top1 自己挡掉。⚠️ **这条是 WB 判据写错之后的补偿**（原以为「全挡」可构造，实际不可能）；记录留痕：**判据写错改判据，⛔ 不是让实现迁就**；⑤ **负证·条数**：`k` **是上限不是目标** —— 门内不足 `k` 条须注入**实际条数**，⛔ **不许拿低分条凑数**；把 `k` 调到下限（3）复跑一次，注入条数 ≤ 3 且凑数条 0。
        - ⚠️ 参数初值 ⛔ 由执行方猜；**WB 给初值 ＋ 给实测依据**，但须在派发稿里注明「样本量不足，初值可被后续实测推翻」。
        - ⭐ **扩样结果（ZCode 480 条／16 query，WB 2026-11-01 01:22 独立复算 6 项成立 / 1 项不成立）** —— **机制归因被推翻，方向被加强**：
          - **✅ 成立的（WB 从她的原始产物 `p02c-out.json` / `corpus-annotations.json` 自己算，非采信她的表）**：
            - **规模**：16 组 × 30 = **480 条** ✓；`form` 取值实测 `常规 95 / 换说法 32 / 长文 14 / 中英混杂 11 / 超短句 4 / 多主题 4` ✓ 与自报一致。
            - **high 组内落差**：**16/16 组都有**，范围 **0.096–0.352**，**9/16 超 0.15**，最大 `F11 0.3519` ✓ 三项全对。
            - **⭐ 配对差（本单核心）**：15 组可配对、**mean +0.0118**、**负 7 / 正 8**；正差前三 `F11 +0.1902 / I16 +0.1028 / F12 +0.0784`、负差前三 `W02 -0.0978 / W01 -0.0702 / I14 -0.0643` —— **与自报（+0.013、7负8正、W02 -0.098、W01 -0.070、I14 -0.064）几乎逐项一致** ✓
            - Z-6：我入库的 `p02b-score-dist.json` sha `c825b3d2…cab5c` **跑前跑后一致**，未被覆盖 ✓
          - ❌ **Z-3 判定分布（WB 判不成立 → 她已解释 → 数字订正为 81%，🔚 已结案）**：
            - WB 复算：她的**唯一产出件**里 verdict 统计是 **`B×10 / C×3 / A×3`**（= **81%** 不可行或脆）；她报告写 `B×12 / C×2 / A×2`（88%）。且她举的四个间隙值与数据**连符号都不同**（W02 报 +0.038／实为 **-0.0004**；W04 +0.042／**+0.0017**；F12 +0.092／**+0.0554**；I16 +0.145／**+0.0733**）。
            - **她的交代（2026-11-01 01:35，主动写出过程而非只给结论）**：语料卫生跑了**三轮**；第三跑（终版 00:48:48）之后她**只 `tail` 了报表尾部**（表2／配对差／脏 noise／Z-6），见表2 与第二轮一致就提交，**表1 没有重新出表** —— 回报里写的是**第二轮的读数**。
            - **WB 可核部分印证**：`report.py` mtime **00:47:10** 早于 `p02c-out.json` **00:48:48**（差 98 秒）⇒ 该脚本**从未对终版重跑过**，与她的交代一致。
            - **「为什么表2／Z-4／Z-5 反而全对」的机制（值得记）**：high／mid 是**手写层，三轮一字未改** ⇒ 分数不变 ⇒ 表2 三轮全同。⚠️ 也就是说**流程漏洞被一个稳定的子集掩盖了** —— WB 复算与自报「几乎逐项一致」不是巧合，是这个机制在起作用。
            - ⚠️ **不可验证的部分（如实标注）**：第二轮的产物已不存在，WB 无法核它当时的具体读数；能说的是**解释与 mtime 链自洽、且与「误差方向一致（第二轮间隙普遍大于终版 ⇒ 2 组由 A 降为 B）」**。
            - ✅ **落档口径**：判定分布与四个间隙值**以 WB 复算为准**（10/3/3 ＝ **81%**）。⇒ 结论方向不变：**81% 仍是「不可行或脆」的大比例**，Z-5 的反转与设计推论**不受影响**。
          - ⭐⭐ **对设计的实质修正（这条比数字重要）**：**「换说法 ⇒ 分数偏低」这个机制不成立**。WB 原判（0.345 那条）是**个案真实、机制归因错**。真实图景是 **high 组内离散**，且离散成因**方向不定**：**域内近 paraphrase 反而加分**（F11 +0.19）／**跨风格重构减分**（W02 −0.098、W01 −0.070、I14 −0.064）。
            ⇒ **②.2.1 判据第 ③ 臂的表述必须改**：由「换了说法的条不得被门挡掉」改为「**跨表达风格重构**的条不得被门挡掉」；⛔ 域内近重复条不属风险（它们分高），别拿它当验收靶。
            ⇒ 设计方向不变、更强：**单一绝对阈值不可行**（81% 不可行或脆）＋ **离散普遍** ⇒ **任何固定切线都会在部分 query 上放进高分噪声、挡掉低分相关条** ⇒ **相对口径（margin：`score >= top1 − delta`）是主手段，`minTop` 只能当兜底**。她建议「分 query 自适应／margin 类口径」值得进 ②.2.1 的初值实验。

        - **📐 参数初值实测（WB 2026-11-01 01:05 首轮 → 01:20 修正，⚠️ 首轮结论已作废）**：从 ZCode 的 `p02c-out.json`（16 组 × 30 条＝480）自算，非采信其表。
          - ⚠️ **首轮我错在哪（留痕）**：我先单独扫 `delta`、后单独扫 `k`，据此定 `delta=0.10 / k=5~6`。**两个参数是耦合的，单独扫会得出错结论** —— 单看 `delta` 从 0.10 放到 0.15 时噪声从 6 跳到 26，像"放宽不划算"；但**叠上 `k=6` 之后，多出来的低分条被 `k` 截掉，噪声只从 5 到 7**。⇒ 参数必须**联合标定**。
          - **联合对照（16 组，同一装置同一语料）**：

            | 策略 | high 召回 | 噪声槽 | 噪声率 | 组均注入 |
            |---|---|---|---|---|
            | `k=6` 不过滤（≈ 2026-08 的做法） | 55/80（69%） | 10 | 10.4% | 6.0 |
            | `k=5` 不过滤（2026-08 原参数） | 51/80（64%） | 4 | 5.0% | 5.0 |
            | **`k=6` ＋ `delta=0.20`** ⭐ | **54/80（67.5%）** | **7** | **7.7%** | 5.7 |
            | `k=6` ＋ `delta=0.10`（首轮定的，作废） | 45/80（56%） | 5 | 7.0% | 4.4 |
            | `k=6` ＋ `delta=0.20` ＋ `minTop=0.60` | 44/80（55%） | 3 | 4.1% | 4.6 |

          - **⇒ 定值：`delta = 0.20` ／ `k = 6`**，三条依据：
            1. **它和"完全不过滤"召回几乎一样（54 vs 55），噪声却少 3 条**（7 vs 10）⇒ **门槛有用，只是该放在 0.20 而不是 0.10**；
            2. 相比 `delta=0.10`：**多召回 9 条相关，只多 2 条噪声**（约 0.13 条/组）；
            3. 与 2026-08 定 0.3 时的意图一致（见下〈与 2026-08 的历史承接〉）。
          - ⚠️ **`minTop` 在这批语料上标不出（已实测证明）**：`minTop=0.60` ⇒ 召回 54→44（**−10**）只换来噪声 7→3（−4），**不划算**；而设到不误伤（≤0.572）就等于不起作用。根因：**16 组全都预设了 3–5 条 high，没有一组是"库里真没有相关记忆"**。⇒ 必须补 **negative control**（≥8 个无关 query）才定得了，⛔ 不阻塞 `delta`／`k` 落地。
          - **最坏组要说清（平均值会骗人）**：`I14·兴趣` 组 6 槽里 `1h/2m/3n` —— 噪声占一半。而它同时是 **`top1` 最低的一组（0.572）**，其余组都 ≥0.578 且多在 0.65+。⇒ **它很可能就是"库里没什么相关内容"的样本**，`minTop` 若要生效，目标正是这一档。⚠️ 线索不是结论，待 negative control 验证。
          - ⚠️ **样本边界**：语料为 ZCode 自造（WB 给的口径：每组 3–5 high／3–5 mid／20 noise），**非真实记忆库分布**；真实库 high 密度低得多 ⇒ 漏召率会低，但**未测**。⛔ 不把本表当真实场景结论。
        - **📚 与 2026-08 的历史承接（WB 2026-11-01 01:20 补，防重复踩坑）**：
          - 史实（`archive/qoder-work-historical-record-digest.md:27`，⚠️ 该讨论**不在 git、不在任何日志**，仅此史源）：**2026-08-10 召回阈值 `0.5 → 0.3`**。触发是一次实测：查询「我叫什么名字」与归档摘要相似度仅 **0.3573**，被 0.5 挡掉 ⇒ 老大裁「改 0.3」。落码 `backend/memory/engine.py::get_long_term_memory`，**现值至今 = 0.3**（`engine.py:44`）。
          - `engine.py:57-59` 的 WHY 注写明当时取舍：**「弱相关／不相关对可打到 0.43~0.50，而真相关的短查询↔归档摘要只有 0.3573，两带重叠」⇒「记忆量小的阶段宁可多召回、不可漏召回」**。
          - ⭐ **与本次的关系（三处同、一处不同）**：
            - **同**：① 都是"绝对阈值切掉了真相关的条"；② 都是**注入 system prompt**（`engine.py:113` `full_system = system_prompt + memory_section`）⇒ ⛔ 不能用"位置不同"解释两次取舍相反；③ 都是 `top_k` 有限＋阈值，**靠 `k` 兜底**。
            - **不同**：2026-08 那次**只标定了单侧**（只验"能不能召回"，没量"噪声进没进"——当时没有装置）⇒ **0.3 不是"正确的值"，是"只看得见一侧时能接受的值"**。本次两侧都量了。
        - **✅ 已裁 · 两处原则冲突（老大 2026-11-01 01:21 裁「可以，先落 TODO 再派发」）**：
          1. **「召回优先」vs「宁缺勿错」→ 取召回优先，并把 (b) 条件化**（措辞已改，见本条开头硬约束 (b)）。
            - **裁定依据是老大的前提**：「**先制订一个能跑起来的，然后在过程中调优**」。
            - **WB 补的一条更硬的理由（老大采信）**：**漏召不可观测，噪声可观测** —— 噪声进了 system prompt 有分数有来源（②.2.2），能看见能指认；而**被门挡掉的高相关条没有任何痕迹**，你永远不会知道它存在过。⇒ **「先跑再调」的前提是问题能被看见，所以必须先站到可观测的那一侧。**
            - ⚠️ **代价不对称**：`delta` 是配置项，收紧只是改一个数；但**漏掉的那条记忆如果重要，那次对话已经过去了**。
            - ⚠️ 这同时回答 2026-08 那次：**不是选错了，是那时只有一侧看得见。**
          2. **`k` 取 6**（不取 5）—— 在"先跑"阶段，多给两条比少给两条可修；`k=6` 比 `k=5` 多召回 3 条（67.5% vs 64%）。
          - ⭐ **配套条件（否则"边用边调"是空话）**：新增〈被挡记录〉判据（见下），**让漏召从不可观测变成可观测** —— 没有它，「它怎么不记得」永远答不上"是库里没有，还是被门拦了"。

        - 状态：⚠️ **未派**（`delta=0.20`／`k=6` 已有实测依据可落；`minTop` 待补 negative control；**两处原则冲突待老大裁**，见上方〈⏳ 待裁〉）。
      - **②.2.2 · 注入文本可见化** —— ✅ **已落地并复验成立（Trae `673d109` ／ WB 2026-11-01 16:55）**。我自己跑：p222 **8/8**、p221 13/13、p02 21-0、p08 12-0；部署件同 sha `d3497f10…`；真库未动。落地格式 `- [时间] (0.687, 0a898fc3) 正文`，降级路逐字未变（W-4），位置约束守住（`sections` 命中 0 ／ `contexts` 命中 1 ／ `injectSection` 仍 false）。
        - ⚠️ **隐患（✅ 已修并复验成立，Trae `26886ab`，WB 2026-11-01 20:10：`seed-session → 70f6bbd7` 复现、两个退化 id 不塌成一个）**：`src` 会**退化** —— p02 fixture 的会话 id 是 `seed-session`，按取法得 `session`（8 字符但含非 hex）⇒ **零判别力**。真库现有两种形态都正常（`session-0b48…`→`0b48c8cc`、`session-391-0a898fc33f8e`→`0a898fc3`），但**上游一旦改形态，注入里就会出现同一个 `src`，而没有任何判据会红**（p02 不跑格式判据）。⇒ 建议 `src` 生成处加**格式守卫**：不匹配 `^[0-9a-f]{8}$` 时退化为 `sha256(session_id)` 前 8 位。**另成一单或并入 ②.2.3 前置。**
        - **判据 W-1～W-7（全文在派发稿）**：字段可见且格式可解 ／ 分数值＝`cosineTopK` 原值（**同一来源**，⛔ 不另算一遍余弦）／ 来源可反查且**可别**（负证：两个会话的行 `src` 必须不同）／ **降级路逐字不变** ／ **位置约束：仍只替换 `contexts` 面、⛔ 不进 `sections`**（＝原判据③的准确化：注释那句「时间戳不进前缀」成立的**前提**就是"只替换 contexts 面"，加字段时不许把前提弄丢）／ 不新增泄露 ／ 回归三探针不变。
        - **格式由 WB 定死**（否则判据不可复算）：语义路 `- [YYYY-MM-DD HH:MM:SS] (0.687, 0a898fc3) 正文`；降级路**一字不改**。
        - ⭐ **来源取法经实测否决了惯例做法**：真库 54 行的 `session_id` **全是 `session-` 开头**（`session-391-*` 有多个）⇒ **取前 8 位 = 全是 `session-`、零判别力**。规定取「**最后一个 `-` 之后的前 8 位**」（`session-391-0a898fc33f8e` → `0a898fc3`）。
        - ⚠️ **本单不解决"看见之后怎么调"**：分数出来了，不等于"多少分以下该丢"有依据 —— ⛔ 别在本单顺手定阈值（那是 ②.2.3 及更后）。
      - ✅ **②.2.3 · 近似去重 —— 已闭环（Trae `2ce6060` ＋ `8201ce3`／WB 2026-11-02 21:15、21:45 两次复验成立；2026-12-01 WB 补翻状态标记）**：结果内两两余弦超阈值的**保留一条**（留 score 高者），防 8 条里 3 条说同一件事。⚠️ **原标 `🔵 已派 Trae（2026-11-02 20:40）` 未更新** —— 正文早已写「已交付并复验成立」、连降阈值复验都补了，**只有状态标记漏翻**，此后一直显示为在飞。
        - 判据：① 构造 3 条近似 ⇒ 只出 1 条；② **负证**：不同主题的条 ⛔ 不得被误删（构造 3 条不相关 ⇒ 3 条全在）；③ 去重阈值与 ②.2.1 的门参数**是两个参数**，⛔ 不得共用一个。（⚠️ 原写「`minScore`」**键名有误**：实为 `recallDelta`／预留的 `recallMinTop`，派发时已按真实键名写）
        - **WB 派发前实测前提**：`cosineTopK` 已带 score（`recall.ts:59-87`）；**候选池＝全量**（`index.ts:588`，⛔ 不受 topK 截断影响）；插入点＝`applyRecallGate` 之前；**降级路不动**（`index.ts:500-503` 时间倒序无分数）。判据扩为 **D-1～D-8**（增：插入点／降级路／可观测 removed=N／部署件同 sha／四探针回归）。⚠️ 阈值初值 0.95 是**拍的**，须先扫分布再定。
        - ✅ **已交付并复验成立（Trae `2ce6060`／WB 2026-11-02 21:15）**：WB **独立复跑** p223 **10/10**、p02 **21-0**／p08 **12-0**／p221 **13/13**／p222 **12/12**；部署件与 src 产物**同 sha `d8589a32…`**；Tier0 新增 629 行**零凭据形态**。读码核：只与已保留条目比（链式近似不整簇压）、无向量条目一律保留。⚠️ **WB 自曝**：p222 证据目录硬编码，复跑**覆盖了她的原件**（同 11-01 的错，又犯）。
        - ✅ **降阈值单复验成立（Trae `8201ce3`／WB 21:45）**：`0.86` 零残留；p221 `judge(` 改动 0 处（只加隔离配置）；WB 独立复跑 p223 10/10／p221 13/13／p02 21-0／p08 12-0／p222 12/12；`index.js` 部署件同 sha `ad617036…`。⚠️ 她越界多动了 p223（我稿未划），WB 核为**阈值常量跟随**、断言判定条件一字未变 ⇒ 合理适配非放松。
        - ⭐ **② 向量召回口径（P0 地基）全闭环**：②.1 一期 ✅／P8 排除本会话 ✅／②.2.1 相关性门 ✅／②.2.2 注入可见化 ✅／②.2.3 近似去重 ✅（阈值 **0.80**）。⇒ **P1「搬家」（长期记忆双写＋人审／记忆迁移）可开**。
          - 📊 **阈值分布读数**（`D:/Code/_trae-evidence/p223-dedup/scan-distribution.json`）：**组内**（同义改写 18 对）min **0.7567**／mean 0.8344；**跨组**（不同主题 135 对）max **0.5401**。覆盖率：≥0.75 ⇒ **100%**；≥0.80 ⇒ **61%**；≥0.86 ⇒ **22%**（**交付版默认 0.86**，她取保守端：误合并代价高于漏合并）。
          - ⭐ **WB 倾向：降到 0.80**。理由：跨组 max 0.5401 ⇒ 0.80 仍留 **0.26 余量**（不误合并不同主题），而覆盖率 **22% → 61%**；0.86 只多 0.06 余量、却丢掉近 2/3 该合并的条目。**0.86 的去重近乎不生效**。
          - **代价**：p221 的 T-1a 臂（人工向量两两 0.855）会被去重生效 ⇒ 该臂须**显式隔离**（传 `recallDedupThreshold: 1.01`）。⚠️ 这是**装置适配**（那臂测的是门的分数梯度、不是语义多样性），⛔ 不是改断言放松判据；她不自行改既有件，故请裁。
      - ⛔ **本期未拆出去的两项（附理由，防日后被当漏项）**：**时间衰减**（属"更优"不属"错的"，且判据未清：衰减系数怎么定没有依据）／**注入位置与条数的结构变更**（现有 `recallLimit` 已可配，改结构要先有 ②.2.1 的读数，否则是拍脑袋）。
      - 📌 **串行顺序**：②.2.1 → ②.2.2 → ②.2.3（本项目默认串行，不并行）。每块单独派发、单独复验。
      - **〈分数分布实测 · 2026-11-01 00:22 · WB · 3 用例 × 10 条〉**（探针 `harness/scripts/embed-probe/p02b-score-dist.mjs`，产品件同款 `bge-small-zh-v1.5` / 512 维；读数落 `p02b-score-dist.json`）：**结论：单一绝对阈值不可用，`minScore` 这一版设计作废。**
        | 用例 | high 区间 | mid 区间 | noise 最高 | 间隙(high.min − noise.max) |
        |---|---|---|---|---|
        | 召回排除本会话 | 0.613–0.696 | 0.513–0.559 | 0.509 | **+0.104** |
        | 存档三态 | **0.345**–0.589 | 0.385–0.603 | 0.315 | **+0.030**（脆） |
        | 构建与部署 | 0.606–0.744 | 0.453–0.467 | 0.304 | **+0.301** |
        - ⚠️ **决定性读数不是间隙，是 high 组内部落差**：「存档三态」那组里 `0.589` 与 `0.345` **都是高相关** —— 因为 0.345 那条是「不能把『我方没采到』记成『我方没给』」，**换了一套说法**，字面与 query 几乎不重合。⇒ 单一绝对阈值**会正好挡掉这种最该被召回的记忆**（它是有判断价值的那条），同时放过 0.509 的字面噪声。
        - ⇒ 这就是 ②.2.1 改为「双门 ＋ 小 k」的直接依据；判据第 ③ 臂（换说法的条不得被挡）是本设计的**核心风险点**，⛔ 不可删。
        - ⚠️ **样本量边界（必须写明，防过度外推）**：3 query × 10 条，语料为 WB 自造、非真实记忆库分布；未测长文/多语言/超短句。⇒ 参数初值可给，但**须标「可被后续实测推翻」**，且**扩样是独立一步**（见下）。
      - ⚠️ **扩样（待派，可交给协助方）**：把语料从 3×10 扩到 ≥10 query × 30 条，覆盖「换说法/长文/超短句/多主题混排」四类易错形态，复用同一探针。判据：出分组统计表 ＋ 复算 high 组内落差；⛔ 不得改探针口径（只加语料）。⚠️ 这一步属机械扩样，**判断语料归类仍需 WB 复核**。

    - 📐 **源码层事实（2026-10-30 核，供②落地估量用）**：`plugin-s4-memory/src/index.ts` 的 `recallLimit: 8`（`:66`）与 `dbPath`（`:38`）**均为配置项、非硬编码**；`memories` 表**已有 `session_id`**（`:108` 唯一索引、`:112` 写入），**只有召回 SQL（`:116`）没有 `WHERE`** ⇒ 若日后确需会话过滤，是加一行、不是改架构。⚠️ 「插件 dbPath 硬编码绕过 DSH_HOME 隔离」是我 10-30 上午的**误判**（实为配置里写了绝对路径值），但**结论仍成立**：换了 home 不等于换了库，**配置里的路径必须逐条核**。

**P1③ 长期记忆写入 ＋ 人审**

    - **③ 长期记忆写入 ＋ 人审**（写入侧，拆三块）：
      - [x] ✅ **③.1 · 写侧挂点**：`archiver.py` 的归档触发 → **TS 插件挂 `session/` 事件流**。判据：一次真实会话 ⇒ 记忆走**新路径**入库（⛔ 不经老 backend）；负证：老 backend 的写路径不再被调用。
        - ✅ **已交付并复验成立（Trae `d20e27f`，WB 2026-11-03 22:34 独立复核，⛔ 非采信自报）**。WB 回源读数：`kind!` 无默认值 ✅ ／ 索引 SQL 实读含 `WHERE kind='transcript'` ✅ ／ `insertRow` 带 `'transcript'` ✅ ／ 新文件 `write.ts` 的 `insertMemoryRow` 带 `'memory'` 且注释明写「⛔ 不挂任何自动触发」✅ ／ `selectMissingVectors` 带 `kind='memory'` ✅ ／ **两条召回 SQL 一字未改（L-8 守住）** ✅ ／ `selectRecent` 未被多加过滤 ✅。六条 SQL 与〈kind 归属表〉逐行对过。
        - ⚠️ **两条边界（照实记，⛔ 别读成"全闭合"）**：① **L-4 是程序内直调**（`insertMemoryRow` 直接调用），**非产品路径** —— 她已如实标注；真实人审闸在 ③.2。② **L-5 只用 fake-ctx 臂**验证"老 backend 零调用"，**未跑 backend 服务端日志** ⇒ 未达到原判据要求的强度，属**边界未闭合**，待 ③.2 接线时补真。

        - ⚠️ **B 案表重建的两条前置（④.1 迁移必读 · WB 2026-11-04 从 `log-trae` 派发稿承接过来，该段已清）**：① **本机 SQLite 3.51.2（Node 内嵌 `node:sqlite`）不能给有数据的表加「无 DEFAULT 的 NOT NULL 列」** ⇒ 加 `kind` 必须走**表重建**（建新表 → 搬数据 → 改名），⛔ 不是 `ALTER TABLE ADD COLUMN`。② **`INSERT OR IGNORE` 会静默吞掉唯一冲突** ⇒ 验唯一性的负证用例须用**裸 `INSERT`**，否则负证永远"绿"。
        - ⚠️ **探针改判已核（不是放宽）**：`p02` 的 `P3-vector-persisted` **反转为** `P3-transcript-no-vector`（`n===1 && m===0 && t===1` 三条件同锁，**比原断言更严**），非删除；`p08` 夹具由"事件流流水"改为直种 `memory` 行（理由：召回候选＝长期记忆）。⚠️ 但 **`p08` 当时不能证明"召回只看 memory"** —— 召回过滤属 ③.4；✅ 该空白已由③.4的 p34 混合数据负证补齐（2026-11-22 WB 复验成立）。
        - ⚠️ **表结构裁决已定（B 案 · 老大 2026-11-03 21:12 拍）**：`memories` **单表 ＋ 新增 `kind` 列**（`transcript`＝原始消息流水 ／ `memory`＝提炼摘要）。⛔ 不拆表、⛔ 不改表名。背景与两案对比见 `docs/terminology.md` §1.2 `memories` 条。
        - 🔴 **B 案必须与写侧同批定死的三条**（缺任一条 ⇒ 本块做完＝把隐患焊死）：
          1. **`kind` ⛔ 不得有 DEFAULT** —— 一旦有默认值，漏写 `kind` 的 INSERT 会**静默落进某一边且不报错**。要求 `NOT NULL` ＋ 无 DEFAULT ⇒ 漏写即报错。（同族判据：靠自觉的过滤不成立。）
          2. **`UNIQUE(session_id, source_event_seq)` 须改为部分索引** `WHERE kind='transcript'` —— 摘要不是"某一条事件"、无 `seq`，共用唯一索引必撞。⚠️ 落地步：`DROP INDEX idx_memories_session_seq` → `CREATE UNIQUE INDEX ... WHERE kind='transcript'`（`plugin-s4-memory/src/index.ts:289-290`）。
          3. ⭐ **召回看哪个 `kind`** —— 见下方〈读写路径 kind 归属表〉，逐条定、⛔ 一刀切。
        - 📋 **读写路径 kind 归属表（WB 2026-11-03 21:14 逐条核过 · 6 条 SQL 全覆盖）**：
          | 行 | 查询 | 用途 | kind 处置 |
          |---|---|---|---|
          | 299 | `insertRow` | 每条用户消息即时入库 | **显式 `kind='transcript'`** |
          | 304 | `selectRecent` | **整库非空探针**（判「真空库」vs「过滤后为空」，P8-d） | **⛔ 不加**——它判的是整库有没有行 |
          | 307 | `selectRecentFiltered` | 时间倒序**降级路召回** | **＋ `WHERE kind='memory'`** |
          | 310 | `selectVectorRows` | **语义召回** | **＋ `WHERE kind='memory'`** |
          | 313 | `selectMissingVectors` | 老库 `embedding IS NULL` 回填 | **＋ `WHERE kind='memory'`**（理由见下条） |
          | 316 | `updateEmbedding` | 按 id 回填 | 不用改 |
        - ⚠️ **`transcript` 行不再算向量（2026-11-03 定）**：召回只走 `kind='memory'` ⇒ 流水的 embedding **没有消费方**，新流水行 ⛔ 不再算；`startBackfill` 一并只挑 `memory`。**老库已算的行保留不删**（不返工）。⚠️ 这条不定，`startBackfill` 会继续给流水补向量、白烧。
        - ⭐ **为什么「时间倒序降级路」也只看 `memory`（⛔ 别再当它是"短期记忆"）**：短期记忆属 `product-positioning.md` 2.4.1，**载体是 DSH 的 `session` message history**（append-only ＋ `compaction`），**⛔ 不经本表**；本表两条召回路（语义 top-k ＋ 时间倒序降级）**同属 2.4.2 长期记忆**，降级路只是语义路不可用时的替代形态 ⇒ 两条都该只看 `memory`。
          ⚠️ **本条留作防复发**：WB 2026-11-03 当晚曾误判「降级路是短期记忆、改成 memory 会把短期记忆搞没」，**差点把自己写对的判据改坏**。⇒ 判「某个读路径属于哪个子项」时，**先回 `product-positioning.md` 认子项载体，再动判据**。
        - 🔴 **顺序约束：召回改造 ⛔ 不得与写侧同批落地**。③.1 落地那一刻库里**一条 `memory` 都没有**（全是 transcript）⇒ 若同批改召回，召回立刻全空、触发 `RECALL_PLACEHOLDER`，而现象上会和「写侧没写进去」混成一团、无法归因。⇒ **顺序**：① 先通写侧并**实测写出过 `memory` 行**；② 再改召回；③ 或先做 ④.1 把老 backend 那 54 条摘要搬过来、库里先有 memory。
        - ⚠️ **判据抠歧义**：主判据「记忆走**新路径**入库」⛔ **不是"把 `insertRow` 换掉"** —— `insertRow`（流水，`kind='transcript'`）**继续留着**；本块要做的是**新增一条摘要写入路径**（`kind='memory'`，落在 ③.2 人审闸之后）。两条写路径并存。
        - ⚠️ **同表方案的固有代价（如实留痕）**：每个新增查询都必须记得带 `kind` 过滤，**这是靠自觉**。⇒ 缓解要求：① 上述 2／3 两条用「部分索引 ＋ 负证」把漏过滤变成**可观测失败**，而不是靠人记得；② 后续任何新增读路径，判据里必须显式写它看哪个 `kind`。
      - 🔀 **③.2 → 拆 ③.2a ／ ③.2b（2026-11-03 22:44 WB 拆，老大「按这个落」）**
        - **为什么拆**：WB 2026-11-03 实证 `ctx.get('llm')` 返回 `LlmRuntime`，其方法全表只有**目录／路由／计费／发现**类 —— `registerAdapter`／`listProviders`／`listModels`／`resolveModelInfo`／`registerConfigurableProviders`／`discoverModels`／`remoteDiscoverModels`／`providerRetryPolicy`／`imageRequestPricing`／`fileRequestText`，**一个 `generate`／`complete`／`stream` 都没有** ⇒ **插件拿不到「给一段 messages 出文本」的入口**。⛔ 不先定这条，③.2b 的判据全建立在空输入上。
        - [x] ✅ **③.2a · 摘要生成路径选定 —— 已定 (a) subagent**（2026-11-04 探针实证，Trae `69e0c0d`；WB 复核成立）
          - **核心读数**：`ctx.agents.currentInitiator()` 在 `session/` 事件回调里**有值**（`{"kind":"agent","id":"session-…","ctor":"ReactLoopAgent","hasSession":true}`）；`ctx.subagents.start('spawn', {prompt,parent,signal})` 能起、能跑完、能取回纯文本 `"OK"`。
          - ⚠️ **时序硬约束**：**从 `turn/start` 起**才有 parent；此前 4 个事件（`permission/preset`／`sandbox/mode`／`approval/policy`／`agent/inbox/spliced`）**均为 `undefined`**。另：`ctx.inject` 时服务可见但 **provider 未注册**（`providers=[]`），首个会话事件才见 `["spawn","fork"]`。
          - ✅ **负证已做**：`setTimeout` 内 `currentInitiator=undefined`、`requireInitiator` 抛 `no initiating agent is active`；注入回调内亦 `undefined` ⇒ 证明"有值"**不是恒假读数**。
          - 🔴 **三条实现硬坑（探针踩实，⛔ 落地时别踩）**：① **探针/插件包必须有 `package.json`**（缺则 `turn/end` 报 `REQUEST_EXTENSION`、根轮次空响应 —— 与插件代码无关，是包形态）② **委派时机**：⛔ 别在 `turn/start` 里立刻起，改为**捕获 parent ＋ 等根 `turn/end` + 200ms** 再委派 ③ **关闭顺序**：`harness.close()` 必须等子 agent 落 `done` 帧，否则子 run 被掐成 `aborted`。
          - **未闭合**：`turn/start` 直起是否真冲突**未单独复测**（坑 1 排除后未再验；按稳妥时序选型，不影响 (a) 成立）。
          - ⛔ **诚实边界不变**：本块只定路径，**不产出生成实现**。原 (b)(c) 两选项**不再评估**（(a) 已可执行）。
        - [x] ✅ **③.2b · 人审闸 —— 已交付并复验成立（Trae `5a93d0b`，WB 2026-11-04 21:10 独立复核，⛔ 非采信自报）**：**确认（可编辑）后才入库**。
          - **WB 回源读数（自己从证据文件读的，⛔ 未采信其表格）**：`reject` 臂 `memories(kind='memory')` **rows=0** ／ `approve` 臂 **rows=1 且 content 逐字一致** ／ **W-3 编辑臂** `staging.status=written`、入库 `B句`、**`A句` 在库中零命中**（`_trae-evidence/probe-32b/2026-11-04T12-52-51-793Z/edit/`）／ **W-7 负证** `bypass-reject` 臂 **rows=1**（闸失去判别力 ⇒ 证明 W-1/W-4 不是恒绿，`…T12-57-10-803Z`）／ 部署件 `lib/write.js` 已核**无短路残留**（`requestApproval` 真调用在）／ `backend` **179 passed / 3 skipped**（WB 自跑）。
          - **实现形状**：staging 表 `memory_write_staging` ＋ 审批表决 ＋ **唯一落库点**（`write.ts` `approveAndWrite` 内，批准后**重读 staging** 再写 ⇒ 这才是"编辑后确认入编辑版"的落点）。
          - 🔴 **三条硬坑（探针踩实，⛔ 下一代/迁移时别踩）**：① **`session/event` 回调里不能同步调审批** —— session 日志正在发布 append，重入被拒（原文 `session append cannot reenter while another append is being published`）⇒ 用 `setTimeout(0)` 跳出发布栈，turn 仍 open；② **服务 ⛔ 不能 provide 到根 ctx** —— `ctx.root.provide(...)` ⇒ cordis 报 `service "memoryWriteGate" has been registered at <root>`、**插件树加载失败**，须在自己 ctx provide、兄弟插件 `ctx.inject([...])` 等就绪；③ **同一个插件 ⛔ 不能装两行** —— profile 已带 `larry-s4-memory` 行，重复 insert ⇒ `apply` 执行两次 ⇒ `provide` 冲突。
          - ⚠️ **诚实边界（照实记，⛔ 别读成"人审全通"）**：全用**本地策略答者**，不证明真人前端可审（归 `DSH-3.8`）；用**假摘要**，不证明生成端质量（归 ③.2a 实现块）；**触发点仍是装置在 `user/message` 处发起**，产品真正的触发（生成完摘要后）属下一块 —— 本块只证闸本身。
          - 🔴 **「可编辑」这三个字经接口实测已改判**（WB 2026-11-04 20:26，读类型定义非注释）：`ApprovalService.request(req)` 返回 **`Promise<ApprovalOutcome>`**，`ApprovalOutcome = 'allowed-once' | 'rejected' | 'cancelled' | 'unavailable'`（`allowed-once` 为唯一授权），`ApprovalRequest` 字段只有 `agent／toolName／callId／reason／signal`。
            ⇒ **审批闸只能表决，⛔ 回传不了任何内容** ⇒ 「编辑后确认」**必须拆成两个通道**：审批只答过/不过；**编辑后的内容走独立暂存通道**（暂存文件／staging 表，形状由执行人定、只要可验）。⚠️ 原措辞预设了接口不存在的能力，⛔ 别按原字面实现。
          - 🔴 **第二条硬约束：没有 open turn 时 ask 直接被拒**（同段类型文档原文：*"The request requires an open turn … an idle ask rejects before appending anything"*）⇒ 闸**只能挂在 turn 内**的事件上；turn 外（异步收尾／定时）调用拿不到 `allowed-once`。这是设计、不是 bug。
          - 🔴 **第三条：`write.ts` 目前是孤岛**（`grep -rn "writeMemorySummary\|insertMemoryRow" src/*.ts` ⇒ 仅 `write.ts` 内部互调，`index.ts` 零引用）⇒ 本单的活正是**把它接进真实写入路径并把闸包在中间**。
          - **判据**：未确认 ⇒ ⛔ 不入库；**编辑后确认 ⇒ 入编辑后的版本**（⛔ 不许入原文）；⛔ 不许出现「默认全入」的旁路。
          - ⭐ **有现成范式**：`plugin-approval-probe` 的 `ctx.approval.request({ agent, toolName, callId, reason, signal })`，`reason` 可带 `case=<名>` 供本地策略答者作答 ⇒ **可先用本地答者验机制**，真人前端点击那条随 `DSH-3.8`（⛔ 不必等它才能开工）。
          - ⚠️ **接线位置**：`write.ts` 的 `writeMemorySummary(db, input, hooks)` —— 只在批准后调用；`afterInsert` 钩子留给向量／双写（见 ③.1 边界 4）。
      - [x] ✅ **③.2c · 摘要生成端（草稿）—— 已交付并复验成立（Trae `e39550b`，WB 2026-11-04 23:52 独立复核）**（**前置＝③.2a 选型 ✅ (a) subagent ／ ③.2b 闸 ✅ 已成立 ／ 老大 2026-11-04 21:36 定「全文起草」**）：AI 起草 → 进 staging → 人审改 → 确认后入库。
        - ⭐ **归属规则（本次讨论唯一能落正本的结论）**：**归属看「谁确认的」，不看「谁起草的」**。草稿不进库、**没有归属**；确认那一刻成为**确认者**的记忆。⇒ ✅ **已落正本（2026-11-04 22:20，Qoder `f22c567`；WB 复验成立）**：`docs/la-space/requirements.md:52`，措辞带边界（**限记忆／摘要**；项目资料仍按 Q3a、共享信息区仍按 Q3b）。查重 WB 用父提交 `f22c567^` 独立复跑 = 零命中。
        - **三项增强（`write.ts` / staging）**：① **`original_content`** —— 保留**首次 staged** 的内容，后续编辑**不改它**（用途＝质量基准：能答「改了多少」「总在改哪一类」）；② **`author`** —— 记**谁起的草**（当前只有一个 agent，但字段现在就要有，等灌了数据再改就要写迁移）；③ **`mode`** —— `'draft'`（全文起草，**本期做**）／`'index-only'`（只给编目，**只留字段不做实现**）。
        - 🔴 **prompt 要求与 Python 侧不同（这是本块的关键设计，⛔ 别照抄 `archiver.py`）**：起草的价值**不是"省打字"，是"给判断一个对象"** ⇒ 摘要必须是**明确、可挑错、带理由**的要点式（每条写「记什么 ＋ 为什么值得记」），⛔ **不写成圆滑成品** —— 圆滑的稿子不给把手，要么全盘接受、要么推倒重来＝等于没帮上忙。
        - **触发时机（WB 建议值，可调，⛔ 未与老大确认到具体数值）**：按**会话消息数阈值**触发（初值 **20 条**／会话），攒够才有摘要价值；⛔ 不做「每 `turn/end` 都生成」（既贵又碎）。⚠️ 阈值属产品参数，**落实前须老大过一眼**。
        - **诚实边界**：本块只做**起草链路**（生成→staging），⛔ 不证摘要质量（质量由人审后的编辑量反向观察）；⛔ 不证"主观性"（单 agent 阶段无对照）。
        - **WB 复验读数（自己跑／自己读）**：Y-1 迁移动真（旧表 7 列→10 列、二次幂等）；**Y-2 核心**（`update(B)` 后 `content=B句`、`original=A句`）；Y-5 真链路（入库编辑版、`original_content`＝草稿原文、两者不等）；Y-6 正负证（阈值 3／6 各自成立）；**backend 179 passed**（自跑）。实现＝`write.ts` 三字段＋列级迁移、`index.ts` 阈值触发＋`buildDraftPrompt`（249 字，含「每条两句／为什么值得记／⛔不套三段式／⛔不用人名」）。
        - 🔴 **一条部分闭合（照实记）**：§9-1「样本中性化」**只做到去名字、未做到去特征** —— `grep -rl "窗台|晒太阳" _trae-evidence/probe-32c/` ⇒ **34 个文件**仍在（含修复后的跑次）。⚠️ **原因是示例本身没洗干净**（派发稿与约束文本都写「XX 喜欢在窗台上晒太阳」）⇒ ⛔ **不归执行方**。**下次判据**：示例连意象都不许跟任何一位沾边，用「XX 喜欢某种天气」这类；结构留着、内容换成跟谁都不搭的。
      - [x] ✅ **③.3 · 语义字段口径——已闭环（老大 2026-11-22 裁），本阶段不新增三字段、无代码交付**：原拟迁移 `is_active`／`last_hit_at`／`source_role`，现分别处置，不再作为一组捆绑实现。
        - ✅ **`source_role` 删除（老大 2026-11-22 裁）**：人格角色切换机制同时砍掉；不换名为 `resident_id`。归属由「当前会话 → 居住者独立库」的绑定与物理隔离表达，确认者库即记忆归属；当前单 profile／单 `dbPath` 原型不得误称为分库已完成。11-03「不改名只钉语义」是此前人格角色仍成立时的历史结论，现已失效。
        - ✅ **`is_active` 删除（老大 2026-11-22 裁）**：它只在旧 backend `memories` 存 0／1 软删除标记；该实物表当前 **0 行**，`deactivate_memory()` 无调用方，长期召回直接读 Chroma、并不消费该字段，DSH 原型表也无此列。⇒ 无存量、无消费者、无迁移对象，不迁。
        - ✅ **`last_hit_at` 移至 2.4.4（老大 2026-11-22 裁）**：本期不实现、不迁移，⛔ 不为凑「字段非空」写成第二个 `created_at`。到保鲜与代谢阶段先定义「命中」及保留权重消费者，再与 `priority` 一起决定字段和更新点；模型是否真正「使用」不可可靠观测，不拿它当命中判据。
        - 📌 **记忆维护新口径（老大 2026-11-22 定，后续设计用，不形成当前代码派单）**：DSH 不承接「用户手动删除单条记忆」入口，允许 AI 自己管理记忆；控制对象是**整代数据版本／快照**，不是单条 active 标记，记忆库与向量派生应基于原始数据做全量更新。⚠️ 若删除表示「以后也不要恢复」，删除意图必须作为后续重建的输入／规则保留，否则全量重建会把它重新生成。当前 DSH 已是 SQLite＋向量同表，旧 backend 的 DELETE API 与 Chroma 形态不直接搬进新设计。

#### DSH-4 · ④.1 记忆迁移 ＋ 召回等价性验收 ✅ **已归档（2026-12-23）**

> **来源**：2026-12-23 由 `TODO.md`「DSH-4」段迁出（正文逐字）；冷快照，⛔ 不就地更新；段内 `:N` ＝归档前 `TODO.md` 行号，`file:N` 为该文件自身坐标。

- [x] ✅ **④.1 记忆迁移 ＋ 召回等价性验收**（Trae `88e9f9c`，WB 2026-12-16 19:5x 复验成立）：无需全量重嵌（漂移 `2.2e-7`；硬前提＝预处理严格对齐，任一项不对齐会产生 0.77 级假漂移，须写成判据）＋ 迁移前后召回抽样比对。⚠️ P8 已覆盖部分不重演（`embedding` 列／54 行 id·content sha／回填=54，`b07b65f`）；③.3 三字段均不在本期迁移；旧 Chroma「只能重灌」约束已解除。
  - **复验（WB 2026-12-16 19:5x）**：交付 `harness/scripts/migrate-backend-memories.mjs` ＋ `p41-migrate-equivalence-probe.mjs` / `p41-python-embed.py`；**WB 独立复跑 p41 → PASS=15 FAIL=0**；pytest `212 passed, 3 skipped`。现场：后端 `larry.db:memories` **0 行**、老 Chroma **0 向量** ⇒ 实库 **0→0**（无存量可迁）；`.dsh-home/larry-memory.db` 53 行无 kind ＝ transcript 流水（非摘要）。合成源 160 条：迁到位 160/160（id|content sha）、幂等（重跑 0 迁 160 sk）、dry-run 零写；漂移 N=176 cosine min 0.9999999999995641 / maxAbsDiff 1.69e-7；**预处理四项逐条判据过**（lowercase / CLS pooling / L2 normalize / max_length 512）；召回等价 Q=16 → top-1 16/16、top-5 16/16、排序 16/16。**接受**：`session_id='legacy-backend'`、`source_event_seq`=源 id 两个语义决定；**P-4 边界（超长文本 SEP 缺 1 token → cos 0.9994）本轮不动**（留观测）。
  - ⚠️ **老大 2026-12-16 19:55 评**：迁移意义不大 —— 目前纯测试数据（memories 0 行），还没真实数据迁入。本单交付（迁移脚本＋p41 探针）**仅作将来有存量时的备用件，不计完成线功劳**；A 档 ③ 实为「空集」（无活资产可迁）。

### B1-c 迁移 · 执行边界政策（2026-12-06 归档）

> **阶段身份**：执行边界政策 B1 系列 · B1-c 迁移（脚本断言接入／a-1″ 播种／P1 证据元数据／015 复验）；收口依据＝WB 2026-12-06「十项全绿」。
> **冷快照声明**：本段由 `TODO.md`「B1-c」段迁入（2026-12-06），正文逐字保留迁出时的完成态与过程记录；⛔ 不再更新。
> **坐标系**：段内裸 `:NN`（如 `:457`）与 `file:NN` 均为**迁出时（2026-12-06）原 `TODO.md` 的行号**，此后编辑会漂移 ⇒ 按「日期＋关键词」检索；「本条」「上方」等自指按原 `TODO.md` 语境理解。
> **来源与边界**：迁出来源＝2026-12-06 订正后的 `TODO.md`（段内七处不一致先清后迁）；未决项（远端 5 个 CVM 入口迁移）**不载于本段**，承接位在 `TODO.md`〈执行边界政策〉B1-c 指针下；判据正本在 `docs/local-env.md` §18 附一／附二与 `docs/ai-governance.md:186`。

  - [x] ✅ **B1-c 迁移（2026-12-06 已核可收口，十项全绿；WB 2026-12-06 20:0x 核可，千绪 2026-12-06 归档；⚠️ 原写「等砚砚两条修法完后收口」已过期 —— 两条修法 12-05 `f74f51c` 已完成、`381` 12-06 已通（PASS 22／FAIL 0）；⚠️ **原「唯一阻断＝a-1″ 原型」已解除（WB 2026-12-05 复核）**，真实遗留见下方三条）：清单 `harness/scripts/la-run-startpoints.md`——**60 脚本**、29 个真 dsh 入口（**本地 23**＋远端 5）⚠️ 原写 61／24 —— `bridge.mjs` 已删（2918db3）；计划本地 23 迁、例外 1（`run-372`）、远端 5 本轮不迁。旧「7／23／10」均已作废。gate 已 PASS（月月 `81649f8`，四条件满足）；`probe-guard` 断言与 `markUnguarded` 已接入（20／24 文件）。
    - **a-1″（已裁定）**：只 junction 确定只读项，`@larryagent` 实拷本地。三条硬约束：① 逐项白名单（⛔ 黑名单）；`.modules.yaml` 必须实拷；② `.pnpm` junction 前先证 dsh 不写它（文件数＋hash 为主）；③ 原型须交四条零写入证据（源 node_modules 条目数／`@larryagent` 列表且不多 `.bak-*`／`.pnpm` 文件数与 mtime／`sdk/` 顶层 mtime）。`p02-dsh-integration` 已改 a-1′（`1d188e1`）**✅ WB 2026-12-05 20:0x 已复跑：P4 判据 2/2 PASS，源 `node_modules` 22231 文件十分钟内零改动（零写入成立）**；其余 **10 个已铺 a-1″**（见下条；⚠️ 原写 11 —— 误把守卫件 `probe-guard.mjs` 算作入口，WB 2026-12-06 订正）；`33b-remote-approval` 因 `dsh plugin add` 会重写整个 node_modules，保留整拷。
    - **P1 证据元数据**：`summary.json` 增 `seed_mode`＋`elapsed_s`，目录名建议 `<ts>-<mode>-<sec>`；判据＝同一入口新旧两版不读正文、只看元数据可分辨。
    - ⚠️ **更正（WB 2026-12-05）**：原写「`elapsed` 恒 null」**不准确** —— 实测 `summary.json` 顶层只有 `when`／`findings`／`evidence`，**`elapsed` 这个键根本不存在**。「null」与「无此键」是两回事。
    - 🟢 **代码已落（WB 2026-12-05，`probe-guard.mjs`）**：新增 `writeSummary(evidenceDir, payload, {startedAt})` —— **强制合并** `seed_mode`／`seed_ms`／`elapsed_s`／`elapsed`（未播种则显式 `null`，⛔ 不留缺键歧义）；`seedProfileHome` 改为**返回元数据**并记 `lastSeedProfileHome()`。
    - 🟢 **已接入 5 个入口**（有 `summary.json` 的；⚠️ 原写 6 —— 把定义处 `probe-guard.mjs` 误算为入口，千绪 2026-12-06 实测订正）：`probe-32a`／`32b`／`32c`／`run-381-driver`／`workspace-probe`；另有 `live-smoke`／`run-34`／`verify-a` **本就不写 summary**（未改）。
    - ✅ **已实跑 4/5（WB 2026-12-05 20:0x，需 key 的 381 见下）**：`probe-32a` `seed_mode:"a-1″"`/`seed_ms:316`/`elapsed_s:7.2`｜`probe-32b` `683`/`53.6`｜`probe-32c` `571`/`97.2`｜`workspace-probe` `840`/`22.2`。**判据当场生效**：三行并列，不读正文即可分清新旧（12-02 两轮无 `seed_mode`，12-05 有）。🟢 **`run-381-driver` 已实跑（砚砚 2026-12-06，两轮）**：无 key 轮 `seed_mode:"a-1″"`/`seed_ms:55`/`elapsed_s:46.4`（`PASS 18／FAIL 0／OBS 8／未验 1`）｜有 key 轮 `seed_ms:54`/`elapsed_s:271.2`（`PASS 22／FAIL 0／OBS 11／未验 0`）；证据 `_trae-evidence/381/run-2026-12-06T11-04-44-391Z` ＋ `…T11-16-52-680Z`（🟢 WB 2026-12-06 独立核 `summary.json`）。✅ **5/5 全部实跑、无剩余**（⚠️ 原写「剩 1 个未实跑、待点名」有误：全仓 `writeSummary` 调用点实测＝5 个，5 个均已实跑；千绪 2026-12-06 复核订正）。
    - **checklist 须补**：`.ABORT-<ts>` 作废现场的保留期限与位置（曾有现场被人工清理的先例）。
    - ✅ **已定并落 checklist（老大 2026-12-05 14:5x 裁）**：**永久保留、不设期限**；位置＝原位 `<执行根>.ABORT-<ts>`（仍在 `D:\LA-runs\` 仓外）；**跑的人在回报里列出本次产生的 `.ABORT-*` 全路径**，⛔ 不核即视为回报不完整。占用过大时由老大另想办法，跑的人不自行清。
    - ✅ **顺带补了 `LA-runs` 索引**：`la-run-startpoints.md` §6 顶部加了「`D:\LA-runs\` 是什么、规矩在哪」，指向正本 `docs/ai-governance.md:162`（定义）／`:170`／`:176`（硬约束）。✅ **docs 正本已落（千绪 2026-12-05）**：`docs/ai-governance.md:186` 已有「作废现场永久保留、不设期限」政策句——原「docs 未改、需千千执行」句已过期（WB 2026-12-06 指出）。
    - **过程纪律（本轮定）**：未闭环单清理须双向独立清单取交集（⛔ 单向参考；简化须另一方事后复查且看 git）；清理前先问「这段是不是有人正在照它执行」；派单引用方案文件＋版本、变更主动追发；复验方判「证据不足」须给「缺什么、在哪找」；⛔ 今后派给月月的条件单一律落 TODO，不落活日志。
    - **复跑状态（WB 2026-12-06 订正 —— 原写「`verify-a`／`run-381`／`bridge` 未跑」已全部过期）**：🟢 `verify-a` **12-05 已跑**（`ALL PASS` 含反向对照 B-1，证据 `_wb-verify/p1-verifya`）｜🟢 `run-381` **12-06 已跑 real 臂**（real 路核心判据全成立，见上方 381 条）｜⛔ `bridge` **不是待验收、是待删** —— 砚砚 12-05 已答「标待删、等新台子」；**老大 2026-12-06 裁定删除**（`bridge.mjs`＋`index.html`＋`README.md` 三件套）。🟢 **删前核三条**：① 全仓**零代码调用**（`grep` 仅命中日志／归档的历史记述）；② **教训已在位** `docs/local-env.md` §13「两条永久操作纪律」（明写权威、不随归档失效）—— 砚砚那句「装置可删但教训不能跟着删」已落实；③ 目录内**仅此三件**、git 跟踪下无未提交改动。
**⚠️ 原写「`p02` a-1′ 改法未复跑」已于 2026-12-05 20:0x 复跑完成（见上方 a-1″ 条：P4 判据 2/2 PASS、源 `node_modules` 22231 文件零改动）—— 该句是旧句未清，与上方矛盾，WB 2026-12-06 订正删除。**
    - 🟢 **381 real 臂首跑（WB 2026-12-06 18:37，经 `la-run` ＋ 老大临时测试 key）**：`PASS 15 / FAIL 7 / OBS 11 / 未验 0`，耗时 264 s。**real 路核心判据全部成立**：`J4-real-a`（真 dsh 出站审批请求被 driver 接住、字段原样、**未自答**）✅｜`J4-real-b`（上层答 `rejected` ⇒ 经 driver 回填、DSH 侧收到、被保护动作被拦）✅｜`J5-b`（driver 侧 ↔ DSH 侧插件日志对同一条请求各自留痕，requestId 同值）✅｜`J5-c`（第三条腿：`plugin-sdk-relay` 中继日志同链，服务过 initialize/session·prompt/shutdown）✅｜`J4-real-e`（真 dsh 路 fail-closed 旁证：silent 变体收工时探针落 `unavailable` 而非放行）OBS✅。**桩路 J1 全链亦 PASS**（`J1-a`~`J1-e` ＋ `J1-f` 空改动不追记的 OBS）。
      - ⚠️ **7 条 FAIL 的性质（WB 判定：跑法问题，非装置故障）**：`J3-f`/`A1`/`J4-a`/`J4-b`/`J4-c`/`J4-d`/`J5-a` **全部是桩路判据**（对端 = stub）。脚本 `:457` 设计是「**有 key ⇒ real 路走 (b) 分支，桩路作替代证据**」，而 `doRealApproval` 由 `preflight.keyPresent` 自动开启（`:457`）⇒ **注入 key 后 real 路跑通，但桩路判据未被相应跳过、照旧求值**，于是拿不到数据报 FAIL（读数全是 `null`/`undefined`）。⇒ **原判定「两条路的判据未互斥」作废（WB 已撤回，`log-trae.md:104`）；真因＝12-02 B1-c 断言接入引入的三处回退**（砚砚 `6ef9c81` 修复，12-06 复跑两轮全 PASS：无 key `PASS 18／FAIL 0`、有 key `PASS 22／FAIL 0`）。原「建议修法（走 `na()` 或分两轮跑）」随之作废。
      - 📁 **证据（🟢 齐全）**：`D:\Code\_wb-verify\s381-real-20261206\`（六件套：`console.log` 17,049 B 全文 / `meta.json` / `five-fields.json` / `guard-entry` / `guard-exit`）；脚本侧证据 `D:\Code\_trae-evidence\381\run-2026-12-06T10-37-48-427Z\`。**临时 home**：`D:\Temp\Sys\larry-381-real-r4xLAo`（**585 MB / 22,436 文件**）＋ `larry-381-778nar`（741 KB / 628 文件）＋ 遗留 `larry-381-fwQNy4`（1 MB）—— ✅ **老大 2026-12-06 18:4x 裁定：三个 381 临时 home 全删**（跑的人不自行清 ⇒ 由老大亲手删；**万级小文件按规矩走人类删除**）。**删前核（WB 走手续）**：① 结构＝标准临时 home 骨架（`.anonymous-user-id`／`larry-memory.db`／`profiles`／`sessions`／`storages`），无独有产物；② **凭据零落盘**（`grep -rl sk-…` 零命中）；③ **仓内零执行依赖**（引用仅本条与 `log-trae.md` 的留痕）。⇒ **删除不影响任何结论**，本轮证据在 `_wb-verify` ＋ `_trae-evidence`，不在 home 里。
      - ⛔ **凭据纪律**：key 只进子进程 env，脚本自述「不打印、不落盘、不回报任何凭据值，只判存在性」；本轮 `console.log` 已核**无 key 值落盘**（`grep sk-` 零命中）。**老大 2026-12-06 授权的临时测试 key，用完请关闭。**
    - ⛔ **误报教训（WB 2026-12-06）：本条曾写「证据链缺口」—— 实为 **WB 误报**。真相：`la-run` 产物落点由 `--evidence` 指定（= `D:\Code\_wb-verify\`），**与执行根是两个地方**；执行根（`D:\LA-runs\wbp1-*\`）跑完会被清理（`b18c16f` 补丁），**空是正常的**。🟢 实测 `_wb-verify/p1-p02`、`p1-34j1`、`p1-verifya` **六件套齐全**（`meta.json`／`five-fields.json`／`guard-entry`／`guard-exit`／`console.log`／`events.jsonl`），`console.log` 原始 stdout 与 12-05 报的读数**一字不差**（p02「2 judgments, 0 FAIL」／34j1「PASS 3／FAIL 0」）。⇒ **机制完全正常，无需改动**。**教训：判「证据不在」前必须先搞清「产物落点到底在哪」** —— `la-run` 的落点不是执行根，是 `--evidence` 参数。
    - ✅ **砚砚 5 条读数已独立复跑（WB 2026-12-05 15:2x–16:0x，全部经 `la-run`）**：

      | # | 条目 | WB 实测 | 结论 |
      |---|---|---|---|
      | 1 | `32c 7/7` | **7/7 PASS**（`Y-5-chain`／`Y-3-live-author`／`Y-4-prompt-pickable`／`Y-4-draft-real`／`Y-6-positive`／`Y-6-negative`／`guard-real-home-untouched`）| ✅ 与记录一致 |
      | 2 | `workspace-probe` J1–J6 | **J1–J6 全 PASS，VERDICT=PASS** | ✅ 一致 |
      | 3 | `dsh-prompt` | 正常应答（`OK`），`exit=0`，guard green | ✅ 一致 |
      | 4 | `34 j1 3/3` | **3/3**（J1-a／J1-b／J1-c），判据成立 | ✅ 一致 |
      | 5 | `015 boot` | ⛔ **作废（装置从未不存在）** | 见下方订正：已修复并复验通过 |

    - ✅ **`015` 已修复并复验通过（砚砚 `f74f51c`，WB 2026-12-05 22:2x 三条独立复跑）**：改 **A 类自装挂法**（播种由 a-1′ 换 a-1″，`@larryagent` 实拷）⇒ **判据 3-a 回归成立**（`probe.json` 21,801 B 本轮新写、`D.verdict` 八项全 `true`、`probe.log` A/B/C/D 四组真数据）；**3-b 旧判据不回归**（`D015_PLUGIN_SRC` 指不存在 ⇒ `exit=1` ＋ 缺插件 throw）；**3-c 源 profile 零污染**（`@larryagent/` 仍 7 项无 `plugin-015`）。⚠️ 原记载如下（已作废，留作教训）：
    - 🔴 **`015 boot` 装置失效（WB 2026-12-05 查明）**：本次跑输出 `A=null B=null C=null D=null`，追查发现 ——
      ① 产出的 `runs/wb-p1.probe.json` **与 12-02 `smoke.probe.json` 内容完全一致**（`diff -q` 无差异），时间戳仍是 `2026-10-31T13:38`；
      ② 本次 `stdout`/`stderr` **零 `[015PROBE]` 命中**，stdout 为空 ⇒ 探针压根没跑；
      ③ **根因（WB 2026-12-05 17:0x 修正 —— 原写「装置已不存在」是错的）**：装置**从来没不存在**。真实 home（`C:/Users/SuLarry/.dsh/profiles/sdk/node_modules/@larryagent/`）**有** `plugin-015-preset-probe`；而**源 profile**（`.dsh-home/profiles/sdk/node_modules/@larryagent/`）只有 `plugin-s4-memory`（＋5 个 bak）＋ `plugin-sandbox-dialect`，**没有 015** ⇒ `ensureIsolatedHome()`（`:36-52`）从源 profile 建隔离 home ⇒ 插件不在 ⇒ 探针不跑。
      ⚠️ **即：装置是被 12-02 a-1′ 迁移弄哑的**（B1-c 之前脚本默认用真实 home，9-15 那两轮 `probe.json` 是真产出 21–23 KB）。**证据由砚砚 2026-12-05 提供并认领。**
      ✅ **孤例确认（WB 2026-12-05 17:0x 查）**：12 个靠播种的入口里，只有 `015` 靠「源 profile 已有插件」；`32a`／`32b`／`32c`／`34`／`36`／`381`／`wksp` **都自带插件**（从 `harness/packages/` `cpSync`／`junction` 到 `@larryagent/` ＋ `--patch` insert）⇒ 不受影响。**故今日 `32c`／`34`／`p02` 真通过不是运气。**
      ④ 叠加：`run-probe.mjs:92` 无条件读 `<OUT_ROOT>/probe.json`，**文件存在就读旧的**，`:94` 的 `catch` 永不触发 ⇒ **静默拿旧数据冒充本轮**。
      ⇒ **处置：不重装、不重跑**（结论已在 `docs/dsh/dsh-015-capability-mapping.md` 与 `dsh-migration.md:1509`）。⚠️ **此装置现属「会静默骗人」类，⛔ 勿引用 `_trae-015/runs/*.probe.json` 为任何一轮的证据**（属主砚砚处置，见 `log-trae.md`）。

### 2026-12-23 整理 · 已闭环块冷存（升锚转正＋0.3.0 收尾批）

> **段头四要素（Qoder 2026-12-23 迁入注记）**：① **阶段身份**＝`TODO.md` 2026-12-15～12-23 期间已闭环的 18 个 `[x]` 块（另 1 块「DSH-4 ④.1 记忆迁移」归 `### DSH-4` 段末）；② **冷快照声明**：正文逐字取自 `TODO.md`（2026-12-23 整理前），⛔ 不进讨论、不勾状态、不就地更新，现行事实以 `docs/` 与 `TODO.md` 为准；③ **坐标系**：段内裸 `:N` ＝归档前 `TODO.md` 行号（按「日期＋关键词」检索），`file:N` 等为该文件自身坐标，文中「上方／下方／本段」按原 `TODO.md` 语境理解；④ **迁出来源**：2026-12-23 整理（WB 派发〈TODO 归档整理 ＋ 转正常态同步〉），**未决项不载于本段**（仍见 `TODO.md`）。各块前补分节标题，块正文逐字未改。

#### 升锚转正（0.1.5-rc.2 → 0.3.0-rc.2）✅ 已闭环（2026-12-23）

- [x] ✅ **升锚转正（0.1.5-rc.2 → 0.3.0-rc.2）— 已闭环（2026-12-23 勾 ✅；老大 2026-12-17 11:34 拍「正式启动转正」）**：Antigravity 入队初审提议「趁 e2e＋7 点契约刚齐、自研插件还少，现在升锚成本最低」。**WB 升锚成本评估已出**（`exchange/log-workbuddy.md`〈🧭 升锚成本评估〉）：改代码小活（7 点／6 文件／几十行）＋验证大活（14 包·14 测试·11 脚本·13 探针重跑；guide 280 篇筛 111 篇）。**WB 建议：先做 timeboxed 升锚 spike（装 0.3.0 → 按 7 点改 → 跑 mainchain e2e 看红面）再拍原路/新路**。⏸ ② DSH-6 挂起（原「未拍前」；**2026-12-17 11:34 已拍正式转正** ⇒ 该条件已过期；解冻时点待老大定）。
  - **WB 2026-12-17 11:0x–11:5x 已做 spike**（分支 `spike/dsh-030`，未合）：7 点改（6 点做、015 探针未做）→ **`run-mainchain-e2e.mjs` 两臂 12/12 PASS（EXIT 0）**；321 功能 13 条全 PASS；36 记忆 j0–j5 PASS（j6 缺 key 文件未跑；iso 红 3＝疑似老判据 V1 两条 ＋ V2 失败策略变）。**3 个清单外发现**：① 0.3.0 插件兼容闸（profile 旧 sandbox-dialect 副本被禁 → 6 entries pending）；② 非 required 插件 apply 抛错不再终止启动（fail-loud 弱化 → 需决策 required）；③ `tool/result` 事件改 `data.message.content[0].text` 直挂（e2e/33a/33b 已兼容）。**结论：可切，待老大拍**。详见 `exchange/log-workbuddy.md`〈🧭 升锚 spike 结果〉。
  - **转正进度（WB 12:0x · 12-21 订正）**：✅ 合分支 `23185c8` ｜ ✅ profile 副本同步（gitignore：s4-memory／sandbox-dialect 的 lib＋package.json → peer 0.3.0）｜ ✅ 015 探针适配 `71215d4`（B/C/D 全过）｜ ⚪ vitest 无新增红（3 红＝反向哨兵设计如此）｜ ✅ 判据按 0.3.0 官方语义修正 `ba3be51`：36 iso PASS 17/17 ／ 34 j1 PASS 3/3 ／ j2 PASS 2/2 ｜ ✅ 381 适配 `d866fef`（initialize 超时 10s→30s／宿主 60s）→ PASS 22/0 ｜ ✅ 方言修复件退役 `cb7a9f6`（官方自带方言；372 单态 PASS；docs 引用已清零——Qoder `c5094e4`，WB 12-17 复验成立）｜ ⏳ 未跑（12:0x 时点）：33a／33b／s0-e2e／s0-resume／real-api／13 probe／guide 111 篇（同日下午起陆续补跑，收工现况见本段末〈🔁 12-21 收工 · 未跑／未验清单〉）
  - 🔁 **12-21 订正未跑清单（WB）**：原清单含 `372`／`381`，实为**过期**——两者都已跑过，但**证据时点不同**：**372** 于 12-17 15:29（`cb7a9f6`）跑，**在方言退役（15:26 改源 profile）之后** ⇒ 退役后已验；**381** 于 12-17 12:17（`e717556`）PASS 22/0，**早于** 15:26 的源 profile 变更（381 用 `seedProfileHome` 复制源 profile）⇒ 退役后**状态未知**。⇒ **12-21 10:37 经 `la-run` 重跑 381**（`task=381-rerun-1221b`，证据 `D:/Code/_wb-verify/381-rerun-20261221/run-2026-12-21T02-37-50-218Z`）→ **PASS 18 ／ FAIL 0 ／ OBS 8 ／ 未验 1，exit 0，守卫 green**（无 key · 桩 dsh · 零 LLM 回合，不烧额度；initialize 26.7s）。⚠️ **未验 1 ＝ `J4-real` ／ `J5-b` 真 dsh 变体**（无 key ⇒ 按派发稿 §2-P2 走 (b) 分支，桩路为替代证据）⇒ **仍需 key 才能补验**。⇒ 未跑清单订正为：33a／33b／s0-e2e／s0-resume／real-api／13 probe／guide 111 篇 ＋ **381 真 dsh 变体**（**10:37 时点**；同日下午 33a／33b、s0-e2e base、s0-resume forward 已补跑 → 收工现况见本段末）。
  - 🔍 **12-21 A 档 · upgrade-guide 核验（WB · 纯静态 · 零额度）**：复算筛选式 **280 → 111 篇**（log 的 19 关键词，与 log 一致）；111 篇全在 v0.2.1～v0.2.3，**v0.3.0 一篇不沾**。按契约点反查命中 27 篇（approval 16／startActivation 6／jsonl 5，去重），逐篇读正文 ＋ 我方代码反查，**两条产出**：
    - **① ✅ 已闭环（2026-12-21 · Trae `a28d16f` · WB 独立复验成立）**：`harness/scripts/probe-32a/plugin/index.js` 原用 `subagents.list()`（`:59` 有 try／**`:145` 裸调用**）＋ `subagents.start()`（`:150`）——**两者在 0.3.0-rc.2 的 `SubagentRuntime` 上都不存在**（`dsh-subagent/lib/index.js:3263+`）⇒ `:145` 会直接 TypeError、P-3 走不到。**迁移后**：provider 枚举改 `getProvider(name)` 探测、delegation 改 `startActivation({provider,label,prompt,parent,signal,delivery:'caller'})`。**WB 复验**：① 独立 `grep "subagents\.list()\|subagents\.start("` → **exit=1（0 命中）**；② 证据 `D:/Code/_trae-evidence/probe-32a/2026-12-21T03-38-43-066Z/`（6 文件）`summary.json` 的 `P-1/P-2/P-2-agent/P-3/P-4/P-5/guard-real-home-untouched` **全 `ok:true`**，`finalResponse:"OK"` ＝**真 LLM 回复**（非桩）；③ 天然标记核：目录名 `03:38:43`→`summary.when 03:39:13` ＝ 30s，与 `elapsed 30.7s` 吻合；④ 判据标识改前 7 改后 7，**一条未删**；⑤ Tier0：凭据形态 0 命中、六位 AI 身份 0 命中；⑥ 改动仅 `plugin/index.js`（42 行）。⚠️ **诚实边界**：只证 32a 这一个探针可跑，⛔ 不声称「0.3.0 subagent 面全绿」。
      - 🔁 **出稿方订正三条（WB 认账 · 铁律 13 回填）**：**(a)** 派单写「provider 枚举改用 0.3.0 存在的 API」并点名 `listDescendants` —— **错**：`listDescendants` 是递归列子会话目录，**不代替 provider 枚举**；官方 `v0.2.1-rc.2/subagent-service-methods` 明确替代是 **`getProvider(name)`**（服务不再枚举全部名）。Trae 按指南纠正、未照错稿写。**(b)** 派单写证据落点 `_trae-evidence\32a\` —— **错**：32a 现行约定是 `_trae-evidence\probe-32a\<STAMP>\`（`run-probe.mjs:33`，历史三跑均在此）。**(c)** 派单写「`P-1`～`P-6` 一条不删」—— **错**：实际只有 `P-1`～`P-5`，**`P-6` 从未实现**，只活在文件头注释「判据（WB 派发 P-1～P-6）」里（该注释是 WB 当年派发时写的）。
      - 📌 **教训**：(a)(c) 同型 —— **派单里的"现状描述"抄自旧注释／旧印象，未回源核**。同 2026-12-21 上午「判据落在读不到的地方」是近亲：写的时候没验它是否属实。
    - **② ✅ 疑点已解除（2026-12-21 11:5x · WB 实测）**：`plugin-approval-probe:202` 的 `tools.register(definition)` 在 0.3.0 **正常工作**（33a `PASS J1-探针工具注册 tool-registered 1 行`；33b 亦注册成功）。`tool-registry-roots` 称的「`register(tool, {when})` 移除」**不适用于我方单参调用形态** ⇒ 上午那条「待实测疑点」判错，已撤销。
    - **④ ✅ 已闭环（2026-12-21 · Trae `46663f1` · WB 独立复验成立）**：**33a／33b 会话日志采集硬编码 v3** ⇒ 0.3.0 落 `session.v4.jsonl.zstd` ⇒ `sessionRows` 空 ⇒ `audit` 空 ⇒ **4 条假红**（33a `J4`；33b `J2-③`／`J2-④`／`J3a`）。**修法**：`findSessionLog(dir)` 扫目录 ＋ 正则 `/^session\..+\.jsonl\.zstd$/`，**命中数 ≠1 即 `console.error` 点名目录与命中列表并 `process.exit(1)`**（⛔ 不静默取第一个／不静默跳过 —— 静默跳过正是假红成因）；项目级＋session 级双 `isDirectory()` 守卫；证据落盘文件名改 `basename(s.path)` ⇒ **版本无关**（写死 v4 会在 0.4.0 再失效）。**WB 复验**：① 独立 `grep "session\.v3\.jsonl\.zstd"` → **exit=1（0 命中）**；② 读实现确认「≠1 即报错中止」＋ 双守卫 ＋ `decodeSessionLog` 未动；③ 证据 `D:/Code/_trae-evidence/33a/main/summary.json` **9 条全 ok**（`J4 asked=6 decided=6`、`audit.json` 12 行非空）、`33b/main/summary.json` **12 条全 ok**（三条原假红 outcome 原文 `allowed-once`／`rejected`／`cancelled` 全命中）；④ 天然标记核 `when` UTC 07:00/07:02 ↔ mtime 本地 15:00/15:02 吻合；⑤ Tier0 凭据 0 命中、六位 AI 身份 0 命中；⑥ 改动仅两脚本各 19 行。
      - ✅ **负向臂已补验（2026-12-21 15:1x · WB 用测试 key 实跑 · 五臂全绿）**：
        | 臂 | 关键判据 | 读数 |
        |---|---|---|
        | 33a `scopeoff` | `J6②` 关掉 scope-filter ⇒ 非目标 agent 也被收到 | 答者收到**两个** agent（main 臂只收目标）⇒ **scope filter 确实在起作用** |
        | 33a `noanswerer` | `J6①` 不注册答者 ⇒ unavailable（fail-closed） | `outcomes` 6 个全 `unavailable`、`probe-executed=0` ⇒ **一律不放行** |
        | 33b `answertimeout` | `J3b` 答者侧自建超时 ⇒ unavailable（**不是 cancelled**） | 对端 `收到=1 作答=0`；`outcome=["unavailable"]`、dsh 侧终结事件只 `remote-timeout` |
        | 33b `noanswerer` | `J6①` 不装远端答者 ⇒ unavailable、动作 0 次 | `remote-send` 打点 **0 行**（无出站）、`probe-executed=0` |
        | 33b `nohandler` | `J6②` 对端未装 handler ⇒ 天然 `-32601` ⇒ 归一化 unavailable | 原始帧原文 `{"code":-32601,"message":"method not found: approval/request"}`；`outcome=["unavailable"]`、`probe-executed=0`、对端确实收到出站 1 条 |
        ⇒ **J6 负向对照成立**、**fail-closed 全链路成立**（含「对端消失」「超时收尾」「取消传播」三类）。
      - ⚠️ **仍未验**：孤儿锁两轮均 `aLock=none` ⇒ 0.3.0 有锁行为未知（未动锁逻辑）。（→ 12-23 已验：`lockprobe`，见〈12-23 清账〉⑦）⛔ **不得声称**「0.3.0 审批面全绿」（本轮只覆盖 33a／33b 六臂）。
      - 📌 **判据数值会波动（Trae 自曝 · WB 核实）**：`J4` 本轮 `asked=6 decided=6`，WB 那轮 `5/5` —— 多出的一条是**非目标 agent B** 的 `approve`（`outcome="unavailable"`，J2-② 对照臂的预期行为）。**模型是否让 B 发 approve 属自然波动，不是采集缺陷**；`J4` 只判「>0 且 asked==decided」，故仍成立。
      - ⚠️ **WB 自曝两处口径缺陷**：**(a)** 首轮取证用单次 `zstdDecompressSync` 读 v4 得「只有 1 行、asked=0」——**错**，会话日志是**多帧 zstd**，单次只解第一帧；改用 33a 自己的 `decodeSessionLog`（MAGIC 分帧）后读出 61 行。**(b)** 复验 33b audit 时用 `r.get('data',{}).get('outcome')` 得 `None`——**路径错**，33b 是**扁平结构**（`outcome` 在顶层，33a 才是 `data` 嵌套）。⇒ 两处都是「取空值先疑路径」的实例，**差点据此报假结论**。
    - **③ 不适用（我方确实未用 · grep 0 命中）**：`ApprovalService`／`sessionProjections`（我方接 `ctx.approval` seam，非自定义 Service）、`drainChildren`／`listChildren`、`prepareContinuable`／`continuable`、`Service.config`／`resolveConfig`／`cordis.metadata`／`Config.merge`／`ctx.isolate`／`ctx.parallel`／`ctx.intercept`、`frameEvents`（我方用默认 JSONL，指南称"只有替换 provider 才受影响"）、`sandboxPolicy.resolve`／`registerWritableRoot`。**已迁移完毕**：`ctx.root`（`ROOT_CTX_KEY = Symbol.for('cordis.root')`，裸调用 0 命中）、jsonl 默认导出（7 点清单已记）。**无关**（我方无此面）：CUA 6／desktop 3／office 1／ptc 1（`transcriptConflict` 子串误命中）。
    - ⚠️ **诚实边界**：「我方未用」全部基于 **grep**，检索式完备性有限 ⇒ 只对**这 27 篇**成立，⛔ 不得外推成「111 篇只有 2 条要处理」。
    - **⑤ ✅ 已闭环（2026-12-21 · Trae `02640db` · WB 独立复验成立）**：**主链路已验 ＋ 同型残留清零**。
      - **`s0-e2e base` PASS**（WB 195s／Trae 复跑 305s）：四项判据全绿 —— 日志落 **v4**、`containsNonce:true`、`read_file` 真调用、`turn/end completed` ⇒ **0.3.0 主链路（SDK→建会话→agent loop→真工具→真 LLM→落盘→回读）跑通**。
      - **`s0-resume forward` 假红已修**：原 FAIL 根因＝判据③ `expect(logs.length).toBe(2)` 实测 4 条（多出两条是 `trae-015-probe-*`，源 profile 挂载的 015 探针自建 session）。**修法**：`is015ProbeLog(path)` 过滤 ＋ **仍严格 `toBe(2)`**（⛔ 未放宽成 4／≥2），并**多加**一条 `expect(new Set(ids).size).toBe(2)`（两次必须不同 session id ＝ 加强）。**WB 核**：`sessionLogs` 仍 4 条、015 探针会话仍在 ⇒ **没靠关探针取绿**；p1／p2 均 ok。
      - **`clientPackage` 字段**：`triple.clientPackage` 原写死 `0.1.5-rc.2` 并标「实物」；改 `clientPackageLabel()` 运行时读 `harness/node_modules/@deepseek-ai/dsh-sdk-client/package.json` ⇒ 证据原文已是 `@deepseek-ai/dsh-sdk-client 0.3.0-rc.2（harness/node_modules，实物）`。**WB 核**：独立 grep `0\.1\.5-rc\.2` → **exit=1**。
      - **同型项 B／C／D（静态已改 · 运行时未验）**：**B** `archive-manifest/probe.mjs` v3 命中 **0**（原 4 处；新增 `findSessionLog` 命中数≠1 报前置缺失 exit=2，⛔ 不静默；**真实 sessions 里 `session-a403f6ea…` 仍是 v3** ⇒ 未触发"需老大确认取哪个 session"的条件，沿用原 id）；**C** `run-36:657`＋`p02:129` 改 `kind === 'plugin' || kind === 'runtime-context'`（**保留 `plugin`，未只改一种**；0.3.0 实际 kind 从 33a 证据的 `decoded.jsonl` 读出）；**D** `run-mainchain-e2e.mjs` v3 命中 **0**（原 `:463` 改名伪造 v4→v3，改 `basename(log1.path)`）。**WB 核**：三处硬编码 grep 全 0。
      - ⚠️ **Trae 自曝①afterAll 清理超时（装置侧）**：修完判据③后首轮 test 已 `1 passed` 但套件 `exit=1` —— `afterAll` 里 `rmSync(home)` 删含 `node_modules` 副本的临时 home 实测 ~153s，超 vitest 默认 hook 10s 超时；加显式 `300_000`（**不改判据语义**）后 exit=0。⇒ **与判据③ 是两个独立问题**，WB 那轮只暴露前者（test 先红）。
      - ⚠️ **Trae 自曝②两条默认 profile 源口径不同**：`run-s0-resume.mjs:72` 未传 `DSH_REAL_API_PROFILE_HOME` 时默认填**真实 `~/.dsh/profiles`**（只读复制，未改源），而 `s0-e2e` 默认用**仓内 `.dsh-home/profiles`**。⇒ **隔离口径不一致**，按派单未改，留老大知悉（与 `probe-guard`/`la-run` 隔离漏口同族）。
      - ⚠️ **仍未验**：`s0-resume` 的 `reverse`／`key`／`same-proc`；`s0-e2e` 四条负向对照（`no-bundle`／`wrong-key`／`no-session-dir`／`kill-client`）；B／C／D 运行时。（→ 12-23 已验：见〈12-23 清账〉④⑤⑥）⛔ **不得声称**「s0-resume 全臂绿」或「0.3.0 主链路全绿」。
    - 🔁 **12-21 收工 · 未跑／未验清单（WB 12-22 08:5x 对账重订 · 15:5x 更新）**：✅ 12-21 已补：probe-32a（`a28d16f`）／33a·33b main（`46663f1`）＋ 负向五臂（`ba10b49`）／s0-e2e base PASS 195s／s0-resume forward（`02640db`）／381 重跑 18·0·8·未验1／upgrade-guide 27 篇已核。✅ 12-22 已补：**upgrade-guide 111 篇全核**（见下条；并纠「84」之误）。⏳ **仍未跑／未验（8 项）**：① `real-api` ② 13 probe 目录 ③ 381 真 dsh 变体（J4-real／J5-b，需 key）④ s0-resume `reverse`／`key`／`same-proc` ⑤ s0-e2e 四条负向对照（`no-bundle`／`wrong-key`／`no-session-dir`／`kill-client`）⑥ 同型 B／C／D 运行时 ⑦ 33a／33b 孤儿锁（两轮均 `aLock=none`，有锁行为未知）⑧ `run-36` j6（spike 时缺 key 文件未跑，之后未见补跑记载；需 key）。⛔ **不得声称**「0.3.0 审批面／主链路全绿」。
    - 🔁 **12-23 · 清账（WB · 用老大临时 key 实跑；证据全在 `D:/Code/_wb-verify/20261223-unrun/`）**：8 项 **✅5 清 · 🟡2 部分 · ❌1 红**（→ 10:2x 三单修复后 **6 清 · 1 部分 · 0 红**，见段末）——
      - ✅ ① `real-api`：**14 passed｜1 skipped**（skip＝R2 开关关闭态哨兵 `it.runIf(!ENABLED)`，设计如此）。
      - ✅ ③ 381 真 dsh 变体：**22 PASS／0 FAIL／11 OBS**，判据成立（J4-real-a／J4-real-b PASS）；「未验 1」清零。
      - ✅ ④ s0-resume reverse／key／same-proc：三臂 PASS（81s／166s／173s）。
      - ✅ ⑤ s0-e2e 四负向（no-bundle／wrong-key／no-session-dir／kill-client）：4/4 PASS（113s／173s／167s／168s）。
      - ✅ ⑦ 33a／33b 孤儿锁（独立实验 `lockprobe`）：0.3.0 的 `dsh plugin add` **不创建／不使用／不受 `profiles/node_modules.lock` 影响**（无锁基线成功且全程无该锁；死 PID 锁 999999→成功、锁原样留；活 PID 锁→成功、锁原样留）；0.3.0 依赖树该锁名 0 命中；`dsh-atomic-write` 已带 `takeOverExitedLock`（死 PID 自动接管）⇒ 0.1.5 的「A 锁永不回收」在 0.3.0 不适用，33a／33b 的 `releaseOrphanLock` 无事可做（aLock=none 合理）。
      - 🟡 ⑥ 同型 B／C／D：B（archive-manifest）**10/10 PASS**；D（mainchain）**12/12 PASS**；C：run-36 j5 `J5-c-context-face-obs` 含 nonce ✓ ／ **p02-dsh-integration FAIL**（见下 ⚠️）。
      - 🟡 ② 13 probe 目录逐核：archive-manifest 10/10 ✓／p02-recall 21/0 ✓／p02b ✓／p222 12/12 ✓／p223 10/10 ✓／p31 ✓／probe-32c Y-3～Y-6 全 PASS ✓／sandbox-denial-probe ✓／denial-dialect-forensics ✓／015 探针 12-17 已过（未重跑）／p08·p221·p221b·p34 12-22 已过／32a 12-21 已过／32b **W-1～W-6 PASS**（W-4:unavailable → staging=pending ✓）**W-7 FAIL＝与 12-02／12-05 历史同红**（bypass 臂脚本未接机制）／mount-artifact-replay ⛔ 缺 `D:\Code\sandbox-probe\mount-probe.json`／compare ⛔ 缺 python-vectors.json／workspace-probe 已停用（0.3.0）／cvm-probes 远端未跑。
      - ✅ 回归：run-36 j0／j1j2／j3／j4／j5 全 PASS。
      - ❌ ⑧ **run-36 j6 FAIL ×2**（J6-b-answer-contains-nonce／J6-d-b-frame-face-nonce）：A 会话写入 3 行全 `kind='transcript'`、embedding NULL ⇒ ③.4（11-22 起）召回只取 `kind='memory'` ⇒ B 不召回（回答无 nonce、system/message 无 nonce）。**非 0.3.0 回归**：J6 判据原文「或 user message 直接陈述，确保入库」与现行口径冲突 → **待老大裁**。
      - ⚠️ **p02-dsh-integration FAIL**（P4-dsh-context-face-semantic）：context 面实得「最近 6 条」fallback、非「语义 top-」（P4-single-block PASS）→ **✅ 已归因（12-23 10:0x 诊断副本实跑 `_wb-verify/20261223-unrun/p02-diag/`）**：挂 gate/dedup/degraded 日志后 `gate.log` = `candidates=24 kept=2 blocked=22 ... top1=0.779806 delta=0.2 limit=6 minTop=0 reason=ok` ⇒ **语义召回算对了、query 正常**（不是 no-query、不是 E5）；真因＝0.3.0 `step()` 在 waterfall 之后再调 `refreshContext`（`dsh-system-prompt/lib/index.js:564-586`）**重跑 context provider**（`recallText` → fallback「最近 N 条」）→ 覆盖掉 waterfall 刚替换的「语义 top-」文本 ⇒ **sections 面保住（j5 的 injectSection 仍 PASS）、context 面（默认注入面）被冲掉**；0.1.5 无此层（12-17 旧证 2/2）→ 升锚回归。→ ✅ 已修已验（`36e7d8e`，见下条 10:2x）。
      - 📌 **12-23 待裁／待查（3 条 → 现况）**：① ✅ **j6 已裁 A**（老大 12-23 09:57）→ 已修已验（`131eed0`，见下条）；Qoder docs 口径同步（`dsh-migration.md:1352`）**已复验成立**（Qoder `928b066`）② ✅ **p02 已归因＋已修已验**（`36e7d8e`，见下条）③ **32b W-7 历史既红**（bypass 臂从未实现短路——修脚本 or 降级注释，待定）。另：**tier1 官方审批桥 e2e 已复验成立**（`4767e8a`；是否退役 relay 待老大裁）。
      - ✅ **12-23 10:2x · 三单复验成立**：⑧ j6 改判（`131eed0`）→ WB 带 key 自跑 **14 findings 全 PASS**（含 J6-h；j5 回归 5/5）；⑥ p02 修复（`36e7d8e`）→ WB 同步 profile（10/10 SHA）后 **p02 2/2 PASS** ＋ 回归 p34 12/0・p221 13/13・p221b 12/0・p08 12/0・j5 5/5・32b W-1～W-6 全过；**tier1 官方审批桥 e2e**（`4767e8a`）→ WB 自跑 10 臂 **11/11 PASS** ⇒ 官方桥机制成立。⇒ 8 项状态：**6 清 · 1 部分（② 余 3 小缺口：mount-artifact-replay 缺输入／compare 缺 vectors／32b W-7 历史既红）· 0 红**（🟡⑥→✅、❌⑧→✅）。证据 `D:/Code/_wb-verify/20261223-verify/`。
      - 🏁 **12-23 收口（WB）**：未跑清单 8 项 → **6 清·1 部分·0 红**；三单修复复验成立（j6 `131eed0`／p02 `36e7d8e`／tier1 `4767e8a`）；Qoder docs 口径同步复验成立（`928b066`）⇒ **升锚转正完成（2026-12-23 勾 ✅）**。⏳ 结转不销：② 余 3 小缺口（mount-artifact-replay 缺输入／compare 缺 vectors／32b W-7 历史既红）；DSH-6 解冻时点待老大定。
    - 🔍 **12-22 · upgrade-guide 剩余篇核验（WB · 纯静态 · 零 key）**：**先纠一处算术错**——原写「111 篇余 84 篇」＝111−27，**错**：那 27 篇（approval 16／startActivation 6／jsonl 5）是 **280 全量**按契约点反查出来的，只有 **15 篇**落在 111 关键词集内（另 12 篇在 111 之外）⇒ 111 里未核的是 **96 篇**。**96 篇逐篇核完 → 111/111 覆盖**（方法：96 篇 Change 段全读 ＋ 涉我方 API/配置的 ~30 篇细读 ＋ grep 源码核）。**结论：无新增待改**——**已处理**：`#53` ctx.root→`ctx[Context.root]`（0.3.0 迁移 7 点已改）；`#83/84/86/90/94` sessionData／sessions.prepare·enter·announce 新 API（015 探针 `71215d4` 已适配；types-only `@deepseek-ai/dsh-session` import 仍合法）；**不适用**（抽样核过我方无对应用法）：`#7`/`#27`（无 `mode`／`DSH_TOOLS_MODE`）、`#16`（`system-prompt/assemble` 监听只改 sections/contexts、不读 tools；tools.register 单参）、`#10`（无 throttle/debounce）、`#36`（无 SandboxUnsupportedPolicyError）、`#39`（无 LlmError）、`#49`（无 append 包装）、`#71`（无 inspectSession）、`#78`（无 ctx.emit）、`#79`（无同轮注销）、`#65`（无 working_directory）、`#87`、`#57`；**仅记录（不影响判据）**：`#22`/`#76` sdk profile 工具/上下文面新增（present／ask_user_question／tool-schedule／file-reference／time-context／cordis_inspect）；`#63` subagent 初始任务 `user/message` source 改 `agent-message`（我方 `isRealUserSource` 白名单排除它、一致）；`#70` SDK prompt 带时区；`#42` `run()` 仍用 `finalResponse`（兼容）。⚠️ 边界：其余 ~66 篇按 description＋Change 段判「不涉我方」（多为 Web/Desktop UI、pi-ai 目录、CUA、office、forge、team 等）；「不适用」全基于 grep 我方源码、完备性有限。

#### Antigravity 报告「承重墙」tier2 四项小修

- [x] ✅ **Antigravity 报告「承重墙」tier2 四项小修 — 已闭环（Trae `45a4c3f` · WB 2026-12-22 复验成立）**：**A** `plugin-s4-memory/src/write.ts` 加 `status==='pending'` 守卫＋单事务（`BEGIN IMMEDIATE`→UPDATE `changes===1`→INSERT→COMMIT；顺修 `index.ts:622` `isRealUserSource`）｜**B** `manifest.ts` 保 `prev.last_known`＋保留未知版本／损坏行（`preserved` 原样回写）＋填 `unreadable_reason`｜**C** `probe-guard` 深扫补 `CONVENTION_RELATIVE`／不跳点目录＋`--negtest` 补第 4 条两条（20→22）＋`la-run` 祖先链＋`sanitizeTaskId`｜**D** `plugin-approval-answerer` `DEFAULT_POLICY='reject'`（fail-closed）＋ bundle `cordis.patch.yml` `policy: approve`→`reject`（WB `85b842f`）。**WB 复验**：自跑 verify-a/b/c/d = 5/5・6/6・7/7・5/5；回归 5 项＝`archive-manifest` 10/10／`migration-check` 4／`guard.test` 1 passed／`test_repo_hygiene` 12 passed／`negtest` 22 条全成立；Tier0 干净、`git status` 净。**两问已定**（Trae 自曝）：① `.dsh-home` profile 副本已同步（6 文件；10/10 SHA 一致）② bundle 行已改 reject。**来路**：Antigravity 报告 §三·§四 tier2 ＋ 月月独立核验（原载 `exchange/log-zcode.md`，**12-22 17:2x 已清退**——回溯 `git log -p -- exchange/log-zcode.md`）。**已销账**（月月复验 `a210c3b`／`2e9bb0b`；Antigravity 终核 `320cf20`）⛔ 不在本块：tier1（官方审批桥 e2e／`plugin-sdk-relay` 退役，要 key）／tier3 剩余（`package.json` `files`・`peerDeps`／`mapQuery||sessionQuery`／`anyRows`／`workspace-probe` 标停用）／tier4。

#### Antigravity 报告 tier3 收尾

- [x] ✅ **Antigravity 报告 tier3 收尾 — 已闭环（Trae `faa4188`＋`2a5f311` · WB 2026-12-22 复验成立）**：**E1** `package.json` `files` 补全 10 成员 ＋ `peerDependencies`（cordis ^4.0.2／dsh-session·dsh-system-prompt 0.3.0-rc.2；兼容闸 0.3.0-rc.2 ⇒ issue=null，0.3.1/0.2.0 正控命中）｜**E2** `query = sessionQuery || mapQuery`（`:900`）｜**E4** `workspace-probe` 标「0.3.0 已停用」｜**E5** `userMessageText` 用 `isRealUserSource`（`:733`）｜**E3 老大 15:1x 裁 (a) → `2a5f311`**：`selectRecent`→`selectMemoryProbe`（只数 `kind='memory'`）＋ semantic 无 memory 早退（不空跑 encode）＋ p34 S-3 夹具改「本会话 memory 行」／S-3b 改口径／**新增 S-3c transcript-only 按空** ＋ p221 R-6 夹具改判。**WB 复验**：自跑 p34 12/0・p221 13/13・p08 12/0・p221b 12/0；verify-e3-after 4/4（A transcript-only 空／B 过滤后为空不变／C 真空库不变／D 不空跑 encode）；verify-e1 4/4、verify-e2e5 4/4；profile 副本已同步（lib 10 文件 SHA 一致、pkg SAME）；Tier0 干净。**docs 口径** 已同步并 WB 复验（Qoder `3d4f8a8`：`tech-reference:226/233/283`、`dsh-migration:1449`、`terminology:60`＋E4 沿革注）。**已销账**（`320cf20`）。⛔ 未动：tier1（官方审批桥 e2e，要 key）／tier4。

#### tier2 同链路隐患小修

- [x] ✅ **tier2 同链路隐患小修 — 已闭环（Trae `47e9f64` · WB 2026-12-22 15:5x 复验成立）**：`write.ts` unavailable（返回或抛错）不再 `markStagedDecided('unavailable')` → staging 保持 `pending` 可重审；`index.ts` `approvalRequested` 在 unavailable 时 delete（终态不删）→ 下一条 user/message 可重触发；rejected／cancelled／written 终态不变。**WB 复验**：自跑 verify-h 4/4（H1 unavailable 留 pending 可重试；H2 抛错同；H3 终态不变；H4 两轮 user/message → 被重新捞回表决 allowed-once 写入）；回归 verify-a 5/5、32c migration-check 过；profile 副本已同步（lib 10 文件 SHA 一致）；Tier0 干净。⚠️ 未跑：32b `W-4:unavailable`（要 key）——读码核其断言只判 `memoryRowCount===0 && outcomeOf===expected`、不含 staging 状态。→ **12-23 已跑**：32b 全 cases，W-4:unavailable **PASS**（outcome=unavailable、rows=0、staging=pending）；W-1～W-6 全 PASS，W-7 历史既红（见〈12-23 清账〉）。

#### DSH 3.0 能力测绘（轻量双轨跟随）

- [x] ✅ **DSH 3.0 能力测绘（轻量双轨跟随 · 2026-12-15 派发 Qoder，WB 2026-12-16 复验成立）**：把 `docs/dsh/dsh-015-capability-mapping.md` 的 31 子项按 `dsh-v0.3.0-rc.2` 基线重判，产出差量表（🟢🟡🔴 档位沿用），标「3.0 已明确具有、我方仍在自研/参考社区」的**轻量承接候选**。
  - **背景**：老大 2026-12-15 定战略「轻量双轨跟随」——跟 1.5，3.0 已明确有的只做低成本最低运行要求，1.5 改造完再快速切 3.0。
  - **结论（千绪 `62ee5bb`，WB 2026-12-16 抽验）**：31 项重判 🟢13／🟡15／🔴3（1.5 为 🟢12／🟡15／🔴4）——升 🟢 1 项（2.3.2 对话体验，主因我方客户端形态已改）、🔴→🟡 1 项（2.9.1 时间感知，3.0 新增 `time-context`+`latest-reminder`）、其余 29 项档位不变、降级 0。**「轻量承接」候选 10 项**：2.3.1、2.3.2、2.3.3、2.3.4、2.3.5、2.8.3、2.9.1、2.9.2、2.10.1、2.10.2。
  - **WB 抽验过**：表格 31 行齐、档位分布与自述一致；`time-context` 在 3.0 确有；`redact.ts` 1.5 的 fail-open TODO 在 3.0 已修（源码级）；`upgrade-guide` 最早只到 `v0.1.7-rc.2`（0.1.5→0.1.7 无升级说明，砚砚那条成立）；`product-positioning` 的「对手侧（DSH 0.1.5）」是 **31 处**（WB 派单原写 32 有误，千千订正）。
  - **未改 docs／代码**（本单只测绘）；`product-positioning` 31 行逐行清单与 3.0 重判的 docs 更新 → **待下单一**。
  - ✅ **下一单（2026-12-16 15:1x 派发 Qoder）已复验成立**（`c7e720c`，WB 2026-12-16 15:2x 抽验）：`docs/dsh/dsh-015-capability-mapping.md` 并排加 3.0 列（31 行，1.5 列原样未动、0 差异；3.0 分布 🟢13／🟡15／🔴3；升档 2 项 2.3.2→🟢、2.9.1→🟡；§2.1 变化点＋§2.2 轻量承接候选 10 项标「未定案」）；`docs/product-positioning.md` 31 处「对手侧（DSH 0.1.5）」→ 0、**「对手侧（DSH 0.3.0）」= 31**（🟢13／🟡15／🔴3，2 项改判对）；模板行 `:129` 未动；`c7e720c` 只动 2 份 docs。**Qoder 另报 4 条越界一致性发现（未改）→ 待老大裁**。
  - ✅ **DSH 3.0 重判 · 4 条一致性补件（2026-12-16 15:2x 派发 Qoder；WB 2026-12-16 15:4x 复验成立，`728cce0`）**：① `docs/dsh/README.md` 补「能力映射另含 3.0 列」说明（**不改**「上游基线=0.1.5」定调）；② `docs/dsh/dsh-migration.md` §3.6 表头加「3.0 重判指针」（评估**不加列**；31 行表零改动）；③ `docs/product-positioning.md` 2.3.2 计划两条加「3.0 官方已提供；是否删除待老大裁」标注（原条目未删）；④ `docs/dsh/dsh-015-capability-mapping.md:329` §7 联动表加一行。4 files +6/-4。**③ 的「是否删〈计划〉条目」留老大裁。**
    - 📌 **行号引用订正（WB 2026-12-21 · 千绪 `8b4fd69` 改 docs 的连带漂移）**：本条原写 `dsh-migration.md:1488`（现为**空行**，该指针实际在 **:1492**）与 `product-positioning.md:178-179`（2.3.2〈计划〉段现为 **:163 与 :176**）⇒ **已删行号**，改按段名引用，避免再漂。`dsh-015-capability-mapping.md:329` 经核**未漂移**，保留。
  - ✅ **删 product-positioning 2.3.2〈计划〉两条（2026-12-16 16:3x 派发 Qoder；WB 2026-12-16 17:5x 复验成立，`565e24c`）**：`docs/product-positioning.md` 仅 -2 行（SSE 中断恢复／常驻 banner 两条含标注整行已删）；另两条〈计划〉保留；`SSE 中断恢复` 0 命中、`是否删除待老大裁` 0 命中。**⚠️ 判据 2 口径订正**：原判据「`常驻 banner` 全档 0 命中」与禁区「不动〈对手侧〉行」冲突 → 裁为「2.3.2 **〈计划〉段内**零命中」（现成立）；〈对手侧〉行 `:171` 的 1 命中属正常（「…不再自做」句），不改。**老大已裁删、文本在 `HUMAN_NOTE.md` 待删区（`d0c2a65`）留半个记录。**

#### 3.0 契约点清单（切换预备）

- [x] ✅ **3.0 契约点清单（切换预备 · 2026-12-16 18:3x 派发 Qoder，WB 2026-12-16 19:5x 复验成立）**（`365a843`）：五类依赖面（`ctx.*` 约 24 点／事件 11／config 5 组／`cordis.patch.yml` 9 份／包名 11）逐条对 `dsh-v0.3.0-rc.2` 核。**受影响 7 条**：**会崩 2**（`ctx.root` 移除 → `plugin-sdk-relay:92`、`plugin-approval-remote-answerer:276` 拿 `ctx.root`；`dsh-session-persistence-jsonl` 默认导出移除 → `scripts/321-lease-child.mjs:66`）＋**静默变 5**（`user/message` 的 `source.kind` plugin→runtime-context → `plugin-s4-memory:572/592/744` 的 `=== 'plugin'` 过滤失效；`ctx.subagents.start/list`→`startActivation`；`ctx.sandbox.confine` 同步→异步；`ctx.sessions.create` 移除；SDK server 复制体漂移）。**WB 抽验过**（ctx.root／jsonl 导出／source.kind／startActivation／confine／sessions.create 全对）。→ 切 3.0 时按此清单改。

#### 完成线 A① · 主链路端到端一键复跑

- [x] ✅ **完成线 A① · 主链路端到端一键复跑（2026-12-16 20:1x 派发 Trae；WB 2026-12-16 21:0x 复验成立，`1fe9f6a`）**：1.5 基线上**一条真实会话**走通 **新建 → 模型回合（含工具调用）→ 审批（真批准）→ 持久化 → 恢复**，**一条命令**跑完＋输出（不靠单点探针）。现有 s0-e2e／s0-resume／33a·33b 都在、**未串成一条**。派单原载 `exchange/log-trae.md`〈📮 派发 · 完成线 A① · 主链路端到端一键复跑〉（**已清退**·回溯 git）。**完成线 A 档 ①**（体检项）。
  - 🔁 **2026-12-16 20:2x 裁（判据 ⑤ 口径订正）**：Trae 报 `harness/scripts/run-mainchain-e2e.mjs` 两臂已跑（**J0–J4 PASS／J6 PASS**）；**J5「新进程 resume 同 session」被拒**（`session "..." already exists`）＝ DSH-3.2 已定性 015 真缺口（`archive:618`；跨进程 resume 在 015 不可用）。**裁：采 C**——⑤ 改为 **J5-A 同进程续轮 ＋ J5-B 新进程读盘还原** 两段都要过；跨进程被拒单列「已定性缺口，非本单回归」；其余不动。
  - **✅ 复验（WB 2026-12-16 21:0x）**：**WB 带 key 独立跑 `node harness/scripts/run-mainchain-e2e.mjs` → EXIT 0，12/12 PASS**（main 7＋noanswerer 5）。J1 新建（真 sessionId＋header.cwd 临时 workspace）／J2 回合（turn/end completed＋approval_probe 真调用）／J3 审批因果（asked→decided allowed-once→tool/result 次序＋answerer decision ≤ probe-executed）／J4 持久化（zstd 解码＋24 行回读）／**J5-A 同进程续轮**（同 session 第二轮 completed、答出 allowed-once、日志 24→32 行）／**J5-B 新进程读盘还原**（另起 node 子进程解码，历史可取回）／J6 fail-closed（noanswerer：unavailable、probe-executed=0、executed=false）。跨进程 resume 被拒＝DSH-3.2 已定性 015 缺口（OBS，不进判据）。断言与代码只改 `run-mainchain-e2e.mjs`（+226/-70 行）；s0-e2e 等四件未动（diff 0）。**A 档：④✅ ①✅ ＋ ③空集 → 实质 2/4；剩 ② DSH-6。**

#### memories 数据契约 v0 已裁

- [x] ✅ **memories 数据契约 v0 已裁（2026-12-17 10:02 老大）**：① **A**（加 `uuid` 列，`id` 留本地行号）＋**表内字段注释要写清楚（包括其他老字段）**；② **最小三列**：`uuid`＋`provenance`＋`deleted_at`（本轮不加 `agent_id`／`valid_from`·`valid_to`／`domain`·`status`）；③ `created_at` 新行写**带偏移** ISO8601。另：`agent_id` 不加（归属＝独立库＋物理隔离）；staging 三字段不纳；uuid 版本不锁（契约只写「不透明·全局唯一·写入方生成」）。稿：`exchange/discussion-memories-contract.md`。

#### memories 数据契约 v1 定稿 → 落 docs

- [x] ✅ **memories 数据契约 v1 定稿 → 落 docs（2026-12-17 10:0x 派发 Qoder；WB 10:5x 复验成立，`f3f2795`）**：照裁定升 v1 定稿 ＋ **字段字典（memories 全 10 列：是什么／谁写／谁读／边界）** ＋ 落 docs。**复验（WB 10:5x）**：`f3f2795` 3 files —— `docs/la-space/tech-reference.md` 新增 §6.5（`:251`）＋ `exchange/discussion-memories-contract.md` 升 v1（`已定 · 2026-12-17 老大裁` 1 命中、六问逐问有答案）＋ `exchange/README.md` 索引行 v0→v1；**顺带 recallMinTop docs 同步**：`tech-reference.md:231` 改真（`预留键` 0 命中）；**字段字典 10 列**逐列四栏齐（`id`/`uuid`/`session_id`/`source_event_seq`/`content`/`created_at`/`embedding`/`kind`/`provenance`/`deleted_at`）；**harness/ 零改动**、新三列在 `plugin-s4-memory/src/` grep 0 命中（现状依据成立）。⚠️ 小注：过程稿行号引用有偏移（DDL 写 `:322-330` 实 `:329-338`；索引 `:380-382` 实 `:388-389`；`：402/405` 错位）——docs 正本 §6.5 无行号引用、不受影响，过程稿随清退不强改。**实现面（ALTER TABLE／写入方／读侧过滤／DDL 就地注释）另派未开。**

#### ②.2.1 recallMinTop 绝对下限兜底

- [x] ✅ **②.2.1 `recallMinTop` 绝对下限兜底（2026-12-17 09:0x 派发 Trae；WB 10:2x 复验成立，`0cdf26f`）**：Antigravity 初审点出（`recall.ts` 相对门 `score >= top1 − recallDelta` ⇒ top1 恒过门；`recallMinTop` 在 config 只声明零读取）→ 落成绝对下限 `max(top1 − recallDelta, recallMinTop)`；默认保守值写依据；正负实测＋不破现有。派单原载 `exchange/log-trae.md`〈📮 派发 · ②.2.1 `recallMinTop` 绝对下限兜底〉（**已清退**·回溯 git）。**（安）：对应 HUMAN.md「向量召回阈值危险预感」**。
  - **复验（WB 2026-12-17 10:2x）**：**WB 独立复跑 `p221b-mintop-probe.mjs` → 12/12 PASS**；`p221-gate-probe` 13/13 PASS；`backend` 212 passed 3 skipped。改：`recall.ts` `applyRecallGate(scored,delta,limit,minTop?)`（minTop 有限且>0 才生效，阈值 `max(top1−delta,minTop)`；top1<minTop ⇒ kept=[] 整轮不注入）；`index.ts` DEFAULT `recallMinTop:0`＋配置读取＋gate 行加 `minTop=`＋`noFallback` 拦掉时间倒序兜底（否则等于把刚挡掉的又注回去）。**默认 0（不生效＝旧行为）**——依据：真命中最低 0.3446/0.357 vs 噪声最高 0.509/0.5106 两带重叠 ⇒ 宁保守；启用建议从 0.30 起。**⚠️ docs 待同步**：`docs/la-space/tech-reference.md:231`「recallMinTop 是预留键、当前不生效」已过时（⛔ Qoder 改，另派）。**（安）：对应 HUMAN.md「向量召回阈值危险预感」**。

#### 名录补 Antigravity ＋ memories 数据契约 v0 讨论稿

- [x] ✅ **名录补 Antigravity ＋ `memories` 数据契约 v0 讨论稿（2026-12-17 09:0x 派发 Qoder；WB 09:2x 复验成立，`2327e2e`）**：A 名录 3 处（`docs/ai-governance.md` §3 ／ `exchange/README.md` ／ 根 `README.md`）；B `exchange/discussion-memories-contract.md`（现状 schema／缺口 uuid·agent_id·provenance·版本链·时区／tech-reference:238 代价／选项与推荐，未定案）。派单原载 `exchange/log-qoder.md`〈📮 派发 · 名录补 Antigravity ＋ memories 数据契约 v0 讨论稿〉（**已清退**·回溯 git）。
  - **复验（WB 2026-12-17 09:2x）**：4 files +139/-0（只加不改）：`docs/ai-governance.md:64` ／ `exchange/README.md:16`（＋:27 讨论稿索引一行，自曝）／ 根 `README.md:230` 各 1 行；`exchange/discussion-memories-contract.md`（v0 · 未定案·待老大拍）：现状 schema（CREATE TABLE 原文＋embedding/kind 迁移＋两路 id 排序＋localtime 无偏移）→ 缺口 G1–G7 → 代价（tech-reference:238）→ **方案 A 最小加列（倾向）vs B 换 uuid 主键** → 待裁 6 问 → 对齐 requirements:199／move-in-plan:60。**待裁 6 问见〈⚖️ memories 契约 v0 待老大拍〉**。

#### backend 审计 F1–F8

- [x] ✅ **backend 审计 F1–F8（ZCode 12-07 分片；WB 2026-12-15 复验：F1–F6 全部成立，F5 核销、F7 不成立、F8 不派）**：正本原载 `exchange/log-zcode.md`〈📥 分片审计 · backend〉（**2026-12-22 17:2x 已清退**；回溯 `git log -p -- exchange/log-zcode.md`）。
  - **F4/F2/F6 已复验成立（WB 2026-12-15）**：实现 `5738f59`（F4＋F2）／`0c2ca2a`（F6）。**F4**：`chunk_text('a'*501)` 8s 内返回 2 块（修前 exit 124 挂死）；`'a'*500`=1 块、`501,500,0` 正常；入口校验 `chunk_size<=0` / `overlap<0` / `overlap>=chunk_size` 全抛 ValueError；新增 `tests/test_chunker.py` 11 passed；全量 `212 passed, 3 skipped`。**F2**：docstring 已标「未接入，备用」（全仓零调用方复核实证）。**F6**：`requirements.txt` 显式 `pydantic>=2.0` / `starlette>=0.46.0`。
  - **F1/F3 已复验成立（WB 2026-12-15）**：实现 `002e4c5`（纯注释层，零行为改动）。**F1**：`grep -n "TODO" backend/rag/chunker.py` 零命中（exit 1）；「实现已存在」的过期 TODO 改成「已知限制」；`semantic_chunk` 的「超长降级」声明经千千实核失实（`semantic_chunk('x'*3000,1000)` → 1 块 [3000]），docstring 一并改真。**F3**：`engine.py` 调用方改 `services/chat_service.py`（实测 api/chat.py 零命中）；`db/memories.py:11` 自核「被 memory/engine.py 调用」不实（engine 不 import db.memories），改「被 api/memory.py 调用」。
  - **WB 复核订正：F7 不成立**（`backend/tests/conftest.py:246` 已有 `_assert_test_db_isolation` session autouse；负向臂 `LARRY_TEST_BREAK_ISOLATION=real` 实跑 fail、正常臂 18 passed）⇒ 不派。F5 核销（ZCode 自核）、F8 登记不派。

#### DSH-5 产品口径落位：部署形态 cwd＝用户授权工作区

- [x] ✅ **产品口径落位：部署形态 cwd＝用户授权工作区** —— 已落 `docs/product-positioning.md` §2.3.3（Qoder `5204a3f`）；本节不再承载正文。

#### 仓库根卫生守卫（pytest 半）

- [x] ✅ **仓库根卫生守卫（pytest 半）已落**（`backend/tests/test_repo_hygiene.py`，基线 179→186）：约定名／祖先链／未跟踪 `.md` 硬失败，其他未跟踪项只警告；负证成立。**剩两件**（JS 侧探针守卫／docs 落地）已移入〈待派发〉。

#### 待派发区办结 4 条（2026-10-30 ／ 2026-11-05）

- [x] ✅ **`backend/config.example.yaml` 与实例键集合同构**（2026-10-30 复验成立）：递归键 `69=69`、差集空、模板零真值；缺口 11 已补（`search` 段／`roles.science`／`tools.enabled_tools`），读数见 git 史。
- [x] ✅ **仓外资产登记表 —— 已落交流区**（正本 `exchange/asset-registry.md`；老大 17:04 定「不派 Qoder、不进 docs」）：登记时点＝建目录当场（`_ASSET.md`＋主表一行）；状态与处置必须分列、⛔「🟢在用＋待清」；只登记项目技术资产、⛔ 私人目录；反向校验 `scripts/verify-assets.py` 已落。
- [x] ⛔ **「语料专项清理」案 —— 不作**（老大 2026-11-05 17:01 用登记表取代）：证据不能改、改完还会长、真风险是「不知道它是什么」⇒ 立标化解；现行口径「取证可读，取料不可」（`exchange/asset-registry.md`〈四〉）。
- [x] ✅ **K 单 · 测试语料库（8 探针素材收口＋15 处特征文案替换）已闭环**（2026-11-05；`1a972d2`）：原检索式 0 命中、8 探针零残留、后端 189 passed；六条范式已迁 `docs/local-env.md` §16（`25828b4`）；派发稿已清退（`git show 1a972d2^:exchange/log-trae.md`）。

### 零碎条目（跨阶段 · 已办结）

> **本节职能**（2026-10-20 · WB 提议、老大认可）：接住「跨阶段 ＋ 已办结 ＋ 无阶段可归」的条目。
> 它们此前长期囤在 `TODO.md` 待办段 —— 办完了却搬不走（阶段归档只认阶段块），又不舍得删 ⇒ 越攒越多。
> **用法**：今后凡此类条目一律追加到本节，按办结日期分组，**原样搬入（不压缩、不改写）**；⛔ 不再囤在 `TODO.md`。
> **搬运注记（Qoder 2026-10-20）**：以下正文逐字取自 `TODO.md`，唯一加工 = 条目之间补分隔空行；原文方位词（「上方」「本区」等）按原 `TODO.md` 语境理解。⚠️ 原文件中「落盘两项（2026-09-17 DSH-3.7.2）」条与〈DSH-3 prototype 派发〉块连体（其子项即执行人分配／批次节奏）⇒ **随该块整块原样落下方〈DSH-3 · 排期视角残留〉，日期组内不重复搬入**。

#### 2026-09-17 ／ 09-20 办结

- [x] ✅ **DSH-3.7.4 · 已闭环（2026-09-20）** —— 交付 ＋ WB 复验 ＋ 独立测试件 `3.7.4-T` **三件全完成**、**9 条未闭合项全部落地**；⏩ 正文（判据／证据／处置表）＝ `archive/roadmap-history.md` 的 `##### DSH-3.7.4` ／ `##### DSH-3.7.4-T`；唯一下游尾巴 `#5`（POSIX 分支补测）**已转出** ⇒ 跟踪点 = **`archive/roadmap-history.md` 的 `##### DSH-3.7.4-T`**（⚠️ **2026-09-30 订正**：原指向一处日志区段（`DSH-3.7.4-T·P`）—— 该段已于 2026-09-21 复核后收口并清理 ⇒ **旧指针悬空，改为指向定案区**；⚠️ 该块结论**取自 `917f45d` 版树**，⛔ 不得当"当前版本"外推）

#### 2026-09-30 办结

- [x] ✅ **插件生态借鉴清单**（§3.3 降级 3 项）—— **已完成（2026-09-30）**：改走「**提炼设计模式**」而非「选哪个装」⇒ **落 `docs/dsh/dsh-migration.md` §3.6 事实 13**（`dsh-memory-connect` 五处可抄形状：schema ／ 时态图谱追加而非覆盖 ／ RRF 融合 `k=60` ／ 优先级三元组 ／ token 分级压缩），并附**不可参考边界**（该件是编码知识库取向、`recallSync` 不同步做语义召回）。⚠️ **同时命中哨兵**：该件 peer 写 `^0.1.0-rc.7` ⇒ 对我方 `0.1.5-rc.2` **semver 判 false** ⇒ 见事实 14。

- [x] ✅ **借鉴调研的取样原则** —— **已完成（2026-09-30）** ⇒ **落 `docs/dsh/dsh-migration.md` §3.0.1**：取样四步（按切片收窄 → 按信号分档 → 每档取 1–3 件深读 → 提炼留证）＋ **「设计差异表」固定表头**（含「**对方如何验证该设计**」列）＋ **版本脱节哨兵的可执行动作**＋ **四条反模式**。

- [x] ✅ **借鉴 / fork 代码纳入规范** —— **已完成（2026-09-30）** ⇒ **落 `docs/dsh/dsh-migration.md` §3.0.2**：进库位置（`vendor/<owner>__<repo>/` vs 按模块落地）／ 出处与 license 标注（`UPSTREAM.md` ＋ commit 而非分支 ＋ 保留原 license）／ 改造后义务（不降标过 review 与测试）／ 边界标识（`vendored from` 头 ＋ 改造点标注 ＋ **不与自研交叉混写**）／ 同步与退役。⚠️ **明确空白**：纳入**之后**的 CVE 响应仍未建立（见下条），本规范不假装覆盖。

- [x] ✅ **§3.0 已升格为项目级原则（老大 2026-09-30 裁「可以升格」）** ⇒ **落点修正**：**不落 `docs/ai-governance.md`**（原写该处）—— 该文件自称「协作机制层、与产品能力层正交」，而本原则属**产品工程实践** ⇒ 写入会作废其分层基准。**实际落点**：**简短版 → `README.md` §设计原则**（5 条，含边界声明）；**实施细则仍在 `docs/dsh/dsh-migration.md` §3.0 · §3.0.1 · §3.0.2**（不搬家，README 侧只存指针，两面互指）。⚠️ **升格只升"效力等级"，不升"所在层"**。

- [x] ✅ **来源标注体系（🟢/🟡/🔴）已升格（老大 2026-09-30 裁「可以升格」）** ⇒ **落 `docs/ai-governance.md` §3.1「外部事实的证据标注纪律」**（**归本层正确**：其主体是 **AI 的行为纪律**，与 §3「复验铁律」同属证据纪律一族）。内容：三级定义 ＋ 三条配套（**推导链不得混级** ／ 等级随证据更新须标"由 🟡 升 🟢" ／ "未验"须显式写）＋ 与复验铁律的分工（后者管我方交付、本条管外部事实，**合起来 = 证据只认可验证性**）。

- [x] ✅ **`webhook/` 包核实（已结，2026-09-30）** ⇒ **不是「两源冲突」，是我方层级读错**：`packages/webhook/` 是**包组目录**（其 `README.zh.md` frontmatter `kind: "package-group"`；**无 `package.json`**）⇒ **「config-catalog 无条目」指的是目录层，本就该无条目**。两子包**均为真包、且都有正式 catalog 条目**：`@deepseek-ai/dsh-webhook`（fire-and-forget 规则运行时，catalog 有清单行，`docs/config-catalog.md`）／`@deepseek-ai/dsh-webhook-github`（GitHub 签名适配器，catalog **有完整配置节**）。⚠️ 与 `dsh-migration.md:136`「嵌套子包不在顶层」**同属一类坑的第二次发作**（拿「目录」与「包」两个层级对撞）。取证通道 = **裸仓只读**（`ls-tree` / `show` / `grep <tag>`，**不需工作区**）。

#### 2026-10-08 ／ 10-09 办结

- [x] ✅ **能力树套用后的三项转出**（2026-09-17 套用能力树改动提案稿时转出，见 `docs/product-positioning.md` §2.1）—— **三项全部落地（2026-10-09 关闭）**
  - ✅ **①「`workspace` 运行时行为实测」⇒ 2026-10-09 移入本区「DSH-3」段〈待实测 ①〉**（原挂本段 ＝ **归属悬空**：权威登记归属 DSH-3，而 DSH-3 段无其落点）；判据权威落点 = `docs/dsh/dsh-migration.md` §3.6〈DSH-3 · 待实测 ① 判据口径〉。
  - [x] ✅ **⛔ 须关闭清单是否单列一张 —— 老大 2026-09-30 裁「按现状关闭」** ⇒ **清单已有**（`docs/dsh/dsh-migration.md` **§3.6**〈迁移必关清单（Marvis 四点，采纳）〉**6 行**：Self-modification ／ `!!js` 配置即代码 ／ Agent 外链面 ／ Autonomy 面 ／ telemetry 面 ／ `session-log-deepseek`），**不再单列、不再另建**。⚠️ **顺带订正一处文档自相矛盾**：§3.6 表后原写「迁移必关清单：**当前无条目**」—— 那是把「**整张清单**」与「**`web_fetch` 单项**（已随 §4.1 挂起）」混为一谈；已改为指向 §3.6 那张表的指针 ＋ 留痕。
  - [x] ✅ **§2.2 顶层总览表是否加列「对手侧最厚 / 最薄」—— 老大 2026-09-30 裁「没必要加」** ⇒ **不加**（该表定位是**顶层速览**，厚薄判断已由 §3.6 31 子项承接表逐行给出，加列属重复表达）。

- [x] ✅ **`DSH-3.7.4·J6` 独立重放 —— 已闭环（2026-10-08：回报 ＋ WB 复验成立）** —— 来源 = DSH-3.7.4 未闭合项 #8（原 `TODO.md`「延后（低优先·待触发）」段）。
  - ⏩ **正文（复验实况 ／ 判据 ／ 结论边界）＝ `archive/roadmap-history.md` 的 `##### DSH-3.7.4·J6 · 独立重放`**（2026-10-08 落；未闭合 **#8** 行亦已就地订正）；J6 判据本体仍以该文件 `##### DSH-3.7.4` 段为准。证据（仓外）= `D:\Code\_claude-evidence\374j6-replay\`（17 件）。
  - **判定**：J6 结论（「read-only 臂里 `EPERM` 与 marker 都在 ⇒ **无假红**」）**跨环境可复现**成立 —— 重放两臂 `tool/result` 与 J6 **逐字相同**（A 25 行／975 字符、B 39 行／1734 字符）；WB 另以 **J6 原始 session ↔ 重放 session** 直比（**绕过 `raw.txt`**）独立证实。
  - ⚠️ **未闭合（沿用）**：R5 成因（「连 `node.exe` 也起不来」那层）**已延后、工位归 Trae**（见「延后」段）；可复现强度 = **n=1 次独立重放 ＋ J6 原轮共 2 次观测** ⇒ ⛔ 非统计稳定；结论**取自当前树**，与基线 `917f45d` **并列留痕、不合并**。
  - ✅ **回收后须做（已办）**：`#### DSH-3.7` 段「未闭合下游尾巴」表述已同步；3.7 族闭环留痕 = 上述 archive 新节。

- [x] ✅ **`DSH-3.8.1` driver 装置的 home 缺省口径反常 —— 已裁（2026-10-09）：设计内行为、非缺陷**（2026-10-01 由 3.4 装置缺陷复验的副产品转出 · 原载 `TODO.md`「DSH-3.4」段 `:57`）—— `harness/scripts/run-381-driver.mjs` 的 `S381_KEEP_HOME` **缺省 = `'1'`（默认保留 home）**（见 `:101` ／ `:594` ／ `:637` ／ `:656`），与主块 `run-34t-probe.mjs:297` 的 `S34_KEEP_HOME` 缺省 `'0'`（默认回收）**方向相反**。**裁定 = 认「两家族各自约定」**：381 族默认保留系 `docs/dsh/dsh-38-a-protocol-design.md` §12.3 ② 明文（`KEEP_HOME=0` 才删、**默认保留 —— 复核要用**）＋ driver 逐条照做；34 族默认回收系 3.4 修法明文 ⇒ 两套**各有出处、各自自洽**，**不构成矛盾、非缺陷**。⚠️ **订正原表述 1 处**：原写「默认跑一次静默留 ≈341 MB ／ 次（不报错、**不显形**）」——「不显形」**不成立**：driver **每跑无条件**打印 home 路径与体积（`:643`）＋ tmp 下遗留 home 清单（`:647-648`）⇒ **非静默**。⏩ **溯源 ＋ 裁定全程** ＝ git 史三提交（`2deb6eb`〔核实：含源起 Qoder 的 S1 ／ 谱系 `074a894` → `910378a`〕＋ `2c86bd9`〔落笔〕＋ `a4c13b5`〔复核〕）；⛔ **若日后要跨家族统一缺省（381 也默认回收）⇒ 须先改 §12.3 ② 设计稿**（属**改设计**、非修装置）。

#### 2026-10-19 办结

- [x] ✅ **`TODO.md` 第三刀：`DSH-3 · 贯穿规则` 段迁 `docs/` —— 已办结（2026-10-19 · 老大点头）**（原 Qoder 台账 **#5** · WB 2026-10-18 登记）。⚠️ **实际处置 ＝ 补缺口 2 处 ＋ 消重 ＋ 修指针 4 处，⛔ 非整段搬运**：该段 7 项里 **5 项 docs 侧原已完整承接**（退出条件／负向对照矩阵 7 行／姿势自证／参考件先行＋派发四要素），零承接的只有 ① 总纲「同一环境内只用一个 DSH home」② WSL「不采纳演练场建议」三条理由（原被 `docs/production-env.md` §12.7 附三与 `docs/test-env.md` §10 双双指回本文件 ⇒ 搬走即悬空）⇒ 已逐字落 `docs/production-env.md` §12.7 附一／附三；段本体压成上方指针节。⚠️ **订正原登记口径**：「本文件 `:114` 起 **173 行**」有误 —— 该段实为 **19 行**（`:114–132`），173 ≈ `:114` 至文件末的行数。过程细节 ⇒ git 史本笔。

#### 2026-10-20 办结

- [x] ✅ **DSH-3.10 注释引用去行号化 —— 已完成（2026-10-20 派发 ⇒ 同日回报 · WB 复验判定成立 8/8）**（执行人 Trae，本机 Windows；代码 `72c9b3a`、复验 `3ad4267`）—— **代码注释里的 docs 引用漂移（原登记 3 处，出稿前实测扩为 **8 处**）**（Qoder 2026-10-18 转报 2 处，WB 已回源核；2026-10-19 第三刀后追加第 3 处）—— 🎯 **实际改法不是"补成正确行号"，而是「去行号化」**：全部改指**节锚**或就地自足。⚠️ 判据依据 = 出稿前复测发现**行号两天漂两次**（J6 `:1342`→`:1344`、ABI 句 `:1055`→`:1057`）⇒ 行号形态本身会腐烂，补数字只是下一次腐烂的起点。**8 处**：`run-36-memory.mjs` 4 处（`1340-1349`／`:1342`×2／`:1348`）／`landlock_probe.py` 2 处（`:93` 行号→节锚；`:9` 的 `log-claude.md:55` 就地自足）／`run-s0-e2e.mjs` 的 `TODO.md` 贯穿规则→`production-env.md` §12.7 附一／`global-setup.ts` 删掉失活的「备查源 = `TODO.md:40`」。**复验要点**：用**原命令形态 `grep`**（非执行方的 `git grep`）独立复跑，两通道结论一致；⛔ 复验中订正 **2 处** —— ① J-g 判据把 Python 注释限定成"行首 `#`"、把 **docstring 正文**漏在定义外（**判据方即 WB 的错**，执行方自曝正确）② 剩余 2 条保留理由中 `dsh-sdk-jsonrpc-server/README.md` 归因应改「**已安装依赖包内文件**」而非「`ref/` 参考件」（失效条件不同）。⚠️ 副产物：两文件各 +1 行 ⇒ 后续行号 +1，已核**无外部文件引用其行号**。原始登记：`harness/scripts/run-36-memory.mjs:627` 注内写 `dsh-migration.md:1340-1349`；`harness/scripts/cvm-probes/landlock_probe.py:93` 写 `:1053`。成因 = 2026-10-18 给 `dsh-migration.md` 段头增行后未回扫。**判据**：两处注释的行号与 `grep -n` 实测一致。③ ⭐ **（成因不同：文档坐标失活，非行号漂移 · Qoder 2026-10-19 追加转报）** `harness/scripts/run-s0-e2e.mjs:38-39` 注释写「现统一到**项目口径**（`TODO.md` 贯穿规则：本机手工跑亦显式指 `.dsh-home`、勿靠默认回落 `~/.dsh`）」⇒ 该段 **2026-10-19 已迁出 `TODO.md`**（第三刀），口径现落 **`docs/production-env.md` §12.7 附一**（节首通则块：「同一环境内只用一个 DSH home，不再制造重叠环境」）＋ §12.5 表首行（手工跑必须注入 `DSH_HOME="$(pwd -W)/.dsh-home"`）。**建议改法** = 注释里把「`TODO.md` 贯穿规则」换成「`docs/production-env.md` §12.7 附一」；⚠️ **脚本行为本身无需改** —— `DEFAULT_PROFILE_HOME = resolve(repoDir, '.dsh-home', 'profiles')`（`:41`）已与口径一致。**判据**：`grep -n "TODO.md" harness/scripts/run-s0-e2e.mjs` 零命中。⛔ 代码非 Qoder 可写区 ⇒ 只转报、不代改。⛔ WB 不改代码（分工：Trae 全部代码实现）。

#### 2026-10-29 办结

> **段头四要素（Qoder 迁入注记）**：① **阶段身份** = `TODO.md`〈待派发〉「dev 环境 `server.api_key` 上锁 + 客户端配发钥匙」块（含 WB 2026-10-29 13:59 对 Qoder 的〈云部署架构稿定稿拆分（B 案）〉派发记录，两件均已闭环）；② **本段 = 完成态冷快照**，⛔ 不作现行依据（现态一律以 `docs/` / `TODO.md` 为准）；③ **坐标系**：段内裸 `:NN` 与 `file:NN` 均为 **迁出当时（2026-10-29）的行号**，随后编辑已漂移 ⇒ 按「日期 + 关键词」检索；「本文件」指 **迁出来源 `TODO.md`**；④ **活账不在本段**：块内两条未办尾巴（鉴权结构性方案未裁 / ssh 只读探针未跑）**已先落回 `TODO.md`〈延后（低优先 · 待触发）〉段**，本段只作其当时原文留痕；文中所引 `log-*` 系当时登记、已随交流区清理不可查 ⇒ 溯源走 `git log -p -- <该 log>`。

- ✅ **dev 环境 `server.api_key` 上锁 ＋ 客户端配发钥匙**（**已闭环 2026-10-29 12:42**｜派发稿 `exchange/log-trae.md`〈📮 派发 · dev 上锁 ＋ 配发钥匙〉｜老大 10:55 拍板甲案｜⚠️ **待归档，归 Qoder**）
  - **进度**：**J1–J6 全部成立**。J1–J5 由 WB 12:30 独立复跑（读数见 `log-trae.md`〈9 · 复验〉）；J6 于老大 12:32 建好 `client/.env.local` 后由 WB 验通（见〈10 · J6 闭环〉）——「`.env.local` → Vite env → 浏览器模块 → `authHeaders()` → `Bearer` → 后端比较」整链通。
  - **决策源在别处**：`HUMAN_NOTE.md`〈上云硬前置〉① 是这条立项依据（⛔ 该文件归老大，WB 未动）；**token 机制升级亦由老大自记 `HUMAN`**，⛔ 不在本项。
  - **范围**：只做 **dev**（本机回环）。⛔ 不覆盖产线 —— 产线必须走「设置页 ＋ 运行期注入」，另项。
  - **判据**：见派发稿 J1 后端两态（401／200）／ J2 `/health` 不受影响（Tauri 壳启动依赖它）／ J3 客户端 **全量** fetch 带证 ＋ 空 key 时不带 ／ J4 SSE 回归 ／ J5 **`chat.html` 本块删除**（不只是"不改造"—— 见下条）。
  - ✅ **老大侧已完成（2026-10-29 12:32）**：`backend/config.yaml` 的 `server.api_key`（43 字符）＋ `client/.env.local` 的 `VITE_API_KEY`（43 字符）**两处实测完全相等**、无引号残留、字符集合规；`.env.local` 被 `.gitignore:14` 忽略。⛔ 值不经任何 AI 通道，WB 只校「是否同值」不读数。
  - ⚠️ **已踩过的坑（2026-10-29 11:20，实测留痕）**：`api_key:` 后的引号**必须成对**。只写尾部一个 `"` 时 YAML 不把它当引号、而是算进值里 ⇒ 实测该值变成 **44 字符、末位是 `"`**，后果是客户端发的 Bearer **恒不匹配 → 永远 401**，且症状（“长度对、字也对”）完全不指向格式问题。`.env.local` 同理，或干脆不加引号。
    - **自查判据（比数引号可靠）**：`不看原文有没有引号，看 yaml 解析后的值` —— 成对引号解析时会被剥离，落单的才会留在值里。等价命令：解析后检查每个字符串值是否 `startswith/endswith('"')`，命中即污染。
  - **执行顺序（两段缝，⛔ 不在中间插「等填完再继续」）**：
    - **缝 1（Trae）**：代码落地 ＋ 建 `client/.env.example`（**唯一交接物**，须自解释到老大只看它就够填），J1–J5 自闭环。
    - **缝 2（老大 ＋ WB）**：老大照 example 自建 `client/.env.local` 填 `VITE_API_KEY` **并重启 `npm run dev`** → WB 用 `curl` 验后端 401／200 两态 ＋ 真机可用。
    - ⛔ **不能让 Trae「先建 `.env.local` 等老大填、再继续」**：① 该文件已被 gitignore，是老大私产，他一填就覆盖 Trae 建的 ⇒ 双作者文件，事后无法追溯谁改坏的；② Trae 跑测试用**环境变量注入**（`VITE_API_KEY=<TESTKEY> npm run test:unit`），根本不需要该文件存在；③ 更根本的 —— 真 key **不经任何 AI 通道**（Tier 0），Trae 等的是一个他不能看的东西，这个等待点在协作上永远解不开。
    - ✅ **顺序偏离已消解（2026-10-29 12:42）**：老大 12:32 建好 `.env.local`，偏差闭合。⚠️ 留档教训——**中间那段时间 dev 是断的**（起 backend 即 `/api/` 全 401），若当时要用 dev，需把 `config.yaml` 的 `server.api_key` 临时改回 `""`。
  - **三环境口径**：key 按环境分（dev／wsl／cvm），⛔ 不共用；本项只落 dev。
  - ✅ **CVM 判定已钉死（老大 2026-10-29 12:50 认可「记一笔」）**：**CVM 不是下一个落点，只在「上云」那一刻成为落点。** 它不在当前这条线上，**不阻塞**。
    - **依据（🟡 文档推定，⛔ 非实测）**：① `docs/production-env.md` §12.7 表载 `backend`（现役）凭据载体为 `backend/config.yaml`、跑在**本机**；② 云机跑的是 DSH／harness 探针（`~/harness/*.mjs`、`~/.dsh/profiles/`），即 S0 环境裁定「CVM 单跑」；③ 上云未做 —— 本文件〈部署调试〉段「本地 `host/` → 上云 server」未勾，退出条件未达成。
    - **推论**：云机上**没有 `/api/` 这个面** ⇒ 那把 key 空着**没有暴露面**，不是隐患。今日给本机上锁＝把本机做对，与云机无关。
    - **唯一会把它变成阻塞的路径**：有人把 `backend/` 搬上云机、或反代过去。**该动作现在不会自动发生** —— `make dev` 在本机、`uvicorn` 默认绑 `127.0.0.1`、且 `config.server.host` **三个键无任何消费点**（改 yaml 不放也不收）⇒ 不存在「手滑就对外」的路径。
    - ⚠️ **要把 🟡 变 🟢 需一条 ssh 只读探针**（未跑，需老大批出站）：`ss -lntp | grep -E ':8000|:3000'` ＋ `ls ~/harness/ ~/.dsh/`。**不探不影响推进**，仅影响该判定的证据等级。
    - 💡 **可选结构性解法（未裁决，⛔ 非待办）**：`auth.py` 空 key 时不再无条件透传，改为「仅放行回环来源，非回环 403」（约 10 行，不动客户端）⇒ 把「靠记性记得上云设 key」换成「忘了也无害」。⚠️ 边界：经 Nginx 同机反代时 `request.client.host` 即回环，此补丁失效，**替代不了上云 checklist**。老大未拍，暂不立项。
  - 📤 **已派发 Qoder（WB 2026-10-29 13:59 · 老大拍 B 案）** → `exchange/log-qoder.md`〈📮 派发 · 云部署架构稿定稿拆分（B 案）〉
    - ⭐ **派发依据不是「整理文档」，而是该稿自述的定稿条件已成立 11 天**：`exchange/deployment-architecture.md:3` 自述「状态：方案（**待DSH迁移完成后重新制定**）」，而本文件 `:22` 载「DSH-3 ✅ 整段闭环并归档（2026-10-18）」⇒ 触发条件达成、无人回来处理。**这才是 B 案的真实动因**，⛔ 别读成"顺手美化文档"。
    - **B 案＝三层拆分**（⛔ 非二分）：① 已落地事实＋已定原则 → `docs/`（鉴权机制定性／Bearer 与 TLS 是一对硬前置／前端一个出口／`chat.html` 退役／`/health` 永不鉴权／安全观）；② 已定但未实施的目标态 → `docs/`（逐条标「未实施」）；③ 真未决（原 §七 四条）→ 留 `exchange/`。
    - **需改的过期面（WB 逐行实测，⛔ 别只按"三处"理解）**：
      - **四处现文为假**：`:98` §4.1 表 `server.api_key` 开发测试列＝「空」／`:139` 「现态 key 确实为空 ⇒ `/api/` 全透传」／`:147` 「**`/chat.html` 同源托管**…设与不设对本机行为无差别」（**两句皆假**：文件已删＋设 key 后不带证即全 401）／`:148` 「⚠️ 待裁」＋「`api.ts` 与 `chat.html` 尚无任何 Bearer 注入通道」。
      - **三处不算假但缺新事实**（⛔ 别当过期改）：`§4.2`（API Key 构建期注入**已落** ↔ `API_BASE` 可配置**仍未做**，是两个平行改造）／`§6.1` 改进点 2（构建期已落／运行期设置页未做）／`§八` 落地顺序 1（dev 侧已完成，剩 HTTPS／Nginx／云侧 key／上云禁用工具）。
    - ⚠️ **订正本条目旧写法**：旧版写「`:149` 待裁」⇒ 实测为 **`:148`**（`:149` 是表的空行）。行号以 `exchange/deployment-architecture.md` 现文为准。
    - **引用完整性（升格必改，`docs/README.md:20` 明文要求）**：活跃引用 5 处 —— `docs/product-positioning.md:425`／`:518`（草案引用，须改指正式落点）／`docs/README.md:20`（例外二拿本文件当例子，须改口径）／`exchange/README.md:21`（索引条目）／`.codebuddy/skills/doc-sunset-handoff/SKILL.md:58`（skill 举例，⛔ 非 Qoder 区，WB 自改）。
    - ⛔ **WB 不做的两件**：① `HUMAN_NOTE.md`〈部署调试试运行〉段有「统一架构方案见 `exchange/deployment-architecture.md`」，本件后失准 —— 人类治理区，**只报老大**；② `docs/` 我无改权。
    - ⭐ **同日 14:09 追加 J8「引用形式统一」**（老大原话「现有的序号引用问题一并派给千千」，**并入本块**不另开）：
      - **起因**：老大同日插入 `HUMAN.md` 新第 9 条 ⇒ 原第 9 条顺延为 10。**这次插入实证了「按编号引用 HUMAN 会静默漂移」**——不报错，只会指错人。
      - **规范依据（既有明文，非新定）**：`docs/ai-governance.md:134`「引用 `HUMAN.md`／`HUMAN_NOTE.md` 一律**文件＋锚串**」＋ `.qoder/skills/doc-consistency-audit/SKILL.md:61`「⛔ 不带 `:NN` 行号——这两份老大常改」。
      - **`docs/` 内 5 处（归 Qoder）**：`product-positioning.md:205`（原则 2，⚠️ **裸引用无 `HUMAN.md` 前缀**）／`:395`（原则 4）／`:472`（原则 2）／`ai-governance.md:83`（原则 7）／`test-env.md:263`（原则 4）。**五处都已内联原句**，删编号零信息损失（WB 倾向此解）。
      - ⚠️ **WB 自曝一处漏检**：第一遍检索式带了 `HUMAN.md` 前缀 ⇒ 抓不到 `:205` 的裸引用。**判据必须是不带文件前缀的 `原则 *[0-9]`**，否则漏掉的那处不会出现在"零命中"读数里。
      - ⛔ **边界**：`.zcode/ZCODE.md:22` 是 `ai-governance.md:83` 的**同源镜像句**，属 ZCode 私有区 ⇒ **只报不改**；`archive/` **17 处**（`qoder-work-historical-record.md` 16 ／ `roadmap-history.md` 1）属归档留档 ⇒ **不改**。
      - **判据**：`git grep -n "原则 *[0-9]" -- docs/` → **零命中**（⚠️ 勿写 `[0-9]\+`：Grep 工具走 ripgrep，`\+` 是**字面加号** ⇒ 恒零命中即假绿。若她选"锚串仍带编号"的中间解，此判据不成立，须在回报里说明理由）。
      - ✅ **WB 自区已顺手改毕**：`TODO.md` 与 `exchange/log-qoder.md` 原有的 `HUMAN_NOTE.md:66` 式行号引用，已改为 `HUMAN_NOTE.md`〈部署调试试运行〉段锚串。

#### DSH-3 · 排期视角残留（2026-09-14 → 2026-10-18）

- [ ] **DSH-3 prototype 派发**（**批次与执行人，老大 2026-09-14 拍定**）
  - 📮 **派发进度**（⚠️ **2026-09-30 压缩**：3.0～3.2.1 的逐块流水已随其冷存，此处只留**调度视角**；判据／复验／处置见 `archive/roadmap-history.md` 对应段）
    - ⭐ **派发顺序（老大 2026-09-17 拍）**：原批次表把 3.1 排在批次 2（3.0 ＋ 3.2 ＋ 3.7 之后）；老大定调「**3.1 编号在前，故应先做**」⇒ **3.1 提前、3.2 / 3.7 顺延**。闸门侧无碍：3.0.5 已于 09-16 完成，「待 3.0.5 后」已满足、块已空出
    - ✅ **「先 3.2 ／ 3.7 再 3.2.1 ／ 3.7.2」的既有约束已随前序交回解除（2026-09-17）** —— 各组均已回报并复验 ⇒ 后序块前置满足、可派
    - ⛔ **`larry` 面已退役（老大 2026-09-17 裁）**：原「3.7 落点 = `larry`」作废 ⇒ **3.7.2 落点 = `sdk` 面**（硬前置 2 已裁）。工程 `.dsh-home/profiles/larry` ＋ 全局空壳 `~/.dsh/profiles/larry` **两处已退役并于同日真删**（原备份名后缀 `.RETIRED-20260917-1808`，**磁盘上已不存在**），3.7.1 落在共享层的产物同步退役。⚠️ CVM 那份 `larry` 经复核后同日均已退役（原判「不动」为抄旧登记未核实）。`@larryagent/plugin-probe` **包保留**（最小自研 bundle 样板）
- [x] ✅ **落盘两项 —— 已完成（2026-09-17 DSH-3.7.2）** —— ① **插件实体**（`harness/packages/plugin-sandbox-dialect/` 两文件实体复制到 `.dsh-home/profiles/sdk/node_modules/@larryagent/`；⭐ **只拷 `index.js` ＋ `package.json`、`node_modules/` 必须排除** —— 源自带的 junction 直指 `harness/.pnpm` 旧代那支）＋ ② **patch**（`sandbox-dialect.mount.patch.yml` 两段写进 `sdk/cordis.patch.yml`）。⏩ **完整落盘范式、4 条可复用判据、3 条元教训、三处前置遗留处置，全部见 `archive/roadmap-history.md`「DSH-3.7.2」段 —— 排查 / 复用前先扫那里**（原载本处的 11 行技术结论已于 2026-09-30 压缩，内容均在 archive）
  - **执行人分配**（⚠️ **2026-09-30 清理**：已完成项的派发记录已随其冷存移除，只留**仍有效的分工**）
    - **3.3–3.6 实现侧** → **Trae**（分工原则 + 他 §八 已自认领）；**3.5 上机跑** → **Trae**、**器材由 Claude 出**（`landlock_probe.py`：ABI 自适应 + 负向开关 + `VERDICT=` 机读行）
    - **3.8 A 段协议设计稿** → **WB 出稿、Trae 承接实现**。依据：分工「WB=架构」；且其核心是「审批请求双向中继」的协议定义（3.3 三段收敛的终点），需**跨段视角**，写码者自定协议易把实现细节当规范
    - **3.9 收口核对表 ／ 复验他人结论** → **WB**；**`docs/` 维护（文档面同步 ＋ 阶段归档）** → **Qoder**（全仓文件归属表见 `docs/ai-governance.md` §3）
    - **环境整理类**（home / profile / 代际）→ 历史归口 **Qoder**
  - **批次节奏**
    | 批次 | 内容 | 说明 |
    |---|---|---|
    | ~~1~~ | ~~3.0 + 3.2 + 3.7~~ | ✅ **已全清**（2026-09-22）—— 三块及其子块（3.2.1 ／ 3.7.1–3.7.3 ／ 3.7.3-T）均已回报并复验；⏩ 逐块判据见 `archive/roadmap-history.md`
    | **1.5** | **3.7.4** + **3.7.5** | **3.7 的下游尾巴**（老大 2026-09-17 裁「两项单开」，WB 同日立项）。⏩ **两块进度 / 判据 / 处置一律见下方各自条目，本表只留排期视角**：**`3.7.4`** 与批次 3 **执行人同为 Trae ⇒ 曾撞工位**，实际按「**先 `3.7.4`、批次 3 顺延**」处理 ⇒ ✅ **撞工位已于 2026-09-20 解除 ⇒ 批次 3 可起跑**；**`3.7.5`** 与批次 3 **不撞工位**（执行人 Qoder），但按「同时只跑一块」惯例仍建议串行。两者**均不阻断批次 3** |
    | ~~2~~ | ~~3.1 S0~~ | ✅ **已完成**（2026-09-17 提前派发、同日回报并复验）；⏩ 判据见 `archive/roadmap-history.md`「DSH-3.1」段
    | **3** | **3.3 → 3.4 → 3.5 → 3.6** | **严格串行**（逐层叠加、单独验收）｜**`3.3-a` 已交回并复核（2026-09-21）· 判定成立** ｜ ⭐ **2026-09-21：`3.3-b` 已交回并复核 · 判定成立**（WB 现场独立复跑复现） —— 分稿理由：批次 3 规矩是「逐层叠加、单独验收」；且 b 段**技术形状与 a 段不同**（要抢 stdio ＋ 跨进程）。⚠️ **原第三段（旧称 `3.3-c`）已正名为 `DSH-3.8 · 端到端审批闭环`（终验收）并移入下方「待派发」段**（依 A 段协议，属 3.8 的下游 —— ⛔ 不再算批次 3 的尾巴） |
    | **4** | **3.8** + **3.9** | 3.8 可在批次 3 后期并行 ｜ ⭐ **2026-09-22：3.8 设计稿 v1.0 定稿 （三方评审融合）→ 实现第一切片 `3.8.1`（driver 成型）已派发（本机 ／ Trae）⇒ ✅ 已回报 · WB 复核成立（2026-09-22）**；⭐ **3.8.2（装置缺陷修复）已完成并复核成立（2026-09-22）** |
    - **DSH-3.4 ＋ 3.4-T 均已收口（2026-09-30）** ⏩ **完成态快照**见 `archive/roadmap-history.md`「DSH-3.4」段；**判据权威落点** = `docs/dsh/dsh-migration.md` §3.6〈DSH-3.4 · S2 判据口径四条〉／〈DSH-3.4 · S2 判据口径增补两条〉，本表不再复述
  - 「待核（不阻塞拍板）」段各条**以调研类为主**（均不碰 CVM、不等 Key）⇒ 可与批次 1 并行派出。⚠️ **原「例外 1 条」**（`workspace` 运行时行为**实测**，要跑代码、非纯调研）**已于 2026-10-09 移出** ⇒ 归入本区「DSH-3」段〈待实测 ①〉（该段此后**无例外条**）；另有 2 条标「**待老大定**」（形态选择类，见该段末）
