import { useStore } from "@nanostores/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { polyglotState } from "@/hooks/useLanguage"
import { settingsState } from "@/store/settingsState"
import { createInstagramSource } from "@/utils/instagram-mirrors"
import { getCachedPost } from "@/utils/media-mirrors"
import { buildEmbedUrl, buildHandle } from "@/utils/social-embeds"
import { createTikTokSource } from "@/utils/tiktok-proxies"
import { getTwitterProxyOrigin } from "@/utils/tweet-api"

import MirrorEmbed from "./MirrorEmbed"
import PostCard from "./PostCard"
import TweetEmbed from "./TweetEmbed"

import "./SocialEmbed.css"

const CARD_PLATFORMS = new Set(["facebook", "instagram", "threads", "tiktok", "twitter"])

// Platforms whose media can come from a mirror site set by the user
const SOURCE_CREATORS = { instagram: createInstagramSource, tiktok: createTikTokSource }

const resolveTheme = () => (document.body.getAttribute("arco-theme") === "dark" ? "dark" : "light")

// How long an auto-loaded frame may take to report its height once loaded. An
// unreachable one still counts as loaded, and never does.
const HEIGHT_TIMEOUT_MS = 8000

// Stream cards unmount as they scroll away; this lets a post return at its height.
const frameHeights = new Map()

/**
 * The platform's own embed view.
 *
 * Bluesky and Mastodon tell the embedding page how tall the post is: Bluesky by
 * itself, Mastodon once asked. Until then, and for the others, the frame keeps
 * the platform's typical proportions.
 */
const FrameEmbed = ({ embed, onUnavailable }) => {
  const { permalink, platform } = embed
  const frameRef = useRef(null)
  const [src, setSrc] = useState(null)
  const [height, setHeight] = useState(() => frameHeights.get(permalink) ?? null)
  const hasReportedRef = useRef(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const handleMessage = ({ data, source }) => {
      const isFromFrame = source !== null && source === frameRef.current?.contentWindow
      if (isFromFrame && Number.isFinite(data?.height) && data.height > 0) {
        hasReportedRef.current = true
        clearTimeout(timeoutRef.current)
        frameHeights.set(permalink, Math.ceil(data.height))
        setHeight(Math.ceil(data.height))
      }
    }

    window.addEventListener("message", handleMessage)
    return () => {
      clearTimeout(timeoutRef.current)
      window.removeEventListener("message", handleMessage)
    }
  }, [permalink])

  const handleLoad = ({ currentTarget }) => {
    currentTarget.contentWindow.postMessage({ id: 1, type: "setHeight" }, "*")
    if (platform.isAutoLoaded && !hasReportedRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(onUnavailable, HEIGHT_TIMEOUT_MS)
    }
  }

  useEffect(() => {
    let isSubscribed = true

    const resolveSrc = async () => {
      try {
        const url = await buildEmbedUrl(embed, { theme: resolveTheme() })
        if (isSubscribed) {
          setSrc(url)
        }
      } catch {
        if (isSubscribed) {
          onUnavailable()
        }
      }
    }

    void resolveSrc()
    return () => {
      isSubscribed = false
    }
  }, [embed, onUnavailable])

  return (
    <div
      className="social-embed"
      style={{
        maxWidth: platform.maxWidth,
        ...(height ? { height } : { aspectRatio: platform.aspectRatio }),
      }}
    >
      {src && (
        <iframe
          ref={frameRef}
          allowFullScreen
          allow="clipboard-write; encrypted-media; picture-in-picture; web-share"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          scrolling="no"
          src={src}
          title={permalink}
          onError={onUnavailable}
          onLoad={handleLoad}
        />
      )}
    </div>
  )
}

// `quote` is the original blockquote when it holds the post's text; it is shown
// if the post cannot be.
const SocialEmbed = ({ embed, fallbackText, quote = null }) => {
  const { polyglot } = useStore(polyglotState)
  const settings = useStore(settingsState)
  const { permalink, platform } = embed

  const source = useMemo(
    () => SOURCE_CREATORS[platform.id]?.(embed, settings) ?? null,
    [embed, platform.id, settings],
  )
  const tweetOrigin = platform.mode === "tweet" ? getTwitterProxyOrigin(settings) : null
  // Failures are kept per service, so switching to another one gives the post a
  // new chance.
  const serviceKey = source?.key ?? tweetOrigin
  const [failedServiceKey, setFailedServiceKey] = useState(null)
  // Stable so the embeds' loading effects do not re-run on every render.
  const handleServiceUnavailable = useCallback(() => setFailedServiceKey(serviceKey), [serviceKey])

  const [isLoaded, setIsLoaded] = useState(platform.isAutoLoaded ?? false)
  const [hasFailed, setHasFailed] = useState(false)
  const handleUnavailable = useCallback(() => setHasFailed(true), [])

  if (source && source.key !== failedServiceKey && !getCachedPost(source.key).isUnavailable) {
    return (
      <MirrorEmbed
        key={source.key}
        embed={embed}
        fallbackText={fallbackText}
        source={source}
        onUnavailable={handleServiceUnavailable}
      />
    )
  }

  // Native tweets are a plain JSON fetch with no third-party framing or
  // cookies, so they render immediately rather than behind a click gate.
  if (tweetOrigin && tweetOrigin !== failedServiceKey) {
    return (
      <TweetEmbed
        key={tweetOrigin}
        embed={embed}
        origin={tweetOrigin}
        onUnavailable={handleServiceUnavailable}
      />
    )
  }

  if (hasFailed && platform.isAutoLoaded && quote) {
    return quote
  }

  const handle = buildHandle(embed)
  // "iframe" frames the platform's embed view, unless the user chose a service
  // that failed; anything else, and anything that has failed, shows a link card.
  const canLoad = platform.mode === "iframe" && !serviceKey && !hasFailed

  const label = canLoad
    ? polyglot.t(platform.labelKey)
    : polyglot.t("content.social_embed_open_generic", {
        platform: polyglot.t(`content.social_embed_platform_${platform.id}`),
      })

  // A failed load must revert to the placeholder, so gate on both.
  if (!isLoaded || hasFailed) {
    const placeholderContent = (
      <>
        <span aria-hidden="true" className={`social-embed-icon social-embed-icon-${platform.id}`} />
        <span className="social-embed-label">
          <span className="social-embed-label-action">{label}</span>
          {handle ? <span className="social-embed-label-handle">@{handle}</span> : null}
        </span>
      </>
    )

    // Meta's platforms block framing and expose no content API, so they get a
    // rich card shaped like the tweet card rather than the generic chip. So does
    // a tweet or TikTok that no proxy may load, or could.
    if (!canLoad && CARD_PLATFORMS.has(platform.id)) {
      return <PostCard embed={embed} fallbackText={fallbackText} />
    }

    // Reached when an iframe platform fails to load. An anchor rather than a
    // button so middle-click, copy-link and keyboard activation behave the way
    // the rest of the article does.
    if (!canLoad) {
      return (
        <a
          className="social-embed-placeholder"
          href={permalink}
          rel="noopener noreferrer"
          target="_blank"
          onClick={(event) => event.stopPropagation()}
        >
          {placeholderContent}
        </a>
      )
    }

    return (
      <button
        className="social-embed-placeholder"
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setIsLoaded(true)
        }}
      >
        {placeholderContent}
      </button>
    )
  }

  return <FrameEmbed embed={embed} onUnavailable={handleUnavailable} />
}

export default SocialEmbed
