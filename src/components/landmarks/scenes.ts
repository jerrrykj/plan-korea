// One large line-art scene per main tab, drawn in a 400 x 560 box (ground at the bottom).
// Each part is one path in one obangsaek colour. Pure data, no React.
import type { TabId } from '../../config/navigation'
import {
  birds,
  blossom,
  bricks,
  circle,
  columns,
  hangers,
  hanokRoof,
  petals,
  pines,
  roofTiles,
  roofTop,
  skyline,
  stairs,
  tower,
  waves,
  windows,
} from './draw'

export const BLUE = '#2d5be3'
export const RED = '#e0365a'
export const SUN = '#e5a100'
export const JADE = '#087a67'

export interface ScenePart {
  color: string
  d: string
}

/** Home: Namsan with N Seoul Tower, the cable car and the city below. */
const namsan: ScenePart[] = [
  { color: SUN, d: circle(318, 118, 30) + 'M318 70v-12M360 118h12M348 88l8-8' },
  { color: JADE, d: 'M0 476C60 448 110 372 168 338Q200 326 232 338C292 372 340 446 400 466M0 440C30 430 60 404 96 400' + pines([[120, 372], [138, 356], [262, 360], [282, 376], [300, 392], [102, 390]]) },
  {
    color: BLUE,
    d:
      'M184 336V316h32v20M180 316h40' +
      'M194 316V180M206 316V180M194 290h12M194 262h12M194 234h12M194 206h12' +
      'M176 180h48l-5-16H181ZM183 164h34l-4-14h-26ZM182 172h36M186 157h28' +
      'M195 150V122h10v28M200 122V44M196 104h8M196 86h8M197 68h6M198 54h4',
  },
  { color: RED, d: 'M20 470L156 356M96 406v10M88 416h16v14H88ZM88 422h16M150 360v6M144 366h12v10h-12Z' },
  { color: BLUE, d: skyline(0, 400, 560, [44, 28, 62, 36, 50, 24, 70, 40], 30) },
  { color: SUN, d: birds([[70, 140], [86, 128], [104, 146]]) },
]

/** Plan: Gwanghwamun, the two-roof gate on a stone base with three arches, Bugaksan behind. */
const PLAN_UPPER_TOP = roofTop(60, 340, 300, 256, 90)
const PLAN_LOWER_TOP = roofTop(8, 392, 384, 344, 92)
const gwanghwamun: ScenePart[] = [
  { color: JADE, d: 'M0 250C70 196 140 150 200 160C262 150 330 196 400 236' + pines([[40, 236], [360, 228]], 14) },
  { color: SUN, d: circle(88, 96, 22) },
  { color: RED, d: hanokRoof(60, 340, 300, 256, 90) + roofTiles(100, 300, () => 300, PLAN_UPPER_TOP, 7) },
  { color: RED, d: 'M96 300h208M96 308h208' + columns(112, 288, 6, 308, 344) + windows(118, 314, 164, 22, 8, 1) },
  { color: RED, d: hanokRoof(8, 392, 384, 344, 92) + roofTiles(48, 352, () => 384, PLAN_LOWER_TOP, 7) },
  { color: RED, d: 'M44 384h312M44 392h312' + columns(56, 344, 9, 392, 424) },
  {
    color: BLUE,
    d:
      'M24 548V424h352v124M16 548h368' +
      bricks(24, 424, 352, 42, 14, 32) +
      'M168 548V488a32 32 0 0 1 64 0V548M80 548V500a22 22 0 0 1 44 0V548M276 548V500a22 22 0 0 1 44 0V548',
  },
  { color: JADE, d: 'M10 548c4-14 16-14 20 0M370 548c4-14 16-14 20 0' },
  { color: SUN, d: birds([[250, 120], [268, 108], [290, 126]]) },
]

