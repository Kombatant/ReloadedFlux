/**
 * Turn the address of a service that embeds are loaded through into an origin.
 *
 * Accepts a bare host ("www.zzinstagram.com") or a URL ("http://localhost:3000/").
 * `dataHosts` maps public sites to the host that answers a browser, as the sites
 * themselves tend to redirect it. Returns null when the address is not usable.
 */
export const resolveEmbedOrigin = (address, dataHosts = {}) => {
  const trimmed = (address ?? "").trim()
  if (!trimmed) {
    return null
  }

  let url
  try {
    url = new URL(/^[a-z][\d+.a-z-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`)
  } catch {
    return null
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null
  }

  const dataHost = dataHosts[url.hostname.replace(/^www\./, "")]
  return dataHost ? `https://${dataHost}` : url.origin
}

export default resolveEmbedOrigin
