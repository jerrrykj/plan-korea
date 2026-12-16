// Colours and the part type shared by the landmark scenes. Colours are CSS variables (see index.css),
// so the drawings switch to lighter night tones in the dark theme.
export const BLUE = 'var(--scene-blue)'
export const RED = 'var(--scene-red)'
export const SUN = 'var(--scene-sun)'
export const JADE = 'var(--scene-jade)'
export const INK = 'var(--scene-ink)'

/**
 * One stroke group of a scene. w = stroke width (default 1.5), dash = dashed, o = opacity (default 1),
 * sky = shown only in the day or only at night (sun versus moon and stars).
 */
export interface ScenePart {
  color: string
  d: string
  w?: number
  dash?: boolean
  o?: number
  sky?: 'day' | 'night'
}
