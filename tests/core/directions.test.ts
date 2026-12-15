import { describe, expect, it } from 'vitest'
import { googleDirectionsUrl, kakaoDirectionsUrl } from '../../src/core/directions'

const hotel = { name: 'Hotel, Myeongdong', lat: 37.5636, lng: 126.9826 }
const palace = { name: '경복궁', lat: 37.576, lng: 126.9767 }

describe('kakaoDirectionsUrl', () => {
  it('builds the documented from/to link with encoded names', () => {
    expect(kakaoDirectionsUrl(hotel, palace)).toBe(
      `https://map.kakao.com/link/from/Hotel%20%20Myeongdong,37.5636,126.9826/to/${encodeURIComponent('경복궁')},37.576,126.9767`,
    )
  })
})

describe('googleDirectionsUrl', () => {
  it('asks for a transit route between the two points', () => {
    const url = new URL(googleDirectionsUrl(hotel, palace))
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/')
    expect(url.searchParams.get('origin')).toBe('37.5636,126.9826')
    expect(url.searchParams.get('destination')).toBe('37.576,126.9767')
    expect(url.searchParams.get('travelmode')).toBe('transit')
  })
})
