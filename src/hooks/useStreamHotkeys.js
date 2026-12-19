import { useStore } from "@nanostores/react"
import { useHotkeys } from "react-hotkeys-hook"

import useEntryActions from "@/hooks/useEntryActions"
import useStreamKeyHandlers from "@/hooks/useStreamKeyHandlers"
import { contentState } from "@/store/contentState"
import { duplicateHotkeysState, hotkeysState } from "@/store/hotkeysState"
import { clearFiltersOnEscape, isAnyPopupOpen } from "@/utils/popups"

const useStreamHotkeys = ({ handleRefreshArticleList, streamVirtualizerRef }) => {
  const { activeContent } = useStore(contentState)
  const duplicateHotkeys = useStore(duplicateHotkeysState)
  const hotkeys = useStore(hotkeysState)

  const {
    exitDetailView,
    fetchOriginalArticle,
    navigateToNextArticle,
    navigateToNextUnreadArticle,
    navigateToPreviousArticle,
    navigateToPreviousUnreadArticle,
    openLinkExternally,
    openPhotoSlider,
    saveToThirdPartyServices,
    showHotkeysSettings,
    summarizeContent,
    toggleReadStatus,
    toggleStarStatus,
  } = useStreamKeyHandlers({ streamVirtualizerRef })

  const {
    handleFetchContent,
    handleSaveToThirdPartyServices,
    handleSummarizeContent,
    handleToggleStarred,
    handleToggleStatus,
  } = useEntryActions()

  const removeConflictingKeys = (keys) => keys.filter((key) => !duplicateHotkeys.includes(key))

  // Esc clears an active search first, as in Classic; the next Esc exits the
  // card. An open menu or dialog owns the key, so then it does neither.
  useHotkeys(removeConflictingKeys(hotkeys.exitDetailView), (event) => {
    if (isAnyPopupOpen()) {
      return
    }
    if (!clearFiltersOnEscape(event)) {
      exitDetailView()
    }
  })

  useHotkeys(removeConflictingKeys(hotkeys.fetchOriginalArticle), () =>
    fetchOriginalArticle(handleFetchContent),
  )

  useHotkeys(removeConflictingKeys(hotkeys.navigateToNextArticle), () => navigateToNextArticle())

  useHotkeys(removeConflictingKeys(hotkeys.navigateToNextUnreadArticle), () =>
    navigateToNextUnreadArticle(),
  )

  useHotkeys(removeConflictingKeys(hotkeys.navigateToPreviousArticle), () =>
    navigateToPreviousArticle(),
  )

  useHotkeys(removeConflictingKeys(hotkeys.navigateToPreviousUnreadArticle), () =>
    navigateToPreviousUnreadArticle(),
  )

  useHotkeys(removeConflictingKeys(hotkeys.openLinkExternally), openLinkExternally)

  useHotkeys(removeConflictingKeys(hotkeys.openPhotoSlider), openPhotoSlider)

  useHotkeys(removeConflictingKeys(hotkeys.refreshArticleList), handleRefreshArticleList)

  useHotkeys(removeConflictingKeys(hotkeys.saveToThirdPartyServices), () =>
    saveToThirdPartyServices(() => handleSaveToThirdPartyServices(activeContent)),
  )

  useHotkeys(removeConflictingKeys(hotkeys.showHotkeysSettings), showHotkeysSettings, {
    useKey: true,
  })

  useHotkeys(removeConflictingKeys(hotkeys.summarizeContent), () =>
    summarizeContent(() => handleSummarizeContent(activeContent)),
  )

  useHotkeys(removeConflictingKeys(hotkeys.toggleReadStatus), () =>
    toggleReadStatus(() => handleToggleStatus(activeContent)),
  )

  useHotkeys(removeConflictingKeys(hotkeys.toggleStarStatus), () =>
    toggleStarStatus(() => handleToggleStarred(activeContent)),
  )
}

export default useStreamHotkeys
