// Translator helpers (English <-> Korean) for the Phrases page. Pure, no React, no network.
// The translation itself runs in the browser (on-device Translator API when the browser has it);
// otherwise the user opens Papago or Google Translate with the text.

export type Lang = 'en' | 'ko'

export const MAX_TRANSLATE_CHARS = 500

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힯]/g
const LATIN = /[a-z]/gi

/** Guess the language of the text: more Hangul than Latin letters = Korean. Null for no letters. */
export function detectLang(text: string): Lang | null {
  const ko = text.match(HANGUL)?.length ?? 0
  const en = text.match(LATIN)?.length ?? 0
  if (ko === 0 && en === 0) return null
  return ko >= en ? 'ko' : 'en'
}

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'ko' : 'en')

/** Trims and limits the text so links stay short. */
export function cleanText(text: string): string {
  return text.trim().replace(/\s+/g, ' ').slice(0, MAX_TRANSLATE_CHARS)
}

/** Web links that open the text in Papago and Google Translate (the user taps them; nothing is sent by the app). */
export function translateLinks(text: string, from: Lang, to: Lang): { papago: string; google: string } {
  const q = encodeURIComponent(cleanText(text))
  return {
    papago: `https://papago.naver.com/?sk=${from}&tk=${to}&st=${q}`,
    google: `https://translate.google.com/?sl=${from}&tl=${to}&text=${q}&op=translate`,
  }
}
