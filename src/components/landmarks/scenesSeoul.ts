// Seoul scenes: Home (Namsan + N Seoul Tower), Plan (Gwanghwamun), Wallet (Lotte World Tower).
// Detailed pen-and-ink line art in a 400 x 560 box; keep key shapes inside x 70–330 (phones crop the sides).
import { bricks, columns, fullRoof, lattice, skyline, tower, windows } from './draw'
import { birds, bump, circle, curve, koreanCloud, moon, reflection, stars, sun, waves, type Fn } from './nature'
import { canopy, cylinder, cylinderGrid, ellipse, frontArc, mast, ring, struts } from './solids'
import { BLUE, INK, JADE, RED, SUN, type ScenePart } from './palette'

const namsanGround: Fn = (x) => 500 - 34 * bump(x, 200, 150)

/** N Seoul Tower after a pen drawing: banded mast, stepped crown, two glass drums, struts, rings, shaft. */
function seoulTower(): string {
  let d = mast(200, 18, 40, 2, 6) + ellipse(200, 40, 7, 2) + frontArc(200, 43, 7, 2) + 'M193 40v3M207 40v3'
  d += mast(200, 43, 62, 4.5, 4) + ring(200, 62, 9, 2.4, 3)
  d += mast(200, 65, 86, 5.5, 4) + ring(200, 86, 11, 3, 3.5)
  d += mast(200, 89, 110, 7, 5)
  d += cylinder(200, 110, 116, 15, 3.5) + cylinder(200, 116, 123, 22, 4.5) + cylinder(200, 123, 131, 30, 5.5)
  d += 'M174 123v-9M180 120v-7M220 120v-7M226 123v-9'
  d += cylinder(200, 131, 161, 38, 7) + cylinderGrid(200, 131, 161, 38, 7, 12, 3)
  d += cylinder(200, 161, 204, 44, 8.5) + cylinderGrid(200, 161, 204, 44, 8.5, 14, 4)
  d += struts(200, 204, 12, 3, 44, 8.5, 16) + ellipse(200, 208, 12, 3)
  d += 'M188.5 208L186.5 452M211.5 208L213.5 452'
  d += ring(200, 376, 27, 5, 6) + ring(200, 410, 25, 5, 6)
  return d
}

function towerBase(): string {
  return (
    cylinder(200, 452, 486, 66, 9) + cylinderGrid(200, 452, 486, 66, 9, 16, 3) +
    'M112 492V446h48v46M108 446h56M120 446v-12h22v12M126 434v-8M136 434v-10' + windows(116, 452, 40, 34, 6, 4) +
    'M250 496V466h58v30M246 466h66' + windows(254, 470, 50, 22, 8, 3)
  )
}

export const namsan: ScenePart[] = [
  { color: SUN, d: sun(306, 118, 18), w: 1.1, sky: 'day' },
  { color: SUN, d: moon(306, 112, 16), w: 1.1, sky: 'night' },
  { color: INK, d: birds([[96, 120], [112, 110], [128, 124]]), w: 1, sky: 'day' },
  { color: BLUE, d: skyline(11, 0, 400, 512, 18, 54), w: 0.7, o: 0.55 },
  { color: BLUE, d: seoulTower(), w: 1.15 },
  { color: BLUE, d: towerBase(), w: 0.9 },
  { color: JADE, d: canopy(3, -10, 410, (x) => namsanGround(x) + 6, 9, 17), w: 1.1 },
  { color: JADE, d: canopy(4, -20, 420, (x) => namsanGround(x) + 34, 11, 20), w: 1.1 },
  { color: JADE, d: canopy(5, -20, 420, () => 560, 12, 22), w: 1.1 },
]

const bugak: Fn = (x) => 300 - 150 * bump(x, 200, 110)

