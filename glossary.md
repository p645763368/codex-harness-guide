# 术语速查：代码名称是什么，负责什么

这份速查表配合七章正文使用。HTML 版提供搜索；正文中带类别的名称可以点击查看解释。

## 怎样读代码名称

- 函数：有名字的一组操作。
- 方法：某个类型或对象提供的函数。
- 结构体：规定一组数据栏目，具体对象保存这些数据。
- 类：Python、TypeScript 等语言组织对象数据和方法的方式。
- 枚举：一组可能情况；枚举成员是其中一种情况。
- 特征接口：约定实现应该提供的操作。
- 变量：运行时保存某个值的名字；字段是对象里的数据栏目。
- 模块：组织相关代码的单元；文件路径帮助你找到代码。

写法 A::b 通常表示 b 属于 A 这个范围，具体类别需要看声明；括号表示传参数或调用。fn、struct、enum、trait 分别引出函数、结构体、枚举和特征接口。

## 名称与解释

| 名称 | 类别 | 解释 |
|---|---|---|
| `函数` | 编程概念 | 一段有名字的操作步骤。调用函数，就是让程序执行这组步骤；括号里可以传入需要的数据。 |
| `方法` | 编程概念 | 属于某个类型或对象的函数。例如某个对话对象可以提供“提交输入”的方法。 |
| `关联函数` | 编程概念 | 放在某个类型名下的函数，调用时可以直接使用类型名。常用于创建对象或组织操作。 |
| `类` | 编程概念 | Python、TypeScript 等语言中定义一类对象的方式，通常包含数据与操作方法。 |
| `结构体` | 编程概念 | Rust 中把相关数据放在一起的类型定义，像一张规定好栏目名称的表。填写后得到具体对象。 |
| `枚举` | 编程概念 | 给几种可能情况取统一的类型名，例如审批结果可分为通过、拒绝、取消。 |
| `枚举成员` | 编程概念 | 枚举中的某一种具体情况，也叫变体；有的情况还携带相关数据。 |
| `特征接口` | 编程概念 | Rust 的 trait，约定一个实现应提供哪些方法；不同实现可以按同一约定工作。 |
| `变量` | 编程概念 | 程序给某个值起的名字，便于后续读取或更新。 |
| `字段` | 编程概念 | 结构体或其他数据对象中的一个栏目，例如请求里的模型名称。 |
| `布尔变量` | 编程概念 | 值只有真和假，用来记录某个条件是否成立。 |
| `常量` | 编程概念 | 程序预先定义并固定使用的值，例如一组配置名称。 |
| `类型` | 编程概念 | 说明一种数据的形状和可用操作，例如文字、数字或一张请求资料表。 |
| `实例` | 编程概念 | 按类型定义创建的一个具体对象，例如某一次对话的运行对象。 |
| `参数` | 编程概念 | 调用函数时交给它的数据，例如文件路径或用户输入。 |
| `返回值` | 编程概念 | 函数执行后交回的数据，例如读取到的文本或执行结果。 |
| `async` | Rust 关键字 | 将函数声明为异步操作，运行中可以等待网络、进程等工作。 |
| `await` | 异步语法 | 等一个异步操作完成，再使用它的结果；等待期间运行框架可以安排其他工作。 |
| `Future` | 异步数据类型 | 表示一个尚待推进和完成的异步计算。程序继续驱动它，才会逐步取得结果。 |
| `future` | 异步概念 | 对尚待完成的异步计算的简称，具体值由运行框架调度推进。 |
| `fn` | Rust 关键字 | 开始定义一个函数或方法，后面紧跟它的名字和参数。 |
| `self` | 方法参数 | 表示当前这个对象；Rust 的 &self 表示以借用方式访问该对象。 |
| `impl` | Rust 关键字 | 给一个类型定义操作方法，或实现某个特征接口。 |
| `pub` | Rust 关键字 | 声明某项代码可以被指定范围之外的其他代码使用。 |
| `let` | Rust 关键字 | 给一个值起变量名。 |
| `Some` | 枚举成员 | Option 中表示值存在的情况。 |
| `None` | 枚举成员 | Option 中表示当前没有值的情况。 |
| `Result` | 结果类型 | 把成功值或错误信息装在同一种返回类型中。 |
| `Ok` | 枚举成员 | Result 中的成功情况。 |
| `Err` | 枚举成员 | Result 中的错误情况。 |
| `CLI` | 界面形式 | 命令行入口：通过输入命令和参数选择运行方式。 |
| `TUI` | 界面形式 | 终端文字界面：在终端中显示聊天、输入框和审批选项。 |
| `GUI` | 界面形式 | 图形界面：用窗口、按钮和菜单交互。 |
| `IDE` | 软件类别 | 集成开发环境，用于编辑代码、运行程序和查看错误。 |
| `SDK` | 开发工具包 | 供其他程序调用 Codex 能力的一组代码接口。 |
| `API` | 接口概念 | 程序之间约定好的操作入口、参数和返回格式。 |
| `Core` | 模块称呼 | 文中指 codex-core 共享核心，组织模型请求、工具执行和会话状态。 |
| `Agent` | 运行角色 | 持续接收任务、调用模型和工具、根据结果推进工作的程序角色。 |
| `Agent 循环` | 执行过程 | 准备资料、请求模型、执行工具、记录结果，再判断是否继续的重复过程。 |
| `Thread` | 会话概念 | 本系列通常指一段持续对话。TypeScript 的 Thread 也是负责管理这种对话的类名。 |
| `Turn` | 回合概念 | 处理当前输入的一次工作过程，其中可以包含多次模型请求和工具调用。 |
| `Step` | 执行步骤概念 | 一次模型请求使用的设置与能力视角，代码通过 StepContext 保存相关资料。 |
| `sampling` | 模型调用过程 | 请求模型生成一次输出的过程。 |
| `Token` | 模型计量单位 | 模型处理内容时使用的片段单位，用量受文字分词和媒体处理方式影响。 |
| `上下文` | 任务资料 | 当前请求交给模型的历史、规则、工具结果等材料。 |
| `上下文窗口` | 容量概念 | 模型一次请求可处理的材料范围。 |
| `快照` | 数据版本 | 在某个时刻保存的一份设置或状态，供后续操作沿用。 |
| `状态机` | 流程概念 | 把过程分成若干状态，并规定收到消息后如何切换。 |
| `异步` | 执行方式 | 操作可以在等待网络或其他任务时暂停，由运行框架安排后续继续。 |
| `并发` | 调度概念 | 多个工作在同一时段推进，例如一项等待网络时另一项处理输入。 |
| `并行` | 执行安排 | 多个允许同时进行的工作一起运行，具体限制由执行器和资源决定。 |
| `锁` | 协调机制 | 让共享数据按规则访问和修改，保护同时运行的工作。 |
| `队列` | 数据组织 | 按一定顺序暂存消息或任务，等待后续处理。 |
| `事件` | 运行通知 | 描述某件事发生了，例如文字增加、工具开始或回合结束。 |
| `增量` | 新增内容 | 相对于已收到内容又增加的一小段数据。 |
| `流式` | 传输方式 | 结果逐段到达，程序逐段处理和显示。 |
| `handler` | 代码职责 | 接收某一类请求并组织处理的代码，通常称处理器。 |
| `runtime` | 代码职责 | 管理实际执行及其状态的运行部分，具体范围由所属模块确定。 |
| `executor` | 代码职责 | 执行动作的实现或环境，例如运行命令、读写文件。 |
| `provider` | 服务适配对象 | 负责某个模型服务的地址、身份、能力和通信规则。 |
| `contributor` | 扩展角色 | 通过框架预留接口贡献工具、上下文、设置或生命周期处理的实现。 |
| `hook` | 触发机制 | 程序走到指定节点时执行的附加步骤，例如工具运行前检查。 |
| `Hooks` | 触发机制 | 一组在指定运行节点触发的附加处理流程。 |
| `schema` | 数据格式说明 | 规定一份输入或输出有哪些字段，以及各字段的类型和要求。 |
| `JSON` | 文本数据格式 | 用键和值表示数据，例如模型名称、消息内容和调用参数。 |
| `JSONL` | 逐行数据格式 | 每行保存一份 JSON，适合持续输出事件和保存过程记录。 |
| `JSONC` | 教学文本格式 | 带注释的 JSON 写法，便于阅读字段说明。 |
| `JSON-RPC` | 请求响应格式 | 通过方法名、参数和请求编号传递操作与结果的一类消息约定。 |
| `HTTP` | 通信协议 | 客户端向服务地址发送请求并取得响应的常用方式。 |
| `SSE` | 事件传输方式 | 服务端通过持续的 HTTP 响应逐条发送事件。 |
| `WebSocket` | 连接方式 | 双方在保持的连接上持续交换消息。 |
| `stdio` | 进程通信通道 | 标准输入与标准输出，可用于宿主程序和子进程交换消息。 |
| `stdin` | 进程输入通道 | 标准输入，程序从这里接收传入的内容。 |
| `stdout` | 进程输出通道 | 标准输出，程序从这里交出结果或协议消息。 |
| `stderr` | 进程诊断通道 | 标准错误输出，常用于日志和诊断信息。 |
| `RPC` | 调用方式 | 把操作名称和参数发给另一端，由对方处理后返回结果。 |
| `MCP` | 工具通信协议 | 用于连接外部服务、查询能力并调用工具或读取资源的约定。 |
| `OAuth` | 身份授权机制 | 让客户端取得访问服务的身份凭据，实际动作仍受对应策略控制。 |
| `URI` | 资源地址 | 用统一格式标识文件或远端资源的位置。 |
| `ID` | 标识编号 | 用来认出某个对象、请求、回合或工具调用的唯一标记。 |
| `metadata` | 附加说明数据 | 描述来源、身份、用量或其他运行信息的数据。 |
| `元数据` | 附加说明数据 | 描述一项内容的来源、身份或状态，帮助程序管理这项内容。 |
| `命名空间` | 名称分组 | 给名称加上所属范围，使不同来源的同名工具可以区分。 |
| `序列化` | 格式转换 | 把程序里的数据转换成可传输或保存的格式，例如 JSON 文本。 |
| `反序列化` | 格式转换 | 把接收到的文本格式转换回程序可以操作的数据。 |
| `沙箱` | 受限执行环境 | 用操作系统或执行后端限制进程可访问的文件、网络等资源。 |
| `PTY` | 终端机制 | 为进程提供模拟终端，让它按交互终端的方式运行。 |
| `ACL` | 权限规则表 | 记录哪些身份可以对资源执行读取、写入等操作。 |
| `WFP` | Windows 网络机制 | Windows Filtering Platform，用于设置和执行网络过滤规则。 |
| `seccomp` | Linux 限制机制 | 按规则约束进程可使用的系统调用。 |
| `bubblewrap` | Linux 隔离工具 | 为进程建立受限的文件系统等运行视图。 |
| `Landlock` | Linux 限制机制 | 内核提供的一种访问限制机制，用于约束文件等资源操作。 |
| `Seatbelt` | macOS 限制机制 | 按策略限制进程访问系统资源的沙箱机制。 |
| `Patch` | 修改指令 | 描述对文件新增、删除和替换哪些内容。 |
| `Diff` | 差异记录 | 显示文件或数据修改前后的变化。 |
| `Markdown` | 文档格式 | 用简单文本标记表示标题、列表、链接和代码块。 |
| `Mermaid` | 图形描述格式 | 用文本描述节点与连线，再生成流程图或时序图。 |
| `crate` | Rust 代码组件 | 可以独立组织和编译的一组 Rust 代码。 |
| `Rust` | 编程语言 | 本仓库共享核心和终端等实现主要使用的语言。 |
| `TypeScript` | 编程语言 | 带类型说明的 JavaScript，本仓库一种 SDK 使用它实现。 |
| `Python` | 编程语言 | 本仓库另一种 SDK 使用的语言。 |
| `SDK 事件` | 执行通知 | SDK 交给调用程序的进度和结果，便于更新界面或继续处理。 |
| `trait` | Rust 关键字 | 用于定义特征接口，列出实现应提供的操作。 |
| `enum` | Rust 关键字 | 用于定义枚举，列出一类数据的几种可能情况。 |
| `struct` | Rust 关键字 | 用于定义结构体，列出一组相关数据字段。 |
| `fn / async / await` | 代码语法 | fn 定义操作，async 声明异步操作，await 等待其结果。 |
| `id` | 协议字段 | 一条请求的编号，响应携带同一编号以便匹配。 |
| `method` | 协议字段 | 要调用的操作名称，例如 initialize。 |
| `params` | 协议字段 | 调用操作所需的参数。 |
| `result` | 协议字段 | 请求成功后返回的数据。 |
| `error` | 协议字段或事件名 | 携带执行失败的信息，具体形状由所用协议确定。 |
| `accept` | 协议取值 | 表示接受这次审批请求。 |
| `auto_review` | 配置取值 | 选择自动审查流程。 |
| `outbound_initialized` | 状态字段或参数 | 记录连接是否已经可以发送初始化后的消息。 |
| `AGENTS.md` | 项目说明文件 | 保存项目工作规则和约束，程序按目录与预算加载。 |
| `Skill` | 操作说明包 | 描述怎样完成某类任务，通常以 SKILL.md 为入口。 |
| `Code Mode` | 工具组织方式 | 让模型通过一段代码组合工具调用，使用配置好的运行能力。 |
| `host` | 宿主概念 | 提供运行环境或承载客户端的程序。 |
| `回调` | 函数使用方式 | 把函数交给另一个模块，等指定事件发生时再调用。 |
| `句柄` | 访问凭据对象 | 程序保留的引用或编号，用来继续操作某个连接、进程或资源。 |
| `生命周期` | 过程范围 | 一个对象从创建、使用到关闭和清理的全过程。 |
| `幂等性` | 操作性质 | 重复提交同一操作时仍保持预期效果，需要工具或服务具体实现。 |
| `ratatui` | Rust 界面库 | 提供终端布局、文字和组件的构建能力。 |
| `crossterm` | 终端操作库 | 读取按键等输入，并控制终端显示和模式。 |
| `holdback` | 排版策略 | 暂存仍可能改变布局的尾部内容，稳定后再提交到历史显示。 |
| `回合` | 任务单位 | 处理一次输入的工作过程，可以多次请求模型并调用工具。 |
| `映射` | 对应关系 | 把一种名称、类型或编号按规则转换为另一种表示。 |
| `@@` | 补丁标记 | 用于分隔更新文件中的修改块，帮助解析器定位修改内容。 |
| `println!("开始了")` | Rust 宏调用 | 向标准输出打印一行文字。宏通过感叹号调用。 |
| `await?` | Rust 语法组合 | 先等待异步结果，再用问号取出成功值，或把错误向上返回。 |
| `Harness` | 架构概念 | 围绕模型组织持续工作的运行框架，管理上下文、工具调用、会话、权限和事件。 |
| `Agent Harness` | 架构概念 | 智能体运行框架；多个组件配合，让模型生成、工具执行和结果反馈持续推进。 |
| `反馈闭环` | 工作方法 | 每次操作后读回实际结果，结合目标决定继续、调整、等待或结束。 |
| `宿主应用` | 软件角色 | 使用运行框架的业务程序，提供任务入口、界面和相关业务资料。 |
| `start_or_steer_turn` | 方法 | CodexThread 提供的接收输入操作：空闲时启动回合，忙碌时追加指令。 |
| `CodexThread` | 结构体 | 一个持续对话的对外操作入口，保存运行对象并提供提交、停止和恢复等方法。 |
| `Session` | 结构体 | 一次会话的运行记录，保存当前任务、输入队列和所需服务。 |
| `TurnContext` | 结构体 | 当前工作回合的资料表，包含回合编号、设置、授权与错误状态。 |
| `StepContext` | 结构体 | 本次模型请求使用的资料表，固定模型设置、环境和工具目录。 |
| `RegularTask` | 结构体 | 普通用户任务的执行对象，负责启动并推进工作回合。 |
| `RegularTask::run` | 方法 | 启动普通任务的执行过程。 |
| `run_turns` | 关联函数 | RegularTask 提供的回合执行入口，处理新输入和继续条件。 |
| `run_turn` | 函数 | 组织一轮任务中的请求、工具结果和后续操作。 |
| `run_pre_sampling_compact` | 函数 | 在模型请求前检查是否需要整理过长的上下文。 |
| `build_prompt` | 函数 | 把历史资料、行为说明和工具信息装成一次请求的数据。 |
| `Prompt` | 结构体 | 发送模型请求前准备的一包数据，保存输入、工具说明和输出选项。 |
| `run_sampling_request` | 函数 | 准备一次模型生成请求，并处理适用的重试。 |
| `try_run_sampling_request` | 函数 | 接收本次模型输出，处理文字、工具调用和完成事件。 |
| `SamplingRequestResult` | 结构体 | 记录本次模型请求是否需要继续，以及最后一条消息等结果。 |
| `ModelClient` | 结构体 | 负责准备模型服务请求的客户端对象。 |
| `ModelClientSession` | 结构体 | 保存模型通信会话状态，并提供打开响应流等操作。 |
| `build_responses_request` | 方法 | ModelClient 将准备好的资料转换成服务端需要的请求格式。 |
| `open_model_response` | 方法 | ModelClientSession 打开与模型服务的通信，开始接收结果。 |
| `handle_output_item_done` | 函数 | 处理一个已经完整返回的条目，将消息与工具调用分别交给对应流程。 |
| `handle_tool_call` | 方法 | ToolCallRuntime 调度一次工具调用，并将结果整理为可继续使用的数据。 |
| `record_conversation_items` | 方法 | Session 将新内容加入当前对话记录。 |
| `handle_response_stream_error` | 函数 | 根据通信错误决定等待、重试、切换传输或结束。 |
| `is_terminal_sampling_outcome` | 函数 | 判断当前错误是否要求终止这次生成。 |
| `ResponseItem` | 枚举 | 对话内容的分类，可以装消息、工具调用、工具输出等条目。 |
| `ResponseEvent` | 枚举 | 模型输出过程的消息分类，例如开始、文字追加和完成。 |
| `OutputTextDelta` | 枚举成员 | ResponseEvent 中的文字追加消息，携带新生成的一小段文字。 |
| `Created` | 枚举成员 | ResponseEvent 中表示响应已创建的消息。 |
| `OutputItemAdded` | 枚举成员 | ResponseEvent 中表示一个新条目开始的消息。 |
| `OutputItemDone` | 枚举成员 | ResponseEvent 中表示某个条目已完整返回的消息。 |
| `ToolCallInputDelta` | 枚举成员 | ResponseEvent 中表示工具参数又增加了一段的消息。 |
| `Completed` | 枚举成员 | ResponseEvent 中表示本次模型响应完成的消息。 |
| `AdditionalTools` | 枚举成员 | ResponseItem 中用于携带额外工具说明的内容类型。 |
| `needs_follow_up` | 布尔变量 | 只保存真或假，表示接下来是否还需要工作。 |
| `model_needs_follow_up` | 布尔变量 | 记录模型输出是否要求继续，例如还需处理工具结果。 |
| `has_pending_input` | 布尔变量 | 表示当前是否还有等待处理的新输入。 |
| `supports_parallel` | 布尔变量 | 记录这个工具是否允许与其他适用工具同时运行。 |
| `active_turn` | 字段 | Session 里保存当前活动回合的位置。 |
| `input_queue` | 字段 | Session 里保存输入队列的位置，供后续处理读取新消息。 |
| `parallel_tool_calls` | 字段 | 请求中的选项，表示是否允许模型提出并行工具调用。 |
| `use_responses_lite` | 字段 | 模型信息中的开关，用于选择对应的请求组织方式。 |
| `CodexErr` | 结构体 | 保存框架错误及其相关信息，供上层决定如何处理。 |
| `FunctionCallError` | 枚举 | 工具调用错误的分类，区分反馈给模型的错误和终止错误等。 |
| `RespondToModel` | 枚举成员 | FunctionCallError 中可作为反馈材料交给模型的错误。 |
| `ToolRouter` | 结构体 | 工具分发对象，保存当前可用说明，并把调用交给对应实现。 |
| `build_tool_call` | 方法 | ToolRouter 把模型返回的内容解析成可执行的工具调用。 |
| `ToolCall` | 结构体 | 一张工具调用记录，包含工具名、调用编号和参数。 |
| `ToolCallRuntime` | 结构体 | 协调工具执行的运行对象，处理并行、取消和结果整理。 |
| `ToolRegistry` | 结构体 | 工具登记表，将名称与具体执行实现对应起来。 |
| `RegisteredTool` | 结构体 | 一项已登记工具的记录，包含执行实现、展示方式和审查设置。 |
| `dispatch_any_with_state` | 方法 | ToolRegistry 查找并执行工具，同时携带本次调用的状态。 |
| `ToolSpec` | 枚举 | 工具说明的分类，描述模型可以怎样调用一项能力。 |
| `ToolInvocation` | 结构体 | 进入执行器的调用数据，携带参数、会话、环境和调用编号。 |
| `ToolOrchestrator` | 结构体 | 适用工具的执行协调对象，安排审批、沙箱和重试。 |
| `ToolOrchestrator::run` | 方法 | 按策略组织一次工具执行，并处理允许的恢复路径。 |
| `ToolRuntime` | 特征接口 | 规定工具执行实现应提供哪些操作，例如运行和权限判断。 |
| `ToolRuntime::run` | 接口方法 | 由具体工具实现的运行操作。 |
| `ToolExecutor` | 特征接口 | 规定执行器怎样描述和处理工具调用。 |
| `ToolEmitter` | 枚举 | 按工具种类选择事件发送方式，处理开始、结束与修改等通知。 |
| `ToolError` | 枚举 | 工具执行阶段的错误分类。 |
| `ToolError::Rejected` | 枚举成员 | 表示本次工具动作被拒绝，携带拒绝说明。 |
| `ExecApprovalRequirement` | 枚举 | 审批要求的分类，如可按策略执行、需要审批或禁止。 |
| `Forbidden` | 枚举成员 | ExecApprovalRequirement 中表示策略禁止执行的情况。 |
| `Skip` | 枚举成员 | ExecApprovalRequirement 中的一种审批路径，仍结合当前审查配置处理。 |
| `NeedsApproval` | 枚举成员 | 表示当前动作需要经过审批流程。 |
| `NeedsHumanApproval` | 枚举成员 | 表示当前动作需要人工审批。 |
| `request_approval` | 方法 | Session 发起审批并等待相应决定。 |
| `SandboxManager` | 结构体 | 根据权限和平台准备受限执行环境的对象。 |
| `SandboxExecRequest` | 结构体 | 准备启动进程时使用的命令、环境与权限数据。 |
| `exec_command` | 工具名及方法名 | 作为工具时表示启动命令；对应进程管理器的方法负责创建与管理进程。 |
| `write_stdin` | 工具名及方法名 | 作为工具时向已有进程发送输入或读取新输出；实现位于进程管理器。 |
| `ApplyPatchHandler` | 结构体 | 接收文件补丁调用并准备执行的对象。 |
| `handle_call` | 方法 | 具体 handler 接收一条工具调用的操作，所属对象由上下文确定。 |
| `prepare_patch_request` | 函数 | 解析补丁并准备文件路径、执行环境和审批要求。 |
| `execute_prepared_patch` | 函数 | 将准备好的补丁交给执行流程，再收集结果。 |
| `ApplyPatchRuntime` | 结构体 | 实际执行补丁并保存已完成修改的运行对象。 |
| `parse_patch` | 函数 | 把补丁文字解析成新增、更新和删除等修改块。 |
| `Hunk` | 枚举 | 补丁中的文件修改块分类。 |
| `AppliedPatchDelta` | 结构体 | 记录补丁实际造成的文件变化。 |
| `ApplyPatchFailure` | 结构体 | 保存补丁错误，以及失败前已经完成的修改。 |
| `ExecutorFileSystem` | 特征接口 | 规定执行环境提供的读取、写入等文件操作。 |
| `apply_patch_with_options` | 函数 | 读取补丁和选项，组织文件修改。 |
| `apply_hunks_with_options` | 函数 | 按选项执行已解析的修改块。 |
| `apply_hunks_to_files` | 函数 | 逐个把修改块落实到文件，累计实际变化。 |
| `TurnDiffTracker` | 结构体 | 汇总本回合文件变化并生成差异显示的对象。 |
| `track_delta` | 方法 | TurnDiffTracker 接收一次实际文件变化记录。 |
| `get_unified_diff` | 方法 | TurnDiffTracker 生成可阅读的统一差异文本。 |
| `PathUri` | 类型 | 表示文件或目录位置，携带执行环境能识别的路径信息。 |
| `CreateRestrictedToken` | 系统函数 | Windows 创建受限访问令牌的操作。 |
| `CreateProcessAsUserW` | 系统函数 | Windows 按指定身份启动进程的操作。 |
| `no_new_privs` | 系统设置 | Linux 用来限制进程通过后续执行取得新增特权的标志。 |
| `LinuxSeccomp` | 枚举成员 | 标识 Linux 沙箱执行路线，具体流程还包括适用的文件系统隔离。 |
| `McpManager` | 结构体 | 整理会话的外部工具配置、插件选择和目录的对象。 |
| `McpBinding` | 结构体 | 保存某一版工具目录与对应连接的绑定记录。 |
| `PreparedMcpCall` | 结构体 | 已经绑定好服务器、工具及相关信息的调用准备记录。 |
| `McpRuntimeProjection` | 结构体 | 由配置和插件选择推导出的 MCP 运行信息。 |
| `McpConnectionPool` | 结构体 | 管理可以复用的外部服务连接。 |
| `RmcpClient` | 结构体 | 与 MCP 服务通信的客户端，提供初始化、查询工具和调用操作。 |
| `list_tools` | 方法 | MCP 客户端向服务查询工具列表。 |
| `initialize` | 方法或协议消息名 | 在客户端代码中是初始化操作，在通信消息中是握手请求名称。 |
| `discovery` | 协议流程 | 发现对方支持的能力与兼容通信方式。 |
| `tools/call` | 协议方法名 | MCP 中表示请求服务执行一个工具的消息名称。 |
| `CallToolResult` | 结构体 | MCP 工具返回的内容和错误状态。 |
| `handle_mcp_tool_call` | 函数 | 校验外部工具调用并处理相关审批。 |
| `handle_approved_mcp_tool_call` | 函数 | 组织已经获准的外部工具调用。 |
| `call_with_admission` | 方法 | PreparedMcpCall 在准入检查后将调用交给服务。 |
| `McpInvocation` | 结构体 | 保存服务器、工具及参数的一次外部调用记录。 |
| `McpRefresh` | 结构体 | 管理工具目录刷新请求和发布顺序。 |
| `McpProtocolMode` | 枚举 | MCP 客户端的协议兼容模式分类。 |
| `Legacy` | 枚举成员 | McpProtocolMode 中使用既有兼容生命周期的模式。 |
| `V20260728` | 枚举成员 | McpProtocolMode 中允许相应新版生命周期的模式。 |
| `DiscoverLocalStdio` | 枚举成员 | McpProtocolMode 中允许探测本地标准输入输出服务的模式。 |
| `Connecting` | 枚举成员 | MCP 客户端正在建立连接的状态。 |
| `Ready` | 枚举成员 | MCP 客户端连接已就绪的状态。 |
| `Closed` | 枚举成员 | MCP 客户端已经关闭的状态。 |
| `exposes_tool` | 方法 | ToolRouter 判断当前工具计划是否向模型提供某项工具。 |
| `list_resources` | 方法 | 查询外部服务提供的可读资料。 |
| `list_resource_templates` | 方法 | 查询需要填写参数才能读取的资料模板。 |
| `read_resource` | 方法 | 按资源地址读取一份资料。 |
| `DynamicToolHandler` | 结构体 | 把工具调用交给宿主客户端并等待响应的对象。 |
| `ExtensionRegistryBuilder` | 结构体 | 将各项运行扩展登记到框架中的构建对象。 |
| `AgentControl` | 特征接口 | 规定代理之间如何创建、发信、查看和中断等协调操作。 |
| `spawn` | 接口方法 | 在 AgentControl 语境中创建子代理。 |
| `send` | 接口方法 | 在 AgentControl 语境中提交消息。 |
| `watch_mailbox` | 接口方法 | 在 AgentControl 语境中订阅新信件通知。 |
| `interrupt` | 接口方法 | 在 AgentControl 语境中请求中断目标代理的当前工作。 |
| `run_pre_tool_use_hooks` | 函数 | 在工具运行前执行配置好的检查流程。 |
| `run_post_tool_use_hooks` | 函数 | 在工具运行后处理检查或补充信息。 |
| `PreToolUseOutcome` | 结构体 | 保存执行前检查的结果。 |
| `record_additional_contexts` | 函数 | 把检查流程提供的附加资料写入上下文。 |
| `AgentsMdManager` | 结构体 | 整理用户、会话和项目规则，并管理其刷新。 |
| `refresh` | 方法 | 在 AgentsMdManager 语境中重新取得并校验规则快照。 |
| `ContextManager` | 结构体 | 维护当前模型可用的历史资料、顺序和用量状态。 |
| `ThreadStore` | 特征接口 | 规定会话存储应提供的保存、读取和恢复等操作。 |
| `LocalThreadStore` | 结构体 | 实现本地会话存储的对象。 |
| `RolloutRecorder` | 结构体 | 将会话条目排队写入本地过程记录。 |
| `ResponseItemEnvelope` | 结构体 | 给一条对话内容附加身份和框架元数据的包装记录。 |
| `for_prompt` | 方法 | ContextManager 将当前历史整理成适合发送给模型的内容。 |
| `normalize_history` | 方法 | ContextManager 整理调用与输出配对，并按模型能力处理媒体。 |
| `context_window_token_status` | 函数 | 计算当前上下文占用与压缩阈值状态。 |
| `run_auto_compact` | 函数 | 选择并组织适用的上下文整理流程。 |
| `start_new_context_window` | 方法 | Session 根据当前设置安装一个新的上下文窗口。 |
| `run_inline_remote_auto_compact_task` | 函数 | 取得并安装适用的远端压缩结果。 |
| `run_inline_auto_compact_task` | 函数 | 组织当前配置对应的内联上下文整理流程，具体实现见所属模块。 |
| `replace_compacted_history` | 方法 | Session 安装压缩后的替换历史。 |
| `load_rollout_items` | 关联函数 | RolloutRecorder 从保存的记录中载入会话条目。 |
| `phase1::run` | 模块函数 | 记忆写入第一阶段的入口，提取符合条件的会话信息。 |
| `phase2::run` | 模块函数 | 记忆写入第二阶段的入口，整合经验资料。 |
| `maybe_start` | 函数 | 在异步压缩模块中判断是否启动后台整理。 |
| `load_project_instructions` | 函数 | 按选定环境读取项目规则。 |
| `agents_md_paths` | 函数 | 查找从项目根到当前目录的规则文件路径。 |
| `get_total_token_usage` | 方法 | 根据已报告用量与新增材料估计当前占用。 |
| `Total` | 枚举成员 | 按整个活动上下文衡量自动压缩用量的模式。 |
| `BodyAfterPrefix` | 枚举成员 | 按固定前缀后新增内容衡量自动压缩用量的模式。 |
| `TruncationPolicy` | 枚举 | 规定超长内容按什么预算截取。 |
| `project_doc_max_bytes` | 配置字段 | 项目规则最多读取多少字节。 |
| `ThreadId` | 类型 | 标识一个持续对话的编号。 |
| `record_canonical_items` | 方法 | RolloutRecorder 将需要保存的条目加入写队列。 |
| `persist` | 方法 | RolloutRecorder 建立记录文件并写出已缓冲的内容。 |
| `flush` | 方法 | 名称随对象而定；存储中等待排队写入，终端中提交画面变化。 |
| `start_memories_startup_task` | 函数 | 检查条件并启动经验资料整理流程。 |
| `dispatch_cli` | 函数 | 读取命令行选项，选择终端、批处理或服务模式。 |
| `run_main` | 函数 | 各模块的运行入口，具体职责由前面的模块名确定。 |
| `start_app_server` | 函数 | TUI 选择并建立内嵌或其他后端服务连接。 |
| `InProcessAppServerClient` | 结构体 | 在同一进程中使用 app-server 能力的客户端。 |
| `InProcessAppServerClient::start` | 关联函数 | 创建并启动进程内服务客户端。 |
| `MessageProcessor` | 结构体 | 接收客户端请求并交给相应处理流程的对象。 |
| `TurnRequestProcessor` | 结构体 | 把回合请求转换为 Core 输入并提交的处理对象。 |
| `turn_start` | 方法 | 回合请求处理器接收并组织一次输入提交。 |
| `App` | 结构体 | TUI 的整体界面状态和事件协调对象。 |
| `ChatWidget` | 结构体 | 管理聊天内容、进度和相关交互的终端组件。 |
| `Tui` | 结构体 | 管理终端模式、事件和绘制的对象。 |
| `TuiEventStream` | 结构体 | 把终端输入和刷新等变化提供给事件循环。 |
| `ChatComposer` | 结构体 | 终端输入框的状态与编辑操作对象。 |
| `CustomTerminal` | 结构体的导入别名 | 代码将 custom_terminal::Terminal 取名为 CustomTerminal，负责画面缓冲与终端输出。 |
| `draw` | 方法 | 在 CustomTerminal 语境中绘制一帧终端画面。 |
| `AppServerTarget` | 枚举 | TUI 可以连接的服务目标分类。 |
| `FrameRequester` | 结构体 | 向刷新调度器提交绘制请求的对象。 |
| `FrameScheduler` | 结构体 | 合并绘制请求并安排刷新时机的对象。 |
| `StreamController` | 结构体 | 把陆续收到的文字整理成稳定内容与可变尾部。 |
| `StreamCore` | 结构体 | 流式文字的积累、排版和提交队列状态。 |
| `push` | 方法 | 在 StreamController 语境中接收一段新增文字。 |
| `on_agent_message_delta` | 方法 | ChatWidget 收到助手新增文字时的处理操作。 |
| `on_commit_tick` | 方法 | StreamController 按一次显示节拍提交已准备的内容。 |
| `finalize` | 方法 | 在流控制器中收尾当前文字流并保留原文。 |
| `send_request` | 方法 | 服务输出对象发起带编号的客户端请求，例如审批。 |
| `ApprovalOverlay` | 结构体 | 审批选项的终端显示和选择处理对象。 |
| `PendingAppServerRequests` | 结构体 | 保存尚在等待回答的客户端请求及回复句柄。 |
| `on_command_execution_request_approval_response` | 函数 | 把客户端的命令审批回复转换为 Core 决定。 |
| `CommandExecutionRequestApprovalParams` | 结构体 | 命令审批请求的数据，包含动作、目录和相关编号。 |
| `ReviewDecision` | 枚举 | 审批结果的分类，如通过、拒绝或取消。 |
| `AppServerClient` | 枚举 | 表示进程内、远端等服务客户端形态。 |
| `ConnectionRpcGate` | 结构体 | 控制一个连接是否接收新请求，并等待已开始的请求收尾。 |
| `EventProcessor` | 特征接口 | 规定 exec 如何处理事件和输出最终结果。 |
| `EventProcessorWithJsonOutput` | 结构体 | 把服务通知转换为 exec 的逐行 JSON 输出。 |
| `run_exec_session` | 函数 | 装配并运行一次 exec 会话。 |
| `finish_turn` | 函数 | 消费 exec 会话事件并完成收尾。 |
| `handle_server_request` | 函数 | exec 处理服务端发来的审批等交互请求。 |
| `dispatch_initialized_client_request` | 方法 | MessageProcessor 校验连接能力后分发请求。 |
| `bespoke_event_handling` | Rust 模块 | 保存核心事件转换为服务通知和请求的相关函数。 |
| `chatwidget::protocol` | Rust 模块 | 保存服务通知到聊天组件状态的转换代码。 |
| `Codex` | Python 类 | Python 高层入口，负责建立客户端并提供会话操作。 |
| `CodexClient` | Python 类 | 维护 app-server 子进程和请求响应的低层客户端。 |
| `AsyncCodexClient` | Python 类 | 将同步客户端操作放入工作线程的异步包装。 |
| `CodexClient.start` | Python 方法 | 启动 app-server 标准输入输出连接及读取线程。 |
| `CodexExec` | TypeScript 类 | 启动 Codex 命令行子进程并读取输出的 SDK 实现。 |
| `CodexExec::run` | TypeScript 方法 | 组装 exec 命令并逐行读取执行事件，图中双冒号仅表示所属类。 |
| `Thread::runStreamed` | TypeScript 方法 | Thread 类以事件流形式提供一次任务的执行过程。 |
| `runStreamedInternal` | TypeScript 方法 | Thread 类内部解析 exec 输出事件并记录线程编号。 |
| `_request_raw` | Python 方法 | CodexClient 发出带编号的请求并等待对应响应。 |
| `_reader_loop` | Python 方法 | CodexClient 持续读取服务消息并按种类分发。 |
| `_handle_server_request` | Python 方法 | CodexClient 将服务端请求交给宿主处理器。 |
| `MessageRouter` | Python 类 | 把收到的响应和通知分给正在等待它们的操作。 |
| `MessageRouter.route_response` | Python 方法 | 按请求编号唤醒等待响应的操作。 |
| `MessageRouter.route_notification` | Python 方法 | 将进度通知交给对应回合或其他订阅者。 |
| `_collect_turn_result` | Python 函数 | 收集回合事件，整理最终文字、条目与用量。 |
| `initialized` | 协议通知名 | 客户端发送的连接初始化完成通知。 |
| `TurnInput` | 枚举 | 提交给核心的输入分类，可以携带用户内容或其他输入条目。 |
| `Started` | 枚举成员 | TurnInputSubmission 中表示已启动新回合的结果。 |
| `Steered` | 枚举成员 | TurnInputSubmission 中表示输入已追加到运行中回合的结果。 |
| `NotSubmitted` | 枚举成员 | TurnInputSubmission 中表示输入未提交的结果。 |
| `load_config_layers_state` | 函数 | 读取并整理多个来源的配置。 |
| `ConfigRequirements` | 结构体 | 保存配置必须满足的管理约束。 |
| `create_model_provider` | 函数 | 按配置创建模型服务适配对象。 |
| `resolve_request_auth` | 函数 | 为当前服务目标选择并取得请求身份。 |
| `ModelsManager` | 特征接口 | 规定模型目录与能力查询应提供的操作，具体对象实现这些操作。 |
| `ResolvedStepSettings` | 结构体 | 保存本次模型请求最终采用的设置。 |
| `build_tool_router` | 函数 | 将内置、外部和扩展工具组织为当前可用工具计划。 |
| `PROJECT_LOCAL_CONFIG_DENYLIST` | 常量 | 项目本地配置禁止覆盖的敏感设置名称清单。 |
| `UnboundedConnectionRetries` | 枚举成员 | Feature 中控制特定连接重试行为的功能开关。 |
| `TokenBudget` | 功能模式 | 按配置控制材料预算及上下文窗口切换。 |
| `Arc` | 共享指针类型 | 让程序中的多个位置共同使用同一份数据。 |
| `Mutex` | 互斥锁类型 | 保护需要修改的数据，同一时刻让一个持有者操作。 |
| `CancellationToken` | 结构体 | 用于向正在等待或执行的工作发送停止信号。 |
| `Vec` | 容器类型 | 按顺序保存一组同类型数据。 |
| `Option` | 枚举 | 表示一个值可能存在，用 Some 或 None 区分。 |
| `Drop` | 特征接口 | 规定对象释放时需要执行的收尾操作。 |
| `fs_accessor` | 方法 | StepContext 根据所属回合的有效授权，取得当前环境的文件访问能力。 |
| `exec` | 命令行子命令 | codex exec 接收任务、运行并输出结果，适合脚本和批处理。 |
| `process_responses_event` | 函数 | 将服务端的一条响应事件解析为框架内部能处理的数据。 |
| `process_sse` | 函数 | 持续读取 HTTP 事件流，并转换为模型响应事件。 |
| `uses_executor_managed_process_sandbox` | 接口方法 | 说明进程隔离是否由选定执行器负责落实。 |
| `spec_plan` | Rust 模块 | 保存组合内置、外部和扩展工具计划的代码。 |
| `Initialized` | 枚举成员 | ClientNotification 中表示客户端初始化完成的通知。 |
| `request` | 参数或变量名 | 保存一份请求数据，具体字段由当前函数的参数类型或赋值决定。 |
| `TurnInputRequest` | 结构体 | 将用户输入及提交选项组织为一次回合输入请求。 |
| `TurnInputSubmission` | 枚举 | 输入提交的结果分类，例如启动、追加或未提交。 |
| `StartOrSteer` | 枚举成员 | TurnInputMode 中表示空闲则启动、运行中则追加的提交模式。 |
| `CodexResult` | 类型别名 | 在当前文件中给核心 Result 结果类型使用的名称，包含成功结果或错误。 |
| `remote::run` | 模块函数 | exec 的远端运行入口，连接配置的后台服务执行任务。 |
| `run` | 函数或方法名 | 常用的运行入口名。前面的类型或模块名决定它属于谁，以及它具体运行什么。 |