// On-device translation with the browser's built-in Translator API (Chrome 138+ on desktop).
// No key and no server: the browser downloads a language model once. Other browsers return null.
import type { Lang } from '../../core/translate'

interface TranslatorLike {
  translate: (text: string) => Promise<string>
}
interface TranslatorStatic {
  availability: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<string>
  create: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<TranslatorLike>
}

function api(): TranslatorStatic | null {
  const t = (globalThis as { Translator?: TranslatorStatic }).Translator
  return t && typeof t.create === 'function' ? t : null
}

export const hasBrowserTranslator = (): boolean => api() !== null

const cache = new Map<string, Promise<TranslatorLike>>()

/** Some browsers expose the API but never answer (no model, blocked download): give up after this. */
export const TRANSLATE_TIMEOUT_MS = 20_000

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([promise, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))])
}

/** Translated text, or null when this browser cannot translate on the device. */
export function translateOnDevice(text: string, from: Lang, to: Lang): Promise<string | null> {
  return withTimeout(translateNow(text, from, to), TRANSLATE_TIMEOUT_MS).catch(() => null)
}

async function translateNow(text: string, from: Lang, to: Lang): Promise<string | null> {
  const t = api()
  if (!t) return null
  const pair = { sourceLanguage: from, targetLanguage: to }
  if ((await t.availability(pair)) === 'unavailable') return null
  const key = `${from}-${to}`
  if (!cache.has(key)) cache.set(key, t.create(pair))
  try {
    return await (await cache.get(key)!).translate(text)
  } catch {
    cache.delete(key)
    return null
  }
}
