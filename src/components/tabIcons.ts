// Icon for each bottom-navigation tab.
import type { ReactElement } from 'react'
import type { TabId } from '../config/navigation'
import { ExploreIcon, HomeIcon, MemoriesIcon, PlanIcon, WalletIcon, type IconProps } from './icons'

export const TAB_ICONS: Record<TabId, (p: IconProps) => ReactElement> = {
  home: HomeIcon,
  plan: PlanIcon,
  explore: ExploreIcon,
  wallet: WalletIcon,
  memories: MemoriesIcon,
}
