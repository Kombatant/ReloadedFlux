import { useStore } from "@nanostores/react"

import { polyglotState } from "@/hooks/useLanguage"
import { buildHandle, parseInstagramAttribution } from "@/utils/social-embeds"

import SocialCard from "./SocialCard"

// A tweet's or TikTok's fallback holds the post's own text, which the parser
// would misread as an attribution.
const PLATFORMS_WITHOUT_ATTRIBUTION = new Set(["tiktok", "twitter"])

/**
 * Card naming a post's author and linking to it, for when the post itself cannot
 * be shown.
 *
 * Meta serves its embed views with x-frame-options: DENY and exposes no
 * CORS-enabled content API, and posts on X and TikTok may fail to load. What is
 * available is surfaced instead: most permalinks name the author, and
 * Instagram's embed fallback carries an attribution line.
 *
 * A `body` (media loaded through a mirror) makes it a regular card with its own
 * controls instead of one big link.
 */
const PostCard = ({ body, embed, fallbackText }) => {
  const { polyglot } = useStore(polyglotState)
  const { permalink, platform } = embed

  const attribution = PLATFORMS_WITHOUT_ATTRIBUTION.has(platform.id)
    ? null
    : parseInstagramAttribution(fallbackText)
  const handle = attribution?.handle ?? buildHandle(embed)
  const isReel = /\/(?:reel|reels)\//.test(permalink)

  const kindKey = {
    facebook: "content.facebook_card_post",
    threads: "content.threads_card_post",
    tiktok: "content.tiktok_card_video",
    twitter: "content.twitter_card_post",
  }[platform.id]

  const kind = polyglot.t(
    kindKey ?? (isReel ? "content.instagram_card_reel" : "content.instagram_card_post"),
  )

  const platformName = polyglot.t(`content.social_embed_platform_${platform.id}`)
  const label = polyglot.t("content.social_embed_open_generic", { platform: platformName })

  return (
    <SocialCard
      body={body}
      href={permalink}
      isLink={!body}
      name={attribution?.name ?? handle ?? platformName}
      platformId={platform.id}
      subtitle={handle ? `@${handle} · ${kind}` : kind}
      footer={
        body ? (
          <a
            href={permalink}
            rel="noopener noreferrer"
            target="_blank"
            onClick={(event) => event.stopPropagation()}
          >
            {label}
          </a>
        ) : (
          <span>{label}</span>
        )
      }
    />
  )
}

export default PostCard
