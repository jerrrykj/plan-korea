// Apps and official sites for what Plan Korea does not do itself (directions, taxi, subway map,
// restaurant booking, trains, transit card, translation). Links only: Plan Korea never logs in
// to, books through or copies these services. Each link was opened on LINKS_CHECKED.
export const LINKS_CHECKED = '2026-12-16'

export type AppGroup = 'maps' | 'taxi' | 'transit' | 'booking' | 'language'

export interface UsefulApp {
  id: string
  /** Brand name, shown as is in both languages. */
  name: string
  group: AppGroup
  url: string
}

export const APP_GROUPS: readonly AppGroup[] = ['maps', 'taxi', 'transit', 'booking', 'language']

export const USEFUL_APPS: readonly UsefulApp[] = [
  { id: 'naverMap', name: 'Naver Map', group: 'maps', url: 'https://map.naver.com/' },
  { id: 'kakaoMap', name: 'KakaoMap', group: 'maps', url: 'https://map.kakao.com/' },
  { id: 'kakaoT', name: 'Kakao T', group: 'taxi', url: 'https://www.kakaocorp.com/page/service/service/KakaoT' },
  { id: 'seoulMetro', name: 'Seoul Metro', group: 'transit', url: 'http://www.seoulmetro.co.kr/en/cyberStation.do' },
  { id: 'korail', name: 'Korail', group: 'transit', url: 'https://www.letskorail.com/' },
  { id: 'tmoney', name: 'T-money', group: 'transit', url: 'https://www.tmoney.co.kr/' },
  { id: 'catchTable', name: 'CatchTable', group: 'booking', url: 'https://www.catchtable.co.kr/' },
  { id: 'naverBooking', name: 'Naver Booking', group: 'booking', url: 'https://booking.naver.com/' },
  { id: 'papago', name: 'Papago', group: 'language', url: 'https://papago.naver.com/' },
  { id: 'visitKorea', name: 'VisitKorea', group: 'language', url: 'https://english.visitkorea.or.kr/' },
]
