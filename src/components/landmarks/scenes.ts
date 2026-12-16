// One detailed outline scene per main tab (400 x 560 box, ground at the bottom).
import type { TabId } from '../../config/navigation'
import type { Scene } from './palette'
import { gwanghwamun, namsan } from './scenesSeoul'
import { bulguksa, cheomseongdae, hareubang } from './scenesTravel'

export type { Scene, SceneItem, ScenePart, SceneCut, SceneGlow } from './palette'
export { isCut } from './palette'

export const SCENES: Record<TabId, Scene> = {
  home: namsan(),
  plan: gwanghwamun(),
  explore: hareubang(),
  wallet: cheomseongdae(),
  memories: bulguksa(),
}

export const SCENE_VIEWBOX = '0 0 400 560'