/** Explore: Gwangan Bridge in Busan at night, Haeundae towers on the horizon, waves and a boat. */
const P0: [number, number] = [130, 232]
const C0: [number, number] = [200, 362]
const P1: [number, number] = [270, 232]
const gwangan: ScenePart[] = [
  { color: SUN, d: circle(320, 104, 26) + 'M306 92a18 18 0 0 0 22 26' },
  { color: JADE, d: skyline(0, 400, 300, [24, 46, 30, 64, 38, 22, 52, 34], 22) },
  {
    color: BLUE,
    d:
      'M0 400h400M0 410h400' +
      'M126 440V230h8v210M266 440V230h8v210M126 260h8M266 260h8M126 330h8M266 330h8' +
      'M0 352Q65 384 130 232Q200 362 270 232Q335 384 400 352' +
      hangers(P0, C0, P1, 400, 14) +
      hangers([0, 352], [65, 384], P0, 400, 7) +
      hangers(P1, [335, 384], [400, 352], 400, 7) +
      'M40 410v26M90 410v26M180 410v26M220 410v26M310 410v26M360 410v26',
  },
  { color: BLUE, d: waves(0, 400, 452, 10, 10, 24) },
  { color: RED, d: 'M52 496h58l-9 12H61ZM80 496V462l18 26H80ZM80 470l-14 20h14' },
  { color: SUN, d: birds([[70, 160], [88, 150], [54, 176]]) },
]

/** Wallet: Lotte World Tower over Seokchon Lake, the Lotte World castle and a balloon. */
const lotte: ScenePart[] = [
  { color: SUN, d: circle(320, 150, 24) + 'M302 166l10 26h16l10-26M312 192h16v10h-16Z' },
  {
    color: JADE,
    d:
      tower(206, 40, 470, (y) => 34 * ((y - 40) / 430) ** 0.62, 12) +
      'M206 52V470M206 40V22M196 70l20 30M216 70l-20 30M192 96l28 36M220 96l-28 36',
  },
  { color: BLUE, d: 'M128 470V432h156v38' + windows(132, 436, 148, 30, 12, 2) },
  {
    color: RED,
    d:
      'M28 470V404h22v66M28 404l11-30 11 30M64 470V384h28v86M64 384l14-44 14 44M78 340V322l12 5-12 5' +
      'M106 470V412h18v58M106 412l9-24 9 24M70 470v-22a8 8 0 0 1 16 0v22M34 420h10M112 426h6',
  },
  { color: BLUE, d: 'M0 486h400' + waves(10, 390, 502, 5, 10, 22) },
  { color: JADE, d: pines([[340, 486], [356, 486], [372, 486], [20, 486]], 20) },
  { color: SUN, d: birds([[100, 120], [118, 110], [84, 136]]) },
]

/** Memories: Bulguksa temple on its stone terrace with the twin stairways, cherry blossoms in front. */
const MEM_TOP = roofTop(30, 370, 372, 334, 92)
const bulguksa: ScenePart[] = [
  { color: JADE, d: 'M0 300C80 250 150 228 220 248S340 240 400 266' + pines([[60, 276], [330, 256], [356, 262]], 14) },
  { color: RED, d: hanokRoof(30, 370, 372, 334, 92) + roofTiles(70, 330, () => 372, MEM_TOP, 7) },
  { color: RED, d: 'M66 372h268M66 380h268' + columns(80, 320, 7, 380, 424) + windows(86, 386, 228, 30, 10, 1) },
  {
    color: BLUE,
    d:
      'M16 548V424h368v124M8 548h384' +
      bricks(16, 424, 120, 124, 14, 28) +
      bricks(264, 424, 120, 124, 14, 28) +
      stairs(136, 548, 8, 8, 7) +
      stairs(264, 548, 8, 8, 7, -1) +
      'M150 548v-26a14 14 0 0 1 28 0v26',
  },
  { color: RED, d: 'M0 112C50 124 96 108 146 142M60 118c12-22 34-32 56-30M100 116c6 16 2 30-8 40' },
  {
    color: RED,
    d: blossom(40, 108) + blossom(74, 100, 5) + blossom(118, 92) + blossom(132, 134, 5) + blossom(96, 154) + blossom(18, 128, 3),
  },
  { color: SUN, d: petals([[180, 170], [222, 210], [160, 236], [260, 180], [300, 214], [206, 270]]) },
]

export const SCENES: Record<TabId, ScenePart[]> = {
  home: namsan,
  plan: gwanghwamun,
  explore: gwangan,
  wallet: lotte,
  memories: bulguksa,
}

export const SCENE_VIEWBOX = '0 0 400 560'
