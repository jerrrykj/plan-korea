// The 10 destinations the app covers (shown as "Available in ..."): the most visited places in Korea,
// combining foreign visitors (Agoda bookings 2026, Korea Tourism Data Lab) and Korean travellers
// (2025 National Travel Survey). Each one uses the public place file of its region (Tier B);
// Seoul also has the curated places (Tier A). Names are in i18n under "destinations".
import type { LatLng } from '../core/geo.ts'

export interface Destination {
  slug: string
  /** Region file in public/data/regions (see src/config/regions.ts). */
  region: string
  center: LatLng
  /** Map zoom when the destination is opened (about the city centre). */
  zoom: number
}

export const DESTINATIONS: readonly Destination[] = [
  { slug: 'seoul', region: 'seoul', center: { lat: 37.5663, lng: 126.9779 }, zoom: 13 },
  { slug: 'busan', region: 'busan', center: { lat: 35.1587, lng: 129.1604 }, zoom: 13 },
  { slug: 'jeju', region: 'jeju', center: { lat: 33.4996, lng: 126.5312 }, zoom: 13 },
  { slug: 'incheon', region: 'incheon', center: { lat: 37.4736, lng: 126.6216 }, zoom: 13 },
  { slug: 'gyeongju', region: 'gyeongbuk', center: { lat: 35.8346, lng: 129.2189 }, zoom: 13 },
  { slug: 'gangneung', region: 'gangwon', center: { lat: 37.7709, lng: 128.9469 }, zoom: 13 },
  { slug: 'sokcho', region: 'gangwon', center: { lat: 38.2047, lng: 128.5918 }, zoom: 13 },
  { slug: 'daegu', region: 'daegu', center: { lat: 35.8695, lng: 128.5939 }, zoom: 13 },
  { slug: 'jeonju', region: 'jeonbuk', center: { lat: 35.8151, lng: 127.153 }, zoom: 14 },
  { slug: 'yeosu', region: 'gwangju-jeonnam', center: { lat: 34.7461, lng: 127.7351 }, zoom: 13 },
]

export const DEFAULT_DESTINATION = 'seoul'
