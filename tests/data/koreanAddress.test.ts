// Draft Korean addresses for the checking tool.
import { describe, expect, it } from 'vitest'
import { draftKoreanAddress, koreanRoad } from '../../src/data/koreanAddress'

describe('koreanRoad', () => {
  it.each([
    ['Yeonnam-ro', '연남로'], ['Yanghwa-ro 6-gil', '양화로6길'], ['Hongik-ro 5an-gil', '홍익로5안길'],
    ['Wangsimni-ro 14na-gil', '왕십리로14나길'], ['Yeonmujang 5ga-gil', '연무장5가길'], ['Sangwon-gil', '상원길'],
    ['Seongsu 1-ro 6-gil', '성수일로6길'], ['Seoul Forest 4-gil', '서울숲4길'], ['Dohwa 2-gil', '도화2길'],
  ])('%s -> %s', (en, ko) => expect(koreanRoad(en)).toBe(ko))

  it('gives null for roads it does not know', () => {
    expect(koreanRoad('Dongmak-ro 3-gil')).toBeNull()
    expect(koreanRoad('Yeonmu-gil')).toBeNull()
  })
})

describe('draftKoreanAddress', () => {
  it('drops floors and notes and writes the Korean order', () => {
    expect(draftKoreanAddress('4F, 265 Donggyo-ro (source spells Donggyeo-ro), Mapo-gu, Seoul')).toBe('서울 마포구 동교로 265')
    expect(draftKoreanAddress('B1, 22-7 Seoul Forest 4-gil, Seongdong-gu, Seoul')).toBe('서울 성동구 서울숲4길 22-7')
    expect(draftKoreanAddress('375-113 Yeonnam-dong, Mapo-gu, Seoul')).toBe('서울 마포구 연남동 375-113')
  })

  it('gives null when the road or district is unknown', () => {
    expect(draftKoreanAddress('1F, 38 Dongmak-ro 3-gil, Mapo-gu, Seoul')).toBeNull()
    expect(draftKoreanAddress('15 Yeonnam-ro, Seoul')).toBeNull()
    expect(draftKoreanAddress('')).toBeNull()
  })
})
