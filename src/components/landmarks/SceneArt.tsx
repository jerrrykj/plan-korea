// Draws one outline scene: soft colour glows first, then the strokes. A cut item hides every stroke
// drawn before it (through an SVG mask), so things in front cover the lines behind them while the
// background stays transparent.
import { useId, type ReactNode } from 'react'
import { isCut, type Scene } from './palette'

const SKY_CLASS = { day: 'dark:hidden', night: 'hidden dark:inline' } as const
const TONES = ['blue', 'red', 'sun', 'jade'] as const

export function SceneArt({ scene }: { scene: Scene }) {
  const id = useId().replace(/:/g, '')
  const masks: ReactNode[] = []
  let body: ReactNode[] = []
  scene.items.forEach((item, i) => {
    if (isCut(item)) {
      const maskId = `${id}-m${i}`
      masks.push(
        <mask key={maskId} id={maskId} maskUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="660">
          <rect x="-50" y="-50" width="500" height="660" fill="#fff" />
          <path d={item.cut} fill="#000" />
        </mask>,
      )
      body = [
        <g key={maskId} mask={`url(#${maskId})`}>
          {body}
        </g>,
      ]
      return
    }
    body.push(
      <path
        key={i}
        d={item.d}
        stroke={item.color}
        strokeWidth={item.w ?? 1.1}
        opacity={item.o}
        className={item.sky ? SKY_CLASS[item.sky] : undefined}
      />,
    )
  })
  return (
    <>
      <defs>
        {TONES.map((tone) => (
          <radialGradient key={tone} id={`${id}-g-${tone}`}>
            <stop offset="0" style={{ stopColor: `var(--scene-glow-${tone})`, stopOpacity: 0.3 }} />
            <stop offset="0.55" style={{ stopColor: `var(--scene-glow-${tone})`, stopOpacity: 0.13 }} />
            <stop offset="1" style={{ stopColor: `var(--scene-glow-${tone})`, stopOpacity: 0 }} />
          </radialGradient>
        ))}
        {masks}
      </defs>
      {scene.glows.map((g, i) => (
        <ellipse key={i} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill={`url(#${id}-g-${g.tone})`} stroke="none" />
      ))}
      {body}
    </>
  )
}
