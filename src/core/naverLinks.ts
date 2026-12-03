// Outbound links to Naver Map (F2.6, F2.9). Links only: nothing is scraped or embedded.

/** Naver Map search for the Korean place name. */
export function naverMapSearchUrl(nameKo: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(nameKo.trim())}`
}

/** The place page on Naver Map (where reviews are) if we have it, otherwise the search. */
export function naverReviewsUrl(place: { nameKo: string; naverUrl?: string }): string {
  return place.naverUrl ?? naverMapSearchUrl(place.nameKo)
}
