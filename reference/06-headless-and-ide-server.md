# 06 · 程序入口：让脚本和 IDE 使用 Harness

> 基于 `3dbc6f8657`。本章说明各入口如何复用共享核心，以及公开协议提供的客户端集成能力。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：从文件管理应用或脚本发起整理

前五章说明了整理四个下载文件的过程：查看清单、提出方案、接收用户确认、移动文件并读回检查。完成依据始终是分类位置正确、原文件齐全。

文件管理应用可以提供“整理下载文件夹”按钮，调用后台并展示方案，用户点击确认后继续提交输入。脚本则可在用户预先确认具体方案和范围后执行这项任务。

## 2. 为什么需要集成层：让其他程序稳定地提交和接收工作

程序需要明确的数据格式与状态。它要知道任务是否已接收、哪个回合在执行、某条消息属于哪个调用，以及任务成功、失败或等待决定的具体状态。

exec 提供批处理入口，适合已有明确安排的阶段；SDK 封装编程接口；app-server 提供持续的双向请求和通知，适合在应用里完成方案展示、用户确认和进度更新。

本仓库的 TypeScript SDK 读取 exec JSONL；Python SDK 连接 app-server stdio。每条路径的请求、返回和审批方式，都应按对应实现来处理。

## 3. 怎样与其他部分配合：协议承载工作，核心推进任务

| 宿主程序需要什么 | 集成层提供什么 | 对应的后台职责 |
|---|---|---|
| 提交同一文件整理要求 | 命令参数或结构化输入请求 | 01：接收并推进任务 |
| 查看文件、创建目录、移动与检查 | 工具配置与执行环境的接入 | 02、03：工具与外部能力 |
| 持续或恢复同一对话 | 线程与回合的生命周期接口 | 04：状态和历史 |
| 展示进度、回复审批 | 通知与双向请求 | 05：交互职责在宿主中的实现 |

相同任务通过不同入口运行时，模型选择、权限、工具和环境配置都会影响实际过程。宿主程序应按明确的事件和检查结果判断任务状态。

接下来先看各入口如何连接同一引擎，再分别阅读 exec、app-server、TypeScript SDK 和 Python SDK 的源码。

## 4. 数据流转图：三种入口汇入同一引擎

