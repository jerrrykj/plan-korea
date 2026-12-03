// Fixed Korean content for the Communication Kit (proposal M8).

/** Korean national numbers: police, fire and ambulance, Korea travel hotline (F8.4). */
export const EMERGENCY_NUMBERS = [
  { id: 'police', number: '112' },
  { id: 'fire', number: '119' },
  { id: 'travel', number: '1330' },
] as const

/** Phrase shown above the hotel address on the taxi card (also in phrases.json, topic "transport"). */
export const TAXI_PHRASE = '이 주소로 가 주세요.'
