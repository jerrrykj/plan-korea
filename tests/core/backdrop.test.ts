import { describe, expect, it } from 'vitest'
import { rotatingScene } from '../../src/core/backdrop'

describe('rotatingScene', () => {
  const order = ['home', 'plan', 'explore', 'wallet', 'memories']
  it("starts on the tab's own scene and walks through all five", () => {
    expect([0, 1, 2, 3, 4, 5].map((tick) => rotatingScene(order, 'explore', tick))).toEqual(['explore', 'wallet', 'memories', 'home', 'plan', 'explore'])
  })
  it('falls back to the first scene for an unknown tab', () => {
    expect(rotatingScene(order, 'settings', 0)).toBe('home')
  })
})
