# 05 · 终端交互：让用户参与任务

> 基于 `3dbc6f8657`。本章分析公开仓库中的命令入口、终端界面及其服务连接。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：先看分类方案，再确认执行

用户输入：“整理下载文件夹，照片、文档、音乐分别放好，安装包留在原位。先给我看方案，确认后再移动。”界面提交要求，并显示框架读到的文件信息与拟定方案。

用户可以回复“按这个方案整理”，也可以追加“发票先留在原位”。后台收到决定后继续处理，界面显示每次操作和最终清单。

本例中的方案确认来自用户明确的工作要求，可以通过普通聊天回复完成。工具运行时还可能根据配置触发权限审批，由对应请求和界面收集决定。

## 2. 为什么需要交互层：让用户能了解、参与和调整工作

工作过程可能持续一段时间。文字增量、工具状态和等待原因帮助用户判断当前进度。追加输入、中断和审批使用户能够在运行过程中参与决定。

终端显示还需要处理实际排版：新文字陆续到达，表格列宽可能变化，用户可能调整窗口大小。界面因此维护稳定内容、可变尾部和刷新节奏，把后台事件组织成可阅读的画面。

审批也需要明确对应关系。用户对某一次命令作出的决定，需要送回那次请求和原连接，后台才能继续正确的操作。

## 3. 怎样与其他部分配合：传入要求，展示事件，交回决定

| 界面收到什么 | 它做什么 | 它交给谁 |
|---|---|---|
| 用户输入或追加要求 | 整理并提交请求 | app-server 与 01 章主循环 |
| 文字、文件操作与检查事件 | 更新聊天和进度画面 | 用户 |
| 审批或其他询问 | 展示具体内容并收集回答 | 对应的后台请求 |
| 中断或恢复操作 | 发送控制请求 | 运行框架和会话存储 |

02 章负责权限与执行，04 章负责历史资料，界面负责呈现和交互。06 章会继续说明：同一组任务与进度，怎样交给脚本或其他应用消费。

这一章从用户看到的变化往后追：一段文字来自哪个事件，一次选择对应哪个请求，最后进入哪个处理函数。

## 4. 数据流转图：输入、显示与审批的闭环

