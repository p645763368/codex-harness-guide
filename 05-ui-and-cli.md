# 第 5 课｜你怎样看进度和作出决定？

> 本课从屏幕上的变化往后看：输入去了哪里，文字从哪里来，确认又怎样送回去。

## 1. 用户最先看到的是界面

你输入整理要求，看到四个文件的分类方案，再回复“确认”。

在终端中，这个聊天界面叫 **TUI**，中文是“终端文字界面”。它显示输入框、消息、工具进度和需要处理的选项。

TUI 把你的输入提交给后台，也把后台事件转成可阅读的画面。

## 2. 一条要求怎样来回走？

```mermaid
sequenceDiagram
  participant U as 你
  participant I as 终端界面
  participant H as 后台运行框架
  U->>I: 输入整理要求
  I->>H: 提交输入
  H-->>I: 返回文件清单和方案
  I-->>U: 显示方案
  U->>I: 确认
  I->>H: 提交确认消息
  H-->>I: 返回移动进度与最终结果
  I-->>U: 显示完成情况
```

**事件**就是程序发出的运行通知，例如“工具开始”“收到一段文字”“回合结束”。界面根据这些通知更新显示。

## 3. 为什么文字会一段一段出现？

模型服务持续返回文字片段，后台把这些变化交给界面。界面再安排排版和刷新。

例如分类方案用表格显示，新的一行可能让某列变宽。程序会暂时保留仍在变化的末尾内容，稳定后再放进历史画面。

因此有两个节奏：资料到达的节奏，以及屏幕更新的节奏。

## 4. 源码里怎样安排刷新？

先认识 `FrameRequester`：它是一个结构体，作用是申请界面刷新。

它有一个 `schedule_frame` 方法，源码如下：

```rust
pub fn schedule_frame(&self) {                       // 定义申请刷新的方法，操作当前对象
    let _ = self.frame_schedule_tx.send(Instant::now()); // 把“现在需要刷新”发给调度器
}
```

frame_schedule_tx 是发送请求的字段，Instant::now() 取得当前时刻。调度器收到请求后，再组织绘制。[源码位置](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/tui/frame_requester.rs)

与文字显示有关的另一个结构体是 `StreamController`。它接收文字增量，并管理哪些内容已经稳定、哪些还在变化。

## 5. 方案确认和权限审批各怎样处理？

本例里，用户主动要求“先确认方案”。模型可以在普通聊天中展示方案，你回复后继续工作。

某次工具操作还可能按系统策略需要权限审批。此时后台发送一个带编号的审批请求，界面展示动作、位置和可选决定。

你作出选择后，回复要回到原请求。**请求编号**帮助程序确认：这个决定对应的是哪次操作。

## 6. 审批面板在代码里是什么？

`ApprovalOverlay` 是结构体，负责审批选项的显示和选择处理。

`PendingAppServerRequests` 也是结构体，保存等待回复的请求及对应连接信息。

它们配合完成这个过程：

**保存待回答请求 → 显示选项 → 收集用户选择 → 回复原请求 → 后台继续处理。**

权限是否允许执行，还由后台策略和执行环境共同决定。[界面实现](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/bottom_pane/approval_overlay.rs) · [请求保存](https://github.com/openai/codex/blob/3dbc6f86570ec10aaf1df2b1011912d47274622b/codex-rs/tui/src/app/app_server_requests.rs)

## 7. 轮到你判断

**用户点击某次操作的“允许”后，界面应把决定交给谁？**

<details>
<summary>看答案与理由</summary>

交给发起这次审批的原请求。程序依靠请求编号和原连接信息准确匹配，再由后台处理后续执行。

</details>

本课带走一句话：**界面把用户要求送进去，把工作进度和问题带回来。**

## 选读｜终端怎样绘制

<details>
<summary>展开输入框、流式排版、画面差分和审批转换</summary>

[源码参考：终端界面](reference/05-ui-and-cli.md)

参考篇解释 TUI 如何连接后台、如何管理输入状态，以及画面缓冲与文字流怎样更新。

</details>

下一课：[其他软件怎样使用这套能力？](06-headless-and-ide-server.md)
