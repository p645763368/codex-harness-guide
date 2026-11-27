# 01 · 主循环：根据结果推进任务

> 阅读基准：`3dbc6f8657`。先读 [00 总览](../00-overview.md)。本章沿源码说明请求、工具与状态的控制流程。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：把四个下载文件整理清楚

用户说：“帮我整理下载文件夹，照片、文档、音乐分别放好，安装包留在原位。先给我看方案，确认后再移动。”文件夹里有旅行照片.jpg、电子发票.pdf、喜欢的歌.mp3和软件安装包.exe。

这是贯穿全文的教学场景。文件名和过程用于解释机制，Codex 的函数与类型名称来自固定源码快照。本次文档修订只编写教学内容。

开始时，框架提交用户要求，模型决定先查看文件。工具返回四个文件的信息后，模型提出分类方案。用户确认方案后，执行流程移动获准文件，再查看新位置，最后说明结果。

## 2. 为什么需要主循环：让前一步的结果决定后一步

完成整理需要多次交接：先看文件，再提出方案，再等待确认，然后移动和检查。主循环维护每一轮工作的进度，并把新输入和实际结果带入后续判断。等待用户确认时，当前回合可以先交付方案；确认消息到达后，后续回合继续处理。

假设移动电子发票.pdf 时，工具发现目标位置已有同名文件。它返回冲突信息，模型据此询问用户选择其他名称或保留原位。这个分支说明实际反馈怎样影响下一步；主线示例中，三个目标位置都可正常使用。

完成时要确认：四个原文件都能找到；照片、发票和歌曲位于对应分类目录；安装包仍在原位；文件内容保持原样。框架把读回结果交给模型，用来组织最终说明。

## 3. 怎样与其他部分配合：一条输入、一组状态、一份反馈

| 主循环收到什么 | 它做什么 | 它把什么交出去 |
|---|---|---|
| 用户任务和项目位置 | 接受输入并安排当前回合 | 要准备的上下文与模型请求 |
| 文件清单、确认方案和历史结果 | 请求模型提出下一步 | 工具名称及参数 |
| 工具的成功、失败或等待状态 | 记录反馈，判断后续处理 | 更新后的资料或最终消息 |
| 新输入、取消或预算状态 | 调整继续条件 | 新任务安排或收尾结果 |

02 章解释怎样创建目录和移动文件；03 章用同一整理目标说明网盘等外部工具的接入；04 章保存文件清单、用户决定和执行结果。05、06 章分别向用户和宿主程序提供交互入口。

阅读顺序围绕职责展开；实际运行中，界面先接收输入，资料管理和工具执行反复参与同一个循环。先带着“这一步收到了什么、接下来交给谁”看下面的图。图中括号标明代码类别，名称说明表帮助你对照源码。

## 4. 数据流转：什么时候继续，什么时候结束

