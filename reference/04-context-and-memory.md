# 04 · 上下文与记忆：保持任务连贯

> 基于 `3dbc6f8657`。本章分别介绍当前上下文、会话档案、长期记忆、项目规则和请求缓存。

[回看 Harness 总纲](../00-overview.md)

## 1. 同一个任务：记住文件清单、确认方案和已完成操作

整理下载文件夹时会逐步积累资料：最初的四个文件、分类方案、用户确认、每次移动结果，以及最后读回的清单。

假设照片已移动，电子发票遇到同名冲突，歌曲尚待处理。下一次请求需要知道三者各自的状态，也要记住“安装包保留原位”。资料管理把这些事实按来源与顺序组织起来。

## 2. 为什么需要上下文与历史管理：既能接着做，也能回头查

一个任务会生成很多消息和输出。模型每次请求有容量范围，工具输出也可能很长。框架需要选择与整理当前材料，同时把过程保存下来供恢复和查阅。

本例很短，通常只需正常记录输入和输出。较长任务才会按阈值采用截断、摘要或窗口重建。经验记忆则在相应配置和条件下，整理可供其他会话参考的信息。

如果任务目录提供 AGENTS.md，它可以说明文件操作约定；用户本次的确认则规定具体分类安排。框架保留相关说明和执行反馈，供后续请求使用。

## 3. 怎样与其他部分配合：保存事实，并向下一次请求提供材料

| 资料管理收到什么 | 它做什么 | 它提供什么 |
|---|---|---|
| 用户要求、初始清单与确认方案 | 保留内容、来源和顺序 | 当前请求需要的任务材料 |
| 移动结果与最终清单 | 配对工具调用与输出，更新状态 | 后续判断所需的反馈 |
| 容量与会话配置 | 按条件整理或保存资料 | 合适大小的请求输入、可恢复历史 |
| 恢复请求 | 载入记录并重建会话 | 可以继续处理的任务状态 |

01 章读取这些材料并请求模型；02、03 章持续提供本地或外部工具结果；05、06 章展示历史和恢复入口。

看下面的图时，可以把每次请求理解成“取出当前需要的一份资料”。再沿源码区分当前上下文、持久化历史和经验记忆各自怎样维护。

## 4. 数据流转图：资料如何上桌、归档和整理

```mermaid
flowchart TD
  A["载入项目规则：AgentsMdManager〔结构体〕::refresh〔方法〕"] --> D["组装当前资料：ContextManager〔结构体〕"]
  B["接收对话和工具输出：record_conversation_items〔方法〕"] --> D
  C["注入选定经验：Memories 扩展"] --> D
  B --> P["保存会话条目：ThreadStore〔特征接口〕 / RolloutRecorder〔结构体〕"]
  D --> E["规范化请求历史：for_prompt〔方法〕 / normalize_history〔方法〕"]
  E --> F["计算容量状态：context_window_token_status〔函数〕"]
  F --> G{"达到压缩条件：run_auto_compact〔函数〕"}
  G -->|否| H["交给模型：build_prompt〔函数〕"]
  G -->|TokenBudget 模式| I["建立新窗口：start_new_context_window〔方法〕"]
  G -->|支持远端压缩| J["取得压缩结果：run_inline_remote_auto_compact_task〔函数〕"]
  G -->|其他摘要路径| K["请求摘要：run_inline_auto_compact_task〔函数〕"]
  I --> D
  J --> R["安装替换历史：replace_compacted_history〔方法〕"]
  K --> R
  R --> D
  P --> S["恢复历史：load_rollout_items〔关联函数〕 / ThreadStore〔特征接口〕"]
  S --> D
  P -. "符合条件的独立整理任务" .-> M["提取与整合经验：phase1::run〔模块函数〕 / phase2::run〔模块函数〕"]
  M --> C
```

### 本章名称说明

