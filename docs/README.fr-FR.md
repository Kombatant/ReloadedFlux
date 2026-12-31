# ReloadedFlux

Lire dans d'autres langues : [Deutsch](README.de-DE.md), [English](../README.md), [Español](README.es-ES.md), [简体中文](README.zh-CN.md)

> [!IMPORTANT]  
> Divers LLM ont servi de terrain de jeu pour générer du code et aider à forker, structurer et programmer le projet.

ReloadedFlux est un lecteur web pour [Miniflux](https://miniflux.app). Au départ, c'était un fork de l'excellent ReactFlux, destiné à ajouter quelques fonctions qui me manquaient cruellement. Il est depuis devenu un projet à part entière :

- Disposition Combinée, avec les articles complets dans un flux continu
  ![Disposition Combinée, thème sombre](../images/reloadedflux_combined.png)

- Disposition en Colonnes, avec la liste et l'article ouvert côte à côte dans des panneaux redimensionnables
  ![Disposition en Colonnes, thème clair](../images/reloadedflux_columns.png)

- Un aperçu des articles à lire dans la disposition en Colonnes quand aucun article n'est ouvert, et des suggestions pour continuer à la fin d'une liste
  ![Aperçu avec le nombre d'articles non lus par flux](../images/reloadedflux_briefing.png)

- Résumés par IA avec Anthropic, Gemini, Perplexity, Ollama ou LM Studio
  ![Résumé d'un article par IA](../images/reloadedflux_ai.png)

- Vue chronologique facultative et arrière-plans de cartes aux couleurs de l'icône du flux
  ![Vue chronologique avec arrière-plan de carte lumineux](../images/reloadedflux_timeline.png)

- Thèmes avec mode OLED, polices et options de texte, avec aperçu en direct
  ![Paramètres d'apparence](../images/reloadedflux_appearance.png)

- Divers autres ajouts, dont le marquage comme lu selon l'ancienneté, les notifications par flux tant que l'application est ouverte, les avertissements pour les flux en erreur, la prise en charge de Full-Text RSS, l'intégration de publications des réseaux sociaux, les raccourcis clavier, l'import et l'export des paramètres et la traduction en grec

Je l'utilise tous les jours, mais il contient forcément des bugs. Comme d'habitude, vous l'utilisez à vos risques et périls. Pour en savoir plus sur l'origine du projet, consultez le README du projet d'origine, electh/ReactFlux:main.

# Installation

Récupérez le contenu de la [branche `build`](https://github.com/Kombatant/ReloadedFlux/tree/build), qui suit `main`, et publiez-le sur votre serveur web préféré (oui, même Cloudflare Pages fonctionne). Les chemins inconnus doivent renvoyer `index.html`, et les notifications nécessitent HTTPS. Connectez-vous ensuite avec vos identifiants Miniflux ou un jeton d'API, et bonne lecture.

# Traductions

| Langue   | Traducteur                                      |
| -------- | ----------------------------------------------- |
| Deutsch  | [DonkeeeyKong](https://github.com/donkeeeykong) |
| Español  | [Victorhck](https://github.com/victorhck)       |
| Français | [MickGe](https://github.com/MickGe)             |
| 简体中文 | [Neko Aria](https://github.com/NekoAria)        |
