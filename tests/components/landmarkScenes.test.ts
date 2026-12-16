import { describe, expect, it } from 'vitest'
import { SCENES } from '../../src/components/landmarks/scenes'
import { TABS } from '../../src/config/navigation'

describe('landmark scenes', () => {
  it('has a scene for every main tab', () => {
    for (const tab of TABS) expect(SCENES[tab.id].length).toBeGreaterThan(3)
  })

  it('draws only valid numbers', () => {
    for (const parts of Object.values(SCENES)) {
      for (const part of parts) {
        expect(part.d).not.toMatch(/NaN|Infinity|undefined/)
        expect(part.d.startsWith('M')).toBe(true)
      }
    }
  })
})
