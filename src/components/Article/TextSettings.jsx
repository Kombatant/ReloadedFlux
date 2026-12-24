import { Drawer, Dropdown, Select, Slider } from "@arco-design/web-react"
import { useStore } from "@nanostores/react"
import { useState } from "react"

import IconButton from "@/components/ui/IconButton"
import SegmentedControl from "@/components/ui/SegmentedControl"
import useFontFamilyOptions from "@/hooks/useFontFamilyOptions"
import { polyglotState } from "@/hooks/useLanguage"
import useModalToggle from "@/hooks/useModalToggle"
import useScreenWidth from "@/hooks/useScreenWidth"
import { settingsState, updateSettings } from "@/store/settingsState"
import { ARTICLE_WIDTH_RANGE, FONT_SIZE_RANGE } from "@/utils/constants"

import "./TextSettings.css"

const formatPercent = (value) => `${Math.round(value)}%`
const formatFontSize = (value) => formatPercent(value * 100)

const TextSettingsRow = ({ children, label }) => (
  <div className="text-settings-row">
    <span className="text-settings-label">{label}</span>
    {children}
  </div>
)

/**
 * The article text settings, next to the article they change. Writes the same
 * settings as Settings > Appearance, which stays the full editor.
 */
const TextSettingsPanel = ({ onClose }) => {
  const { articleWidth, fontFamily, fontSize, titleAlignment } = useStore(settingsState)
  const { polyglot } = useStore(polyglotState)
  const { isBelowMedium } = useScreenWidth()
  const { setSettingsModalVisible, setSettingsTabsActiveTab } = useModalToggle()
  const fontFamilyOptions = useFontFamilyOptions()

  const alignmentOptions = ["left", "center", "justify"].map((value) => ({
    value,
    label: polyglot.t(`appearance.title_alignment_${value}`),
  }))

  const openAppearance = () => {
    onClose()
    setSettingsTabsActiveTab("appearance")
    setSettingsModalVisible(true)
  }

  // Arrow keys adjust the controls here; they must not reach the hotkeys that
  // step between articles.
  const handleKeyDown = (event) => {
    event.stopPropagation()
    if (event.key === "Escape") {
      onClose()
    }
  }

  return (
    <div className="text-settings" onKeyDown={handleKeyDown}>
      <TextSettingsRow label={polyglot.t("text_settings.size")}>
        <Slider
          {...FONT_SIZE_RANGE}
          formatTooltip={formatFontSize}
          value={fontSize}
          onChange={(value) => updateSettings({ fontSize: value })}
        />
      </TextSettingsRow>
      {/* Phones always give the article the full width. */}
      {isBelowMedium ? null : (
        <TextSettingsRow label={polyglot.t("text_settings.width")}>
          <Slider
            {...ARTICLE_WIDTH_RANGE}
            formatTooltip={formatPercent}
            value={articleWidth}
            onChange={(value) => updateSettings({ articleWidth: value })}
          />
        </TextSettingsRow>
      )}
      <TextSettingsRow label={polyglot.t("text_settings.alignment")}>
        <SegmentedControl
          ariaLabel={polyglot.t("appearance.title_alignment_label")}
          options={alignmentOptions}
          value={titleAlignment}
          onChange={(value) => updateSettings({ titleAlignment: value })}
        />
      </TextSettingsRow>
      <TextSettingsRow label={polyglot.t("text_settings.font")}>
        <Select
          aria-label={polyglot.t("appearance.font_family_label")}
          getPopupContainer={(node) => node.closest(".text-settings")}
          options={fontFamilyOptions}
          value={fontFamily}
          onChange={(value) => updateSettings({ fontFamily: value })}
        />
      </TextSettingsRow>
      <div className="text-settings-footer">
        <span>{polyglot.t("text_settings.saved_note")}</span>
        <button className="app-inline-action" type="button" onClick={openAppearance}>
          {polyglot.t("text_settings.more")}
        </button>
      </div>
    </div>
  )
}

export const TextSizeIcon = () => (
  <span aria-hidden="true" className="text-settings-icon">
    Aa
  </span>
)

/** Desktop: the "Aa" toolbar button with the panel as its dropdown. */
export const TextSettingsButton = () => {
  const { polyglot } = useStore(polyglotState)
  const [visible, setVisible] = useState(false)

  return (
    <Dropdown
      popupVisible={visible}
      position="br"
      trigger="click"
      droplist={
        <div className="text-settings-dropdown">
          <TextSettingsPanel onClose={() => setVisible(false)} />
        </div>
      }
      onVisibleChange={setVisible}
    >
      <IconButton
        aria-haspopup="dialog"
        icon={<TextSizeIcon />}
        label={polyglot.t("text_settings.title")}
        open={visible}
      />
    </Dropdown>
  )
}

/** Phones: the panel as a bottom sheet, leaving the article visible above it. */
export const TextSettingsDrawer = ({ onClose, visible }) => {
  const { polyglot } = useStore(polyglotState)

  return (
    <Drawer
      unmountOnExit
      className="text-settings-drawer"
      footer={null}
      height="auto"
      maskStyle={{ background: "transparent" }}
      placement="bottom"
      title={polyglot.t("text_settings.title")}
      visible={visible}
      onCancel={onClose}
    >
      <TextSettingsPanel onClose={onClose} />
    </Drawer>
  )
}
