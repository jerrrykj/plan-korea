// Provinces for public place data (Tier B, proposal F2.2 / F2.11 / 5.7).
// ldongCode = legal-district code as the TourAPI lists it (ldongCode2); newer records carry only this.
//   The API merges Gwangju and Jeonnam under one code (12) and gives Sejong a 5-digit code.
// areaCodes = older TourAPI area codes (some records still use only these), so both are queried.
// centers = rough middles, used only to pick the region of a trip from its hotel.
import type { LatLng } from '../core/geo.ts'

export interface Region {
  slug: string
  ldongCode: string
  areaCodes: readonly string[]
  centers: readonly LatLng[]
}

export const REGIONS: readonly Region[] = [
  { slug: 'seoul', ldongCode: '11', areaCodes: ['1'], centers: [{ lat: 37.5665, lng: 126.978 }] },
  { slug: 'incheon', ldongCode: '28', areaCodes: ['2'], centers: [{ lat: 37.4563, lng: 126.7052 }] },
  { slug: 'daejeon', ldongCode: '30', areaCodes: ['3'], centers: [{ lat: 36.3504, lng: 127.3845 }] },
  { slug: 'daegu', ldongCode: '27', areaCodes: ['4'], centers: [{ lat: 35.8714, lng: 128.6014 }] },
  {
    slug: 'gwangju-jeonnam',
    ldongCode: '12',
    areaCodes: ['5', '38'],
    centers: [{ lat: 35.1595, lng: 126.8526 }, { lat: 34.8679, lng: 126.991 }],
  },
  { slug: 'busan', ldongCode: '26', areaCodes: ['6'], centers: [{ lat: 35.1796, lng: 129.0756 }] },
  { slug: 'ulsan', ldongCode: '31', areaCodes: ['7'], centers: [{ lat: 35.5384, lng: 129.3114 }] },
  { slug: 'sejong', ldongCode: '36110', areaCodes: ['8'], centers: [{ lat: 36.48, lng: 127.289 }] },
  { slug: 'gyeonggi', ldongCode: '41', areaCodes: ['31'], centers: [{ lat: 37.4138, lng: 127.5183 }] },
  { slug: 'gangwon', ldongCode: '51', areaCodes: ['32'], centers: [{ lat: 37.8228, lng: 128.1555 }] },
  { slug: 'chungbuk', ldongCode: '43', areaCodes: ['33'], centers: [{ lat: 36.6357, lng: 127.4917 }] },
  { slug: 'chungnam', ldongCode: '44', areaCodes: ['34'], centers: [{ lat: 36.5184, lng: 126.8 }] },
  { slug: 'gyeongbuk', ldongCode: '47', areaCodes: ['35'], centers: [{ lat: 36.4919, lng: 128.8889 }] },
  { slug: 'gyeongnam', ldongCode: '48', areaCodes: ['36'], centers: [{ lat: 35.4606, lng: 128.2132 }] },
  { slug: 'jeonbuk', ldongCode: '52', areaCodes: ['37'], centers: [{ lat: 35.7175, lng: 127.153 }] },
  { slug: 'jeju', ldongCode: '50', areaCodes: ['39'], centers: [{ lat: 33.4996, lng: 126.5312 }] },
]

export const DEFAULT_REGION = 'seoul'
