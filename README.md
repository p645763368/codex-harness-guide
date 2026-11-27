# 从零读懂 Codex Harness

用“整理下载文件夹”这一个日常任务，学习 Codex 怎样接收要求、调用模型、执行工具、保存进度，并与用户和其他程序配合。

## 开始阅读

- **网页课堂：** [打开在线阅读首页](https://p645763368.github.io/codex-harness-guide/)
- **GitHub 内阅读：** [第 0 课：先看懂整个过程](00-overview.md)
- **离线阅读：** 下载整个仓库后，用浏览器打开 `index.html`。图表与术语解释资源随仓库提供。

## 七课路线

| 课次 | 本课解决的问题 |
|---|---|
| [第 0 课](00-overview.md) | 一句“帮我整理文件”，怎样变成实际工作？ |
| [第 1 课](01-agent-loop.md) | 文件清单返回以后，谁安排下一步？ |
| [第 2 课](02-tools-and-sandbox.md) | 文件究竟是谁移动的？ |
| [第 3 课](03-mcp-and-extensions.md) | 文件放在网盘时，怎样接上工具？ |
| [第 4 课](04-context-and-memory.md) | 做到一半时，程序怎样记住进展？ |
| [第 5 课](05-ui-and-cli.md) | 用户怎样看进度、确认方案和作出决定？ |
| [第 6 课](06-headless-and-ide-server.md) | 其他软件怎样使用这套能力？ |

每课按具体场景、逐步解释、必要术语、短代码和小练习展开。练习答案可以展开查看。完整实现分析放在 [reference](reference/) 目录；遇到生词可查看 [术语速查](glossary.md)。

## 资料依据

- 源码：[openai/codex](https://github.com/openai/codex)
- 固定快照：[3dbc6f86570ec10aaf1df2b1011912d47274622b](https://github.com/openai/codex/tree/3dbc6f86570ec10aaf1df2b1011912d47274622b)
- 课堂版整理日期：2026-11-27
- 分析范围：公开仓库中的运行框架、CLI/TUI、exec、SDK、app-server 和相关机制。
- 分析方式：静态源码阅读及文档渲染检查。文件整理场景是教学示例；具体运行行为需要结合相应软件版本、配置和环境验证。

本仓库是一份学习导读。文中的源码链接固定到对应快照，便于对照阅读。

## 文件结构

- `00-*.md` 至 `06-*.md`：七课正文。
- 同名 `.html`：离线网页。
- `reference/`：选读源码参考。
- `assets/`：图表、样式和术语解释脚本。
- `qa/`：文档检查与源码核对记录。
- `repository-*.txt/json`：所分析源码快照的目录清单。
- `symbols.tsv`、`concepts.tsv`：代码名称和概念说明。

## 重新生成页面

使用 Node.js 22.12 或更高版本：

```sh
npm ci
npm run build
npm run check
```

HTML 使用随仓库提供的 Mermaid 渲染 Markdown 中的图。独立放大的 SVG 已随发布版本提供；修改图源后，应同步更新对应 SVG。

## 来源与许可信息

源码节选保留 OpenAI Codex 的来源链接及 Apache-2.0 许可信息。页面使用 Mermaid 绘图，相关许可和依赖声明见 [第三方说明](THIRD_PARTY_NOTICES.md) 与 [LICENSES](LICENSES/)。
