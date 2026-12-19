import { Dropdown, Menu } from "@arco-design/web-react/es"
import {
  IconClockCircle,
  IconLaunch,
  IconMinusCircle,
  IconRecord,
  IconSave,
  IconStar,
  IconStarFill,
} from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import { useEffect, useMemo, useRef, useState } from "react"

import { updateEntriesStatus } from "@/apis"
import { AppMenu, AppMenuDivider, AppMenuItemContent } from "@/components/ui/AppMenu"
import FeedIcon from "@/components/ui/FeedIcon"
import useEntryActions from "@/hooks/useEntryActions"
import { polyglotState } from "@/hooks/useLanguage"
import { contentState } from "@/store/contentState"
import { dataState } from "@/store/dataState"
import { settingsState } from "@/store/settingsState"
import { WIDE_IMAGE_RATIO } from "@/utils/constants"
import { generateReadingTime, generateRelativeTime } from "@/utils/date"
import { Message } from "@/utils/feedback"

import CardIconBackdrop from "./CardIconBackdrop"
import HighlightedTitle from "./HighlightedTitle"
import "./ArticleCard.css"

const ArticleCardImage = ({ entry, isWideImage }) => {
  const imageSize = isWideImage
    ? { width: "100%", height: "100%" }
    : { width: "80px", height: "80px" }

  const { coverDisplayMode } = useStore(settingsState)

  const imageStyle = {
    width: imageSize.width,
    height: imageSize.height,
    // When set to banner mode, add maximum height limit and object-fit style
    ...(coverDisplayMode === "banner" && {
      maxHeight: "183px",
      objectFit: "cover",
    }),
  }

  return (
    <div className="card-thumbnail">
      <img alt={entry.id} src={entry.coverSource} style={imageStyle} />
    </div>
  )
}

