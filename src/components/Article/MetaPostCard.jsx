import { useStore } from "@nanostores/react"

import { polyglotState } from "@/hooks/useLanguage"
import { buildHandle, parseInstagramAttribution } from "@/utils/social-embeds"

import SocialCard from "./SocialCard"

/**
 * Card for Meta's platforms (Instagram, Threads).
 *
 * Both serve their embed views with x-frame-options: DENY and expose no
 * CORS-enabled content API, so the post itself cannot be rendered client-side.
 * What is available is surfaced instead: Threads names the author in its
 * permalink, and Instagram's embed fallback carries an attribution line.
 *
 * A `body` (Instagram media loaded through a mirror) makes it a regular card
 * with its own controls instead of one big link.
 */
const MetaPostCard = ({ body, embed, fallbackText }) => {
  const { polyglot } = useStore(polyglotState)
  const { permalink, platform } = embed

  const attribution = parseInstagramAttribution(fallbackText)
  const handle = attribution?.handle ?? buildHandle(embed)
  const isReel = /\/(?:reel|reels)\//.test(permalink)

  const kindKey = {
    facebook: "content.facebook_card_post",
    threads: "content.threads_card_post",
  }[platform.id]

  const kind = polyglot.t(
    kindKey ?? (isReel ? "content.instagram_card_reel" : "content.instagram_card_post"),
  )

  const label = polyglot.t(platform.labelKey)

  return (
    <SocialCard
      body={body}
      href={permalink}
      isLink={!body}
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
      name={
        attribution?.name ?? handle ?? polyglot.t(`content.social_embed_platform_${platform.id}`)
      }
    />
  )
}

export default MetaPostCard
