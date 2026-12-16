// Colours and the part type shared by the landmark scenes.
export const BLUE = '#2d5be3'
export const RED = '#e0365a'
export const SUN = '#e5a100'
export const JADE = '#087a67'
export const INK = '#151826'

/** One stroke group of a scene. w = stroke width (default 1.5), dash = dashed, o = opacity (default 1). */
export interface ScenePart {
  color: string
  d: string
  w?: number
  dash?: boolean
  o?: number
}
