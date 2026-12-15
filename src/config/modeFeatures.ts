// Single source of truth for which features appear in which mode (proposal section 3).
// UI code asks this file instead of writing its own `if (mode === ...)` checks.

export const APP_MODES = ['visitor', 'local'] as const
export type AppMode = (typeof APP_MODES)[number]

export type Language = 'en' | 'ko'

export type ModuleId =
  | 'M1' | 'M2' | 'M3' | 'M4' | 'M5' | 'M6' | 'M7'
  | 'M8' | 'M9' | 'M10' | 'M11' | 'M12' | 'M13'

export type Priority = 'MUST' | 'SHOULD' | 'COULD'

export type FeatureId =
  | 'tripSetup'
  | 'placesMap'
  | 'planB'
  | 'optimizer'
  | 'ratings'
  | 'wallet'
  | 'checklist'
  | 'arrivalGuide'
  | 'phrasebook'
  | 'taxiCard'
  | 'emergency'
  | 'insights'
  | 'dataManagement'
  | 'i18n'
  | 'memories'
  | 'deals'
  | 'exchange'

export interface FeatureRule {
  module: ModuleId
  priority: Priority
  modes: readonly AppMode[]
}

const BOTH: readonly AppMode[] = APP_MODES
const VISITOR_ONLY: readonly AppMode[] = ['visitor']

/** Feature flags, one row per feature. M7 is split: checklist in both modes, arrival guide Visitor only. */
export const FEATURES: Readonly<Record<FeatureId, FeatureRule>> = {
  tripSetup: { module: 'M1', priority: 'MUST', modes: BOTH },
  placesMap: { module: 'M2', priority: 'MUST', modes: BOTH },
  planB: { module: 'M3', priority: 'MUST', modes: BOTH },
  optimizer: { module: 'M4', priority: 'MUST', modes: BOTH },
  ratings: { module: 'M5', priority: 'SHOULD', modes: BOTH },
  wallet: { module: 'M6', priority: 'MUST', modes: BOTH },
  checklist: { module: 'M7', priority: 'SHOULD', modes: BOTH },
  arrivalGuide: { module: 'M7', priority: 'SHOULD', modes: VISITOR_ONLY },
  phrasebook: { module: 'M8', priority: 'SHOULD', modes: VISITOR_ONLY },
  taxiCard: { module: 'M8', priority: 'SHOULD', modes: VISITOR_ONLY },
  emergency: { module: 'M8', priority: 'SHOULD', modes: VISITOR_ONLY },
  insights: { module: 'M9', priority: 'MUST', modes: BOTH },
  dataManagement: { module: 'M10', priority: 'MUST', modes: BOTH },
  i18n: { module: 'M11', priority: 'MUST', modes: BOTH },
  memories: { module: 'M12', priority: 'SHOULD', modes: BOTH },
  deals: { module: 'M13', priority: 'COULD', modes: VISITOR_ONLY },
  /** Extra (2026-12-15): where to exchange money + calculator. */
  exchange: { module: 'M7', priority: 'SHOULD', modes: VISITOR_ONLY },
}

export type QuickActionId =
  | 'taxiCard'
  | 'phrases'
  | 'emergency'
  | 'arrivalGuide'
  | 'deals'
  | 'checklist'
  | 'nearbyFood'
  | 'addExpense'
  | 'addPhotos'
  | 'exchange'

/** Which feature each Home quick action belongs to. */
export const QUICK_ACTION_FEATURE: Readonly<Record<QuickActionId, FeatureId>> = {
  taxiCard: 'taxiCard',
  phrases: 'phrasebook',
  emergency: 'emergency',
  arrivalGuide: 'arrivalGuide',
  deals: 'deals',
  checklist: 'checklist',
  nearbyFood: 'placesMap',
  addExpense: 'wallet',
  addPhotos: 'memories',
  exchange: 'exchange',
}

/** Quick action grid order per mode (proposal 6.2, Home item 5). */
const QUICK_ACTION_ORDER: Readonly<Record<AppMode, readonly QuickActionId[]>> = {
  visitor: ['taxiCard', 'phrases', 'emergency', 'arrivalGuide', 'exchange', 'checklist'],
  local: ['nearbyFood', 'addExpense', 'addPhotos', 'checklist'],
}

const LANGUAGE_BY_MODE: Readonly<Record<AppMode, Language>> = {
  visitor: 'en',
  local: 'ko',
}

export function isAppMode(value: unknown): value is AppMode {
  return typeof value === 'string' && (APP_MODES as readonly string[]).includes(value)
}

export function isFeatureEnabled(mode: AppMode, feature: FeatureId): boolean {
  return FEATURES[feature].modes.includes(mode)
}

export function enabledFeatures(mode: AppMode): FeatureId[] {
  return (Object.keys(FEATURES) as FeatureId[]).filter((f) => isFeatureEnabled(mode, f))
}

/** Quick actions for a mode, dropping any whose feature is switched off in that mode. */
export function quickActionsFor(mode: AppMode): QuickActionId[] {
  return QUICK_ACTION_ORDER[mode].filter((a) => isFeatureEnabled(mode, QUICK_ACTION_FEATURE[a]))
}

export function languageForMode(mode: AppMode): Language {
  return LANGUAGE_BY_MODE[mode]
}
