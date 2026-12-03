import { describe, expect, it } from 'vitest'
import { naverMapSearchUrl, naverReviewsUrl } from '../../src/core/naverLinks'

describe('naverLinks', () => {
  it('builds a Naver Map search URL for the Korean name', () => {
    expect(naverMapSearchUrl(' 명동교자 본점 ')).toBe(
      `https://map.naver.com/p/search/${encodeURIComponent('명동교자 본점')}`,
    )
  })

  it('uses the saved Naver place link for reviews when there is one', () => {
    expect(naverReviewsUrl({ nameKo: '경복궁', naverUrl: 'https://naver.me/x' })).toBe('https://naver.me/x')
  })

  it('falls back to the search when there is no saved link', () => {
    expect(naverReviewsUrl({ nameKo: '경복궁' })).toBe(naverMapSearchUrl('경복궁'))
  })
})
