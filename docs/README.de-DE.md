# ReloadedFlux

In anderen Sprachen lesen: [English](../README.md), [Español](README.es-ES.md), [Français](README.fr-FR.md), [简体中文](README.zh-CN.md)

> [!IMPORTANT]  
> Verschiedene LLMs dienten als Spielwiese für die Codegenerierung und halfen dabei, das Projekt zu forken, zu strukturieren und zu programmieren.

ReloadedFlux ist ein Web-Reader für [Miniflux](https://miniflux.app). Angefangen hat er als Fork des hervorragenden ReactFlux, um ein paar Dinge zu ergänzen, die mir sehr gefehlt haben. Inzwischen ist daraus etwas Eigenes geworden:

- Layout „Kombiniert“ mit vollständigen Artikeln in einem durchgehenden Strom
  ![Layout „Kombiniert“, dunkles Design](../images/reloadedflux_combined.png)

- Layout „Spalten“ mit der Liste und dem geöffneten Artikel nebeneinander, in Bereichen mit anpassbarer Größe
  ![Layout „Spalten“, helles Design](../images/reloadedflux_columns.png)

- Eine Übersicht im Layout „Spalten“, wenn kein Artikel geöffnet ist, und Vorschläge zum Weiterlesen am Ende einer Liste
  ![Übersicht mit ungelesenen Artikeln pro Feed](../images/reloadedflux_briefing.png)

- KI-Zusammenfassungen über Anthropic, Gemini, Perplexity, Ollama oder LM Studio
  ![KI-Zusammenfassung eines Artikels](../images/reloadedflux_ai.png)

- Optionale Zeitleistenansicht und Kartenhintergründe in den Farben des Feed-Symbols
  ![Zeitleistenansicht mit leuchtendem Kartenhintergrund](../images/reloadedflux_timeline.png)

- Designs mit OLED-Modus, Schriftarten und Textoptionen mit Live-Vorschau
  ![Einstellungen zur Darstellung](../images/reloadedflux_appearance.png)

- Verschiedene weitere Ergänzungen, darunter Als-gelesen-Markieren nach Alter, Benachrichtigungen pro Feed, solange die App geöffnet ist, Warnungen bei fehlerhaften Feeds, Unterstützung für Full-Text RSS, eingebettete Social-Media-Beiträge, Tastenkürzel, Import und Export der Einstellungen und eine griechische Übersetzung

Ich nutze ReloadedFlux täglich, aber Fehler gibt es bestimmt. Es gilt also das Übliche: Benutzung auf eigene Gefahr. Mehr über die Herkunft des Projekts steht in der README des Originals, electh/ReactFlux:main.

# Installation

Lade den Inhalt des [Branches `build`](https://github.com/Kombatant/ReloadedFlux/tree/build) herunter, der `main` folgt, und veröffentliche ihn auf dem Webserver deiner Wahl (ja, sogar Cloudflare Pages funktioniert). Unbekannte Pfade müssen `index.html` ausliefern, und Benachrichtigungen benötigen HTTPS. Melde dich dann mit deinen Miniflux-Zugangsdaten oder einem API-Token an. Viel Spaß!

# Übersetzungen

| Sprache  | Mitwirkende                                     |
| -------- | ----------------------------------------------- |
| Deutsch  | [DonkeeeyKong](https://github.com/donkeeeykong) |
| Español  | [Victorhck](https://github.com/victorhck)       |
| Français | [MickGe](https://github.com/MickGe)             |
| 简体中文 | [Neko Aria](https://github.com/NekoAria)        |