```mermaid
flowchart TD
  A["脚本调用：codex exec"] --> B["解析输入配置：exec::run_main〔函数〕"]
  SDK["应用代码：Thread::runStreamed〔TypeScript 方法〕"] --> SP["启动子进程：CodexExec::run〔TypeScript 方法〕"]
  SP --> A
  B --> C["启动内嵌服务或连接远端：AppServerClient〔枚举〕"]
  IDE["IDE〔软件类别〕 或自定义客户端"] --> RPC["初始化并发请求：initialize〔方法或协议消息名〕 / thread/start / turn/start"]
  RPC --> T["承载消息：stdio〔进程通信通道〕 / WebSocket〔连接方式〕 / Unix socket"]
  T --> M["检查并分发：MessageProcessor〔结构体〕"]
  C --> M
  M --> P["转换回合输入：TurnRequestProcessor〔结构体〕"]
  P --> CORE["启动或追加：CodexThread〔结构体〕::start_or_steer_turn〔方法〕"]
  CORE --> LOOP["执行任务：run_turn〔函数〕"]
  LOOP --> EV["转换通知与请求：bespoke_event_handling〔Rust 模块〕"]
  EV --> DISPLAY["IDE〔软件类别〕 更新界面或回答审批：客户端事件处理"]
  EV --> OUT["转换输出事件：EventProcessorWithJsonOutput〔结构体〕"]
  OUT --> JSON["逐行输出：JSONL〔逐行数据格式〕 stdout〔进程输出通道〕"]
  JSON --> READER["SDK〔开发工具包〕 解析与汇总：runStreamedInternal〔TypeScript 方法〕 / run"]
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `SDK` | 开发工具包 | 供其他程序调用 Codex 能力的一组代码接口。 |
| `IDE` | 软件类别 | 集成开发环境，用于编辑代码、运行程序和查看错误。 |
| `API` | 接口概念 | 程序之间约定好的操作入口、参数和返回格式。 |
| `JSON` | 文本数据格式 | 用键和值表示数据，例如模型名称、消息内容和调用参数。 |
| `JSONL` | 逐行数据格式 | 每行保存一份 JSON，适合持续输出事件和保存过程记录。 |
| `RPC` | 调用方式 | 把操作名称和参数发给另一端，由对方处理后返回结果。 |
| `stdio` | 进程通信通道 | 标准输入与标准输出，可用于宿主程序和子进程交换消息。 |
| `stdin` | 进程输入通道 | 标准输入，程序从这里接收传入的内容。 |
| `stdout` | 进程输出通道 | 标准输出，程序从这里交出结果或协议消息。 |
| `stderr` | 进程诊断通道 | 标准错误输出，常用于日志和诊断信息。 |
| `序列化` | 格式转换 | 把程序里的数据转换成可传输或保存的格式，例如 JSON 文本。 |
| `CodexClient` | Python 类 | 维护 app-server 子进程和请求响应的低层客户端。 |
| `CodexExec` | TypeScript 类 | 启动 Codex 命令行子进程并读取输出的 SDK 实现。 |
| `AppServerClient` | 枚举 | 表示进程内、远端等服务客户端形态。 |
| `MessageRouter` | Python 类 | 把收到的响应和通知分给正在等待它们的操作。 |


图中的 SDK 支线指 `sdk/typescript`；Python SDK 的 app-server 路线见 8.4 节。

## 5. 核心入口与分工

**带着任务读源码：** 跟踪整理要求从宿主程序进入服务，再追踪回合编号、方案、移动结果和最终清单怎样返回。程序通过这些编号关联同一次工作。

| 文件（相对仓库根） | 作用 |
|---|---|
| [codex-rs/exec/src/lib.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/exec/src/lib.rs#L275) | `run_main`（函数：各模块的运行入口，具体职责由前面的模块名确定）、`run_exec_session`（函数：装配并运行一次 exec 会话）、`finish_turn`（函数：消费 exec 会话事件并完成收尾）：装配一次非交互任务 |
| `codex-rs/exec/src/remote.rs` | 对接远端服务的 exec 路径 |
| `codex-rs/exec/src/exec_events.rs` | 定义 `thread.started`、`item.completed`、`turn.failed` 等输出事件 |
| `codex-rs/exec/src/event_processor_with_jsonl_output.rs` | 将 app-server 通知转换为 exec JSONL 事件 |
| `codex-rs/app-server/src/main.rs`、`lib.rs` | 启动服务、监听与连接生命周期 |
| [codex-rs/app-server/src/message_processor.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/app-server/src/message_processor.rs#L996) | 初始化、能力门禁、请求路由 |
| `codex-rs/app-server/src/request_processors/` | 线程、回合、配置等具体请求处理器 |
| `codex-rs/app-server-protocol/src/` | Rust 类型、方法名、序列化与协议生成依据 |
| `codex-rs/app-server-client/`、`app-server-transport/` | 客户端连接与传输抽象 |
| [sdk/typescript/src/exec.ts](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/typescript/src/exec.ts) 与 `thread.ts` | 启动 exec，逐行解析与汇总结果 |

## 6. exec：一次非交互任务怎样完成

**对应本例：** 用户已确认具体分类方案后，脚本可把获准的执行要求交给 exec，并读取操作与完成事件。需要进一步决定的冲突，应按接口能力返回上层处理。

### 6.1 启动前先解析工作条件

`run_main()` 先判断是否有远端 endpoint；有则转入 `remote::run()`。本地路径解析 cwd、模型、沙箱、配置覆盖、临时会话、输出格式和 resume/fork 等选项，检查不支持的组合及项目相关条件，再进入 `run_exec_session()`。

本地 exec 通过 `InProcessAppServerClient::start()`（关联函数：创建并启动进程内服务客户端） 使用 app-server，再调用线程建立、恢复、分叉与回合启动接口，从而复用 Core 中的 Agent 循环。 [内嵌客户端入口](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/exec/src/lib.rs#L1107)

### 6.2 用事件协议表达执行过程

`EventProcessor`（特征接口：规定 exec 如何处理事件和输出最终结果） 分成人类可读和 JSON 输出实现。JSON 模式要求 stdout 每行是一个合法 JSON 事件；普通诊断日志走 stderr。混入一个随意 `println!("开始了")` 都可能破坏下游逐行解析，所以源码开头特别强调这个契约。

| exec 事件 | 消费程序怎样处理 |
|---|---|
| `thread.started` | 保存 thread ID，用于后续恢复 |
| `turn.started` | 开始记录本次任务状态 |
| `item.started` / `item.updated` | 更新正在执行的命令、消息等条目 |
| `item.completed` | 记录条目终态，并读取其中的成功或失败状态 |
| `turn.completed` | 读取该回合用量并结束对应等待 |
| `turn.failed` / `error`（协议字段或事件名：携带执行失败的信息，具体形状由所用协议确定） | 把失败交给上层业务处理 |

`--output-schema` 约束最终回答形状；JSONL 描述执行过程；`--output-last-message` 保存最终消息。使用时按所需结果选择输出形式。

### 6.3 无头模式如何处理交互请求

`handle_server_request()`（函数：exec 处理服务端发来的审批等交互请求） 对命令审批、文件修改审批、动态工具和 request_user_input 等交互请求返回拒绝或错误，对 MCP elicitation 返回取消。这些分支明确规定了 exec 的处理方式。 [明确处理分支](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/exec/src/lib.rs#L2289)

exec 作为非交互消费方，对收到的交互请求按类型明确返回结果。有效审批策略由 headless 配置、配置约束及服务策略共同确定。

## 7. app-server：一条长连接可以同时传三种东西

**对应本例：** 文件管理应用建立会话后提交整理要求，显示返回的方案，用户确认后继续提交输入，并持续展示文件操作和检查结果。

### 7.1 请求、响应、通知

`app-server-protocol/src/rpc.rs` 定义了 JSON-RPC 风格的请求、响应、通知和错误消息。其格式采用 `id`（协议字段：一条请求的编号，响应携带同一编号以便匹配）、`method`（协议字段：要调用的操作名称，例如 initialize）、`params`（协议字段：调用操作所需的参数） 等字段，并省略 `jsonrpc: "2.0"` 字段。

| 消息类别 | 关键字段 | 类比 |
|---|---|---|
| Request | `id`、`method`、可选 `params` | 带回执编号的申请 |
| Response | `id`、`result`（协议字段：请求成功后返回的数据） | 对申请的答复 |
| Notification | `method`、可选 `params` | 直接发布进度与状态的通知 |
| Error | `id`、`error.code/message/data` | 对某次请求的失败答复 |

请求 ID 支持字符串或整数。客户端与服务端均可发起请求；审批和动态工具调用就是服务端向客户端请求处理的例子。 [RPC 结构](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/app-server-protocol/src/rpc.rs#L1)

### 7.2 方法名有明确映射

`protocol/common.rs` 把 Rust 请求/通知类型映射到方法名：

| 方向 | 方法 | 作用 |
|---|---|---|
| 客户端 → 服务 | `initialize`（方法或协议消息名：在客户端代码中是初始化操作，在通信消息中是握手请求名称） | 介绍客户端与能力，完成连接初始化 |
| 客户端 → 服务 | `thread/start` | 建立线程 |
| 客户端 → 服务 | `thread/resume` / `thread/fork` | 恢复或分叉 |
| 客户端 → 服务 | `turn/start` | 提交输入，可能启动或追加到当前工作 |
| 客户端 → 服务 | `turn/interrupt` | 请求中断 |
| 服务 → 客户端 | `item/agentMessage/delta` | 发送文字增量 |
| 服务 → 客户端 | `turn/completed` | 通知回合状态 |
| 服务 → 客户端 | `item/commandExecution/requestApproval` | 请求命令审批，必须回复对应 ID |

`dispatch_initialized_client_request()`（方法：MessageProcessor 校验连接能力后分发请求） 先确认连接已初始化，再检查实验 API 的能力声明。满足这些条件后，请求进入对应处理器。

### 7.3 一次 turn/start 怎样到核心

`MessageProcessor`（结构体：接收客户端请求并交给相应处理流程的对象） 路由到 `TurnRequestProcessor`（结构体：把回合请求转换为 Core 输入并提交的处理对象）；处理器把协议输入转换为 Core 的 `TurnInput`（枚举：提交给核心的输入分类，可以携带用户内容或其他输入条目），解析 cwd 和环境覆盖，构建设置，然后调用 `CodexThread::start_or_steer_turn()`（方法：CodexThread 提供的接收输入操作：空闲时启动回合，忙碌时追加指令）。返回值区分 `Started`（枚举成员：TurnInputSubmission 中表示已启动新回合的结果）、`Steered`（枚举成员：TurnInputSubmission 中表示输入已追加到运行中回合的结果）、`NotSubmitted`（枚举成员：TurnInputSubmission 中表示输入未提交的结果） 等情况，最后给客户端对应的协议结果。[实际转换](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/app-server/src/request_processors/turn_processor.rs#L661)

`bespoke_event_handling.rs` 等模块将 Core 事件转换为公开通知、审批请求和条目更新，完成内部事件到客户端协议的映射。

### 7.4 传输与进程边界

服务入口列出 `stdio://`、Unix socket、`ws://IP:PORT` 和 off 等选项；进程内客户端另有专门路径。stdio 适合宿主启动并管理子进程；socket/WebSocket 适合其他连接生命周期。`ConnectionRpcGate`（结构体：控制一个连接是否接收新请求，并等待已开始的请求收尾） 处理停止接单与进行中请求收尾，认证主体变化时也会限制继续接收工作。

