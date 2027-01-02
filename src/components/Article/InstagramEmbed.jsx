import { Button } from "@arco-design/web-react"
import { IconLeft, IconRight } from "@arco-design/web-react/icon"
import { useStore } from "@nanostores/react"
import { useEffect, useRef, useState } from "react"

import MediaPlayer from "@/components/ui/MediaPlayer"
import { polyglotState } from "@/hooks/useLanguage"
import {
  cacheInstagramPost,
  getCachedInstagramPost,
  loadInstagramItem,
  MAX_POST_ITEMS,
} from "@/utils/instagram-mirrors"

import MetaPostCard from "./MetaPostCard"

import "./InstagramEmbed.css"

const REEL_ASPECT_RATIO = 9 / 16
const POST_ASPECT_RATIO = 4 / 5

/**
 * An Instagram post with its photos and videos, loaded through the mirror site
 * chosen in the settings. Mount it keyed on the mirror and post.
 */
const InstagramEmbed = ({ embed, fallbackText, origin, onUnavailable }) => {
  const { polyglot } = useStore(polyglotState)
  const { shortcode } = embed.match.groups
  const isReel = /\/reels?\//.test(embed.permalink)

  const frameRef = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  const [index, setIndex] = useState(0)
  const [post, setPost] = useState(() => getCachedInstagramPost(origin, shortcode))
  const { isComplete, items } = post

  // An article can hold dozens of posts; only load the ones scrolled to.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: "300px" },
    )
    observer.observe(frameRef.current)
    return () => observer.disconnect()
  }, [])

  // Mirrors do not say how many items a post has, so stay one item ahead of the
  // reader: that is what tells whether there is a next one.
  const needsNextItem = isVisible && !isComplete && items.length < index + 2

  useEffect(() => {
    if (!needsNextItem) {
      return
    }

    const controller = new AbortController()
    const { signal } = controller

    const loadNextItem = async () => {
      const item = await loadInstagramItem({
        origin,
        position: items.length + 1,
        shortcode,
        signal,
      })
      if (signal.aborted) {
        return
      }

      const nextItems = item ? [...items, item] : items
      const nextPost = {
        isComplete: !item || isReel || nextItems.length >= MAX_POST_ITEMS,
        isUnavailable: nextItems.length === 0,
        items: nextItems,
      }
      cacheInstagramPost(origin, shortcode, nextPost)
      setPost(nextPost)
      if (nextPost.isUnavailable) {
        onUnavailable()
      }
    }

    void loadNextItem()
    return () => controller.abort()
  }, [isReel, items, needsNextItem, onUnavailable, origin, shortcode])

  // Every item shares the first one's frame, as on Instagram, so paging through
  // a post never moves the article.
  const [firstItem] = items
  const aspectRatio =
    firstItem?.width && firstItem.height
      ? firstItem.width / firstItem.height
      : isReel
        ? REEL_ASPECT_RATIO
        : POST_ASPECT_RATIO
  const item = items[index]

  const media = (
    <>
      <div
        ref={frameRef}
        className="instagram-embed-frame"
        style={{ "--instagram-aspect-ratio": aspectRatio }}
      >
        {item?.type === "video" && <MediaPlayer sourceType="video/mp4" src={item.src} />}
        {item?.type === "image" && <img key={item.src} alt="" src={item.src} />}
      </div>
      {items.length > 1 && (
        <div className="instagram-embed-nav">
          <Button
            aria-label={polyglot.t("content.instagram_previous_item")}
            disabled={index === 0}
            icon={<IconLeft />}
            size="small"
            onClick={(event) => {
              event.stopPropagation()
              setIndex(index - 1)
            }}
          />
          <span>{index + 1}</span>
          <Button
            aria-label={polyglot.t("content.instagram_next_item")}
            disabled={index >= items.length - 1}
            icon={<IconRight />}
            size="small"
            onClick={(event) => {
              event.stopPropagation()
              setIndex(index + 1)
            }}
          />
        </div>
      )}
    </>
  )

  return <MetaPostCard body={media} embed={embed} fallbackText={fallbackText} />
}

export default InstagramEmbed