export const gwanghwamun: ScenePart[] = [
  { color: SUN, d: sun(300, 84, 18), w: 1.1, sky: 'day' },
  { color: SUN, d: moon(300, 84, 16), w: 1.1, sky: 'night' },
  { color: BLUE, d: koreanCloud(78, 118, 0.8) + koreanCloud(250, 150, 0.6), w: 1, sky: 'day' },
  { color: INK, d: birds([[230, 110], [246, 100], [262, 116]]), w: 1, sky: 'day' },
  { color: JADE, d: canopy(5, -10, 410, bugak, 6, 12), w: 1.2 },
  { color: JADE, d: canopy(6, 110, 290, (x) => bugak(x) + 24, 5, 10), w: 1 },
  { color: RED, d: fullRoof(110, 290, 236, 212, 60) + columns(140, 260, 6, 240, 256), w: 0.9, o: 0.6 },
  { color: RED, d: fullRoof(60, 340, 300, 256, 90), w: 1.2 },
  { color: RED, d: 'M96 309h208' + columns(112, 288, 6, 309, 344) + lattice(112, 288, 5, 315, 340), w: 0.9 },
  { color: RED, d: fullRoof(8, 392, 384, 344, 92), w: 1.2 },
  { color: RED, d: 'M44 393h312' + columns(56, 344, 9, 393, 424), w: 1 },
  {
    color: BLUE,
    d:
      'M24 548V424h352v124M16 548h368' +
      bricks(24, 424, 352, 28, 14, 32) +
      bricks(24, 452, 56, 96, 14, 28) +
      bricks(124, 452, 44, 96, 14, 22) +
      bricks(232, 452, 44, 96, 14, 22) +
      bricks(320, 452, 56, 96, 14, 28) +
      'M168 548V488a32 32 0 0 1 64 0V548M80 548V500a22 22 0 0 1 44 0V548M276 548V500a22 22 0 0 1 44 0V548',
    w: 0.9,
  },
  { color: BLUE, d: 'M164 548V488a36 36 0 0 1 72 0V548', w: 1.3 },
]

const lotteHalf: Fn = (y) => 34 * ((y - 40) / 430) ** 0.62
const coaster: Fn = (x) => 470 - 70 * bump(x, 300, 12) - 50 * bump(x, 330, 10)

function castle(): string {
  return (
    'M66 470h94M96 470V384h32v86M96 384l16-48 16 48M112 336V316l12 5-12 5' +
    windows(100, 392, 24, 44, 2, 4) +
    'M72 470V404h18v66M72 404l9-28 9 28M81 376v-10l8 3-8 3M134 470V410h18v60M134 410l9-26 9 26' +
    'M90 440h6v-4h0M128 446h6M104 470v-20a8 8 0 0 1 16 0v20M76 420h10M138 424h10M76 436h10M138 440h10'
  )
}

function coasterTrack(): string {
  let d = curve(coaster, 282, 346, 0, 3) + curve(coaster, 282, 346, 5, 3)
  for (let x = 284; x <= 344; x += 6) d += `M${x} ${(coaster(x) + 5).toFixed(1)}V470`
  return d
}

export const lotte: ScenePart[] = [
  { color: SUN, d: moon(110, 96, 15) + stars([[160, 60], [250, 90], [320, 230], [80, 200]]), w: 1, sky: 'night' },
  { color: SUN, d: circle(296, 150, 22) + 'M296 128q-12 22 0 44M296 128q12 22 0 44', w: 1.1 },
  { color: RED, d: 'M280 166l8 22M312 166l-8 22M288 188h16v9h-16Z', w: 1 },
  { color: BLUE, d: koreanCloud(78, 110, 0.8) + koreanCloud(250, 250, 0.6), w: 1, sky: 'day' },
  { color: INK, d: birds([[110, 140], [126, 130], [96, 156]]), w: 1, sky: 'day' },
  { color: BLUE, d: skyline(21, 0, 400, 470, 16, 56), w: 0.8, o: 0.6 },
  { color: JADE, d: tower(200, 40, 470, lotteHalf, 10), w: 1 },
  { color: JADE, d: 'M200 40V20M200 20v-6M190 70l20 30M210 70l-20 30M186 96l28 36M214 96l-28 36', w: 1.2 },
  { color: BLUE, d: 'M122 470V432h156v38' + windows(126, 436, 148, 30, 14, 3), w: 0.9 },
  { color: RED, d: castle(), w: 1 },
  { color: RED, d: coasterTrack(), w: 0.9 },
  { color: BLUE, d: 'M0 486h400' + waves(0, 400, 494, 6, 9, 22), w: 0.9 },
  { color: JADE, d: reflection([186, 200, 214], 494, 548), w: 0.9, o: 0.7 },
  { color: JADE, d: canopy(8, -10, 112, () => 486, 6, 12) + canopy(9, 288, 410, () => 486, 6, 12), w: 1.1 },
]