app-server 协议管理线程、回合、工具、审批和模型事件。编辑器语言服务常用 LSP，处理补全、诊断等语言功能。对接时应按具体服务的消息定义实现。

## 8. 精简代码：看懂自动化和服务请求

**对应本例：** 下面的源码解释宿主怎样提交输入和读取结果。具体文件查看与移动由已配置工具在选定环境中执行。

### 8.1 exec 复用内嵌服务

教学简化代码：依据 `exec/src/lib.rs`，压缩了错误上下文包装。

```rust
let client = AppServerClient::InProcess(             // 选择进程内客户端
    InProcessAppServerClient::start(in_process_start_args) // 启动服务能力
        .await?                                    // 等待初始化；失败就向上返回
); // 教学节选：原代码在 await 后还通过 map_err 补充错误说明
```

这段是教学简化代码，用 `await?` 压缩原有错误包装。完整实现见固定提交链接。

### 8.2 SDK 最底下是启动 exec 并读取每一行

以下为 `sdk/typescript/src/exec.ts` 中两处原语句节选，中间省略参数准备、spawn 和错误清理。

```typescript
const commandArgs: string[] = ["exec", "--experimental-json"]; // 此 SDK 快照选择 exec 的 JSON 事件模式
// 省略：组装其他参数、启动子进程
child.stdin.write(args.input);                  // 把用户输入送进进程的标准输入
child.stdin.end();                              // 告诉子进程输入已经传完
// 省略：创建逐行读取器 rl
for await (const line of rl) {                  // 等待输出中的下一行
  yield line as string;                        // 原样交给上层 JSON 解析器
}
```

