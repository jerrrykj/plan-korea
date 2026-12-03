import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TAXI_PHRASE } from '../../src/config/communication'
import { findPhrases, normalize } from '../../src/core/phrases'
import { PHRASE_TOPICS, PhraseListSchema, type Phrase } from '../../src/data/phraseSchema'

const phrase = (id: string, topic: Phrase['topic'], ko: string, romanization: string, en: string): Phrase => ({ id, topic, ko, romanization, en })
const list = [
  phrase('a', 'restaurant', '메뉴판 주세요.', 'menyupan juseyo.', 'The menu, please.'),
  phrase('b', 'transport', '지하철역이 어디예요?', 'jihacheollyeogi eodiyeyo?', 'Where is the subway station?'),
  phrase('c', 'basics', '화장실이 어디예요?', 'hwajangsiri eodiyeyo?', 'Where is the restroom?'),
]

describe('phrasebook (F8.1)', () => {
  it('normalizes case, spaces and punctuation', () => {
    expect(normalize(' Where is? ')).toBe('whereis')
  })
  it('filters by topic', () => {
    expect(findPhrases(list, 'transport', '').map((p) => p.id)).toEqual(['b'])
    expect(findPhrases(list, 'all', '')).toHaveLength(3)
  })
  it('searches English, Korean and romanization', () => {
    expect(findPhrases(list, 'all', 'where is').map((p) => p.id)).toEqual(['b', 'c'])
    expect(findPhrases(list, 'all', '어디').map((p) => p.id)).toEqual(['b', 'c'])
    expect(findPhrases(list, 'all', 'MENYU').map((p) => p.id)).toEqual(['a'])
    expect(findPhrases(list, 'restaurant', 'where')).toEqual([])
  })
})

describe('phrases.json', () => {
  const phrases = PhraseListSchema.parse(JSON.parse(readFileSync('public/data/phrases.json', 'utf8')))
  it('has 80-120 valid phrases with unique ids (proposal 5.3)', () => {
    expect(phrases.length).toBeGreaterThanOrEqual(80)
    expect(phrases.length).toBeLessThanOrEqual(120)
  })
  it('covers every topic', () => {
    for (const topic of PHRASE_TOPICS) expect(phrases.some((p) => p.topic === topic), topic).toBe(true)
  })
  it('includes the phrase used on the taxi card', () => {
    expect(phrases.some((p) => p.ko === TAXI_PHRASE)).toBe(true)
  })
})