| 名称 | 它是什么 | 用日常话说明 |
|---|---|---|
| `Token` | 模型计量单位 | 模型处理内容时使用的片段单位，用量受文字分词和媒体处理方式影响。 |
| `上下文` | 任务资料 | 当前请求交给模型的历史、规则、工具结果等材料。 |
| `上下文窗口` | 容量概念 | 模型一次请求可处理的材料范围。 |
| `快照` | 数据版本 | 在某个时刻保存的一份设置或状态，供后续操作沿用。 |
| `元数据` | 附加说明数据 | 描述一项内容的来源、身份或状态，帮助程序管理这项内容。 |
| `ContextManager` | 结构体 | 维护当前模型可用的历史资料、顺序和用量状态。 |
| `ResponseItemEnvelope` | 结构体 | 给一条对话内容附加身份和框架元数据的包装记录。 |
| `ThreadStore` | 特征接口 | 规定会话存储应提供的保存、读取和恢复等操作。 |
| `RolloutRecorder` | 结构体 | 将会话条目排队写入本地过程记录。 |
| `TruncationPolicy` | 枚举 | 规定超长内容按什么预算截取。 |
| `project_doc_max_bytes` | 配置字段 | 项目规则最多读取多少字节。 |
| `AGENTS.md` | 项目说明文件 | 保存项目工作规则和约束，程序按目录与预算加载。 |


持久化和经验整理按会话类型、功能开关、存储后端及记忆配置启用。

## 5. 关键文件与数据结构

**带着任务读源码：** 找到保存初始清单、用户确认、移动结果和检查反馈的条目，再追踪这些条目怎样进入下一次 Prompt。持久化接口则负责保存和恢复过程。

