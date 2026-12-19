import { clearFilters, contentState } from "@/store/contentState"

// Anything Esc should belong to before it reaches list-level shortcuts: Arco
// popups (menus, date picker, selects, popovers; tooltips excluded so a hovered
// button doesn't swallow the key), modals, drawers and the image lightbox.
// Closed Arco popups stay mounted but hidden, hence the visibility check.
const OPEN_LAYER_SELECTOR = [
  ".arco-trigger:not(.arco-tooltip)",
  ".arco-modal-wrapper",
  ".arco-drawer-wrapper",
  ".arco-image-preview",
  ".yarl__portal",
  "[role='dialog']",
].join(",")

export const isAnyPopupOpen = () =>
  [...document.querySelectorAll(OPEN_LAYER_SELECTOR)].some(
    (element) => element.getClientRects().length > 0,
  )

/**
 * Esc's list-level job: clear an active search / date filter, unless the key
 * already belongs to an open popup. Returns whether it cleared anything.
 */
export const clearFiltersOnEscape = (event) => {
  const { filterDate, filterString } = contentState.get()
  if ((!filterString && !filterDate) || event?.defaultPrevented || isAnyPopupOpen()) {
    return false
  }
  clearFilters()
  return true
}
