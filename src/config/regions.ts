// Provinces for public place data (Tier B, proposal F2.2 / F2.11 / 5.7).
// ldongCode = legal-district code as the TourAPI lists it (ldongCode2); newer records carry only this.
//   The API merges Gwangju and Jeonnam under one code (12) and gives Sejong a 5-digit code.
// areaCodes = older TourAPI area codes (some records still use only these), so both are queried.
// The app picks a region through its destination (src/config/destinations.ts).

export interface Region {
  slug: string
  ldongCode: string
  areaCodes: readonly string[]
}

export const REGIONS: readonly Region[] = [
  { slug: 'seoul', ldongCode: '11', areaCodes: ['1'] },
  { slug: 'incheon', ldongCode: '28', areaCodes: ['2'] },
  { slug: 'daejeon', ldongCode: '30', areaCodes: ['3'] },
  { slug: 'daegu', ldongCode: '27', areaCodes: ['4'] },
  {
    slug: 'gwangju-jeonnam',
    ldongCode: '12',
    areaCodes: ['5', '38'],
  },
  { slug: 'busan', ldongCode: '26', areaCodes: ['6'] },
  { slug: 'ulsan', ldongCode: '31', areaCodes: ['7'] },
  { slug: 'sejong', ldongCode: '36110', areaCodes: ['8'] },
  { slug: 'gyeonggi', ldongCode: '41', areaCodes: ['31'] },
  { slug: 'gangwon', ldongCode: '51', areaCodes: ['32'] },
  { slug: 'chungbuk', ldongCode: '43', areaCodes: ['33'] },
  { slug: 'chungnam', ldongCode: '44', areaCodes: ['34'] },
  { slug: 'gyeongbuk', ldongCode: '47', areaCodes: ['35'] },
  { slug: 'gyeongnam', ldongCode: '48', areaCodes: ['36'] },
  { slug: 'jeonbuk', ldongCode: '52', areaCodes: ['37'] },
  { slug: 'jeju', ldongCode: '50', areaCodes: ['39'] },
]

export const DEFAULT_REGION = 'seoul'