`thread.ts` 逐行解析 JSON，保存线程 ID，并收集条目、最终回答和 usage。进程退出、信号终止、解析异常与回合失败都有对应处理，调用方应结合事件与退出状态判断结果。

### 8.3 一个最小协议片段

下面的教学 JSONC 展示初始化消息结构，注释解释各字段。实际发送时应使用合法 JSON，并按所用版本完成响应处理和后续握手。

```jsonc
{
  "id": 1,                         // 你给这次申请的回执编号
  "method": "initialize",          // 先介绍客户端
  "params": {
    "clientInfo": {                // InitializeParams 使用 camelCase 序列化
      "name": "learning_client",   // 标识发起连接的客户端
      "title": "学习客户端",       // 可读名称
      "version": "0.1.0"           // 客户端自身版本
    }
  }
}
```

协议还定义 `Initialized` 客户端通知。连接的就绪过程由传输路径处理，详见 `outbound_initialized`（状态字段或参数：记录连接是否已经可以发送初始化后的消息） 相关逻辑；initialize 响应用于确认客户端与服务的连接信息。

### 8.4 Python SDK：另一种接线方式，直接连接 app-server

TypeScript SDK 启动 exec 并读取执行事件；Python `CodexClient` 维护 app-server 子进程，通过请求 ID、响应队列和通知订阅管理持续会话。

```mermaid
flowchart TD
  A["构造 Python〔编程语言〕 入口：Codex〔Python 类〕 / CodexClient〔Python 类〕"] --> B["启动服务进程：CodexClient.start〔Python 方法〕"]
  B --> C["协商连接：initialize〔方法或协议消息名〕 / initialized〔协议通知名〕"]
  C --> D["发送带 ID〔标识编号〕 的请求：_request_raw〔Python 方法〕"]
  D --> S["执行线程与回合：app-server"]
  S --> R["统一读取 stdout〔进程输出通道〕：_reader_loop〔Python 方法〕"]
  R -->|响应| Q["唤醒对应请求：MessageRouter.route_response〔Python 方法〕"]
  R -->|通知| N["分发回合事件：MessageRouter.route_notification〔Python 方法〕"]
  R -->|服务端请求| P["调用宿主处理器：_handle_server_request〔Python 方法〕"]
  P --> S
  N --> E["收集最终结果：_collect_turn_result〔Python 函数〕"]
```

