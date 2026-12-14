// Icons for the Home quick actions (decorative, always next to the action's text label).
import { Svg, type IconProps } from './icons'

export const TaxiIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 16V12l1.6-4.2A2 2 0 0 1 8.5 6.5h7a2 2 0 0 1 1.9 1.3L19 12v4M5 16h14M5 16v2M19 16v2M5 12h14M9.5 4h5" />
    <circle cx="8" cy="14" r=".6" />
    <circle cx="16" cy="14" r=".6" />
  </Svg>
)
export const SpeechIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 5.5h11a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3.5V14.5H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z" />
    <path d="M17 9.5h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1v2.5l-3-2.5h-3" />
  </Svg>
)
export const SirenIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v2.5H5zM12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4" />
  </Svg>
)
export const PlaneIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10.5 13.5 3 11l1.5-1.5 8 .5 4-4a2 2 0 0 1 3 3l-4 4 .5 8L14.5 22 12 14.5" />
    <path d="M3 21h7" />
  </Svg>
)
export const TagIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9-9-9Z" />
    <circle cx="7.5" cy="7.5" r="1.3" />
  </Svg>
)
export const ChecklistIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="3.5" width="16" height="18" rx="2.5" />
    <path d="m8 9 1.5 1.5L12.5 7.5M8 15.5l1.5 1.5 3-3M15 9.5h1.5M15 16h1.5" />
  </Svg>
)
export const BowlIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 11h18a9 9 0 0 1-18 0ZM9 20h6M8 7.5c0-1.5 1-1.5 1-3M12 7.5c0-1.5 1-1.5 1-3M16 7.5c0-1.5 1-1.5 1-3" />
  </Svg>
)
export const CoinsIcon = (p: IconProps) => (
  <Svg {...p}>
    <ellipse cx="9" cy="7" rx="6" ry="3" />
    <path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M9 15v2.5c0 1.7 2.7 3 6 3s6-1.3 6-3V12c0-1.6-2.4-2.9-5.5-3" />
  </Svg>
)
export const CameraIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M3 8.5A2 2 0 0 1 5 6.5h2.2l1.5-2h6.6l1.5 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    <circle cx="12" cy="13" r="3.5" />
  </Svg>
)
