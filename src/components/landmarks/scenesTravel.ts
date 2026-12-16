// Scenes outside Seoul: Explore (Gwangan Bridge, Busan) and Memories (Bulguksa, Gyeongju).
// Detailed pen-and-ink line art in a 400 x 560 box; keep key shapes inside x 70–330 (phones crop the sides).
import { bricks, cablePoints, columns, fullRoof, hangers, lattice, skyline, stairs, truss, windows } from './draw'
import { birds, blossom, bump, circle, curve, moon, petals, reflection, stars, sun, waves, type Fn } from './nature'
import { canopy } from './solids'
import { BLUE, INK, JADE, RED, SUN, type ScenePart } from './palette'

const jangsan: Fn = (x) => 300 - 60 * bump(x, 80, 60) - 45 * bump(x, 320, 50)
const P0 = [130, 232] as const
const C0 = [200, 362] as const
const P1 = [270, 232] as const

function bridge(): string {
  let d = 'M0 400h400M0 410h400M0 352Q65 384 130 232Q200 362 270 232Q335 384 400 352'
  d += 'M124 440V226M136 440V226M264 440V226M276 440V226M122 226h16M262 226h16'
  for (const y of [244, 290, 336]) d += `M124 ${y}l12 36M136 ${y}l-12 36M264 ${y}l12 36M276 ${y}l-12 36`
  d += hangers(P0, C0, P1, 400, 16) + hangers([0, 352], [65, 384], P0, 400, 8) + hangers(P1, [335, 384], [400, 352], 400, 8)
  return d + 'M40 410v26M90 410v26M180 410v26M220 410v26M310 410v26M360 410v26'
}

const lights = cablePoints(P0, C0, P1, 12).map(([x, y]) => circle(x, y, 1.4)).join('')

export const gwangan: ScenePart[] = [
  { color: SUN, d: sun(300, 92, 18), w: 1.1, sky: 'day' },
  { color: SUN, d: moon(300, 92, 20), w: 1.1, sky: 'night' },
  { color: SUN, d: lights, w: 1.1 },
  { color: SUN, d: stars([[90, 70], [140, 112], [240, 60], [76, 150], [206, 128], [326, 168], [170, 40]]), w: 1, sky: 'night' },
  { color: JADE, d: canopy(12, -10, 410, jangsan, 7, 14), w: 1, o: 0.8 },
  {
    color: BLUE,
    d: skyline(31, 0, 400, 380, 20, 86) + 'M292 380V250l6-10 6 10V380M308 380V236l6-12 6 12V380M324 380V262l5-8 5 8V380' + windows(294, 256, 8, 120, 1, 20) + windows(310, 244, 8, 132, 1, 22),
    w: 0.8,
    o: 0.75,
  },
  { color: BLUE, d: bridge(), w: 1.2 },
  { color: BLUE, d: truss(0, 400, 400, 410, 10), w: 0.7 },
  { color: BLUE, d: waves(0, 400, 446, 11, 9, 22), w: 0.9 },
  { color: BLUE, d: reflection([130, 270], 418, 520), w: 1, o: 0.7 },
  { color: RED, d: 'M86 500h58l-9 12H95ZM114 500V466l18 26H114ZM114 474l-14 20h14M262 522h30l-5 7h-20ZM277 522v-16l10 13', w: 1.1 },
  { color: INK, d: birds([[96, 190], [112, 180], [84, 206]]), w: 1, sky: 'day' },
]

const toham: Fn = (x) => 300 - 60 * bump(x, 120, 80) - 40 * bump(x, 300, 70)
const lanternLine: Fn = (x) => 64 + ((x - 40) / 320) * 20 + 30 * Math.sin((Math.PI * (x - 40)) / 320)

function lanterns(offset: number): string {
  let d = ''
  for (let i = offset; i < 9; i += 4) {
    const x = 72 + i * 32
    const y = lanternLine(x)
    const cy = y + 14
    d += `M${x} ${y.toFixed(1)}v6M${x - 4} ${(y + 6).toFixed(1)}h8` + circle(x, cy, 7.5)
    d += `M${x - 3.5} ${(cy - 6.6).toFixed(1)}q-2.5 6.6 0 13.2M${x + 3.5} ${(cy - 6.6).toFixed(1)}q2.5 6.6 0 13.2M${x} ${(cy - 7.5).toFixed(1)}v15`
    d += `M${x - 7.5} ${cy.toFixed(1)}l-3 -3M${x + 7.5} ${cy.toFixed(1)}l3 -3M${x - 3} ${(cy + 7.5).toFixed(1)}l-1 7M${x} ${(cy + 7.5).toFixed(1)}v8M${x + 3} ${(cy + 7.5).toFixed(1)}l1 7`
  }
  return d
}

const BLOSSOMS: [number, number, number][] = [
  [40, 112, 4], [74, 100, 5], [100, 120, 3.5], [118, 92, 4], [132, 134, 5], [96, 156, 4], [150, 118, 3.5],
  [160, 146, 4.5], [176, 160, 3.5], [58, 128, 3], [140, 100, 3], [112, 172, 3.5], [24, 128, 3], [84, 84, 3],
]

export const bulguksa: ScenePart[] = [
  { color: SUN, d: moon(320, 190, 14) + stars([[250, 140], [290, 240], [60, 230], [350, 120]]), w: 1, sky: 'night' },
  { color: JADE, d: canopy(9, -10, 410, toham, 7, 13), w: 1.2 },
  { color: JADE, d: canopy(10, 30, 370, (x) => toham(x) + 26, 6, 11), w: 1 },
  { color: INK, d: curve(lanternLine, 40, 360), w: 0.8, o: 0.8 },
  { color: RED, d: lanterns(0), w: 1 },
  { color: SUN, d: lanterns(1), w: 1 },
  { color: BLUE, d: lanterns(2), w: 1 },
  { color: JADE, d: lanterns(3), w: 1 },
  { color: RED, d: 'M30 120C70 128 110 112 160 146M80 124c12-22 34-32 56-30M120 120c6 16 2 30-8 40M150 140c10 4 18 12 22 22', w: 1.4 },
  { color: RED, d: BLOSSOMS.map(([x, y, s]) => blossom(x, y, s)).join(''), w: 0.9 },
  { color: SUN, d: petals([[190, 190], [222, 214], [160, 236], [260, 186], [300, 220], [206, 266], [240, 250], [130, 206], [280, 262]]), w: 1 },
  { color: RED, d: fullRoof(100, 300, 304, 282, 60), w: 0.9, o: 0.6 },
  { color: RED, d: fullRoof(30, 370, 372, 334, 92), w: 1.2 },
  { color: RED, d: 'M66 382h268' + columns(80, 320, 7, 382, 424) + lattice(80, 320, 6, 388, 420), w: 0.9 },
  {
    color: BLUE,
    d:
      'M16 548V424h368v124M8 548h384' +
      bricks(16, 424, 120, 124, 14, 28) +
      bricks(264, 424, 120, 124, 14, 28) +
      bricks(136, 424, 128, 42, 14, 28) +
      stairs(136, 548, 8, 8, 7) +
      stairs(264, 548, 8, 8, 7, -1) +
      'M150 548v-26a14 14 0 0 1 28 0v26',
    w: 0.9,
  },
]