`client.py::start()` 默认构造 `codex app-server --listen stdio://` 并以管道启动子进程；随后建立 stderr 消费线程和唯一的 stdout 读取线程。`_message_router.py` 给每个待处理 RPC 独立响应队列，为回合消费者维护事件游标，避免多个消费者争抢同一个 stdout。[启动与请求](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/python/src/openai_codex/client.py#L242) · [消息路由](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/python/src/openai_codex/_message_router.py#L70)

源码节选，省略参数准备和子进程创建：

```python
args.extend(["app-server", "--listen", "stdio://"]) # 选择 app-server 的标准输入输出传输
# 省略：Popen 创建进程与管道
self._start_stderr_drain_thread() # 单独消费诊断输出
self._start_reader_thread()      # 由唯一读取线程分发响应、通知和服务端请求
```

`AsyncCodexClient`（Python 类：将同步客户端操作放入工作线程的异步包装） 包装同步客户端，通过 `asyncio.to_thread` 将阻塞操作放到工作线程。`python-runtime` 负责定位随包二进制与辅助路径。 [异步包装](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/python/src/openai_codex/async_client.py#L57)

**审批默认值按接口层定义。** 低层 `CodexClient` 默认 handler 对命令和文件修改审批返回 `accept`（协议取值：表示接受这次审批请求），其他方法返回空对象；调用方可提供自定义 handler。高层 `Codex`（Python 类：Python 高层入口，负责建立客户端并提供会话操作） 默认使用 `auto_review`（配置取值：选择自动审查流程），映射到服务端的 on-request 与自动审查设置。exec 则明确拒绝其无法交互处理的审批。实际许可范围还受服务策略与沙箱约束。 [低层 handler](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/python/src/openai_codex/client.py#L833) · [高层设置映射](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/sdk/python/src/openai_codex/_approval_mode.py#L20)

## 9. 分别解析 exec JSONL 与 app-server RPC

这是对接时最容易踩的坑：

| exec JSONL | app-server RPC |
|---|---|
| 顶层常见 `type: "thread.started"` | 通知常见 `method: "thread/started"` |
| 面向脚本消费一次执行过程 | 面向双向、持续的会话控制 |
| 对交互审批按类型返回拒绝或取消 | 客户端实现审批及动态工具的响应处理 |
| TypeScript SDK 本快照通过此流汇总结果 | Python SDK、IDE/自定义宿主可对接此服务 |

exec 使用点号事件名，app-server 使用斜杠 RPC 方法名。对接程序应为各自的消息格式选择解析器，并在需要时显式转换。

Python SDK 的运行时依赖有独立版本。`CodexClient.request()` 会检查部分字段对应的版本或 checkout 能力。部署时应核对 SDK、CLI 和协议版本的兼容关系。

## 10. 如果要给自己的业务软件接入，怎样选入口

一次性检查和批处理可使用 exec 或其 SDK 封装；持续聊天、增量接收、审批和动态工具适合通过 app-server 集成。部署时还需确认网络、账户、策略和客户端版本。

三个“服务器”也要分清：模型服务生成输出；MCP 服务提供外部能力；app-server 向 UI/宿主提供 Codex 任务控制。它们各有协议、身份与生命周期。

公开源码展示了服务端支持 IDE 的接口。具体客户端的字段使用、界面和交互逻辑，应结合该客户端源码或实际协议记录分析。

## 11. 用整套调用链回看七章

**回看同一任务的完整路径：** 用户提出整理要求 → Harness 查看文件 → 模型提出分类方案 → 用户确认 → 工具创建目录并移动文件 → 读回位置与完整性信息 → 界面或宿主展示完成情况。

一条用户输入从 CLI、TUI、SDK 或 IDE 进入；服务把它变成 TurnInput，Core 整理规则和历史、生成请求、接收流；模型提出工具动作，工具在权限与环境边界内执行；结果返回当前上下文，必要时继续、压缩或停止；事件更新界面或 JSONL，存储接口保存会话。扩展、配置、认证、模型目录和观测设施在各阶段提供辅助能力。

**想一想：** exec JSONL 记录执行事件，输出 Schema 约束最终回答；客户端收到服务端审批请求后，要按原 ID 回复。无头模式继续遵守配置和权限策略。

测试阅读入口包括 exec 生命周期与 JSONL 输出、app-server 线程生命周期、协议映射和 TypeScript SDK 测试。本系列采用源码阅读和文档渲染验证；模型调用与 IDE 集成需在对应环境中另行测试。



## 本章交接：带着这份结果继续读

这项任务的完成依据始终一致：照片、发票和歌曲各归一类，安装包留在原位，四个原文件齐全。六章分别说明推进、执行、扩展、资料、用户交互和程序集成如何配合。

回到 [00 · 全貌与代码地图](../00-overview.md)。