// `preview` renders a static copy (Settings > Appearance): no context menu and
// no mark-read-on-scroll for an entry that isn't in any list.
const ArticleCard = ({ entry, handleEntryClick, children, preview = false }) => {
  const {
    cardIconBackdrop,
    coverDisplayMode,
    enableContextMenu,
    markReadOnScroll,
    showDetailedRelativeTime,
    showEstimatedReadingTime,
    showFeedIcon,
  } = useStore(settingsState)
  const { activeContent, infoFrom } = useStore(contentState)
  const { hasIntegrations } = useStore(dataState)
  const { polyglot } = useStore(polyglotState)
  const isSelected = activeContent?.id === entry.id
  const isUnread = entry.status === "unread"
  const isStarred = entry.starred

  const {
    handleEntryStatusUpdate,
    handleSaveToThirdPartyServices,
    handleToggleStarred,
    handleToggleStatus,
    handleOpenLinkExternally,
  } = useEntryActions()

  const [hasError, setHasError] = useState(false)
  const [isWideImage, setIsWideImage] = useState(false)
  const [isImageLoaded, setIsImageLoaded] = useState(false)

  const wasVisible = useRef(false)
  const cardRef = useRef(null)

  useEffect(() => {
    wasVisible.current = false

    // If the article is read or scroll marking is not enabled, no observation needed
    if (
      preview ||
      !isUnread ||
      !markReadOnScroll ||
      infoFrom === "history" ||
      typeof IntersectionObserver !== "function"
    ) {
      return
    }

    const element = cardRef.current
    const rootElement = element?.closest(".simplebar-content-wrapper")

    if (!element || !rootElement) {
      return
    }

    let isCancelled = false

    const markEntryAsRead = () => {
      handleEntryStatusUpdate(entry, "read")
      updateEntriesStatus([entry.id], "read").catch(() => {
        Message.error(polyglot.t("content.mark_as_read_error"))

        if (!isCancelled) {
          handleEntryStatusUpdate(entry, "unread")
        }
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const observerEntry of entries) {
          const { boundingClientRect, rootBounds, isIntersecting } = observerEntry

          // Record status when the article enters the viewport
          if (isIntersecting) {
            wasVisible.current = true
          } else if (wasVisible.current && rootBounds && boundingClientRect.top < rootBounds.top) {
            // Only mark as read when the card is completely above the viewport top and was previously visible
            wasVisible.current = false
            observer.unobserve(observerEntry.target)
            markEntryAsRead()
          }
        }
      },
      {
        // Observe relative to the actual scroll container, not the outer SimpleBar wrapper.
        root: rootElement,
        // Set threshold to 0.2
        threshold: 0.2,
      },
    )

    observer.observe(element)

    return () => {
      isCancelled = true
      wasVisible.current = false
      observer.disconnect()
    }
  }, [
    entry,
    handleEntryStatusUpdate,
    isImageLoaded,
    isUnread,
    isWideImage,
    infoFrom,
    markReadOnScroll,
    polyglot,
    preview,
  ])

  useEffect(() => {
    let isSubscribed = true

    if (entry.coverSource) {
      const img = new Image()
      img.src = entry.coverSource

      const handleLoad = () => {
        if (isSubscribed) {
          const aspectRatio = img.naturalWidth / img.naturalHeight
          const isThumbnailSize = Math.max(img.width, img.height) <= 250

          // Determine image display mode based on user settings
          switch (coverDisplayMode) {
            case "auto": {
              setIsWideImage(aspectRatio >= WIDE_IMAGE_RATIO && !isThumbnailSize)
              break
            }
            case "banner": {
              setIsWideImage(true)
              break
            }
            case "thumbnail": {
              setIsWideImage(false)
              break
            }
            // No default
          }

          setIsImageLoaded(true)
        }
      }

      img.addEventListener("load", handleLoad)

      const handleError = () => {
        if (isSubscribed) {
          setHasError(true)
        }
      }

      img.addEventListener("error", handleError)

      return () => {
        isSubscribed = false
        img.src = ""
        img.removeEventListener("load", handleLoad)
        img.removeEventListener("error", handleError)
      }
    }
  }, [entry.coverSource, coverDisplayMode])

  const getLineClamp = () => {
    const hasSideImage = entry.coverSource && !hasError && !isWideImage
    return !showEstimatedReadingTime && hasSideImage ? 4 : 3
  }

  const previewContent = useMemo(() => entry.previewText || "", [entry.previewText])

  return (
    <Dropdown
      disabled={!enableContextMenu || preview}
      position="bl"
      trigger="contextMenu"
      droplist={
        <AppMenu>
          <Menu.Item key="open-in-browser" onClick={() => handleOpenLinkExternally(entry)}>
            <AppMenuItemContent icon={<IconLaunch />}>
              {polyglot.t("article_card.open_link_externally_tooltip")}
            </AppMenuItemContent>
          </Menu.Item>

          <AppMenuDivider />

          <Menu.Item key="toggle-status" onClick={() => handleToggleStatus(entry)}>
            <AppMenuItemContent icon={isUnread ? <IconMinusCircle /> : <IconRecord />}>
              {isUnread
                ? polyglot.t("article_card.mark_as_read_tooltip")
                : polyglot.t("article_card.mark_as_unread_tooltip")}
            </AppMenuItemContent>
          </Menu.Item>

          <Menu.Item key="toggle-starred" onClick={() => handleToggleStarred(entry)}>
            <AppMenuItemContent icon={isStarred ? <IconStarFill /> : <IconStar />}>
              {isStarred
                ? polyglot.t("article_card.unstar_tooltip")
                : polyglot.t("article_card.star_tooltip")}
            </AppMenuItemContent>
          </Menu.Item>

          {hasIntegrations && (
            <Menu.Item
              key="save-to-third-party-services"
              onClick={() => handleSaveToThirdPartyServices(entry)}
            >
              <AppMenuItemContent icon={<IconSave />}>
                {polyglot.t("article_card.save_to_third_party_services_tooltip")}
              </AppMenuItemContent>
            </Menu.Item>
          )}
        </AppMenu>
      }
    >
      <div
        ref={cardRef}
        className={isSelected ? "card-wrapper selected" : "card-wrapper"}
        data-entry-id={entry.id}
        onClick={() => handleEntryClick(entry)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            handleEntryClick(entry)
          }
        }}
      >
        <div className={isUnread ? "card-content" : "card-content card-content-read"}>
          <div className="card-header">
            <div className="card-meta">
              <div className="card-source">
                {showFeedIcon && <FeedIcon className="feed-icon-mini" feed={entry.feed} />}
                <div className="card-source-content">
                  <span className="card-source-title">{entry.feed.title}</span>
                  <span className="card-author">{entry.author}</span>
                </div>
              </div>
              <div className="card-time-wrapper">
                <span className="card-star">
                  <IconStarFill
                    className="icon-starred"
                    style={{ opacity: entry.starred ? 1 : 0 }}
                  />
                </span>
                <span className="card-time">
                  {generateRelativeTime(entry.published_at, showDetailedRelativeTime)}
                </span>
              </div>
            </div>

            <h3 className={isUnread ? "card-title" : "card-title card-title-read"}>
              <HighlightedTitle text={entry.title} />
            </h3>
          </div>

          {entry.coverSource && !hasError && isImageLoaded && isWideImage && (
            <div className="card-image-wide">
              <ArticleCardImage entry={entry} isWideImage={isWideImage} setHasError={setHasError} />
            </div>
          )}

          <div className="card-body">
            <div className="card-text">
              {showEstimatedReadingTime && (
                <div className="card-reading-time">
                  <IconClockCircle />
                  <span>{generateReadingTime(entry.reading_time)}</span>
                </div>
              )}
              <p
                className="card-preview"
                style={{ lineClamp: getLineClamp(), WebkitLineClamp: getLineClamp() }}
              >
                {previewContent}
              </p>
            </div>
            {entry.coverSource && !hasError && isImageLoaded && !isWideImage && (
              <div className="card-image-mini">
                <ArticleCardImage
                  entry={entry}
                  isWideImage={isWideImage}
                  setHasError={setHasError}
                />
              </div>
            )}
          </div>
        </div>
        {cardIconBackdrop !== "off" && (
          <CardIconBackdrop feed={entry.feed} variant={cardIconBackdrop} />
        )}
        {children}
      </div>
    </Dropdown>
  )
}

export default ArticleCard
