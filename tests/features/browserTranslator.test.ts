import { afterEach, describe, expect, it, vi } from 'vitest'
import { TRANSLATE_TIMEOUT_MS, translateOnDevice } from '../../src/features/communication/browserTranslator'

const g = globalThis as { Translator?: unknown }

afterEach(() => {
  delete g.Translator
  vi.useRealTimers()
})

describe('translateOnDevice', () => {
  it('returns null when the browser has no Translator API', async () => {
    expect(await translateOnDevice('hello', 'en', 'ko')).toBeNull()
  })

  it('translates with the browser API', async () => {
    g.Translator = {
      availability: async () => 'available',
      create: async () => ({ translate: async (t: string) => `KO:${t}` }),
    }
    expect(await translateOnDevice('hello', 'en', 'ko')).toBe('KO:hello')
  })

  it('gives up when the browser never answers', async () => {
    vi.useFakeTimers()
    g.Translator = { availability: () => new Promise(() => {}), create: () => new Promise(() => {}) }
    const result = translateOnDevice('hi', 'ko', 'en')
    await vi.advanceTimersByTimeAsync(TRANSLATE_TIMEOUT_MS + 1)
    expect(await result).toBeNull()
  })
})
