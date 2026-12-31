# ReloadedFlux

Lea este texto en otros idiomas: [Deutsch](README.de-DE.md), [English](../README.md), [Français](README.fr-FR.md), [简体中文](README.zh-CN.md)

> [!IMPORTANT]  
> Se han usado varios LLM como campo de pruebas para generar código y como ayuda para bifurcar, estructurar y programar el proyecto.

ReloadedFlux es un lector web para [Miniflux](https://miniflux.app). Empezó como un fork del excelente ReactFlux, para añadir algunas cosas que echaba mucho en falta, y desde entonces se ha convertido en un proyecto con identidad propia:

- Diseño Combinado, con los artículos completos en un flujo continuo
  ![Diseño Combinado, tema oscuro](../images/reloadedflux_combined.png)

- Diseño en Columnas, con la lista y el artículo abierto uno al lado del otro en paneles de tamaño ajustable
  ![Diseño en Columnas, tema claro](../images/reloadedflux_columns.png)

- Un resumen de lo pendiente en el diseño en Columnas cuando no hay ningún artículo abierto, y sugerencias para seguir leyendo al terminar una lista
  ![Resumen con los artículos no leídos por feed](../images/reloadedflux_briefing.png)

- Resúmenes con IA mediante Anthropic, Gemini, Perplexity, Ollama o LM Studio
  ![Resumen de un artículo hecho con IA](../images/reloadedflux_ai.png)

- Vista de cronología opcional y fondos de tarjeta con los colores del icono del feed
  ![Vista de cronología con fondo de tarjeta luminoso](../images/reloadedflux_timeline.png)

- Temas con modo OLED, fuentes y opciones de texto, con vista previa en directo
  ![Ajustes de apariencia](../images/reloadedflux_appearance.png)

- Otras novedades, como marcar artículos como leídos según su antigüedad, notificaciones por feed mientras la aplicación está abierta, avisos de feeds con errores, compatibilidad con Full-Text RSS, publicaciones de redes sociales incrustadas, atajos de teclado, importación y exportación de los ajustes y traducción al griego

Lo uso a diario, pero seguro que tiene errores, así que se aplica lo de siempre: úselo bajo su propia responsabilidad. Para saber más sobre el origen del proyecto, lea el README del proyecto original, electh/ReactFlux:main.

# Instalación

Descargue el contenido de la [rama `build`](https://github.com/Kombatant/ReloadedFlux/tree/build), que sigue a `main`, y publíquelo en su servidor web favorito (sí, incluso Cloudflare Pages funciona). Las rutas desconocidas deben devolver `index.html`, y las notificaciones necesitan HTTPS. Después, inicie sesión con sus credenciales de Miniflux o un token de API y disfrute.

# Traducciones

| Idioma   | Traductor                                       |
| -------- | ----------------------------------------------- |
| Deutsch  | [DonkeeeyKong](https://github.com/donkeeeykong) |
| Español  | [Victorhck](https://github.com/victorhck)       |
| Français | [MickGe](https://github.com/MickGe)             |
| 简体中文 | [Neko Aria](https://github.com/NekoAria)        |
