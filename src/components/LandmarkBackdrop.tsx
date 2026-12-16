// Line drawings of famous Korean places behind every screen, seen through the glass cards.
// Decorative only (hidden from screen readers); one obangsaek colour per landmark.
import type { CSSProperties, ReactNode } from 'react'

interface Landmark {
  /** Name for code readers only; never shown. */
  id: string
  viewBox: string
  /** Width in px on a phone; scales up on wide screens. */
  width: number
  color: string
  /** Position inside the window (CSS values). */
  at: CSSProperties
  paths: ReactNode
}

const LANDMARKS: Landmark[] = [
  {
    id: 'n-seoul-tower',
    viewBox: '0 0 60 160',
    width: 58,
    color: '#2d5be3',
    at: { right: '6%', top: '15%' },
    paths: (
      <>
        <path d="M0 160C15 141 24 133 30 133s15 8 30 27" />
        <path d="M27 133V72M33 133V72M27 104h6M27 118h6" />
        <path d="M21 72h18l-3-12H24Z" />
        <path d="M24 60l2-8h8l2 8M30 52V10M28 22h4" />
      </>
    ),
  },
  {
    id: 'gwanghwamun',
    viewBox: '0 0 200 112',
    width: 190,
    color: '#e0365a',
    at: { left: '-4%', top: '36%' },
    paths: (
      <>
        <path d="M20 112V72h160v40" />
        <path d="M44 112V94a10 10 0 0 1 20 0v18M88 112V90a12 12 0 0 1 24 0v22M136 112V94a10 10 0 0 1 20 0v18" />
        <path d="M8 72c30-3 52-11 62-19h60c10 8 32 16 62 19M8 72q-4-4-5-10M192 72q4-4 5-10" />
        <path d="M62 53V41M84 53V41M116 53V41M138 53V41" />
        <path d="M38 41c22-3 37-11 44-18h36c7 7 22 15 44 18M38 41q-4-4-5-10M162 41q4-4 5-10M82 23q18-5 36 0" />
      </>
    ),
  },
  {
    id: 'lotte-world-tower',
    viewBox: '0 0 50 210',
    width: 44,
    color: '#087a67',
    at: { right: '10%', top: '50%' },
    paths: (
      <>
        <path d="M9 210C11 128 19 54 25 8c6 46 14 120 16 202" />
        <path d="M25 8V1M17 130h16M14 170h22M21 70h8" />
      </>
    ),
  },
  {
    id: 'cheomseongdae',
    viewBox: '0 0 60 92',
    width: 52,
    color: '#e5a100',
    at: { left: '7%', top: '64%' },
    paths: (
      <>
        <path d="M6 92h48v-7H6Z" />
        <path d="M13 85c-2-24 2-44 9-60h16c7 16 11 36 9 60" />
        <path d="M26 50h8v8h-8ZM16 70h28M19 38h22" />
        <path d="M20 25V15h20v10M17 15h26" />
      </>
    ),
  },
  {
    id: 'gwangan-bridge',
    viewBox: '0 0 240 70',
    width: 250,
    color: '#2d5be3',
    at: { left: '18%', bottom: '13%' },
    paths: (
      <>
        <path d="M0 56h240M0 62h240" />
        <path d="M80 56V8M160 56V8M76 8h8M156 8h8" />
        <path d="M0 50q40 0 80-38 40 30 80 0 40 38 80 38" />
        <path d="M100 56V30M120 56V38M140 56V30M40 56V44M200 56V44" />
      </>
    ),
  },
  {
    id: 'hallasan',
    viewBox: '0 0 200 62',
    width: 170,
    color: '#087a67',
    at: { right: '-6%', top: '30%' },
    paths: (
      <>
        <path d="M0 62C40 44 70 14 90 13q10 6 20 0c20 1 50 31 90 49" />
        <path d="M58 40q10-4 18 2M126 36q10-2 16 4" />
      </>
    ),
  },
  {
    id: 'seokgatap',
    viewBox: '0 0 60 124',
    width: 46,
    color: '#e0365a',
    at: { left: '40%', top: '8%' },
    paths: (
      <>
        <path d="M4 124h52v-12H4Z" />
        <path d="M11 112V96h38v16M4 96h52l-6-6H10Z" />
        <path d="M15 90V76h30v14M8 76h44l-5-5H13Z" />
        <path d="M19 71V60h22v11M12 60h36l-4-4H16Z" />
        <path d="M30 56V30M27 44h6M27 36h6" />
      </>
    ),
  },
]

export function LandmarkBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      {LANDMARKS.map((l) => (
        <svg
          key={l.id}
          viewBox={l.viewBox}
          fill="none"
          stroke={l.color}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute h-auto opacity-[0.32] lg:scale-125"
          style={{ ...l.at, width: l.width }}
        >
          {l.paths}
        </svg>
      ))}
    </div>
  )
}
