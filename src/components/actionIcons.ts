// Icon and tint for each Home quick action.
import type { ReactElement } from 'react'
import type { QuickActionId } from '../config/modeFeatures'
import { BowlIcon, CameraIcon, ChecklistIcon, CoinsIcon, PlaneIcon, SirenIcon, SpeechIcon, TagIcon, TaxiIcon } from './actionIconShapes'
import type { IconProps } from './icons'

/** Icon and tint per quick action; the tint is a soft ground behind the icon. */
export const ACTION_ICONS: Readonly<Record<QuickActionId, { Icon: (p: IconProps) => ReactElement; tint: string }>> = {
  taxiCard: { Icon: TaxiIcon, tint: 'bg-amber-100 text-amber-800' },
  phrases: { Icon: SpeechIcon, tint: 'bg-accent-soft text-accent' },
  emergency: { Icon: SirenIcon, tint: 'bg-brand-red-soft text-brand-red' },
  arrivalGuide: { Icon: PlaneIcon, tint: 'bg-sky-100 text-sky-800' },
  deals: { Icon: TagIcon, tint: 'bg-rose-100 text-rose-800' },
  exchange: { Icon: CoinsIcon, tint: 'bg-emerald-100 text-emerald-800' },
  checklist: { Icon: ChecklistIcon, tint: 'bg-emerald-100 text-emerald-800' },
  nearbyFood: { Icon: BowlIcon, tint: 'bg-orange-100 text-orange-800' },
  addExpense: { Icon: CoinsIcon, tint: 'bg-amber-100 text-amber-800' },
  addPhotos: { Icon: CameraIcon, tint: 'bg-sky-100 text-sky-800' },
}