```mermaid
flowchart TD
  A["选择启动方式：dispatch_cli〔函数〕"] --> B["启动终端：codex_tui::run_main〔函数〕"]
  B --> C["连接服务：start_app_server〔函数〕"]
  K["读取按键粘贴：TuiEventStream〔结构体〕 / ChatComposer〔结构体〕"] --> U["提交用户输入：App〔结构体〕 / app-server-client"]
  U --> C
  C --> S["处理回合：MessageProcessor〔结构体〕 / Core〔模块称呼〕"]
  S --> D["接收文本增量：chatwidget::protocol〔Rust 模块〕"]
  D --> E["积累文字：on_agent_message_delta〔方法〕"]
  E --> F["划分稳定区和尾部：StreamController〔结构体〕::push〔方法〕"]
  F --> G["按节拍提交：on_commit_tick〔方法〕"]
  G --> H["合并绘制请求：FrameRequester〔结构体〕"]
  H --> I["绘制变化单元：CustomTerminal〔类型别名〕::draw〔方法〕 / flush〔方法〕"]
  S --> P["发起审批请求：send_request〔方法〕"]
  P --> Q["显示可选决定：ApprovalOverlay〔结构体〕"]
  Q --> R["关联原请求并回复：PendingAppServerRequests〔结构体〕"]
  R --> V["转换审批结果：on_command_execution_request_approval_response〔函数〕"]
  V --> S
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `TUI` | 界面形式 | 终端文字界面：在终端中显示聊天、输入框和审批选项。 |
| `事件` | 运行通知 | 描述某件事发生了，例如文字增加、工具开始或回合结束。 |
| `增量` | 新增内容 | 相对于已收到内容又增加的一小段数据。 |
| `流式` | 传输方式 | 结果逐段到达，程序逐段处理和显示。 |
| `ratatui` | Rust 界面库 | 提供终端布局、文字和组件的构建能力。 |
| `crossterm` | 终端操作库 | 读取按键等输入，并控制终端显示和模式。 |
| `holdback` | 排版策略 | 暂存仍可能改变布局的尾部内容，稳定后再提交到历史显示。 |
| `App` | 结构体 | TUI 的整体界面状态和事件协调对象。 |
| `ChatWidget` | 结构体 | 管理聊天内容、进度和相关交互的终端组件。 |
| `StreamController` | 结构体 | 把陆续收到的文字整理成稳定内容与可变尾部。 |
| `FrameRequester` | 结构体 | 向刷新调度器提交绘制请求的对象。 |
| `CustomTerminal` | 结构体的导入别名 | 代码将 custom_terminal::Terminal 取名为 CustomTerminal，负责画面缓冲与终端输出。 |
| `ApprovalOverlay` | 结构体 | 审批选项的终端显示和选择处理对象。 |
| `PendingAppServerRequests` | 结构体 | 保存尚在等待回答的客户端请求及回复句柄。 |


普通进度通过通知发送；审批通过带 ID 的请求发起，并接收对应响应。两类消息分别承担显示与交互控制职责。

## 5. 从命令行入口走进界面

**带着任务读源码：** 从接收整理要求开始，追踪方案与文件操作事件如何进入界面，用户确认或追加要求又怎样通过输入接口返回后台。

| 文件（相对 `codex-rs/`） | 关键入口 | 作用 |
|---|---|---|
| [cli/src/main.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/cli/src/main.rs#L1058) | `dispatch_cli`（函数：读取命令行选项，选择终端、批处理或服务模式） | 解析命令、配置覆盖与子命令，选择 TUI/exec/server 等路径 |
| [tui/src/lib.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/lib.rs#L311) | `run_main`（函数：各模块的运行入口，具体职责由前面的模块名确定）、`start_app_server`（函数：TUI 选择并建立内嵌或其他后端服务连接） | 初始化前端及服务连接 |
| `tui/src/app.rs` 及 `app/` | `App`、事件处理和界面状态 | 协调聊天、线程、输入、弹窗与刷新 |
| `tui/src/chatwidget.rs` 及 `chatwidget/` | `ChatWidget` | 把服务事件转换为聊天内容和状态 |
| `tui/src/bottom_pane/chat_composer.rs` | 输入框状态机 | 编辑、粘贴、补全、发送与快捷键 |
| `tui/src/tui.rs`、`tui/event_stream.rs` | `Tui`（结构体：管理终端模式、事件和绘制的对象）、`TuiEventStream`（结构体：把终端输入和刷新等变化提供给事件循环） | 终端模式与输入/绘制事件 |
| `tui/src/custom_terminal.rs` | `CustomTerminal` | 帧缓冲、差分输出、光标与屏幕处理 |

`dispatch_cli()` 解析根级配置覆盖，将功能启停转为配置项，并校验远端目标与子命令的选项组合。选项的适用范围由各入口定义。

### 这个版本的 TUI 会连接 app-server

`AppServerTarget`（枚举：TUI 可以连接的服务目标分类） 包含 Embedded、Cloud、LocalDaemon 和 Remote。Embedded 通过 `InProcessAppServerClient::start`（关联函数：创建并启动进程内服务客户端） 启动进程内服务，其他目标使用对应连接方式。相同服务接口可以支持多种部署方式。

这让终端界面与任务引擎分离：TUI 可以更换显示方式，后台可以维护线程和执行状态，两边通过明确的请求、通知和回复沟通。第 06 章会进一步解释公开协议。

## 6. 终端渲染：每帧怎样画出来

TUI 使用 ratatui 的布局、文本与组件类型，配合 crossterm 操作终端并读取输入。`CustomTerminal` 比较当前帧和上一帧的缓冲，输出变化部分，同时维护光标和视口。

输入侧使用原始模式、粘贴事件和键盘/鼠标事件；退出、暂停去外部编辑器和恢复时，要协调终端模式与输入流。如果后台读 stdin 和外部编辑器同时争用终端，会产生难以理解的按键问题，所以 `tui.rs` 有暂停/恢复输入的明确处理。

组件通过 `FrameRequester` 申请刷新，`FrameScheduler`（结构体：合并绘制请求并安排刷新时机的对象） 合并请求并限制刷新频率。实际显示节奏还取决于事件到达、排版工作和终端性能。 [帧调度](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/tui/frame_requester.rs)

### 输入框为什么也是状态机

输入法、粘贴、多行编辑、命令补全和弹窗共同影响 Enter 的处理方式。`chat_composer.rs` 与 `paste_burst.rs` 管理这些状态，区分编辑、粘贴和发送动作。

## 7. 流式打字机：网络流和显示节奏是两层

**对应本例：** 分类方案和最终清单可能分段到达。界面将文字组织为段落或表格，并根据内容稳定程度安排刷新。

真实链路为：服务通知 → `chatwidget/protocol.rs` → `on_agent_message_delta()`（方法：ChatWidget 收到助手新增文字时的处理操作） → `StreamController::push()`（方法：在 StreamController 语境中接收一段新增文字） → 稳定行队列/可变尾部 → 提交节拍 → 历史单元与绘制。

`StreamCore`（结构体：流式文字的积累、排版和提交队列状态） 分成两个区域：

- **稳定区：** 已经足够稳定的内容，进入动画提交队列，再进入历史显示。
- **可变尾部：** 还在增长、可能重新排版的末端，保持可修改。

表格需要 holdback：新行可能让列宽变大，过早提交旧行就很难保持对齐。可转换的代码围栏也可能在结束时变成图表；调整终端宽度后，需要重新渲染、更新队列。结束消息时 `finalize()`（方法：在流控制器中收尾当前文字流并保留原文） 收尾并保留原始 Markdown，供后续统一整理显示。[控制器与不变量](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/streaming/controller.rs#L1)

文字显示的停顿可能来自网络、模型生成、排版或 UI 调度。分析生成速度时，需要结合服务端用量与时间记录。

## 8. 审批弹窗：谁问、谁显示、谁继续执行

**对应本例：** 某次文件操作若按当前策略需要批准，权限面板展示动作、工作位置和理由。用户选择回到对应请求，执行流程据此继续或返回拒绝结果。

一次命令审批的主要链路：

1. 工具协调器产生审批要求，`Session::request_approval()`（方法：Session 发起审批并等待相应决定） 进入适用的审查/用户询问流程。
2. app-server 的 `bespoke_event_handling.rs` 把核心事件转换成 `CommandExecutionRequestApprovalParams`（结构体：命令审批请求的数据，包含动作、目录和相关编号），包含线程、回合、条目、审批 ID、命令、cwd、理由及可用决定等。
3. `outgoing.send_request(...)` 返回待处理请求 ID 和一个等待回复的 receiver。
4. TUI 的 `PendingAppServerRequests` 保存请求与原连接的 reply handle，`ApprovalOverlay` 呈现选项。
5. 用户选择后，TUI 向原请求返回类型化结果。
6. `on_command_execution_request_approval_response()`（函数：把客户端的命令审批回复转换为 Core 决定） 将 Accept、Decline、Cancel 等转成 Core 的 `ReviewDecision`（枚举：审批结果的分类，如通过、拒绝或取消）；Core 解析相应审批，工具再继续或返回拒绝。

源码位置：[请求发出](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/app-server/src/bespoke_event_handling.rs#L811)、[响应转换](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/app-server/src/bespoke_event_handling.rs#L2067)、[待处理请求](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/app/app_server_requests.rs)。

线程 ID、调用 ID、审批 ID 和 RPC 请求 ID 分别关联相应对象。TUI 保存请求 ID 与原连接的回复句柄，确保用户决定送回正确的等待者。

### 三个边界

**显示层负责呈现与回复。** `approval_overlay.rs` 展示可用选项，并将用户选择交回后端审批流程。

**关闭动作有明确语义。** MCP elicitation 的 Esc 对应 Cancel，其他请求类型也定义了各自的取消或拒绝处理。

**审批方式由策略决定。** 策略可以直接允许、直接禁止，或进入自动审查与用户询问。具体执行路径及结果由后台记录。

## 9. 精简代码：三个很小但关键的接口

### 9.1 文本增量先交给流控制器

源码节选：`streaming/controller.rs`。

```rust
pub(crate) fn push(&mut self, delta: &str) -> bool { // 接收这一小段新文本
    self.core.push_delta(delta)                    // 交给积累、排版与稳定区判断逻辑
}

