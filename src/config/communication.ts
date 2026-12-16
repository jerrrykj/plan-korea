// Fixed Korean content for the Communication Kit (proposal M8).

/** Korean national numbers (F8.4): urgent ones in red, then help lines for visitors. */
export const EMERGENCY_NUMBERS = [
  { id: 'police', number: '112', urgent: true },
  { id: 'fire', number: '119', urgent: true },
  { id: 'travel', number: '1330', urgent: false, fromAbroad: '+82-2-1330' },
  { id: 'disease', number: '1339', urgent: false },
  { id: 'immigration', number: '1345', urgent: false, fromAbroad: '+82-2-1345' },
  { id: 'seoulDasan', number: '02-120', urgent: false },
] as const

/** Official pages the numbers above were read on (F7.3 style: source + date). */
export const EMERGENCY_SOURCES = [
  'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140042&menuSn=376',
  'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140632&menuSn=454',
  'https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=140769&menuSn=450',
  'https://english.seoul.go.kr/',
] as const
export const EMERGENCY_CHECKED = '2026-12-16'
/** Embassy list (Ministry of Foreign Affairs), linked from the VisitKorea emergency page. */
export const EMBASSY_LIST_URL = 'https://www.mofa.go.kr/eng/index.do'

/** Phrase shown above the hotel address on the taxi card (also in phrases.json, topic "transport"). */
export const TAXI_PHRASE = '이 주소로 가 주세요.'
