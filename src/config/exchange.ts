// Money exchange page content that is not text: tip order, map searches and the sources read
// on 2026-12-15 (tip texts are in the i18n files under exchange.tips).

export const EXCHANGE_TIPS = ['airport', 'myeongdong', 'bank', 'wowpass', 'cash', 'currency'] as const

/** Korean searches opened in the map apps (the apps search around where the user is). */
export const EXCHANGE_SEARCHES = { nearby: '환전소', myeongdong: '명동 환전소' } as const

export const EXCHANGE_SOURCES = [
  'https://creatrip.com/en/blog/1491/Korea-Money-Exchange',
  'https://wise.com/gb/currency-exchange/seoul',
  'https://www.haniseoul.com/travels/korea/currency-exchange-korea',
  'https://blog.trazy.com/complete-guide-to-south-korea-wowpass/',
  'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=1593864',
] as const

export const EXCHANGE_CHECKED = '2026-12-15'