| 文件（相对 `codex-rs/`） | 主要入口 | 负责的资料 |
|---|---|---|
| [core/src/context_manager/history.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/context_manager/history.rs#L105) | `ContextManager` | 有序条目、用量边界、保留上下文和历史版本 |
| `core/src/context_manager/normalize.rs` | 调用与输出配对、模态规范化 | 让历史符合下一次请求的约束 |
| [core/src/session/context_window.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/context_window.rs) | `context_window_token_status`（函数：计算当前上下文占用与压缩阈值状态） | 判断容量与压缩阈值 |
| `core/src/compact.rs`、`compact_remote_v2.rs`、`compact_token_budget.rs` | 不同压缩实现 | 摘要、远端压缩或新窗口重建 |
| `core/src/session/async_compaction.rs` | `maybe_start`（函数：在异步压缩模块中判断是否启动后台整理） | 在适用配置下提前准备压缩候选结果 |
| [core/src/agents_md.rs](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/agents_md.rs) | `load_project_instructions`（函数：按选定环境读取项目规则）、`agents_md_paths`（函数：查找从项目根到当前目录的规则文件路径） | 从项目路径加载规则 |
| `core/src/agents_md_manager.rs` | `AgentsMdManager::refresh`（方法：在 AgentsMdManager 语境中重新取得并校验规则快照） | 合并宿主用户说明、会话说明和项目快照 |
| `thread-store/`、`rollout/`、`state/` | `ThreadStore`、`RolloutRecorder` | 历史存储接口、本地日志与数据库状态 |
| `memories/read/`、`memories/write/`、`ext/memories/` | 读取、整理和扩展接入 | 跨会话经验资料 |

### 历史条目包含内容、身份与元数据

`ResponseItem`（枚举：对话内容的分类，可以装消息、工具调用、工具输出等条目） 可以是用户/助手消息、函数调用、工具输出等；`ResponseItemEnvelope` 再附带框架元数据。`ContextManager` 保存有序序列、采样边界和历史版本。这样程序能区别“以前已经交给模型的资料”和“上次用量报告以后新加入的输出”，也能在压缩、回滚、恢复时维护身份与顺序。

`for_prompt()`（方法：ContextManager 将当前历史整理成适合发送给模型的内容） 规范化历史与媒体后，生成适合当前模型的输入。磁盘记录保留过程，内存历史维护当前状态，请求 input 则是本次发送的材料。

## 6. Token 预算：先区分四把尺子

**对应本例：** 四个文件的资料很少。若文件夹包含很多文件，目录清单和操作日志就会增多。容量管理帮助框架选择当前需要的内容，并整理较早的过程。

| 尺子 | 测什么 | 使用范围 |
|---|---|---|
| 模型上下文容量 | 单次请求能携带的活动内容规模 | 约束当前请求，历史资料按需选择与整理 |
| 自动压缩阈值 | 什么时候该整理资料 | 控制整理时机，并为后续请求留出空间 |
| 单个工具输出截断预算 | 一次结果允许放入多少文本等内容 | 控制返回材料长度，工具执行状态另行记录 |
| 工作/会话预算 | 是否还能继续消耗资源 | 控制任务累计资源消耗与继续执行的条件 |

`get_total_token_usage()`（方法：根据已报告用量与新增材料估计当前占用） 结合上次服务端用量、之后未报告条目的估计，以及特定 reasoning 计数情况计算活动占用。`context_window_token_status` 还区分：

- `Total`（枚举成员：按整个活动上下文衡量自动压缩用量的模式）：按活动上下文总量衡量自动压缩。
- `BodyAfterPrefix`（枚举成员：按固定前缀后新增内容衡量自动压缩用量的模式）：计算固定前缀之后增加的量。
- 模型完整上下文上限：独立于以上范围，仍是约束。
- fallback buffer：只有配置适用时才预留对应缓冲。

自动压缩阈值由配置、模型能力和功能开关共同计算。阅读或调试时，应结合当前分支和实际配置确定数值。

## 7. 材料整理的几种方式：截断、摘要与窗口重建

### 7.1 截断：限制材料长度

记录条目时可应用 `TruncationPolicy`，工具输出也可设置长度预算。截断限制进入上下文的材料规模；摘要通过总结保留主要信息。需要被截去的细节时，可以按文件、范围或搜索重新获取。

`normalize_history()`（方法：ContextManager 整理调用与输出配对，并按模型能力处理媒体） 维护调用与输出的对应关系，补齐需要的输出并清理孤立输出；具名外部工具事件有相应规则。它还按模型输入能力处理图片和音频，使后续请求中的条目保持连贯。

### 7.2 摘要路径：用更短资料接替旧资料

`run_auto_compact()`（函数：选择并组织适用的上下文整理流程） 按配置和 provider 能力选择路径。`compact.rs` 的内联摘要路径组织总结请求并重建历史；这里的 local 指客户端编排方式，模型执行位置由所用 provider 决定。

`compact_remote_v2.rs` 处理远端压缩响应、保留条目和替换历史。协议支持专门的压缩内容与元数据。重建过程中，框架重新注入适用的初始上下文和 world state。 [分流代码](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/session/turn.rs#L1732)

### 7.3 TokenBudget 路径：直接建立新窗口

开启 TokenBudget 后，`compact_token_budget.rs` 通过 `start_new_context_window()`（方法：Session 根据当前设置安装一个新的上下文窗口） 安装新窗口，保留压缩生命周期事件及前后钩子。这条路径直接完成窗口重建。

### 7.4 异步压缩：提前整理一份候选资料

`async_compaction.rs::maybe_start()` 在满足模型、功能开关、阈值等条件时提前准备候选结果；它记录历史版本、模型标识、兼容哈希和认证主体等信息。后续采用前需要处理候选是否仍适用的问题。

这相当于后台提前整理当前诊断材料；若其间又收到新的工具结果，采用候选时还要核对历史版本和适用条件。即使候选被丢弃，已经完成的请求用量仍须记账；代码专门注明了这一点。

## 8. AGENTS.md：工作规范怎样被找到

**对应本例：** 目录说明可以约定文件处理方式，用户确认则明确这次分类目标。加载和记录时保留来源，使后续请求知道每条要求来自哪里。

这个提交的项目规则发现过程可以按源码逐步走：

1. 根据选定环境的 cwd 向上寻找项目根标记；默认标记是 `.git`，配置可以改变。找不到标记时仅考虑当前目录；空标记列表关闭父级遍历。
2. 从项目根到 cwd 按顺序检查各层目录，项目根构成向上查找的边界。
3. 每层按 `AGENTS.override.md`、`AGENTS.md`、fallback 文件名的顺序查找，并采用第一个存在的文件。
4. 按顺序读取内容，受 `project_doc_max_bytes` 字节预算限制；不可信项目或预算为零会跳过该项目加载路径。
5. `AgentsMdManager`（结构体：整理用户、会话和项目规则，并管理其刷新） 再协调用户/线程 provider 与项目快照，序列化刷新，形成供 StepContext 使用的稳定版本。

例如 cwd 为 `repo/a/b`，发现函数检查根、a、b 这条路径上的规则。需要处理其他子树时，代理应继续查找对应局部说明。

fallback 配置接受符合执行器路径约定的文件名，并过滤路径分隔符等内容，将探测限定在预期目录与候选文件内。 [候选选择](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/core/src/agents_md.rs#L280)

## 9. 精简代码：历史为什么要整理，规则为什么有上限

### 9.1 请求前维护调用与输出的关系

源码节选：`context_manager/history.rs::normalize_history()`。

```rust
let items = Arc::make_mut(&mut self.items);                // 取得可以安全修改的历史集合
normalize::ensure_call_outputs_present(items, self.restored_through_sequence); // 为调用维护对应输出
normalize::remove_orphan_outputs(items);                   // 清理缺少对应调用的孤立输出
normalize::strip_images_when_unsupported(input_modalities, items); // 按模型图片输入能力处理历史
normalize::strip_audio_when_unsupported(input_modalities, items);  // 音频也按输入能力处理
```

### 9.2 超出项目说明预算时截断并警告

源码节选：`agents_md.rs::read_agents_md()`，省略警告文本。

```rust
let size = data.len();                  // 按字节计算当前文件大小
if size > remaining {                  // 当前文件比剩余说明预算更大
    data.truncate(remaining);          // 只保留预算内的内容
    // 省略：向用户/日志记录截断警告
}
let text = String::from_utf8_lossy(&data).to_string(); // 将读取到的字节转换为文本
```

`project_doc_max_bytes` 限定加载项目说明的字节数；模型上下文预算控制请求容量。编写 AGENTS.md 时，应让重要规则在说明预算内完整保留。

### 9.3 安装新的上下文窗口

源码节选：`compact_token_budget.rs::run_compact_task_inner()`。

```rust
sess.start_new_context_window(step_context, world_state, &trace) // 用当前步骤与世界状态建立新窗口
    .await;                                                     // 等待窗口安装完成
```

## 10. 持久化：保存历史并恢复会话

**对应本例：** 恢复会话时，历史可以说明照片已经移动、发票曾遇到冲突，以及用户选择了怎样处理。继续前还应读取当前目录，确认真实文件位置。

`ThreadStore` 提供存储中立接口，调用方通过 `ThreadId`（类型：标识一个持续对话的编号） 定位会话。`LocalThreadStore`（结构体：实现本地会话存储的对象） 实现本地存储，`RolloutRecorder` 保存 JSONL 条目，并与数据库和索引协作。本版本还支持压缩、历史版本、分叉及分页读取。 [存储接口](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/thread-store/src/lib.rs)

`record_canonical_items()`（方法：RolloutRecorder 将需要保存的条目加入写队列） 将条目放入写队列，`persist()`（方法：RolloutRecorder 建立记录文件并写出已缓冲的内容） 建立日志文件并写出缓冲，`flush()`（方法：名称随对象而定；存储中等待排队写入，终端中提交画面变化） 等待排队写入完成。界面事件和写入结果各自表示对应阶段的进展。 [写入接口](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/rollout/src/recorder.rs#L1104)

恢复操作加载历史并重建会话状态；分叉建立新的对话分支。文件复制、撤销和 Git checkout 通过相应文件或版本控制操作完成。

## 11. 长期记忆：有筛选、有整理，也有启用条件

**对应本例：** 用户长期采用的分类偏好可在适用条件下整理为经验。具体文件的位置属于当次状态，后续整理时应重新查看目录。

`start_memories_startup_task()`（函数：检查条件并启动经验资料整理流程） 检查会话类型、MemoryTool 开关、存储与限额。符合条件时，Phase 1 提取会话信息，Phase 2 整合记忆工作区。记忆版本和双写行为由配置选择。

`phase1.rs` 有任务领取、租约、并发和结果校验；`phase2.rs` 有工作区输入同步、整合任务及结果状态。`memories/read/` 提供读取路径的辅助能力、引用解析与使用统计，`ext/memories/` 负责把记忆能力接入核心扩展系统。[启动实现](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/memories/write/src/start.rs#L23)

经验总结记录的是先前状态及其条件。实际操作前，应核对当前文件、软件和任务状态。记忆更新通过修改经验资料影响后续请求；模型权重更新属于训练流程。

## 12. 自测与追源码路线

**想一想：** 磁盘保存的聊天记录经过选择、截断或压缩后，形成当前模型请求中的材料。回看日志和检查请求输入可以帮助定位某段信息的去向。

**想一想：** 项目规则只加载了一部分时，可以依次检查项目信任、目录路径、候选文件优先级和字节预算，再追踪请求中的上下文。

请求缓存优化计算复用；长期记忆负责筛选并注入经验资料。两者分别服务于请求效率和跨会话信息使用。

测试阅读入口包括项目规则、压缩安装、rollout 写入及记忆启动测试。本章采用静态源码核对，个人记忆的生成和修改由独立工作流处理。



## 本章交接：带着这份结果继续读

当前请求拿到了有关清单、用户决定和执行状态，历史也保留了过程。下一章从用户视角观察整理进度、方案确认和追加要求怎样显示与提交。

下一篇：[05 · 终端交互：让用户参与任务](../05-ui-and-cli.md)。
