import { describe, expect, it } from 'vitest'
import { pickWikiPhoto, wikiSearchUrl } from '../../src/core/placePhoto'

const palace = { lat: 37.5796, lng: 126.977 }
const page = (index: number, lat: number, lon: number, extra: object = {}) => ({
  index, title: `P${index}`, fullurl: `https://en.wikipedia.org/wiki/P${index}`,
  thumbnail: { source: `https://img/${index}.jpg`, width: 640, height: 427 }, coordinates: [{ lat, lon }], ...extra,
})

describe('wikiSearchUrl', () => {
  it('asks the right Wikipedia for pages with a thumbnail and coordinates', () => {
    const url = new URL(wikiSearchUrl('경복궁', 'ko'))
    expect(url.host).toBe('ko.wikipedia.org')
    expect(url.searchParams.get('gsrsearch')).toBe('경복궁')
    expect(url.searchParams.get('origin')).toBe('*')
    expect(url.searchParams.get('prop')).toContain('coordinates')
  })
})

describe('pickWikiPhoto', () => {
  it('takes the first search hit close to the place', () => {
    const res = { query: { pages: { a: page(2, 37.5758, 126.9736), b: page(1, 37.5799, 126.9768) } } }
    expect(pickWikiPhoto(res, palace)).toMatchObject({ src: 'https://img/1.jpg', pageUrl: 'https://en.wikipedia.org/wiki/P1' })
  })
  it('ignores pages far away, without coordinates or without a photo', () => {
    const res = { query: { pages: {
      far: page(1, 35.1, 129.0),
      noCoords: page(2, 0, 0, { coordinates: undefined }),
      noPhoto: page(3, 37.5799, 126.9768, { thumbnail: undefined }),
    } } }
    expect(pickWikiPhoto(res, palace)).toBeNull()
  })
  it('handles empty or broken answers', () => {
    expect(pickWikiPhoto({}, palace)).toBeNull()
    expect(pickWikiPhoto(null, palace)).toBeNull()
  })
})
