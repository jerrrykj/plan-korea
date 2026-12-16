// Apps and official sites for what Plan Korea does not do itself (directions, taxi, subway map,
// restaurant booking, trains, transit card, translation). Links only: Plan Korea never logs in
// to, books through or copies these services. Each link was opened on LINKS_CHECKED.
// The icons are each site's own favicon, shown only to recognise the app (trademarks of their owners).
export const LINKS_CHECKED = '2026-12-16'

export type AppGroup = 'maps' | 'taxi' | 'transit' | 'booking' | 'language'

export interface UsefulApp {
  id: string
  /** Brand name, shown as is in both languages. */
  name: string
  group: AppGroup
  url: string
  /** Site icon file in public/icons/apps (downloaded once from the service's own site). */
  icon: string
}

export const APP_GROUPS: readonly AppGroup[] = ['maps', 'taxi', 'transit', 'booking', 'language']

export const USEFUL_APPS: readonly UsefulApp[] = [
  { id: 'naverMap', name: 'Naver Map', group: 'maps', url: 'https://map.naver.com/', icon: 'naverMap.png' },
  { id: 'kakaoMap', name: 'KakaoMap', group: 'maps', url: 'https://map.kakao.com/', icon: 'kakaoMap.png' },
  { id: 'kakaoT', name: 'Kakao T', group: 'taxi', url: 'https://www.kakaocorp.com/page/service/service/KakaoT', icon: 'kakaoT.png' },
  { id: 'seoulMetro', name: 'Seoul Metro', group: 'transit', url: 'http://www.seoulmetro.co.kr/en/cyberStation.do', icon: 'seoulMetro.jpg' },
  { id: 'korail', name: 'Korail', group: 'transit', url: 'https://www.letskorail.com/', icon: 'korail.png' },
  { id: 'tmoney', name: 'T-money', group: 'transit', url: 'https://www.tmoney.co.kr/', icon: 'tmoney.png' },
  { id: 'catchTable', name: 'CatchTable', group: 'booking', url: 'https://www.catchtable.co.kr/', icon: 'catchTable.png' },
  { id: 'naverBooking', name: 'Naver Booking', group: 'booking', url: 'https://booking.naver.com/', icon: 'naverBooking.png' },
  { id: 'papago', name: 'Papago', group: 'language', url: 'https://papago.naver.com/', icon: 'papago.png' },
  { id: 'visitKorea', name: 'VisitKorea', group: 'language', url: 'https://english.visitkorea.or.kr/', icon: 'visitKorea.png' },
]
