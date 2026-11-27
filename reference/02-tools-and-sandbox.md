# 02 · 工具与权限：把动作落实到环境

> 基于 `3dbc6f8657`。上一章讲“决定做什么”，本章讲“谁真正做、在哪里做、允许做到什么程度”。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：按确认方案创建目录并移动文件

用户已确认：旅行照片.jpg 放入“照片”，电子发票.pdf 放入“文档”，喜欢的歌.mp3 放入“音乐”，软件安装包.exe 保留原位。主循环把对应的操作请求交给工具。

工具需要准确的原位置、目标位置和当前权限。完成后再列出目录，确认三个文件到达分类目录、安装包仍在原位，四个原文件都能找到。

## 2. 为什么需要工具与权限协调：让每个动作有落点、有结果

文件操作需要明确路径和修改内容，命令执行需要工作目录、进程和输出通道。工具实现负责这些实际操作。

权限流程同时确认“这次可以改哪里、运行什么”。如果当前策略允许该目录中的修改，工具按策略继续；如果需要批准，执行流程发起审批；如果策略禁止，就返回相应结果。用户或程序的审批回复由 05、06 章描述的交互入口传回。

实际执行也可能失败：文件内容已经变了、补丁上下文匹配不上，或者某个文件成功修改后另一个文件写入失败。这时工具需要交回真实变化，帮助主循环决定重新读取、修正或停止。

## 3. 怎样与其他部分配合：执行请求进入，结果和变化出来

| 工具执行层收到什么 | 它做什么 | 它交回什么 |
|---|---|---|
| 创建分类目录并移动文件 | 解析参数、选择环境、检查权限、执行操作 | 成功信息、冲突或其他错误，以及实际位置变化 |
| 再次列出目录并核对文件 | 读取当前目录和文件信息 | 文件位置、数量和内容核查所需的信息 |
| 策略和审批决定 | 按许可范围组织执行 | 执行结果或拒绝原因 |

01 章根据工具结果决定继续或收尾；04 章保存方案与执行记录；05 章向用户显示移动进度。03 章介绍在网盘等外部位置执行同类任务时的接入方式。

这一章重点观察两份材料：**操作前的请求**和**操作后的实际结果**。下面先看执行路径，再定位对应工具和文件修改代码。

## 4. 数据流转图：一张调用请求的旅程

