# 第三方来源说明

## OpenAI Codex

文档中的源码节选来自 [openai/codex](https://github.com/openai/codex)，引用固定在提交 `3dbc6f86570ec10aaf1df2b1011912d47274622b`。原项目采用 Apache License 2.0。

- [许可文本](LICENSES/Apache-2.0.txt)
- [原项目 NOTICE](LICENSES/OpenAI-Codex-NOTICE.txt)

## Mermaid

`assets/mermaid.min.js` 用于本地和在线图形渲染。Mermaid 采用 MIT 许可，见 [许可文本](LICENSES/Mermaid-MIT.txt)；来源：[mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)。

该文件末尾保留了打包依赖的声明，包括 DOMPurify、js-yaml、Lodash 和 Cytoscape 等条目。各依赖遵循其相应许可。

## 构建依赖

页面生成使用 npm 包 `marked`。安装依赖时，npm 保留其包内许可文件。仓库提供精确依赖版本和锁文件，以便复现页面生成过程。