```mermaid
flowchart TD
  A["接收输入并决定启动或追加：CodexThread::start_or_steer_turn()〔方法〕"] --> B["启动普通任务：RegularTask::run〔方法〕"]
  B --> C["进入任务循环：run_turns〔关联函数〕 / run_turn〔函数〕"]
  C --> D["整理历史并检查容量：run_pre_sampling_compact〔函数〕"]
  D --> E["固定本次工具和设置：StepContext〔结构体〕"]
  E --> F["打包请求：build_prompt〔函数〕"]
  F --> G["建立响应流：open_model_response〔方法〕"]
  G --> H["处理事件：try_run_sampling_request〔函数〕"]
  H --> I{"返回什么：ResponseEvent〔枚举〕"}
  I -->|文字增量| J["发送界面事件：OutputTextDelta〔枚举成员〕"]
  J --> H
  I -->|完整工具调用| K["解析并执行：handle_output_item_done〔函数〕"]
  K --> L["写回结果：record_conversation_items〔方法〕"]
  L --> M{"仍需继续：needs_follow_up〔布尔变量〕 或待处理输入"}
  I -->|响应完成| M
  M -->|是| E
  M -->|否| N["处理收尾钩子并结束：run_turn〔函数〕"]
  G -->|可重试故障| R["等待或切换传输：handle_response_stream_error〔函数〕"]
  R --> G
  G -->|终止错误或取消| X["向上报告错误：CodexErr〔结构体〕"]
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `Agent 循环` | 执行过程 | 准备资料、请求模型、执行工具、记录结果，再判断是否继续的重复过程。 |
| `Thread` | 会话概念 | 本系列通常指一段持续对话。TypeScript 的 Thread 也是负责管理这种对话的类名。 |
| `Turn` | 回合概念 | 处理当前输入的一次工作过程，其中可以包含多次模型请求和工具调用。 |
| `sampling` | 模型调用过程 | 请求模型生成一次输出的过程。 |
| `异步` | 执行方式 | 操作可以在等待网络或其他任务时暂停，由运行框架安排后续继续。 |
| `事件` | 运行通知 | 描述某件事发生了，例如文字增加、工具开始或回合结束。 |
| `start_or_steer_turn` | 方法 | CodexThread 提供的接收输入操作：空闲时启动回合，忙碌时追加指令。 |
| `run_turn` | 函数 | 组织一轮任务中的请求、工具结果和后续操作。 |
| `run_turns` | 关联函数 | RegularTask 提供的回合执行入口，处理新输入和继续条件。 |
| `StepContext` | 结构体 | 本次模型请求使用的资料表，固定模型设置、环境和工具目录。 |
| `ResponseEvent` | 枚举 | 模型输出过程的消息分类，例如开始、文字追加和完成。 |
| `OutputTextDelta` | 枚举成员 | ResponseEvent 中的文字追加消息，携带新生成的一小段文字。 |
| `needs_follow_up` | 布尔变量 | 只保存真或假，表示接下来是否还需要工作。 |
| `CodexErr` | 结构体 | 保存框架错误及其相关信息，供上层决定如何处理。 |
| `Future` | 异步数据类型 | 表示一个尚待推进和完成的异步计算。程序继续驱动它，才会逐步取得结果。 |
| `Mutex` | 互斥锁类型 | 保护需要修改的数据，同一时刻让一个持有者操作。 |


这张图归纳了程序的主要状态转换。源码将状态保存在 Session、活动任务、输入队列、流处理变量和取消令牌中。任务是否继续，还取决于工具结果、待处理输入及收尾钩子。

## 5. 按调用顺序找到对应源文件

**带着任务读源码：** 整理要求先进入输入提交方法，主循环组织文件查看和方案生成。用户确认是后续输入；移动结果和最终清单又成为后续请求的材料。下面沿这些交接位置定位函数。

### 以接收任务的方法 start_or_steer_turn 为例

`start_or_steer_turn` 是 **CodexThread 结构体提供的方法**。可以把一个 CodexThread 对象理解为“一段正在管理的对话”，这个方法就是它提供的“接收输入”操作。空闲时启动一个新回合，正在工作时把输入追加进去。

Rust 用 `struct` 定义数据结构，用 `impl` 为类型定义方法。下面节选该方法，关键语法都写在右侧注释中：

```rust
pub async fn start_or_steer_turn( // pub：对外提供；async：执行时可以等待；fn：定义函数或方法
    &self,                      // 当前这个 CodexThread 对象
    request: impl Into<WithTurnExtensionData<TurnInputRequest>>, // request 是输入参数，接受可转换成所需格式的输入
) -> CodexResult<TurnInputSubmission> { // 箭头后写返回类型：交回提交结果，或交回错误
    self.submit_turn_input_with_mode(request, TurnInputMode::StartOrSteer) // 交给内部提交操作，采用“启动或追加”模式
        .await                  // 等待操作完成，并将结果返回给调用方
}
```

这里的 **request 是参数名**，保存传进来的输入；**self 指当前对象**；**StartOrSteer 是模式枚举中的一个成员**。方法名后的括号列出输入，箭头后的名称说明返回的数据类型。[方法原文](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/codex_thread.rs#L611)

下面路径均位于 `codex-rs/`，链接固定到本系列提交。

| 文件与入口 | 输入与输出 | 关键责任 |
|---|---|---|
| [core/src/codex_thread.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/codex_thread.rs#L611) `start_or_steer_turn` | 输入请求 → 提交结果 | 区分启动与向运行中任务追加输入 |
| [core/src/tasks/regular.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tasks/regular.rs#L138) `run_turns` | Session、TurnContext、输入 → 任务结果 | 调用 `run_turn`，处理仍有待接收输入的情况 |
| [core/src/session/turn.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/turn.rs#L215) `run_turn` | 输入与回合状态 → 最后消息或错误 | 编排资料、压缩、模型请求、后续输入和收尾 |
| 同文件 `run_sampling_request`（函数：准备一次模型生成请求，并处理适用的重试），1946 行 | 历史与 StepContext → 本次输出状态 | 构造 Prompt，包住传输重试循环 |
| 同文件 `try_run_sampling_request`（函数：接收本次模型输出，处理文字、工具调用和完成事件），2941 行 | Prompt → `SamplingRequestResult`（结构体：记录本次模型请求是否需要继续，以及最后一条消息等结果） | 消费响应流，管理在途工具、文字增量和结束事件 |
| [core/src/stream_events_utils.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/stream_events_utils.rs#L351) `handle_output_item_done`（函数：处理一个已经完整返回的条目，将消息与工具调用分别交给对应流程） | 完整 ResponseItem → 消息或工具 future | 判断这个输出是普通内容还是可执行调用 |
| [core/src/tools/parallel.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/parallel.rs#L127) `handle_tool_call`（方法：ToolCallRuntime 调度一次工具调用，并将结果整理为可继续使用的数据） | ToolCall → 输出条目 | 调度工具并把结果转换成模型可读条目 |

### 最重要的四种数据

| 类型 | 白话解释 | 为什么需要它 |
|---|---|---|
| `Session`（结构体：一次会话的运行记录，保存当前任务、输入队列和所需服务） | 正在使用的档案室 | 保存 `active_turn`（字段：Session 里保存当前活动回合的位置）、`input_queue`（字段：Session 里保存输入队列的位置，供后续处理读取新消息）、状态锁、服务和事件发送端 |
| `TurnContext`（结构体：当前工作回合的资料表，包含回合编号、设置、授权与错误状态） | 本次委托单 | 携带回合 ID、配置、预算相关选项、授权和终止错误 |
| `StepContext` | 本次采样的设置快照 | 固定模型设置、环境、MCP 连接绑定、工具路由与 AGENTS.md 快照 |
| `ResponseItem`（枚举：对话内容的分类，可以装消息、工具调用、工具输出等条目） / `ResponseEvent` | 已完成的内容 / 正在发生的变化 | 前者进入上下文，后者描述内容开始、增量、完成等过程 |

数据结构原位：[Session](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/session.rs#L73)、[TurnContext](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/turn_context.rs#L346)、[StepContext](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/step_context.rs#L28)。

`Arc`（共享指针类型：让程序中的多个位置共同使用同一份数据） 用于共享对象，`Mutex` 保护并发修改的状态，`CancellationToken`（结构体：用于向正在等待或执行的工作发送停止信号） 通知相关异步工作停止。它们负责程序层面的并发协调。

## 6. 模型 API：资料怎样发出去，结果怎样回来

**对应本例：** 查看文件前，请求携带用户要求与工具说明；取得清单后，请求增加文件信息；用户确认后，请求还应包含已确认的方案；移动后的清单用于检查结果。

### 6.1 请求由历史、指令与工具说明组成

`run_sampling_request()` 先把 `ContextManager`（结构体：维护当前模型可用的历史资料、顺序和用量状态） 转成适合当前输入模态的条目，再调用 `build_prompt()`（函数：把历史资料、行为说明和工具信息装成一次请求的数据）。Prompt 包含历史输入、基础说明、工具定义以及可选输出格式。`ModelClient::build_responses_request()`（方法：ModelClient 将准备好的资料转换成服务端需要的请求格式） 才把它变成传输层请求。

普通路线与 `use_responses_lite`（字段：模型信息中的开关，用于选择对应的请求组织方式） 路线分别组织工具定义：后者可通过 developer 角色的 `AdditionalTools`（枚举成员：ResponseItem 中用于携带额外工具说明的内容类型） 条目携带工具信息；增量工具模式可将说明放入历史，顶层保留托管搜索等必要配置。实际请求结构由当前模式决定。 [请求构造](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/client.rs#L1189)

### 6.2 HTTP 与 WebSocket 是两条运送通道

`open_model_response()`（方法：ModelClientSession 打开与模型服务的通信，开始接收结果） 检查 WebSocket 配置，选择 WebSocket 或 HTTP 与模型服务通信。HTTP SSE 持续发送结果事件；WebSocket 支持在连接上持续交换消息。模型运行位置由所连接的服务决定。 [传输分支](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/client.rs#L2719)

`codex-api/src/sse/responses.rs` 的 `process_responses_event()` / `process_sse()` 将服务端事件解析成内部事件类型。Core 再分辨：

| 事件 | 运行框架怎样理解 |
|---|---|
| `Created`（枚举成员：ResponseEvent 中表示响应已创建的消息） | 记住这次响应的身份 |
| `OutputItemAdded`（枚举成员：ResponseEvent 中表示一个新条目开始的消息） | 某条消息或工具调用开始出现 |
| `OutputTextDelta` | 追加一小段文本，并发送界面事件 |
| `ToolCallInputDelta`（枚举成员：ResponseEvent 中表示工具参数又增加了一段的消息） | 工具参数正在增长，供专门消费者预览；完整调用按准入与调度流程执行 |
| `OutputItemDone`（枚举成员：ResponseEvent 中表示某个条目已完整返回的消息） | 一个条目完成，可以解析工具调用或记录消息 |
| `Completed`（枚举成员：ResponseEvent 中表示本次模型响应完成的消息） | 本次模型响应完成，随后更新用量并检查整个回合的继续条件 |

Core 支持流式处理和完整响应后处理两种配置。网络事件携带文本片段，界面再按排版和刷新节奏显示。

## 7. 精简代码：读懂真正的循环关节

以下源码节选保留关键语句，省略处明确标记；完整编译上下文见对应源文件。

### 7.1 决定是否再请求一次模型

出处：`session/turn.rs` 703–718 行。

```rust
let has_pending_input =                                      // 问：用户或其他来源是否还有新输入？
    sess.input_queue.has_pending_input(&sess.active_turn).await; // 从当前回合队列读取答案
