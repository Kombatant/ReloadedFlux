import { IconLeft, IconRight } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import classNames from "classnames"
import { AnimatePresence } from "framer-motion"

import FadeTransition from "@/components/ui/FadeTransition"
import { polyglotState } from "@/hooks/useLanguage"
import {
  activeEntryIndexState,
  contentState,
  nextContentState,
  prevContentState,
} from "@/store/contentState"

import "./SwipeHint.css"

/**
 * Says which article letting go of a swipe would open. `direction` is "next",
 * "prev", or null while no swipe is under way.
 */
const SwipeHint = ({ direction }) => {
  const { polyglot } = useStore(polyglotState)
  const { loadMoreVisible } = useStore(contentState)
  const activeEntryIndex = useStore(activeEntryIndexState)
  const nextContent = useStore(nextContentState)
  const prevContent = useStore(prevContentState)

  const isNext = direction === "next"
  const target = isNext ? nextContent : prevContent

  const getText = () => {
    if (target) {
      return {
        label: polyglot.t(isNext ? "swipe_hint.next" : "swipe_hint.previous"),
        source: target.feed.title,
        title: target.title,
      }
    }
    if (!isNext) {
      return { title: polyglot.t("swipe_hint.first") }
    }
    return loadMoreVisible
      ? { label: polyglot.t("swipe_hint.more"), title: polyglot.t("swipe_hint.last_loaded") }
      : { title: polyglot.t("swipe_hint.last") }
  }

  // An open article that has left the list has no neighbours to name.
  const isVisible = direction !== null && activeEntryIndex !== -1
  const { label, source, title } = isVisible ? getText() : {}

  // The text is laid out here, not in a child reading the stores, so the card
  // keeps naming the article it opened while it fades out.
  return (
    <div aria-hidden="true" className="swipe-hint-anchor">
      <AnimatePresence>
        {isVisible && (
          <FadeTransition
            key={direction}
            className={classNames("swipe-hint", { "swipe-hint--end": !target })}
            y={8}
          >
            {!isNext && target && <IconLeft className="swipe-hint-arrow" />}
            <div className="swipe-hint-text">
              {label && (
                <div className="swipe-hint-label">
                  {label}
                  {source && ` · ${source}`}
                </div>
              )}
              <div className="swipe-hint-title">{title}</div>
            </div>
            {isNext && target && <IconRight className="swipe-hint-arrow" />}
          </FadeTransition>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SwipeHint
