import { Dropdown } from "@arco-design/web-react"
import { IconMore } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import classNames from "classnames"
import { useState } from "react"

import IconButton from "@/components/ui/IconButton"
import { polyglotState } from "@/hooks/useLanguage"

// Arco popups are portals, so their events bubble to the row in the React tree
// and would open the feed behind the menu.
const stopPropagation = (event) => event.stopPropagation()

/**
 * The visible way into a sidebar row's menu: a "⋯" button that takes the unread
 * count's place while the row is hovered or holds keyboard focus (Sidebar.css).
 * It opens the same `droplist` as the row's right-click.
 */
const RowActions = ({ droplist }) => {
  const { polyglot } = useStore(polyglotState)
  const [visible, setVisible] = useState(false)

  return (
    <span
      className={classNames("sidebar-row-actions", { "is-open": visible })}
      onClick={stopPropagation}
      onKeyDown={stopPropagation}
    >
      <Dropdown
        droplist={droplist}
        popupVisible={visible}
        position="bl"
        trigger="click"
        onVisibleChange={setVisible}
      >
        <IconButton
          aria-haspopup="menu"
          icon={<IconMore />}
          label={polyglot.t("article_card.more_actions_tooltip")}
          open={visible}
          size="sm"
          tooltip={null}
        />
      </Dropdown>
    </span>
  )
}

export default RowActions
