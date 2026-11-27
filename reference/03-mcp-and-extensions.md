# 03 · 扩展接入：取得业务规则与外部能力

> 基于 `3dbc6f8657`。本章介绍 MCP 服务、客户端动态工具、Skill、运行时扩展和 Code Mode 的职责与接入方式。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：文件位于网盘时，怎样接入工具

主线例子整理本地下载文件夹。本章把同样四个文件放到一个网盘的“下载”目录，仍采用相同方案：照片、文档、音乐分别归类，安装包留在原位。

假设用户已经连接一个提供“查看文件、创建目录、移动文件”能力的网盘 MCP 服务。模型可以先查询清单，提出方案，收到用户确认后调用服务，最后重新查看网盘中的实际位置。

这是同一任务的另一种执行位置，用来解释 MCP 接入。具体服务及其能力是教学设定；实际运行采用用户选定的位置与已授权工具。服务负责网盘内的操作，Codex 负责发现、调用与反馈处理。

## 2. 为什么需要扩展接入：把业务能力接到统一工作过程

网盘有自己的账户、文件编号和操作接口。MCP 提供共同的能力描述和调用格式，让框架查询有哪些工具、需要什么参数，以及返回什么结果。

连接建立后，框架还要确认当前工具的可见性、连接身份和调用权限。目录中的文件编号可以帮助服务准确定位要移动的文件，用户确认的方案则规定目标位置。

Skill 可以说明整理步骤和冲突处理方法，运行扩展可以补充工具或检查环节。它们按各自约定参与同一任务。

## 3. 怎样与其他部分配合：把外部结果带回同一条反馈链

| 接入层收到什么 | 它做什么 | 它交回什么 |
|---|---|---|
| 已连接网盘服务的配置 | 建立连接、查询工具目录 | 当前可用工具说明与连接绑定 |
| 查看、创建或移动调用及参数 | 校验工具、处理审批、发送请求 | 文件清单、操作结果或明确错误 |
| 工具目录或连接变化 | 发布新的可用能力快照 | 后续请求采用的工具计划 |

01 章把网盘返回结果交给后续模型请求；02 章所讲的执行职责在这里由外部服务承担；04 章保存文件编号、用户决定和实际结果。05、06 章承接用户或宿主程序的交互。

本章的关注点是：选定的网盘能力怎样进入工具目录，一次文件操作怎样到达正确连接，以及完成结果怎样返回主循环。

## 4. 数据流转：发现、绑定、调用、刷新

