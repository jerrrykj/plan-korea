// Outline scenes outside Seoul: Bulguksa and Cheomseongdae in Gyeongju, and a Dol hareubang in Jeju.
import { brackets, columns, doors, fieldStones, masonry, mountain, pine, railing, roof, stairs } from './hanok'
import { SceneBuilder, type Scene, type Tone } from './palette'
import { birds, bump, circ, cloud, ell, line, r1, rect, rng } from './primitives'
import { sky } from './scenesSeoul'

export function bulguksa(): Scene {
  const p = new SceneBuilder()
  const R = rng(31)
  p.add(cloud(270, 70, 1.2) + cloud(320, 140, 0.8), 'blue', 0.9)
  const ridge = (x: number) => 240 - 60 * bump(x, 260, 110) - 24 * bump(x, 60, 60)
  mountain(p, ridge)
  for (const x of [20, 96, 190, 300, 380]) pine(p, x, ridge(x) + 44, 26 + R() * 6, R)
  // a string of lotus lanterns
  const tones: Tone[] = ['red', 'sun', 'blue', 'jade', 'red']
  p.add('M0 112Q200 168 400 112', 'ink', 0.6)
  for (let i = 1; i < 10; i++) {
    const x = i * 40
    const t = x / 400
    const y = r1(112 + 112 * t * (1 - t) + 2)
    p.add(
      line(x, y - 2, x, y + 5) + `M${x - 10} ${y + 17}q-1 -10 10 -11q11 1 10 11q-10 7 -20 0ZM${x - 6} ${y + 9}q6 -7 12 0M${x - 3} ${y + 17}q3 -10 6 0` + line(x, y + 22, x, y + 30),
      tones[i % 5]!,
      0.8,
    )
  }
  roof(p, 110, 290, 296, 262, 48, 12, { japsang: 4 }) // Daeungjeon behind the gate
  // Dabotap (right) and Seokgatap (left) behind the corridors
  p.add(rect(332, 270, 28, 30) + 'M326 270l8 -6h24l8 6' + rect(336, 246, 20, 18) + 'M330 246l6 -5h20l6 5M340 241q6 -8 12 0' + line(346, 233, 346, 206) + line(342, 224, 350, 224) + line(343, 216, 349, 216), 'ink', 0.8)
  for (let i = 0; i < 3; i++) {
    const y = 290 - i * 20
    const w = 34 - i * 7
    p.add(rect(60 - w / 2 + 2, y - 10, w - 4, 10) + `M${r1(60 - w / 2 - 4)} ${y - 10}l4 -4h${w}l4 4`, 'ink', 0.8)
  }
  p.add(line(60, 230, 60, 212) + circ(60, 214, 2), 'ink', 0.8)
  // corridors (hoerang) on the terrace
  p.cut(rect(0, 352, 400, 44))
  roof(p, -30, 150, 348, 332, 26, 6, { tile: 5 })
  columns(p, 4, 144, 8, 354, 392)
  railing(p, 0, 148, 392, 8)
  roof(p, 250, 430, 348, 332, 26, 6, { tile: 5 })
  columns(p, 256, 396, 8, 354, 392)
  railing(p, 252, 400, 392, 8)
  // Jahamun gate
  p.cut(rect(150, 322, 100, 74))
  roof(p, 132, 268, 318, 292, 40, 12, { japsang: 3 })
  brackets(p, 150, 250, 322, 5)
  columns(p, 156, 244, 5, 348, 392)
  doors(p, 160, 240, 352, 388, 4)
  // stone terrace: dressed blocks framed by posts above, natural stones below
  p.cut(rect(0, 396, 400, 164))
  let frame = line(0, 442, 400, 442) + line(0, 446, 400, 446)
  for (let x = 0; x <= 400; x += 34) frame += rect(x, 402, 6, 40)
  p.add(rect(0, 396, 400, 6), 'ink', 0.9).add(frame, 'ink', 0.75)
  masonry(p, 0, 402, 400, 442, 8, 20, 12)
  fieldStones(p, 0, 448, 400, 510, 7)
  // Cheongungyo and Baegungyo, the double stair bridge
  p.cut('M150 512V470h20L176 446L182 396H218L224 446L230 470H250V512Z')
  p.add('M150 510V470h100V510', 'ink', 1).add('M170 510V496a30 22 0 0 1 60 0V510', 'ink', 1.1)
  let vs = ''
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1 + i / 8)
    vs += line(200 + 30 * Math.cos(a), 496 + 22 * Math.sin(a), 200 + 36 * Math.cos(a), 496 + 27 * Math.sin(a))
  }
  p.add(vs, 'ink', 0.6)
  stairs(p, 176, 224, 446, 470, 8)
  stairs(p, 182, 218, 396, 446, 14)
  let posts = 'M170 470L176 446M230 470L224 446M176 446L182 396M224 446L218 396'
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    posts += line(170 + 6 * t, 470 - 24 * t, 170 + 6 * t, 462 - 24 * t) + line(230 - 6 * t, 470 - 24 * t, 230 - 6 * t, 462 - 24 * t)
  }
  p.add(posts, 'ink', 0.8).add(line(0, 510, 400, 510), 'ink', 1)
  return {
    items: p.items,
    glows: [
      { cx: 200, cy: 140, rx: 200, ry: 60, tone: 'sun' },
      { cx: 130, cy: 250, rx: 140, ry: 80, tone: 'jade' },
      { cx: 200, cy: 360, rx: 150, ry: 80, tone: 'red' },
      { cx: 330, cy: 290, rx: 90, ry: 70, tone: 'blue' },
    ],
  }
}

