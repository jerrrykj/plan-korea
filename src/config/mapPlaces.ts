// Places on the first-launch map of Korea: where they are, which side the photo bubble sits on
// (so neighbours do not overlap), and the photo's credit. Photos are Wikimedia Commons files,
// cropped to 260×260 in src/assets/onboarding/<id>.jpg on 2026-12-16 (imported, so the one-file build has them); names are i18n keys onboarding.place.<id>.
// The array order is the dashed trip route drawn on the map (a loop back to Seoul).

export type BubbleSide = 'up' | 'down' | 'left' | 'right'

export interface MapPlace {
  id: string
  lat: number
  lng: number
  side: BubbleSide
  author: string
  license: string
  source: string
}

export const MAP_PLACES: readonly MapPlace[] = [
  {
    id: 'seoul',
    lat: 37.5796,
    lng: 126.977,
    side: 'left',
    author: '서울관광 아카이브',
    license: 'KOGL Type 1',
    source: 'https://commons.wikimedia.org/wiki/File:%EA%B4%91%ED%99%94%EB%AC%B8_%EC%9B%94%EB%8C%80.jpg',
  },
  {
    id: 'sokcho',
    lat: 38.119,
    lng: 128.4655,
    side: 'right',
    author: 'Taewangkorea',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Dinosaur_Ridge_of_Seoraksan.jpg',
  },
  {
    id: 'andong',
    lat: 36.539,
    lng: 128.5183,
    side: 'up',
    author: 'Bernard Gagnon',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Hahoe_Folk_Village_02.jpg',
  },
  {
    id: 'gyeongju',
    lat: 35.79,
    lng: 129.332,
    side: 'right',
    author: 'Unknown author',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:Lotus_Flower_Bridge_and_Seven_Treasure_Bridge_at_Bulguksa_in_Gyeongju,_Korea.jpg',
  },
  {
    id: 'busan',
    lat: 35.1587,
    lng: 129.1604,
    side: 'down',
    author: 'Brit in Seoul',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Haeundae_Beach_May_2024.jpg',
  },
  {
    id: 'yeosu',
    lat: 34.744,
    lng: 127.767,
    side: 'down',
    author: 'Mobius6',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Yeosu_Odongdo_20180929_002.jpg',
  },
  {
    id: 'jeju',
    lat: 33.458,
    lng: 126.942,
    side: 'right',
    author: 'Korea.net / Korean Culture and Information Service',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg',
  },
  {
    id: 'jeonju',
    lat: 35.815,
    lng: 127.153,
    side: 'left',
    author: 'Bernard Gagnon',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Jeonju_Hanok_Maeul_01.jpg',
  },
]

const PHOTOS = import.meta.glob<string>('../assets/onboarding/*.jpg', { eager: true, import: 'default' })

/** Bundled photo URL for a map place (undefined if the file is missing). */
export function mapPhoto(id: string): string | undefined {
  return PHOTOS[`../assets/onboarding/${id}.jpg`]
}
