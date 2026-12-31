# ReloadedFlux

Read this in other languages: [Deutsch](docs/README.de-DE.md), [Español](docs/README.es-ES.md), [Français](docs/README.fr-FR.md), [简体中文](docs/README.zh-CN.md)

> [!IMPORTANT]  
> Used various LLMs as a playground for code generation and assistance in forking/structuring/coding the project.

ReloadedFlux is a web reader for [Miniflux](https://miniflux.app). It started as a fork of the excellent ReactFlux, to add some stuff I was sorely missing, and has since grown into its own thing:

- Combined layout, with full articles in one continuous stream
  ![Combined layout, dark theme](images/reloadedflux_combined.png)

- Column layout, with the list and the open article side by side in resizable panes
  ![Column layout, light theme](images/reloadedflux_columns.png)

- A briefing in the Column layout when no article is open, and suggestions for where to go next when you finish a list
  ![Briefing with unread counts per feed](images/reloadedflux_briefing.png)

- AI summaries through Anthropic, Gemini, Perplexity, Ollama or LM Studio
  ![AI summary of an article](images/reloadedflux_ai.png)

- Optional timeline view, and card backgrounds coloured by the feed icon
  ![Timeline view with the glow card background](images/reloadedflux_timeline.png)

- Themes with an OLED mode, fonts and text options, with a live preview
  ![Appearance settings](images/reloadedflux_appearance.png)

- Various other additions, including mark as read by age, per-feed notifications while the app is open, warnings for failing feeds, Full-Text RSS support, social media embeds, keyboard shortcuts, settings import/export and Greek localization

This is my daily driver but it is bound to have bugs, so the usual apply; use at your own peril etc. For more info about the original project lineage, go read the upstream README contents from electh/ReactFlux:main.

# Installation

Get the contents of the [build branch](https://github.com/Kombatant/ReloadedFlux/tree/build), which follows main, and publish them in your favourite web server (yes, even Cloudflare Pages works). Unknown paths should return `index.html`, and notifications need HTTPS. Then login with your Miniflux credentials or API token and enjoy.
