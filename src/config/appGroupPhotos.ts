// One photo per app group on "Apps to have", so each need is clear at a glance (a taxi, a subway
// train, a Korean table...). All from Wikimedia Commons under free licences, resized to 640 px and
// bundled with the app (they work offline). Credit is shown on each photo.
import type { AppGroup } from './usefulApps'
import food from '../assets/apps/food.jpg'
import language from '../assets/apps/language.jpg'
import maps from '../assets/apps/maps.jpg'
import stay from '../assets/apps/stay.jpg'
import taxi from '../assets/apps/taxi.jpg'
import trains from '../assets/apps/trains.jpg'
import transit from '../assets/apps/transit.jpg'

export interface GroupPhoto {
  src: string
  author: string
  license: string
  /** Commons file page (credit link). */
  source: string
  /** CSS object-position, when the subject is not in the middle of the photo. */
  position?: string
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`

export const APP_GROUP_PHOTOS: Record<AppGroup, GroupPhoto> = {
  maps: { src: maps, author: 'lumoplank', license: 'CC0', source: commons('Myeongdong, Seoul - Myeongdong3165.jpg') },
  taxi: { src: taxi, author: 'Joshua T. Garcia', license: 'CC0', source: commons('Taxi Cab in South Korea.jpg'), position: '50% 84%' },
  transit: { src: transit, author: 'LERK', license: 'CC BY-SA 4.0', source: commons('Seoul-metro-2009-20180916-103548.jpg') },
  trains: { src: trains, author: 'Minseong Kim', license: 'CC BY-SA 4.0', source: commons('KTX-Sancheon.jpg') },
  food: { src: food, author: 'Richy! (Flickr)', license: 'CC BY-SA 2.0', source: commons('Korean cuisine-Hanjeongsik-05.jpg') },
  stay: { src: stay, author: '최광모', license: 'CC0', source: commons('20151003최광모RX10DSC03016.JPG') },
  language: { src: language, author: 'Sgroey', license: 'CC BY-SA 4.0', source: commons('Myeongdong night market seoul 3.jpg') },
}