```mermaid
flowchart TD
  A["读出工具指令：ToolRouter〔结构体〕::build_tool_call〔方法〕"] --> B["检查并行与准入：ToolCallRuntime〔结构体〕"]
  B --> C["查找执行器：ToolRegistry〔结构体〕::dispatch_any_with_state〔方法〕"]
  C --> D["处理生命周期与钩子：ToolRegistry〔结构体〕"]
  D --> E{"执行哪类动作：handler〔代码职责〕"}
  E -->|命令| F["管理命令会话：exec_command〔工具名及方法名〕"]
  E -->|补丁| G["解析和准备修改：prepare_patch_request〔函数〕"]
  F --> H["评估审批及沙箱：ToolOrchestrator::run〔方法〕"]
  G --> H
  H --> I{"审批要求：ExecApprovalRequirement〔枚举〕"}
  I -->|Forbidden| X["返回拒绝：ToolError::Rejected〔枚举成员〕"]
  I -->|需要审批| J["等待决定：Session〔结构体〕::request_approval〔方法〕"]
  J -->|通过| K["选择并转换启动参数：SandboxManager〔结构体〕"]
  J -->|拒绝或取消| X
  I -->|策略允许| K
  K --> L["在选定环境执行：ToolRuntime::run〔接口方法〕"]
  L --> M["收集输出和变更：ToolEmitter〔枚举〕 / AppliedPatchDelta〔结构体〕"]
  M --> N["返还模型与界面：工具结果 / 事件"]
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `handler` | 代码职责 | 接收某一类请求并组织处理的代码，通常称处理器。 |
| `runtime` | 代码职责 | 管理实际执行及其状态的运行部分，具体范围由所属模块确定。 |
| `executor` | 代码职责 | 执行动作的实现或环境，例如运行命令、读写文件。 |
| `沙箱` | 受限执行环境 | 用操作系统或执行后端限制进程可访问的文件、网络等资源。 |
| `Patch` | 修改指令 | 描述对文件新增、删除和替换哪些内容。 |
| `Diff` | 差异记录 | 显示文件或数据修改前后的变化。 |
| `PTY` | 终端机制 | 为进程提供模拟终端，让它按交互终端的方式运行。 |
| `ToolSpec` | 枚举 | 工具说明的分类，描述模型可以怎样调用一项能力。 |
| `ToolInvocation` | 结构体 | 进入执行器的调用数据，携带参数、会话、环境和调用编号。 |
| `ToolRegistry` | 结构体 | 工具登记表，将名称与具体执行实现对应起来。 |
| `ToolOrchestrator` | 结构体 | 适用工具的执行协调对象，安排审批、沙箱和重试。 |
| `ExecApprovalRequirement` | 枚举 | 审批要求的分类，如可按策略执行、需要审批或禁止。 |
| `AppliedPatchDelta` | 结构体 | 记录补丁实际造成的文件变化。 |
| `ExecutorFileSystem` | 特征接口 | 规定执行环境提供的读取、写入等文件操作。 |
| `ToolRuntime` | 特征接口 | 规定工具执行实现应提供哪些操作，例如运行和权限判断。 |


图中展示 shell 与 patch 的主要执行路径。MCP、客户端动态工具和托管搜索分别使用对应的执行机制，见 03。

## 5. 关键文件：从工具目录走到执行现场

**带着任务读源码：** 创建目录和移动文件由具备这些能力的执行工具处理，框架负责路由、权限和结果回传。若使用命令工具，就沿命令执行与进程管理路径追踪。本章也介绍文本补丁机制，用“整理说明.txt”的更新展示它如何工作。

| 相对 `codex-rs/` 的位置 | 核心内容 | 阅读目的 |
|---|---|---|
| [core/src/tools/router.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/router.rs) | `ToolRouter`（结构体：工具分发对象，保存当前可用说明，并把调用交给对应实现）、`ToolCall`（结构体：一张工具调用记录，包含工具名、调用编号和参数） | 将模型返回识别成函数、自由格式或工具搜索调用 |
| [core/src/tools/registry.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/registry.rs) | `RegisteredTool`（结构体：一项已登记工具的记录，包含执行实现、展示方式和审查设置）、`ToolRegistry` | 对应工具实现、可见性、审查与生命周期 |
| `core/src/tools/spec_plan.rs` | 最终工具计划 | 确定这次请求展示和执行的工具集合 |
| `core/src/tools/handlers/` | 命令、补丁、读取、搜索等入口 | 校验参数、选择环境、调用执行能力 |
| [core/src/unified_exec/process_manager.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/unified_exec/process_manager.rs#L524) | `exec_command`（工具名及方法名：作为工具时表示启动命令；对应进程管理器的方法负责创建与管理进程）、`write_stdin`（工具名及方法名：作为工具时向已有进程发送输入或读取新输出；实现位于进程管理器） | 管理持续运行的进程和输出 |
| [core/src/tools/orchestrator.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/orchestrator.rs#L125) | `ToolOrchestrator::run`（方法：按策略组织一次工具执行，并处理允许的恢复路径） | 统一协调适用工具的审批、隔离、重试 |
| `exec-server/`、`file-system/` | 执行器与文件系统抽象 | 在选定宿主环境中解析路径并落实操作 |
| `sandboxing/` 及平台包 | `SandboxManager`（结构体：根据权限和平台准备受限执行环境的对象）、启动器 | 把逻辑权限变成平台实际启动约束 |

`ToolSpec` 描述调用方法，`ToolInvocation` 携带调用 ID、参数、Session、StepContext 和环境；executor/runtime 完成实际执行。添加工具需要提供执行实现，并将其注册到适用的工具计划。

### 命令为什么有 `exec_command` 和 `write_stdin` 两步

前者启动进程并等待一段时间。进程若结束，可以直接返回退出码；若仍运行，则保留进程会话供后续查询。后者对已存在会话写入输入或收集新输出。PTY 可以理解成“给程序接上一个模拟终端”，有些交互程序需要它；普通管道则适合非交互输出。

`process_manager.rs` 提供输出收集、进程保存、状态刷新、淘汰和终止逻辑。等待期限到达时，工具可返回 session ID，供后续读取输出或继续交互。输出长度预算控制返回内容的规模，进程生命周期另行管理。

## 6. Patch 与 Diff：修改指令和变更记录

**对应本例：** 主线操作是移动文件。任务完成后，还可以按用户要求保存一份整理说明。下面用更新“整理说明.txt”演示文本 Patch：将原有的“等待确认”改成实际完成情况。

### 6.1 Patch 用上下文找到要改的地方

`parse_patch()`（函数：把补丁文字解析成新增、更新和删除等修改块） 把文本解析成 `Hunk`（枚举：补丁中的文件修改块分类），包括新增、删除和更新。更新可携带移动目的地和多个修改块。`file_update.rs` 与 `seek_sequence.rs` 根据旧行、上下文和匹配规则定位替换位置。

用于阅读语法的补丁示例：

```diff
*** Begin Patch
*** Update File: 整理说明.txt
@@
-状态：等待用户确认分类方案。
+状态：用户已确认，整理完成。
+照片：旅行照片.jpg
+文档：电子发票.pdf
+音乐：喜欢的歌.mp3
+保留原位：软件安装包.exe
*** End Patch
```

示例中的整理说明是一份额外的文本记录，内容应依据移动后的检查结果填写。四个原文件的完整性单独核对，新增说明计作本次生成的文件。

开始和结束标记规定边界，Update File 指定目标，减号行描述旧内容，加号行描述新内容，`@@` 分隔修改块。上下文匹配失败时，程序返回校验错误，供模型重新读取文件并调整补丁。执行结果与文件检查共同确认修改状态。

### 6.2 从 handler 到文件系统

`ApplyPatchHandler::handle_call()`（方法：具体 handler 接收一条工具调用的操作，所属对象由上下文确定） → `prepare_patch_request()`（函数：解析补丁并准备文件路径、执行环境和审批要求） → `execute_prepared_patch()`（函数：将准备好的补丁交给执行流程，再收集结果） → `ToolOrchestrator::run()` → `ApplyPatchRuntime`（结构体：实际执行补丁并保存已完成修改的运行对象）。准备阶段解析补丁、选择环境、汇总路径并计算写权限与审批要求；执行阶段通过 `ExecutorFileSystem` 和沙箱上下文访问文件。 [handler 源码](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/tools/handlers/apply_patch.rs#L309)

执行库路径是 `apply_patch_with_options()`（函数：读取补丁和选项，组织文件修改） → `apply_hunks_with_options()`（函数：按选项执行已解析的修改块） → `apply_hunks_to_files()`（函数：逐个把修改块落实到文件，累计实际变化）。它依次落实变更并累计 `AppliedPatchDelta`。[实际修改实现](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/apply-patch/src/lib.rs#L329)

### 6.3 多文件补丁的部分完成情况

源码专门提供 `ApplyPatchFailure { error, delta }`：发生失败时，已经产生的修改也可能要报告。写入失败甚至可能已截断文件，此时 `delta.exact` 可变为 false。`test_failed_move_returns_committed_destination_delta` 也覆盖了移动过程部分完成的情况。

补丁失败后应检查实际文件及返回的 delta，确认哪些修改已经完成，再决定恢复或继续操作。

### 6.4 Diff 是回合变更的显示材料

`TurnDiffTracker::track_delta()`（方法：TurnDiffTracker 接收一次实际文件变化记录） 收到实际变更，将同一路径的多次动作合并到回合累计状态；`get_unified_diff()`（方法：TurnDiffTracker 生成可阅读的统一差异文本） 生成统一差异文本。它带着环境 ID 区分不同执行环境的同名路径，还处理移动关系和渲染缓存。[差异跟踪](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/turn_diff_tracker.rs#L49)

`TurnDiffTracker`（结构体：汇总本回合文件变化并生成差异显示的对象） 汇总通过相应变更记录捕获的文件差异。Git 提交、任意 shell 命令的副作用和撤销操作各有自己的处理流程。这里的 Git 风格内容哈希用于标识内容。

## 7. 系统级隔离如何落实

**对应本例：** 用户指定的下载文件夹是操作范围。工具应在有效权限内创建分类目录、移动获准文件；目标位置冲突或访问失败会通过结果返回。

先认识 `SandboxManager`：它接收命令、工作目录、权限配置、可写根目录和网络要求，决定实际后端，再构造 `SandboxExecRequest`（结构体：准备启动进程时使用的命令、环境与权限数据）。路径可以先保留为 `PathUri`（类型：表示文件或目录位置，携带执行环境能识别的路径信息），到执行宿主边界才转换为本机路径。[管理器](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/sandboxing/src/manager.rs#L391)

| 平台/路径 | 大白话 | 本快照的源码依据 |
|---|---|---|
| Linux | 给进程一个受限文件视图，再限制系统调用 | `linux-sandbox/src/linux_run_main.rs` 组装 bubblewrap 路线，使用 `no_new_privs`（系统设置：Linux 用来限制进程通过后续执行取得新增特权的标志） 与 seccomp；另有显式 legacy Landlock 分支 |
| macOS | 用系统策略描述允许访问的资源 | `sandboxing/src/seatbelt.rs` 与 `.sbpl` 文件生成 Seatbelt 配置和启动参数 |
| Windows RestrictedToken | 给进程受限身份，并结合文件访问控制 | `windows-sandbox-rs/src/token.rs` 调用 `CreateRestrictedToken`（系统函数：Windows 创建受限访问令牌的操作），`process.rs` 使用 `CreateProcessAsUserW`（系统函数：Windows 按指定身份启动进程的操作）；ACL、身份、WFP 和服务模块处理配套能力 |
| Windows MXC | 一种由配置选择的隔离后端 | `sandboxing/src/windows_mxc.rs`、`mxc-sandbox/`；实际启用情况由后端选择决定 |
| 执行器管理隔离 | 控制端传权限，执行宿主落实限制 | `ToolOrchestrator` 区分 `uses_executor_managed_process_sandbox`，防止在错误机器上提前解释路径 |

`LinuxSeccomp`（枚举成员：标识 Linux 沙箱执行路线，具体流程还包括适用的文件系统隔离） 枚举对应的执行路径可同时包含系统调用限制与文件系统隔离。具体后端由配置和运行平台选择。本章据源码说明这些机制，实际隔离效果需在目标环境中测试。

`network-proxy/`、网络审批和平台网络机制共同约束域名与连接。文件访问与网络访问分别按各自权限检查。

## 8. 精简代码：两处重要的安全边界

### 8.1 按策略返回禁止结果

源码节选：`core/src/tools/orchestrator.rs` 的审批匹配分支。

```rust
ExecApprovalRequirement::Forbidden { reason } => { // 策略直接禁止这个动作
    return Err(ToolError::Rejected(reason.clone())); // 返回拒绝原因并结束这条执行路径
}
```

其他分支包括 `Skip`（枚举成员：ExecApprovalRequirement 中的一种审批路径，仍结合当前审查配置处理）、`NeedsApproval`（枚举成员：表示当前动作需要经过审批流程） 和 `NeedsHumanApproval`（枚举成员：表示当前动作需要人工审批）。严格自动审查模式下，`Skip` 分支也可能进入审查流程。最终决定由配置和审查结果共同确定。

### 8.2 失败时也保留实际发生的变更

源码节选：`core/src/tools/handlers/apply_patch.rs` 的 `execute_prepared_patch()`。

```rust
let (result, delta) = match result {                              // 同时整理操作结果和变更记录
    Ok(output) => (Ok(output.exec_output), Some(output.delta)),   // 成功时保留执行输出及修改明细
    Err(error) => (Err(error), Some(runtime.committed_delta().clone())), // 失败时仍取出已发生的修改
};
```

这段代码保留失败时已完成的变更，为核查文件状态提供依据。

### 8.3 沙箱拒绝后的条件判断与重试

教学伪代码，对应 `ToolOrchestrator::run()` 的首次执行之后分支：

```rust
if failure_is_not_sandbox_denial { return error; } // 普通执行故障直接返回对应错误
if !tool_allows_escalation { return error; }        // 工具拒绝提升权限时结束
if policy_disallows_retry { return error; }        // 策略禁止重试时结束
review_actual_retry_authority().await?;            // 按重试真正需要的权限审查
run_allowed_retry().await                          // 满足所有条件才走重试
```

代码分别处理网络拒绝、一次性人工审批、既有授权、严格自动审查及脱离沙箱的权限。Guardian 的结论对应当时审查的权限范围；扩大权限的重试需要按新范围重新判断。

## 9. 用问题定位故障层

**交回主循环的证据：** 每次移动的结果、完成后的文件清单，以及必要的内容核查信息。主线预期是照片、发票和歌曲各归一类，安装包保留原位。

| 现象 | 先查哪里 |
|---|---|
| 模型说要调用但找不到工具 | `spec_plan`、可见性和 `ToolRegistry` |
| 参数格式错误 | handler 参数解析、自由格式补丁解析 |
| 批准了却仍读写失败 | 实际执行环境、文件系统权限、平台沙箱 |
| 工具返回 session ID | 进程管理器；任务可能仍在运行 |
| 补丁报错却已有部分文件改变 | `ApplyPatchFailure.delta` 与实际文件 |
| 差异显示与 Git 状态不同 | 区分回合变更跟踪与 Git 工作区比较 |

**想一想：** 用户提出权限要求后，实际权限配置与审批流程决定进程能访问哪些资源。MCP 远端动作还受外部服务账户和服务端权限控制。



## 本章交接：带着这份结果继续读

本地创建目录、移动和读回检查已经有了执行路径。下一章保持同一整理目标，看看文件位于网盘等外部服务时，框架怎样取得并调用相关能力。

下一篇：[03 · 扩展接入：取得业务规则与外部能力](../03-mcp-and-extensions.md)。