/** Half width of Cheomseongdae's bottle-shaped body at height y. */
const half = (y: number) => {
  const t = (452 - y) / (452 - 200)
  return 32 + 26 * (1 - t) ** 1.6 + 7 * Math.sin(Math.PI * Math.min(1, t * 1.5)) * (1 - t)
}

export function cheomseongdae(): Scene {
  const p = new SceneBuilder()
  const R = rng(41)
  sky(p, 306, 104, 26)
  let st = ''
  for (let i = 0; i < 14; i++) {
    const x = R() * 400
    const y = 40 + R() * 130
    if (Math.hypot(x - 306, y - 104) > 44) st += `M${r1(x - 2.5)} ${r1(y)}h5M${r1(x)} ${r1(y - 2.5)}v5`
  }
  p.add(st, 'sun', 0.7, 1, 'night')
  p.add(cloud(46, 92, 1.1) + cloud(190, 58, 0.9), 'blue', 0.9)
  // royal tumuli of Daereungwon
  for (const [cx, w, h] of [[60, 90, 80], [150, 70, 56], [330, 110, 96]] as const) {
    let g = ''
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9
      const x = cx - w + 2 * w * t
      const y = 470 - h * Math.sin(Math.PI * t) * 0.98 + 8
      g += `M${r1(x)} ${r1(y)}l-2 6M${r1(x + 4)} ${r1(y + 1)}l1 6`
    }
    p.add(`M${cx - w} 470Q${r1(cx - w * 0.6)} ${470 - h} ${cx} ${470 - h}Q${r1(cx + w * 0.6)} ${470 - h} ${cx + w} 470`, 'jade', 1.2).add(g, 'jade', 0.55, 0.8)
  }
  for (let i = 0; i < 4; i++) pine(p, 232 + i * 12, 470, 26 + R() * 8, R)
  // body: 27 courses of stones
  let left = `M${r1(200 - half(452))} 452`
  let right = ''
  for (let y = 452; y >= 200; y -= 3) left += `L${r1(200 - half(y))} ${y}`
  for (let y = 200; y <= 452; y += 3) right += `L${r1(200 + half(y))} ${y}`
  p.cut(left + right + 'Z' + rect(104, 450, 192, 28) + rect(156, 178, 88, 30))
  p.add(left + right, 'ink', 1.3)
  let c = ''
  const step = (452 - 200) / 27
  for (let i = 0; i < 27; i++) {
    const y = 452 - i * step
    const hw = half(y)
    c += line(200 - hw, y, 200 + hw, y)
    const n = Math.max(6, Math.round(hw / 7))
    for (let k = 1; k < n; k++) {
      const x = 200 - hw + (2 * hw * (k + (i % 2 ? 0.5 : 0))) / n
      if (x < 200 + hw - 3) c += line(x, y, x, y - step)
    }
  }
  p.add(c, 'ink', 0.5, 0.9)
  p.add(rect(186, 316, 28, 26) + rect(183, 342, 34, 3), 'ink', 1.1)
  p.add(rect(158, 186, 84, 6) + rect(158, 194, 84, 6) + rect(166, 180, 6, 26) + rect(228, 180, 6, 26), 'ink', 1) // jeongjaseok
  let bs = ''
  for (let x = 118; x < 282; x += 20.5) bs += line(x, 452, x, 464)
  for (let x = 106; x < 294; x += 23.5) bs += line(x, 464, x, 476)
  p.add(rect(118, 452, 164, 12) + rect(106, 464, 188, 12), 'ink', 1.1).add(bs, 'ink', 0.55)
  // cosmos meadow and path
  p.add(line(0, 476, 400, 476), 'jade', 1).add('M180 476Q160 520 120 560M220 476Q240 520 280 560', 'ink', 0.7)
  const tones: Tone[] = ['red', 'sun', 'red', 'blue']
  for (let i = 0; i < 34; i++) {
    const x = R() * 400
    const y = 490 + R() * 62
    if (Math.abs(x - 200 - (y - 476) * 0.9 * (x < 200 ? -1 : 1)) < 30) continue
    let pet = ''
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4
      pet += `M${r1(x)} ${r1(y)}Q${r1(x + 6 * Math.cos(a - 0.35))} ${r1(y + 6 * Math.sin(a - 0.35))} ${r1(x + 6.5 * Math.cos(a))} ${r1(y + 6.5 * Math.sin(a))}Q${r1(x + 6 * Math.cos(a + 0.35))} ${r1(y + 6 * Math.sin(a + 0.35))} ${r1(x)} ${r1(y)}`
    }
    p.add(line(x, y + 16, x + (R() - 0.5) * 6, y + 4), 'jade', 0.6).add(pet + circ(x, y, 1.4), tones[i % 4]!, 0.55)
  }
  return {
    items: p.items,
    glows: [
      { cx: 306, cy: 104, rx: 80, ry: 80, tone: 'sun' },
      { cx: 80, cy: 420, rx: 130, ry: 80, tone: 'jade' },
      { cx: 200, cy: 320, rx: 90, ry: 150, tone: 'blue' },
      { cx: 340, cy: 520, rx: 120, ry: 60, tone: 'red' },
    ],
  }
}

