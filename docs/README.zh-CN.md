# ReloadedFlux

阅读其他语言版本： [Deutsch](README.de-DE.md), [English](../README.md), [Español](README.es-ES.md), [Français](README.fr-FR.md)

> [!IMPORTANT]  
> 本项目把多种大语言模型当作试验场，用于生成代码，并协助完成项目的分叉、结构调整和编码。

ReloadedFlux 是 [Miniflux](https://miniflux.app) 的网页阅读器。它最初是优秀项目 ReactFlux 的一个分叉，用来补上一些我非常需要的功能，如今已发展成一个独立的项目：

- “组合”布局：在连续的信息流中显示完整文章
  ![“组合”布局，深色主题](../images/reloadedflux_combined.png)

- “分栏”布局：文章列表与打开的文章并排显示，各栏宽度可调
  ![“分栏”布局，浅色主题](../images/reloadedflux_columns.png)

- 在“分栏”布局中，未打开文章时显示阅读概览；读完一个列表后，还会建议接下来读什么
  ![显示各订阅源未读数量的概览](../images/reloadedflux_briefing.png)

- AI 摘要，支持 Anthropic、Gemini、Perplexity、Ollama 和 LM Studio
  ![文章的 AI 摘要](../images/reloadedflux_ai.png)

- 可选的时间线视图，以及取自订阅源图标颜色的卡片背景
  ![带光晕卡片背景的时间线视图](../images/reloadedflux_timeline.png)

- 主题（含 OLED 模式）、字体和文本选项，并提供实时预览
  ![外观设置](../images/reloadedflux_appearance.png)

- 其他新增功能，包括按发布时间批量标为已读、应用打开期间按订阅源发送通知、订阅源更新失败提醒、Full-Text RSS 支持、社交媒体帖子嵌入、快捷键、设置导入与导出，以及希腊语界面

我每天都在使用它，但难免会有 bug，所以还是那句老话：使用风险自负。如需了解项目的渊源，请阅读上游项目 electh/ReactFlux:main 的 README。

# 安装

获取 [`build` 分支](https://github.com/Kombatant/ReloadedFlux/tree/build)的内容（该分支与 `main` 保持同步），并发布到您喜欢的 Web 服务器上（没错，Cloudflare Pages 也可以）。未知路径应返回 `index.html`，通知功能需要 HTTPS。然后使用您的 Miniflux 账号密码或 API 令牌登录即可。

# 翻译

| 语言     | 译者                                            |
| -------- | ----------------------------------------------- |
| Deutsch  | [DonkeeeyKong](https://github.com/donkeeeykong) |
| Español  | [Victorhck](https://github.com/victorhck)       |
| Français | [MickGe](https://github.com/MickGe)             |
| 简体中文 | [Neko Aria](https://github.com/NekoAria)        |
