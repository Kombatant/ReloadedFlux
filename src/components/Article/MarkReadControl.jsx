import { Dropdown, Menu, Popconfirm } from "@arco-design/web-react"
import { useStore } from "@nanostores/react"
import { useMemo, useState } from "react"

import DoubleCheck from "@/components/icons/DoubleCheck"
import { AppMenu, AppMenuItemContent } from "@/components/ui/AppMenu"
import ToolbarButton from "@/components/ui/ToolbarButton"
import { polyglotState } from "@/hooks/useLanguage"
import useMarkListRead, { OLDER_THAN_ACTIONS } from "@/hooks/useMarkListRead"

/**
 * Mark-as-read control for the content toolbar: a menu of "older than"
 * cut-offs plus "mark all", each behind a confirm. The Today view only offers
 * "mark all", so it is a plain button. Hidden in Starred and History.
 */
const MarkReadControl = ({ info, markAllAsRead, iconOnly = false }) => {
  const { polyglot } = useStore(polyglotState)
  const { markAllRead, markOlderThanRead } = useMarkListRead({ info, markAllAsRead })

  const [dropdownVisible, setDropdownVisible] = useState(false)
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [pendingAction, setPendingAction] = useState(null)

  const confirmTitle = useMemo(() => {
    if (pendingAction === "all") {
      return info.from === "today"
        ? polyglot.t("article_list.mark_today_as_read_confirm")
        : polyglot.t("article_list.mark_all_as_read_confirm")
    }

    const action = OLDER_THAN_ACTIONS.find(({ key }) => key === pendingAction)
    return action ? polyglot.t(action.confirmKey) : ""
  }, [info.from, pendingAction, polyglot])

  const openConfirm = (action) => {
    setPendingAction(action)
    setDropdownVisible(false)
    setConfirmVisible(true)
  }

  const handleConfirmOk = () => {
    const action = OLDER_THAN_ACTIONS.find(({ key }) => key === pendingAction)
    return action ? markOlderThanRead(action) : markAllRead()
  }

  const handleConfirmVisibleChange = (visible) => {
    if (!visible) {
      setConfirmVisible(false)
      setPendingAction(null)
    }
  }

  if (["starred", "history"].includes(info.from)) {
    return null
  }

  const isToday = info.from === "today"
  const tooltip = isToday
    ? polyglot.t("article_list.mark_today_as_read_tooltip")
    : polyglot.t("article_list.mark_as_read_options_tooltip")

  const confirm = (trigger) => (
    <Popconfirm
      focusLock
      popupVisible={confirmVisible}
      title={confirmTitle}
      triggerProps={{ disabled: true }}
      onOk={handleConfirmOk}
      onVisibleChange={handleConfirmVisibleChange}
    >
      {trigger}
    </Popconfirm>
  )

  if (isToday) {
    return confirm(
      <ToolbarButton
        icon={<DoubleCheck />}
        iconOnly={iconOnly}
        label={polyglot.t("article_card.mark_as_read_tooltip")}
        open={confirmVisible}
        tooltip={tooltip}
        onClick={() => openConfirm("all")}
      />,
    )
  }

  return (
    <Dropdown
      popupVisible={dropdownVisible}
      position="br"
      trigger="click"
      droplist={
        <AppMenu>
          {OLDER_THAN_ACTIONS.map((action) => (
            <Menu.Item key={action.key} onClick={() => openConfirm(action.key)}>
              <AppMenuItemContent icon={<DoubleCheck />}>
                {polyglot.t(action.menuKey)}
              </AppMenuItemContent>
            </Menu.Item>
          ))}
          <Menu.Item key="all" onClick={() => openConfirm("all")}>
            <AppMenuItemContent icon={<DoubleCheck />}>
              {polyglot.t("article_list.mark_all_as_read_tooltip")}
            </AppMenuItemContent>
          </Menu.Item>
        </AppMenu>
      }
      onVisibleChange={setDropdownVisible}
    >
      {confirm(
        <ToolbarButton
          caret
          icon={<DoubleCheck />}
          iconOnly={iconOnly}
          label={polyglot.t("article_card.mark_as_read_tooltip")}
          open={dropdownVisible || confirmVisible}
          tooltip={tooltip}
        />,
      )}
    </Dropdown>
  )
}

export default MarkReadControl
