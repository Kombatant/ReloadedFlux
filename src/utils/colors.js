import { generate, getRgbStr } from "@arco-design/color"

import { getSettings } from "@/store/settingsState"

/* `oled` replaces the dark accent in OLED mode, for accents too deep to show on
   black. `swatch` is what the colour picker shows, if not the accent. */
export const colors = {
  Red: { light: "#DC2626", dark: "#DC2626" },
  Orange: { light: "#F97316", dark: "#EA580C" },
  Yellow: { light: "#FACC15", dark: "#FACC15" },
  Green: { light: "#2E6F40", dark: "#1B3D2C", oled: "#2E6F40" },
  Blue: { light: "#2563EB", dark: "#3B82F6" },
  "YInMn Blue": { light: "#306AC0", dark: "#2B5AA8" },
  Violet: { light: "#722ED1", dark: "#8E51DA" },
  Gray: { light: "#6B7280", dark: "#6B7280", swatch: "#9CA3AF" },
}

const isDarkMode = () => {
  const isSystemDark = globalThis.matchMedia("(prefers-color-scheme: dark)").matches
  const themeMode = getSettings("themeMode")
  return themeMode === "system" ? isSystemDark : themeMode === "dark"
}

const getColorValue = (colorName, isDark = isDarkMode()) => {
  const color = colors[colorName] || colors.Blue
  if (!isDark) {
    return color.light
  }
  return (getSettings("oledMode") && color.oled) || color.dark
}

export const getDisplayColorValue = (colorName, isDark) =>
  colors[colorName]?.swatch ?? getColorValue(colorName, isDark)

export const applyColor = (colorName) => {
  const colorPalette = generate(getColorValue(colorName), { list: true }).map((color) =>
    getRgbStr(color),
  )
  for (const [index, color] of colorPalette.entries()) {
    document.body.style.setProperty(`--primary-${index + 1}`, color)
  }
  document.body.setAttribute("color-name", colorName)
}

/** Switches the pure black surfaces (theme.css), and the browser or status bar with them. */
export const applyOledMode = (isEnabled) => {
  document.querySelector("#oled-theme-color")?.remove()

  if (!isEnabled) {
    delete document.body.dataset.oled
    return
  }

  document.body.dataset.oled = "on"
  // The first match wins, so this goes ahead of the ones in index.html.
  const meta = document.createElement("meta")
  meta.id = "oled-theme-color"
  meta.name = "theme-color"
  meta.content = "#000000"
  document.head.prepend(meta)
}
