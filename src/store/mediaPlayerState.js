import { persistentAtom } from "@nanostores/persistent"

const defaultValue = { volume: 1, muted: false, playbackRate: 1 }

export const mediaPlayerState = persistentAtom("mediaPlayer", defaultValue, {
  encode: JSON.stringify,
  decode: (str) => ({ ...defaultValue, ...JSON.parse(str) }),
})

export const updateMediaPlayerState = (changes) =>
  mediaPlayerState.set({ ...mediaPlayerState.get(), ...changes })