pub(crate) fn on_commit_tick(&mut self) -> (Option<Box<dyn HistoryCell>>, bool) {
    let step = self.core.tick();                   // 按显示节拍取出一批可提交内容
    (self.emit(step), self.core.is_idle())          // 返回历史单元，以及队列是否已空
}
```

`push()` 接收新数据，`on_commit_tick()`（方法：StreamController 按一次显示节拍提交已准备的内容） 按显示节奏提交内容，两者分别处理到达和展示。

### 9.2 通过调度器安排刷新

源码节选：`tui/frame_requester.rs`。

```rust
pub fn schedule_frame(&self) {                        // 请求尽快画下一帧
    let _ = self.frame_schedule_tx.send(Instant::now()); // 把时间发给调度器，由它合并安排
}
```

### 9.3 差分刷新

源码节选：`custom_terminal.rs`。

```rust
pub fn flush(&mut self) -> io::Result<()> {                // 把当前画面变化送到终端
    let updates = diff_buffers(self.previous_buffer(), self.current_buffer()); // 比较前后两帧
    self.flush_updates(updates)                           // 只提交计算出的绘制指令
}
```

这里的 diff 比较终端格子，用于刷新画面；第 02 章的 Diff 比较文件内容，用于展示修改。

## 10. 常见现象如何定位

**本章交付给用户的内容：** 清楚的分类方案、操作进度和最终位置清单。主线完成情况是三个文件归类、安装包留在原位，四个原文件齐全。

| 现象 | 从哪层检查 |
|---|---|
| 已有后台事件，界面迟迟不更新 | ChatWidget 转换、流尾部、提交节拍、FrameRequester |
| 表格列宽变化或窗口缩放后重排 | StreamCore、table_holdback、宽度更新 |
| 审批按钮点了，动作还没执行 | 原请求是否仍有效、回复是否送达、后端检查是否通过 |
| 取消后进程还有残留 | Core 的取消处理与进程生命周期 |
| 不同后端恢复聊天表现不同 | AppServerTarget、连接与 ThreadStore 状态 |

相关测试包括 `streaming/controller_preview_tests.rs`、`streaming/render_tests.rs`、`bottom_pane/view_stack_tests.rs` 和 `chatwidget/tests/app_server.rs`。`.snap` 文件保存渲染期望画面，帮助检查界面变化。

**想一想：** 用户批准后，操作仍需完成权限检查和实际执行，最终结果由文件、命令或网络状态决定。文字显示则经过网络增量、Markdown 排版和刷新节拍三个阶段。



## 本章交接：带着这份结果继续读

终端能提交整理要求、接收方案确认并展示实际结果。下一章保持同一任务，观察脚本或文件管理应用怎样使用这些后台能力。

下一篇：[06 · 程序入口：让脚本和 IDE 使用 Harness](../06-headless-and-ide-server.md)。
