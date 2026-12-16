// One large detailed line-art scene per main tab (400 x 560 box, ground at the bottom).
import type { TabId } from '../../config/navigation'
import type { ScenePart } from './palette'
import { gwanghwamun, lotte, namsan } from './scenesSeoul'
import { bulguksa, gwangan } from './scenesTravel'

export type { ScenePart } from './palette'

export const SCENES: Record<TabId, ScenePart[]> = {
  home: namsan,
  plan: gwanghwamun,
  explore: gwangan,
  wallet: lotte,
  memories: bulguksa,
}

export const SCENE_VIEWBOX = '0 0 400 560'
