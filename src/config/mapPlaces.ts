// Places of the first-launch slideshow and its small map of Korea, with each photo's credit.
// Photos are Wikimedia Commons files, resized on 2026-12-16 to 1920 px (desktop) and 1080 px
// (phones) in src/assets/onboarding/hero/<id>-<width>.jpg; they are imported, so the one-file build
// has them. Names are i18n keys onboarding.place.<id> and onboarding.city.<id>.
// The array order is the trip route drawn on the map: a loop round the country, back to Seoul.

export interface MapPlace {
  id: string
  lat: number
  lng: number
  author: string
  license: string
  source: string
}

export const MAP_PLACES: readonly MapPlace[] = [
  {
    id: 'seoul',
    lat: 37.5796,
    lng: 126.977,
    author: '서울관광 아카이브',
    license: 'KOGL Type 1',
    source: 'https://commons.wikimedia.org/wiki/File:%EA%B4%91%ED%99%94%EB%AC%B8_%EC%9B%94%EB%8C%80.jpg',
  },
  {
    id: 'sokcho',
    lat: 38.119,
    lng: 128.4655,
    author: 'Taewangkorea',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Dinosaur_Ridge_of_Seoraksan.jpg',
  },
  {
    id: 'andong',
    lat: 36.539,
    lng: 128.5183,
    author: 'Bernard Gagnon',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Hahoe_Folk_Village_02.jpg',
  },
  {
    id: 'gyeongju',
    lat: 35.79,
    lng: 129.332,
    author: 'Unknown author',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Lotus_Flower_Bridge_and_Seven_Treasure_Bridge_at_Bulguksa_in_Gyeongju,_Korea.jpg',
  },
  {
    id: 'busan',
    lat: 35.1587,
    lng: 129.1604,
    author: 'Brit in Seoul',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Haeundae_Beach_May_2024.jpg',
  },
  {
    id: 'yeosu',
    lat: 34.744,
    lng: 127.767,
    author: 'Mobius6',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Yeosu_Odongdo_20180929_002.jpg',
  },
  {
    id: 'jeju',
    lat: 33.458,
    lng: 126.942,
    author: 'Korea.net / Korean Culture and Information Service',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg',
  },
  {
    id: 'jeonju',
    lat: 35.815,
    lng: 127.153,
    author: 'Bernard Gagnon',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Jeonju_Hanok_Maeul_01.jpg',
  },
]

const PHOTOS = import.meta.glob<string>('../assets/onboarding/hero/*.jpg', { eager: true, import: 'default' })

export interface HeroPhoto {
  /** 1080 px wide, for phones. */
  small: string
  /** 1920 px wide, for wide screens. */
  large: string
}

/** Bundled photo URLs for a slideshow place (undefined if a file is missing). */
export function heroPhoto(id: string): HeroPhoto | undefined {
  const small = PHOTOS[`../assets/onboarding/hero/${id}-1080.jpg`]
  const large = PHOTOS[`../assets/onboarding/hero/${id}-1920.jpg`]
  return small && large ? { small, large } : undefined
}
