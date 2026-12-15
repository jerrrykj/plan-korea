// MICHELIN / famous / unique highlights by place id, loaded once per page load.
import { indexHighlights } from '../../core/highlights'
import { loadHighlights } from '../../data/highlightSchema'
import { cachedIndexHook } from '../../hooks/cachedIndex'

export const useHighlights = cachedIndexHook(() => loadHighlights().then(indexHighlights))
