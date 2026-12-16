// Season marks for the season guide and the Home season card: blossom, sun, maple leaf, snowflake.
import { Svg, type IconProps } from './icons'

export const SEASON_ICONS = {
  spring: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 10c-2-3-1-6 0-7 1 1 2 4 0 7ZM14 12c3-2 6-1 7 0-1 1-4 2-7 0ZM12 14c2 3 1 6 0 7-1-1-2-4 0-7ZM10 12c-3 2-6 1-7 0 1-1 4-2 7 0Z" />
    </Svg>
  ),
  summer: (p: IconProps) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </Svg>
  ),
  autumn: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 21v-6M12 15 6.5 17l1-3L4 11l3-.5-1-4 3.5 2L12 3l2.5 5.5 3.5-2-1 4 3 .5-3.5 3 1 3Z" />
    </Svg>
  ),
  winter: (p: IconProps) => (
    <Svg {...p}>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />
    </Svg>
  ),
} as const
