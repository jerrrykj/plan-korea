// Seoul outline scenes: Gwanghwamun gate of Gyeongbokgung, and N Seoul Tower on Namsan.
import { brackets, columns, doors, haetae, lattice, masonry, mountain, pine, railing, roof } from './hanok'
import { SceneBuilder, type Scene, type Tone } from './palette'
import { birds, bump, circ, cloud, ell, fn, line, moon, r1, rays, rect, rng } from './primitives'

/** Sun by day, crescent moon at night. */
export function sky(p: SceneBuilder, x: number, y: number, rad: number, withRays = false) {
  p.add(circ(x, y, rad) + circ(x, y, rad + 6) + (withRays ? rays(x, y, rad + 11, rad + 18) : ''), 'sun', 1, 1, 'day')
  p.add(moon(x, y, rad), 'sun', 1.1, 1, 'night')
}

export function gwanghwamun(): Scene {
  const p = new SceneBuilder()
  const R = rng(17)
  sky(p, 322, 92, 20)
  p.add(cloud(48, 96, 1.25) + cloud(250, 64, 1), 'blue', 0.9)
  p.add(birds([[90, 140, 1], [112, 128, 0.8], [130, 146, 0.7]]), 'ink', 0.7, 1, 'day')
  const far = (x: number) => 262 - 105 * bump(x, 235, 62) - 40 * bump(x, 330, 50) - 30 * bump(x, 90, 70)
  const near = (x: number) => 282 - 40 * bump(x, 120, 80) - 28 * bump(x, 300, 70)
  mountain(p, far)
  mountain(p, near)
  for (const x of [22, 70, 336, 382]) pine(p, x, near(x) + 16, 30 + R() * 6, R)
  roof(p, -20, 90, 286, 272, 26, 6, { tile: 5 })
  roof(p, 310, 420, 286, 272, 26, 6, { tile: 5 })
  // palace wall with a tiled cap
  p.cut(rect(0, 294, 400, 40))
  let cap = ''
  for (let x = 2; x < 400; x += 5) cap += line(x, 296, x, 300)
  p.add(line(0, 296, 400, 296) + line(0, 300, 400, 300) + line(0, 330, 400, 330), 'ink', 0.8).add(cap, 'ink', 0.4)
  masonry(p, 0, 300, 400, 330, 10, 24, 8)
  // stone base with three arches
  p.cut(rect(54, 366, 292, 134) + rect(80, 250, 240, 120))
  masonry(p, 60, 388, 340, 492, 11, 26, 3)
  let crenel = ''
  for (let x = 58; x < 342; x += 12) crenel += rect(x, 370, 8, 8)
  p.add(rect(54, 378, 292, 10), 'ink', 0.9).add(crenel, 'ink', 0.7)
  const arch = (cx: number, w: number, top: number) => {
    let v = ''
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (1 + i / 10)
      v += line(cx + w * Math.cos(a), top + w + w * Math.sin(a), cx + (w + 9) * Math.cos(a), top + w + (w + 9) * Math.sin(a))
    }
    p.add(`M${cx - w - 9} 492V${top + w}A${w + 9} ${w + 9} 0 0 1 ${cx + w + 9} ${top + w}V492` + v, 'ink', 0.7)
    p.add(`M${cx - w} 492V${top + w}A${w} ${w} 0 0 1 ${cx + w} ${top + w}V492`, 'ink', 1.1)
    let door = line(cx, top + w * 0.25, cx, 492) + rect(cx - w + 3, top + w, 2 * w - 6, 492 - top - w - 2)
    for (let y = top + w + 8; y < 488; y += 9) for (let x = cx - w + 8; x < cx + w - 5; x += 8) door += circ(x, y, 0.9)
    p.add(door, 'red', 0.6)
  }
  arch(200, 26, 408)
  arch(122, 18, 430)
  arch(278, 18, 430)
  // lower wooden storey
  roof(p, 30, 370, 322, 282, 64, 18, { japsang: 5 })
  brackets(p, 72, 328, 330, 10)
  columns(p, 80, 320, 9, 356, 370)
  doors(p, 86, 314, 358, 369, 8)
  // upper storey with the name board
  columns(p, 120, 280, 6, 262, 282)
  lattice(p, 126, 274, 264, 280)
  p.add(rect(178, 254, 44, 18) + rect(181, 257, 38, 12), 'red', 0.8).add('M186 263h8M197 259v8M201 263h12', 'ink', 0.6)
  roof(p, 82, 318, 226, 186, 58, 16, { japsang: 5 })
  brackets(p, 112, 288, 232, 7)
  // guardians and the paved court
  haetae(p, 34, 500, 1)
  haetae(p, 366, 500, -1)
  let pave = line(0, 500, 400, 500)
  for (let i = -6; i <= 6; i++) pave += line(200 + i * 10, 500, 200 + i * 44, 560)
  for (let y = 512; y < 560; y += 14) pave += line(0, y, 400, y)
  p.add(pave, 'ink', 0.4, 0.7)
  return {
    items: p.items,
    glows: [
      { cx: 90, cy: 250, rx: 150, ry: 90, tone: 'jade' },
      { cx: 322, cy: 92, rx: 70, ry: 70, tone: 'sun' },
      { cx: 200, cy: 420, rx: 150, ry: 90, tone: 'red' },
      { cx: 300, cy: 180, rx: 110, ry: 70, tone: 'blue' },
    ],
  }
}