export function hareubang(): Scene {
  const p = new SceneBuilder()
  const R = rng(53)
  sky(p, 330, 108, 22, true)
  p.add(cloud(50, 100, 1.2) + cloud(200, 70, 0.8), 'blue', 0.9)
  p.add(birds([[110, 150, 1], [132, 140, 0.8]]), 'ink', 0.7, 1, 'day')
  // Seongsan Ilchulbong: tuff cone with crater rim and ridges
  let rg = 'M150 220q30 -8 60 0'
  for (let i = 0; i < 14; i++) {
    const x = 58 + i * 18
    rg += `M${x} 298Q${x + 6} ${r1(270 - 6 * Math.sin(i))} ${x + 15} ${236 + Math.abs(7 - i) * 2}`
  }
  p.add('M30 300Q48 238 110 220Q150 210 176 216L186 226L198 216Q246 214 276 244Q300 268 316 300', 'jade', 1.3).add(rg, 'jade', 0.6, 0.85)
  let sea = ''
  for (let y = 310; y < 350; y += 12) for (let x = ((y / 12) % 2) * 16; x < 400; x += 32) sea += `M${x} ${y}q6 -4 12 0`
  p.add(sea, 'blue', 0.7)
  // batdam: black basalt stone wall
  const R2 = rng(5)
  let wall = ''
  for (let x = 0; x < 400; ) {
    const w = 12 + R2() * 12
    const h = 12 + R2() * 6
    wall += `M${r1(x)} 386L${r1(x + 2)} ${r1(386 - h)}L${r1(x + w * 0.5)} ${r1(384 - h - R2() * 4)}L${r1(x + w - 1)} ${r1(386 - h + 2)}L${r1(x + w)} 386Z`
    wall += circ(x + w * 0.4, 386 - h * 0.5, 1) + circ(x + w * 0.7, 386 - h * 0.35, 0.8)
    x += w + 1
  }
  p.add(wall, 'ink', 0.6).add(line(0, 386, 400, 386), 'ink', 0.9)
  // canola field
  for (let i = 0; i < 40; i++) {
    const fx = R() * 400
    const fy = 396 + R() * 44
    if (fx > 140 && fx < 260) continue
    let pet = ''
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + 0.4
      pet += ell(fx + 3 * Math.cos(a), fy + 3 * Math.sin(a), 2, 2)
    }
    p.add(line(fx, fy + 10, fx, fy + 3), 'jade', 0.5).add(pet, 'sun', 0.55)
  }
  // the statue
  p.cut('M148 556V432Q148 384 170 378Q156 360 158 334Q156 318 160 306Q148 306 146 304Q148 296 156 294Q200 248 244 294Q252 296 254 304Q250 306 242 304Q244 318 242 334Q244 360 230 378Q252 384 252 432V556Z')
  p.add('M150 548V432Q148 384 200 376Q252 384 250 432V548', 'ink', 1.4)
  p.add('M158 334Q158 292 200 290Q242 292 242 334Q242 376 200 380Q158 376 158 334Z', 'ink', 1.3)
  p.add('M146 304Q148 296 156 294Q200 250 244 294Q252 296 254 304Q250 306 244 302Q200 278 156 302Q150 306 146 304Z', 'ink', 1.3)
  p.add('M160 296Q200 230 240 296M196 262q4 -6 8 0', 'ink', 0.8)
  p.add(ell(181, 322, 12, 10) + ell(219, 322, 12, 10) + circ(181, 322, 4.2) + circ(219, 322, 4.2), 'ink', 1.1)
  p.add('M170 306q11 -7 22 -2M208 304q11 -5 22 2', 'ink', 0.9)
  p.add('M200 324Q188 350 191 356Q200 364 209 356Q212 350 200 324M193 356q-2 3 1 4M207 356q2 3 -1 4', 'ink', 1)
  p.add('M184 368Q200 374 216 368', 'ink', 1.1).add('M156 350q-4 10 2 18M244 350q4 10 -2 18', 'ink', 0.8)
  p.add('M156 442Q182 430 196 446Q202 452 210 446M244 470Q216 460 204 474Q198 480 190 474M160 470q20 -6 30 4', 'ink', 1.1)
  let pores = ''
  for (let i = 0; i < 46; i++) {
    const x = 160 + R() * 80
    const y = 390 + R() * 150
    if (!(y < 480 && y > 430 && x > 170 && x < 230)) pores += circ(x, y, r1(0.9 + R() * 0.8))
  }
  for (let i = 0; i < 20; i++) {
    const x = 170 + R() * 60
    const y = 340 + R() * 30
    if (Math.abs(x - 200) >= 14) pores += circ(x, y, r1(0.7 + R() * 0.5))
  }
  p.add(pores, 'ink', 0.5).add(rect(132, 548, 136, 8) + line(110, 556, 290, 556), 'ink', 1)
  return {
    items: p.items,
    glows: [
      { cx: 330, cy: 108, rx: 80, ry: 80, tone: 'sun' },
      { cx: 170, cy: 262, rx: 150, ry: 70, tone: 'jade' },
      { cx: 200, cy: 330, rx: 200, ry: 50, tone: 'blue' },
      { cx: 200, cy: 470, rx: 110, ry: 110, tone: 'red' },
    ],
  }
}
