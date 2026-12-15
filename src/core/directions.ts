// Outbound route links between two points (hotel, previous stop, next stop). Links only:
// the map apps plan the route with live transit data, which this app does not have.

export interface MapPoint {
  name: string
  lat: number
  lng: number
}

const clean = (name: string) => name.replace(/[,/]/g, ' ').trim()

/** Kakao Map route (documented link format: map.kakao.com/link/from/{name},{lat},{lng}/to/...). */
export function kakaoDirectionsUrl(from: MapPoint, to: MapPoint): string {
  const part = (p: MapPoint) => `${encodeURIComponent(clean(p.name))},${p.lat},${p.lng}`
  return `https://map.kakao.com/link/from/${part(from)}/to/${part(to)}`
}

/** Google Maps route by public transport (Google has transit routes in Korea, not walking or driving). */
export function googleDirectionsUrl(from: MapPoint, to: MapPoint): string {
  const params = new URLSearchParams({
    api: '1',
    origin: `${from.lat},${from.lng}`,
    destination: `${to.lat},${to.lng}`,
    travelmode: 'transit',
  })
  return `https://www.google.com/maps/dir/?${params}`
}