export function namsan(): Scene {
  const p = new SceneBuilder()
  const R = rng(23)
  sky(p, 76, 120, 16)
  p.add(cloud(270, 70, 1.2) + cloud(40, 190, 0.9), 'blue', 0.9)
  p.add(birds([[300, 140, 1], [322, 128, 0.8]]), 'ink', 0.7, 1, 'day')
  const hill = (x: number) => 430 - 150 * bump(x, 205, 115)
  p.add(fn(hill, 0, 400, 2), 'jade', 1.3)
  mountain(p, (x) => 470 - 60 * bump(x, 60, 90) - 50 * bump(x, 360, 80))
  // Hanyangdoseong wall along the ridge
  const wall = (x: number) => hill(x) + 14
  let wl = fn(wall, 10, 390, 2) + fn((x) => wall(x) + 7, 10, 390, 2)
  for (let x = 12; x < 388; x += 9) wl += `M${x} ${r1(wall(x))}v-5h5v5`
  p.add(wl, 'ink', 0.7)
  for (const x of [40, 110, 150, 262, 350]) pine(p, x, hill(x) + 52, 26 + R() * 6, R)
  // tower
  const tb = r1(hill(205) + 2)
  p.cut(rect(180, tb - 34, 50, 34) + `M196 ${tb - 34}L193 150H217L214 ${tb - 34}Z` + rect(178, 100, 54, 54) + rect(196, 40, 18, 62))
  let tw = ''
  for (let x = 190; x < 226; x += 6) tw += rect(x, tb - 30, 3, 5)
  for (let x = 184; x < 228; x += 7) tw += rect(x, tb - 17, 4, 8)
  p.add(rect(180, tb - 22, 50, 22) + rect(186, tb - 34, 38, 12), 'ink', 0.9).add(tw, 'blue', 0.55)
  p.add(`M198 ${tb - 34}L195 150M212 ${tb - 34}L215 150`, 'ink', 1.2)
  let seg = line(205, 152, 205, tb - 36)
  for (let y = 160; y < tb - 36; y += 12) {
    const k = (y - 150) / (tb - 184)
    seg += line(198 - 3 * (1 - k) + 0.2, y, 212 + 3 * (1 - k) - 0.2, y)
  }
  p.add(seg, 'ink', 0.5)
  p.add(ell(205, 150, 26, 5) + 'M179 150v-8M231 150v-8' + ell(205, 142, 26, 5), 'ink', 1)
  p.add('M181 142l4 -18M229 142l-4 -18' + ell(205, 124, 22, 4.5) + ell(205, 118, 22, 4.5) + 'M183 124v-6M227 124v-6', 'ink', 1)
  let win = ''
  for (let x = 184; x < 228; x += 4) win += line(x, 128, x, 138)
  p.add(win, 'blue', 0.6)
  p.add('M187 118l3 -12h30l3 12' + ell(205, 106, 15, 3), 'ink', 0.9)
  p.add('M201 106V44M209 106V44M197 86h16M198 70h14M199 56h12' + ell(205, 98, 8, 2) + ell(205, 78, 6, 1.6), 'ink', 0.9)
  p.add('M205 44V18' + circ(205, 16, 2.2), 'red', 1)
  // Palgakjeong pavilion
  const px = 300
  const py = r1(hill(300) + 8)
  p.cut(rect(px - 28, py - 28, 56, 26))
  roof(p, px - 36, px + 36, py - 30, py - 44, 18, 8, { tile: 4 })
  columns(p, px - 24, px + 24, 4, py - 26, py - 4)
  railing(p, px - 28, px + 28, py - 4, 7)
  // love-lock fence
  p.cut(rect(0, 506, 400, 54))
  let posts = ''
  for (let x = 10; x <= 390; x += 38) posts += rect(x - 3, 510, 6, 48)
  p.add(line(10, 520, 390, 520) + line(10, 532, 390, 532) + line(10, 536, 390, 536), 'ink', 0.9).add(posts, 'ink', 0.8)
  const tones: Tone[] = ['red', 'sun', 'blue', 'jade', 'ink']
  for (let i = 0; i < 54; i++) {
    const lx = r1(14 + i * 7 + R() * 2)
    const ly = 520 + ((i * 37) % 11)
    const t = tones[i % 5]!
    if (i % 9 === 4) p.add(`M${lx} ${ly + 3}c-4 -4 -2 -8 1 -6c3 -2 5 2 1 6ZM${r1(lx - 2)} ${ly - 1}a2 2 0 0 1 4 0`, t, 0.6)
    else p.add(`M${r1(lx - 2.5)} ${ly}a2.5 2.6 0 0 1 5 0v2` + rect(lx - 3.5, ly + 2, 7, 6) + circ(lx, ly + 5, 0.7), t, 0.6)
  }
  return {
    items: p.items,
    glows: [
      { cx: 205, cy: 120, rx: 70, ry: 120, tone: 'blue' },
      { cx: 76, cy: 120, rx: 60, ry: 60, tone: 'sun' },
      { cx: 150, cy: 380, rx: 170, ry: 90, tone: 'jade' },
      { cx: 300, cy: 520, rx: 140, ry: 50, tone: 'red' },
    ],
  }
}
