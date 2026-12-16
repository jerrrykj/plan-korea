import { describe, expect, it } from 'vitest'
import { cleanText, detectLang, MAX_TRANSLATE_CHARS, otherLang, translateLinks } from '../../src/core/translate'

describe('detectLang', () => {
  it('tells Korean from English, mixed text by the most letters', () => {
    expect(detectLang('화장실 어디예요?')).toBe('ko')
    expect(detectLang('Where is the toilet?')).toBe('en')
    expect(detectLang('KTX 표 주세요')).toBe('ko')
    expect(detectLang('I want 김밥 please')).toBe('en')
    expect(detectLang('123 !?')).toBeNull()
  })
  it('flips the language', () => {
    expect(otherLang('en')).toBe('ko')
    expect(otherLang('ko')).toBe('en')
  })
})

describe('translate links', () => {
  it('cleans spaces and limits the length', () => {
    expect(cleanText('  a   b \n c ')).toBe('a b c')
    expect(cleanText('x'.repeat(900))).toHaveLength(MAX_TRANSLATE_CHARS)
  })
  it('opens Papago and Google with the languages and the encoded text', () => {
    const links = translateLinks('물 주세요', 'ko', 'en')
    expect(links.papago).toBe(`https://papago.naver.com/?sk=ko&tk=en&st=${encodeURIComponent('물 주세요')}`)
    expect(links.google).toContain('sl=ko&tl=en&text=')
  })
})