```mermaid
sequenceDiagram
  participant S as 会话核心 Session〔结构体〕
  participant M as 管理目录 McpManager〔结构体〕
  participant C as 连接客户端 RmcpClient〔结构体〕
  participant P as 外部 MCP〔工具通信协议〕 服务
  participant L as 远端模型服务
  S->>M: 汇总配置和扩展贡献：McpRuntimeProjection〔结构体〕
  M->>C: 取得或建立连接：McpConnectionPool〔结构体〕
  C->>P: 建立兼容生命周期：initialize〔方法或协议消息名〕 / discovery〔协议流程〕
  C->>P: 询问可用工具：list_tools〔方法〕
  P-->>C: 返回名称、描述、输入结构及元数据
  M-->>S: 冻结工具与执行句柄：McpBinding〔结构体〕
  S->>L: 发布本次工具计划：build_tool_router〔函数〕
  Note over S,L: Session 使用 StepContext 数据准备请求；模型服务生成输出
  L-->>S: 生成工具调用：ToolCall〔结构体〕
  S->>S: 校验连接与审批：handle_mcp_tool_call〔函数〕
  S->>C: 准备并移交：PreparedMcpCall〔结构体〕::call_with_admission〔方法〕
  C->>P: 调用工具：tools/call〔协议方法名〕
  P-->>C: 返回结果或错误：CallToolResult〔结构体〕
  C-->>S: 整理结果、发布完成事件
  S->>L: 下一次请求携带工具结果
  Note over M,S: 目录变化经 McpRefresh〔结构体〕 发布新快照；已捕获调用保留自己的绑定
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `MCP` | 工具通信协议 | 用于连接外部服务、查询能力并调用工具或读取资源的约定。 |
| `OAuth` | 身份授权机制 | 让客户端取得访问服务的身份凭据，实际动作仍受对应策略控制。 |
| `schema` | 数据格式说明 | 规定一份输入或输出有哪些字段，以及各字段的类型和要求。 |
| `命名空间` | 名称分组 | 给名称加上所属范围，使不同来源的同名工具可以区分。 |
| `生命周期` | 过程范围 | 一个对象从创建、使用到关闭和清理的全过程。 |
| `句柄` | 访问凭据对象 | 程序保留的引用或编号，用来继续操作某个连接、进程或资源。 |
| `Skill` | 操作说明包 | 描述怎样完成某类任务，通常以 SKILL.md 为入口。 |
| `Code Mode` | 工具组织方式 | 让模型通过一段代码组合工具调用，使用配置好的运行能力。 |
| `McpBinding` | 结构体 | 保存某一版工具目录与对应连接的绑定记录。 |
| `PreparedMcpCall` | 结构体 | 已经绑定好服务器、工具及相关信息的调用准备记录。 |
| `RmcpClient` | 结构体 | 与 MCP 服务通信的客户端，提供初始化、查询工具和调用操作。 |
| `AgentControl` | 特征接口 | 规定代理之间如何创建、发信、查看和中断等协调操作。 |
| `contributor` | 扩展角色 | 通过框架预留接口贡献工具、上下文、设置或生命周期处理的实现。 |
| `hook` | 触发机制 | 程序走到指定节点时执行的附加步骤，例如工具运行前检查。 |


图中展示适配层的概念时序。连接按协商的协议模式选择 initialize 或 discovery 等生命周期步骤，实际消息顺序以该模式的实现为准。

## 5. 核心文件与三层职责

**带着任务读源码：** 服务配置进入连接管理，工具目录提供查看和移动等说明，调用层发送所选文件与目标位置，返回结果再进入会话资料。

| 层次 | 文件（相对 `codex-rs/`） | 职责 |
|---|---|---|
| 会话整合层 | [core/src/mcp.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/mcp.rs) | `McpManager`（结构体：整理会话的外部工具配置、插件选择和目录的对象） 合并配置、选中插件、扩展与环境权限 |
| 稳定绑定层 | [codex-mcp/src/binding.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/codex-mcp/src/binding.rs#L42) | `McpBinding` 固定目录与调用句柄；`PreparedMcpCall` 绑定实际执行对象 |
| 连接复用层 | `codex-mcp/src/connection_pool.rs`、`connection_manager.rs` | 连接、租约、共享协商、淘汰和关闭 |
| 协议客户端 | [rmcp-client/src/rmcp_client.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/rmcp-client/src/rmcp_client.rs#L679) | 初始化、列工具、调用、超时、OAuth、取消 |
| 模型工具整合 | `core/src/tools/spec_plan.rs`、`mcp_tool_exposure.rs` | 将目录变成适用的模型可见工具 |
| 单次调用 | [core/src/mcp_tool_call.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/mcp_tool_call.rs#L159) | 参数、元数据、权限、审批、移交与结果 |
| 刷新管理 | `core/src/session/mcp_refresh.rs`、`mcp_runtime.rs` | 串行发布新运行时，处理未完成刷新 |

### 5.1 三种连接方式

`RmcpClient` 提供 stdio、Streamable HTTP 和进程内客户端入口。它们分别通过进程管道、HTTP 服务地址和进程内传输通信；启动器与 executor transport 决定服务在哪个环境运行。

`initialize()`（方法或协议消息名：在客户端代码中是初始化操作，在通信消息中是握手请求名称） 的状态机在 `Connecting`（枚举成员：MCP 客户端正在建立连接的状态）、`Ready`（枚举成员：MCP 客户端连接已就绪的状态）、`Closed`（枚举成员：MCP 客户端已经关闭的状态） 之间变化：重复初始化和已经关闭都会报错。它在握手成功后存储 peer 信息，并保存必要的 OAuth 状态。`list_tools()`（方法：MCP 客户端向服务查询工具列表） 则处理分页请求、鉴权刷新和取消能力。

### 5.2 协议模式与版本协商

这个快照的 `McpProtocolMode`（枚举：MCP 客户端的协议兼容模式分类） 有 `Legacy`（枚举成员：McpProtocolMode 中使用既有兼容生命周期的模式）、`V20260728`（枚举成员：McpProtocolMode 中允许相应新版生命周期的模式）、`DiscoverLocalStdio`（枚举成员：McpProtocolMode 中允许探测本地标准输入输出服务的模式）。Legacy 首选 2025-06-18；新模式可使用 2026-07-28 生命周期，并保留兼容逻辑。stdio 是否进入新模式还受配置标记及发现模式影响。[协议选择源码](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/rmcp-client/src/protocol_mode.rs#L9)

以上版本信息来自本系列固定提交。对接具体服务时，需要确认双方支持的协议模式与协商结果。

## 6. 按当前请求组织工具目录

**对应本例：** 网盘移动工具经过注册和可见性处理后，模型才能在适用请求中使用。每次调用还需匹配服务身份与当前权限。

`ToolRouter`（结构体：工具分发对象，保存当前可用说明，并把调用交给对应实现） 区分注册的执行器与模型可见的规格。工具可能直接公开、延迟发现、只给 Code Mode、只给模型端，或隐藏。`exposes_tool()`（方法：ToolRouter 判断当前工具计划是否向模型提供某项工具） 同时检查直接规格、代码模式名称映射以及延迟工具搜索是否能触达。

因此要区分三件事：

1. **注册了什么：** 系统里有哪些执行器。
2. **本次暴露什么：** 当前模型与配置能看到或发现哪些工具。
3. **实际允许执行什么：** 输入、连接、环境与权限是否匹配。

服务连接、工具可见性和执行权限分别参与判断。命名空间、服务器身份、环境及插件来源共同确定工具身份和路由。

`McpBinding` 同时保存工具目录与执行句柄，使调用沿用对应的连接。在 Apps 上下文变更分支中，`handle_mcp_tool_call()`（函数：校验外部工具调用并处理相关审批） 会核对目录发布时的上下文与当前连接，确认二者匹配。

## 7. 调用的生命周期与安全边界

`handle_mcp_tool_call()` 先解析 JSON 参数，再构造 `McpInvocation`（结构体：保存服务器、工具及参数的一次外部调用记录），验证准备好的调用、计算工具元数据和审批策略。配置明确阻止时，会生成跳过/失败结果；需要审批时先完成审批；批准后进入 `handle_approved_mcp_tool_call()`（函数：组织已经获准的外部工具调用）。

批准后，`call_with_admission()`（方法：PreparedMcpCall 在准入检查后将调用交给服务） 在移交前检查新工具的准入条件，准备文件参数、调用 ID 和权限元数据。服务返回后，框架整理结果、事件与指标。

| 边界 | 职责与处理方式 |
|---|---|
| 账户认证 | OAuth 确定访问身份，具体动作的授权由调用策略处理 |
| 工具目录与策略 | 目录描述可用能力，策略决定本次调用的许可范围 |
| 调用审批 | 可涉及会话授权、持久策略、人工或自动审查，作用域由具体策略决定 |
| 本地进程隔离 | 约束适用的本地执行路径；远端服务账户由服务端权限管理 |
| 传给服务的权限元数据 | 是接口契约中的信息；外部服务仍须实现自己的执行约束 |
| 取消或超时 | 客户端结束等待时，远端动作可能已开始或完成；写操作应核查实际状态 |
| 外部返回内容 | 作为工具数据进入后续处理，授权依据来自用户指令和系统策略 |

`McpBinding` 通过 `list_resources`（方法：查询外部服务提供的可读资料）、`list_resource_templates`（方法：查询需要填写参数才能读取的资料模板） 和 `read_resource`（方法：按资源地址读取一份资料） 管理可读资料，通过工具调用接口执行动作。具体资源和工具能力由服务提供。

## 8. 精简代码：固定工具目录和保护刷新

### 8.1 只准备本绑定里允许给模型用的调用

源码节选：`codex-mcp/src/binding.rs` 103 行附近。

```rust
pub fn prepare_call(&self, server: &McpServerKey, tool: &str) -> Option<PreparedMcpCall> {
    self.calls                                                // 从当前快照的调用表开始
        .get(&(server.clone(), tool.to_string()))              // 精确匹配服务器身份和工具名
        .filter(|call| crate::tool_is_model_visible(call.tool_info())) // 仅保留模型可见的调用
        .cloned()                                             // 复制已经绑定的执行句柄
}
```

`Option`（枚举：表示一个值可能存在，用 Some 或 None 区分） 为 None 时，当前绑定中没有符合条件的调用，调用方据此处理工具不可用的情况。

### 8.2 刷新没发布成功，就把刷新需求放回去

源码节选：`core/src/session/mcp_refresh.rs` 的 `Drop`（特征接口：规定对象释放时需要执行的收尾操作） 实现。

```rust
if !self.published {                                   // 刷新任务结束了，但新目录还未正式发布
    let mut pending = self.refresh.pending.lock()       // 取得待刷新原因集合的锁
        .unwrap_or_else(std::sync::PoisonError::into_inner); // 在锁中毒时取回受保护数据
    pending.append(&mut self.reasons);                 // 把本次没有完成的原因放回去
    pending.insert(McpRefreshReason::PreviousRefreshUnpublished); // 标记还需要再处理
}
```

信号量使刷新发布串行进行。在途 `StepContext.mcp` 保留已捕获的绑定，新的请求按更新后的目录取得相应绑定。

## 9. 各类扩展的职责与接入位置

**仍以文件整理为例：** MCP 提供网盘操作；Skill 描述分类与检查步骤；hook 可在执行节点进行检查；动态工具可由宿主应用处理文件移动。项目根据已有能力选择接入方式。

| 机制 | 类比 | 真实入口与边界 |
|---|---|---|
| MCP | 外部能力接口 | 通过协议连接、发现与调用 |
| Skill | 操作手册 | `skills/`、`ext/skills/`、`core/src/skills.rs` 加载说明；执行权限由工具与环境策略管理 |
| Plugin | 打包好的工具与资料组合 | `core-plugins/` 和 `core/src/plugins/` 管理发现、选择、身份与上下文注入 |
| 客户端动态工具 | 宿主应用提供的能力 | `DynamicToolHandler`（结构体：把工具调用交给宿主客户端并等待响应的对象） 将调用交给客户端并等待响应 |
| Rust extension | 框架内部接口插槽 | `ExtensionRegistryBuilder`（结构体：将各项运行扩展登记到框架中的构建对象） 注册配置、上下文、工具、预算、审批和生命周期 contributor |
| Code Mode | 一段脚本安排多张调用请求 | `code-mode/`、`code-mode-host/`、`code-mode-runtime/` 及 core 的服务协作；嵌套工具仍按工具路径调度 |

`ExtensionRegistryBuilder` 保存工具、上下文和模型请求等 contributor。Core 的 `model_request.rs` 检查 contributor 预算，并接收请求元数据与响应拦截器。扩展由这些接口参与运行流程。 [扩展注册表](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/ext/extension-api/src/registry.rs)

动态工具根据 schema 创建规格，调用时等待客户端返回结果。Code Mode 分别管理会话 provider、通信协议和执行运行时；可用能力由当前工具计划、运行环境与权限决定。 [core/src/tools/handlers/dynamic.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/handlers/dynamic.rs)

### 多代理是另一条协调支线

`AgentControl` 定义 `spawn`（接口方法：在 AgentControl 语境中创建子代理）、`send`（接口方法：在 AgentControl 语境中提交消息）、`watch_mailbox`（接口方法：在 AgentControl 语境中订阅新信件通知） 和 `interrupt`（接口方法：在 AgentControl 语境中请求中断目标代理的当前工作） 等 Rust 接口，供本地或宿主实现代理协调。`send` 返回成功表示消息已被接收；模型何时读取并处理，由后续调度决定。 [AgentControl](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/agent/api.rs#L40)

子代理拥有各自的上下文与执行进度。工作目录共享、权限继承和数量限制由具体实现及配置确定。

## 10. 对接自己的工具时应该沿哪条线检查

**本章交付给后续工作的材料：** 网盘清单、文件身份、移动结果或错误。主循环根据实际反馈继续，资料管理保存这些操作的依据与结果。

**Hooks 是执行流程中的检查点**，在会话开始、工具执行前后、权限询问、压缩和任务收尾等节点触发。框架负责在对应节点调用它们。

```mermaid
flowchart LR
  A["准备执行：ToolRegistry〔结构体〕"] --> B["执行前检查：run_pre_tool_use_hooks〔函数〕"]
  B --> C["处理继续或停止：PreToolUseOutcome〔结构体〕"]
  C --> D["执行工具：ToolExecutor〔特征接口〕"]
  D --> E["执行后处理：run_post_tool_use_hooks〔函数〕"]
  E --> F["记录附加信息：record_additional_contexts〔函数〕"]
