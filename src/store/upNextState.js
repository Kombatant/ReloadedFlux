import { computed } from "nanostores"

import getUpNext from "@/utils/up-next"

import { contentState, hasActiveFiltersState } from "./contentState"
import { feedsGroupedByIdState, filteredCategoriesState } from "./dataState"

/** Up to three sources to read after the open list, best first. */
export const upNextState = computed(
  [contentState, filteredCategoriesState, feedsGroupedByIdState],
  ({ infoFrom, infoId }, categories, feedsGroupedById) =>
    getUpNext({ categories, feedsGroupedById, infoFrom, infoId }),
)

/** Whether the open list is loaded to its real end (not a search, no more pages). */
export const isListAtEndState = computed(
  [contentState, hasActiveFiltersState],
  ({ isArticleListReady, loadMoreVisible }, hasActiveFilters) =>
    isArticleListReady && !loadMoreVisible && !hasActiveFilters,
)