// 省略：Token 状态计算、元组返回及变量拆分
let needs_follow_up = model_needs_follow_up || has_pending_input; // 模型要求继续，或者还有新输入，就仍需后续工作
```

执行时追加的“顺便检查单位”可以进入当前工作。输入队列和响应处理模式共同决定接受、排队与打断的时机。

### 7.2 工具输出怎样变成下一次的依据

出处：`stream_events_utils.rs` 的 `handle_output_item_done()`，以下是跨省略段的节选。

```rust
match ctx.step_context.tool_router.build_tool_call(item.clone()) { // 看完整条目是否是一条工具指令
    Ok(Some(call)) => {                                           // 确认它是工具调用
        // 省略：立即记录调用、准入检查与取消检查
        output.needs_follow_up = true;                            // 执行后还要把结果交回模型
    }
    // 省略：普通消息、可反馈错误等分支
    Err(FunctionCallError::Fatal(message)) => {                    // 框架判断无法继续的故障
        return Err(CodexErr::Fatal(message));                      // 终止并向调用方报告
    }
}
```

工具 future 交给 `ToolCallRuntime`（结构体：协调工具执行的运行对象，处理并行、取消和结果整理），在途工具集合由 `try_run_sampling_request()` 管理。框架分别记录调用与结果，使历史保留动作要求和执行反馈。外部副作用的幂等性需要对应工具或服务实现保障。

### 7.3 并行也需要闸门

源码位置：`tools/parallel.rs`，`supports_parallel`（布尔变量：记录这个工具是否允许与其他适用工具同时运行） 附近。下面是教学伪代码：

```rust
if tool_supports_parallel {          // 工具声明可以和其他可并行工具一起运行
    acquire_shared_read_lock().await; // 拿共享通行证，多个读锁可同时持有
} else {                             // 工具要求独占执行
    acquire_exclusive_lock().await;   // 拿独占通行证，等待前面的工作离开
}
dispatch_registered_tool().await;     // 真正进入工具执行器
```

执行层依据工具注册信息安排并行或独占运行；`parallel_tool_calls`（字段：请求中的选项，表示是否允许模型提出并行工具调用） 则控制模型侧提出并行调用的选项。这两层设置共同参与调度。

## 8. 按错误类型选择恢复方式

**对应本例：** 通信中断由传输恢复机制处理；“目标位置已有同名文件”则是工具返回的任务信息，模型据此调整安排或询问用户。

### 网络问题：程序负责重连

`handle_response_stream_error()`（函数：根据通信错误决定等待、重试、切换传输或结束） 检查错误的可重试延迟，遵守服务端 retry-after，并在适用条件下切换 WebSocket → HTTP。普通重试受 provider 次数配置限制；开启 `UnboundedConnectionRetries`（枚举成员：Feature 中控制特定连接重试行为的功能开关） 且满足会话来源和服务商条件时，连接重试可采用从 5 秒递增至 60 秒的等待。重试范围与停止条件由这些分支共同决定。 [重试实现](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/responses_retry.rs#L71)

### 工具参数或运行失败：把事实告诉模型

`ToolCallRuntime::handle_tool_call()` 将普通 `FunctionCallError`（枚举：工具调用错误的分类，区分反馈给模型的错误和终止错误等） 转成失败输出；`RespondToModel`（枚举成员：FunctionCallError 中可作为反馈材料交给模型的错误） 错误也会成为后续请求材料。模型可以根据路径错误重新查看目录，根据冲突信息调整安排。完成情况通过后续执行和读回检查确认。

### 权限拒绝：将决定反馈给后续流程

工具收到拒绝或取消结果后，模型可以解释结果、调整方案或停止。后续动作仍遵守当前权限策略；沙箱重试也按具体条件判断，见下一章。

### 终止问题：继续询问也无济于事

`is_terminal_sampling_outcome()`（函数：判断当前错误是否要求终止这次生成） 列出响应不完整、用量结算失败、会话预算耗尽和推理钩子拒绝等终止结果。主循环还单独处理上下文超限、使用限额和 Fatal 分支。传输恢复、上下文压缩和任务终止分别由相应模块负责。

## 9. 取消、中途追加与已完成操作

`RegularTask::run_turns()` 在终止错误、工作预算耗尽、采样中断、没有待处理输入时结束；否则可能重新进入回合处理。`input_queue.rs` 把用户追加输入、代理信件等排队，并提供通知和抢占逻辑。

取消令牌通知等待中或可中断的工作停止，部分 handler 会继续完成必要收尾。已经写入的文件和已交给外部服务的动作需要按实际状态处理；需要撤销时，应使用相应的恢复操作。恢复会话负责重建对话与运行状态。

## 10. 用一个教学场景检查理解

**回到同一任务：** 本章把查看、方案、确认、执行和检查连接起来。下一章追踪其中一次目录创建或文件移动，了解实际操作怎样完成。

本例的目标是三个文件分类、一个安装包保留原位。若某次移动失败，后续请求要根据工具结果和当前清单继续处理；最终以实际读回的位置确认完成。

**想一想：** 网络断线由传输恢复机制处理；测试失败的信息进入下一次模型请求，帮助生成修正动作。`Completed` 表示本次模型响应完成，整个 Turn 的结束还取决于工具、后续输入和收尾处理。

测试阅读入口包括 SSE 的 `error_when_missing_completed`、`parses_tool_call_input_deltas`，以及输入队列的 `input_queue_reports_already_pending_steer`。本系列采用源码阅读方式核对这些机制；Rust 测试的运行结果需另行验证。



## 本章交接：带着这份结果继续读

主循环已经串起“查看文件 → 提出方案 → 接收确认 → 移动 → 检查”。下一章进入执行现场，看目录和文件位置怎样真正发生变化。

下一篇：[02 · 工具与权限：把动作落实到环境](../02-tools-and-sandbox.md)。