```

`hook_runtime.rs` 提供会话启动、权限请求、任务收尾和压缩前后等入口。每类 hook 使用自己的结果类型，框架按对应规则处理继续、停止、上下文补充和权限决定。 [Hook 编排](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/hook_runtime.rs)

教学伪代码：

```rust
let decision = run_pre_hook().await; // 框架在执行前收集检查结果
if decision.stops_execution {       // 结果要求停止时
    return rejected_result();       // 返回拒绝结果并结束当前执行路径
}
let result = execute_tool().await;   // 检查通过后才进行实际动作
run_post_hook(result).await;        // 再把实际结果交给执行后流程
```

这只是最小骨架，原实现还包含上下文、事件、异步结果、执行环境与错误处理。

按本例检查网盘操作：确认已连接服务与工具目录，核对文件编号、目标位置和许可范围，再读回移动后的清单。发生同名冲突时，将真实错误交回后续流程。

**想一想：** 新的 MCP 函数需要由服务提供并进入工具目录；Skill 文本负责说明使用方法。目录刷新时，稳定绑定和元数据检查帮助旧调用继续对应正确的服务器。

测试阅读入口包括 `binding_tests.rs`、`runtime_shared_connection_tests.rs`、`tool_list_changes.rs` 和 `mcp_refresh_tests.rs`。本章采用静态源码核对；外部 MCP 服务的集成运行需另行验证。



## 本章交接：带着这份结果继续读

网盘服务返回了实际文件位置和操作状态。下一章介绍这些信息如何与初始清单、用户确认和待完成操作一起保存，供任务继续使用。

下一篇：[04 · 上下文与记忆：保持任务连贯](../04-context-and-memory.md)。
