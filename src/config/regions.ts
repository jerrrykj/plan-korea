// Provinces for public place data (Tier B, proposal F2.2 / F2.11 / 5.7).
// areaCode = Korea Tourism Organization TourAPI area code; center = rough middle, used only to pick
// the region of a trip from its hotel.
import type { LatLng } from '../core/geo.ts'

export interface Region {
  slug: string
  areaCode: string
  center: LatLng
}

export const REGIONS: readonly Region[] = [
  { slug: 'seoul', areaCode: '1', center: { lat: 37.5665, lng: 126.978 } },
  { slug: 'incheon', areaCode: '2', center: { lat: 37.4563, lng: 126.7052 } },
  { slug: 'daejeon', areaCode: '3', center: { lat: 36.3504, lng: 127.3845 } },
  { slug: 'daegu', areaCode: '4', center: { lat: 35.8714, lng: 128.6014 } },
  { slug: 'gwangju', areaCode: '5', center: { lat: 35.1595, lng: 126.8526 } },
  { slug: 'busan', areaCode: '6', center: { lat: 35.1796, lng: 129.0756 } },
  { slug: 'ulsan', areaCode: '7', center: { lat: 35.5384, lng: 129.3114 } },
  { slug: 'sejong', areaCode: '8', center: { lat: 36.48, lng: 127.289 } },
  { slug: 'gyeonggi', areaCode: '31', center: { lat: 37.4138, lng: 127.5183 } },
  { slug: 'gangwon', areaCode: '32', center: { lat: 37.8228, lng: 128.1555 } },
  { slug: 'chungbuk', areaCode: '33', center: { lat: 36.6357, lng: 127.4917 } },
  { slug: 'chungnam', areaCode: '34', center: { lat: 36.5184, lng: 126.8 } },
  { slug: 'gyeongbuk', areaCode: '35', center: { lat: 36.4919, lng: 128.8889 } },
  { slug: 'gyeongnam', areaCode: '36', center: { lat: 35.4606, lng: 128.2132 } },
  { slug: 'jeonbuk', areaCode: '37', center: { lat: 35.7175, lng: 127.153 } },
  { slug: 'jeonnam', areaCode: '38', center: { lat: 34.8679, lng: 126.991 } },
  { slug: 'jeju', areaCode: '39', center: { lat: 33.4996, lng: 126.5312 } },
]

export const DEFAULT_REGION = 'seoul'
