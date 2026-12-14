// Draft Korean addresses from the English road addresses in data/places-candidates.csv, so the student
// can find each place on Naver Map faster. Only roads in the dictionary below are converted; anything
// else gives null and the cell stays empty. Every draft is checked by the student before verifiedAt.

const GU: Readonly<Record<string, string>> = { 'Mapo-gu': '마포구', 'Seongdong-gu': '성동구', 'Seodaemun-gu': '서대문구' }

/** Road or neighbourhood names, romanized as in the sources -> Hangul. */
const NAMES: Readonly<Record<string, string>> = {
  'Achasan-ro': '아차산로', Dohwa: '도화', 'Dokmak-ro': '독막로', 'Donggyo-ro': '동교로', 'Hongik-ro': '홍익로',
  'Huiujeong-ro': '희우정로', 'Mangwon-ro': '망원로', 'Mapo-daero': '마포대로', 'Poeun-ro': '포은로', Sangwon: '상원',
  'Seogang-ro': '서강로', Seongdeokjeong: '성덕정', Seongji: '성지', 'Seongmisan-ro': '성미산로', 'Seongsu 1-ro': '성수일로',
  'Seongsu-iro': '성수이로', 'Seongsui-ro': '성수이로', 'Seoul Forest': '서울숲', Seoulsup: '서울숲', 'Tojeong-ro': '토정로',
  'Ttukseom-ro': '뚝섬로', 'Wangsimni-ro': '왕십리로', 'Wausan-ro': '와우산로', 'World Cup buk-ro': '월드컵북로',
  'World Cup-ro': '월드컵로', 'Yanghwa-ro': '양화로', 'Yeonhui-ro': '연희로', Yeonmujang: '연무장', 'Yeonnam-ro': '연남로',
  'Yeonnam-dong': '연남동', 'Seogyo-dong': '서교동',
}

/** "12-gil" -> "12길", "5an-gil" -> "5안길", "14na-gil" -> "14나길", "5ga-gil" -> "5가길". */
const SUB: Readonly<Record<string, string>> = { '': '', an: '안', na: '나', ga: '가', da: '다' }

/** "Yanghwa-ro 6-gil" -> "양화로6길", "Sangwon-gil" -> "상원길", "Yeonnam-ro" -> "연남로"; null when unknown. */
export function koreanRoad(road: string): string | null {
  const numbered = /^(.+?) (\d+)(an|na|ga|da)?-gil$/.exec(road)
  if (numbered) {
    const base = NAMES[numbered[1]!]
    return base ? `${base}${numbered[2]}${SUB[numbered[3] ?? '']}길` : null
  }
  const plainGil = /^(.+)-gil$/.exec(road)
  if (plainGil && NAMES[plainGil[1]!]) return `${NAMES[plainGil[1]!]}길`
  return NAMES[road] ?? null
}

/**
 * "1F, 15 Yeonnam-ro (note), Mapo-gu, Seoul" -> "서울 마포구 연남로 15";
 * "375-113 Yeonnam-dong, Mapo-gu, Seoul" -> "서울 마포구 연남동 375-113". Null when a part is unknown.
 */
export function draftKoreanAddress(addressEn: string): string | null {
  const parts = addressEn.replace(/\([^)]*\)/g, '').split(',').map((p) => p.trim())
  const gu = parts.map((p) => GU[p]).find(Boolean)
  const street = parts.map((p) => /^(\d+(?:-\d+)?) (.+-(?:ro|gil|daero|dong))$/.exec(p)).find(Boolean)
  if (!gu || !street) return null
  const road = koreanRoad(street[2]!)
  return road ? `서울 ${gu} ${road} ${street[1]}` : null
}
