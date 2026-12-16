// Colours and the scene model shared by the landmark outline scenes. Colours are CSS variables
// (see index.css and night.css), so the drawings switch to lighter night tones in the dark theme.
export const BLUE = 'var(--scene-blue)'
export const RED = 'var(--scene-red)'
export const SUN = 'var(--scene-sun)'
export const JADE = 'var(--scene-jade)'
export const INK = 'var(--scene-ink)'

export type Tone = 'ink' | 'blue' | 'red' | 'sun' | 'jade'

export const TONE_COLOR: Record<Tone, string> = { ink: INK, blue: BLUE, red: RED, sun: SUN, jade: JADE }

/** One stroke group. w = stroke width, o = opacity, sky = shown only by day or only at night. */
export interface ScenePart {
  color: string
  d: string
  w?: number
  o?: number
  sky?: 'day' | 'night'
}

/** A silhouette that hides every stroke drawn before it (things in front cover lines behind). */
export interface SceneCut {
  cut: string
}

export type SceneItem = ScenePart | SceneCut

/** Soft colour glow behind the lines: centre, radii and colour. */
export interface SceneGlow {
  cx: number
  cy: number
  rx: number
  ry: number
  tone: Exclude<Tone, 'ink'>
}

export interface Scene {
  items: SceneItem[]
  glows: SceneGlow[]
}

export const isCut = (item: SceneItem): item is SceneCut => 'cut' in item

/** Collects strokes and cuts in drawing order. */
export class SceneBuilder {
  readonly items: SceneItem[] = []

  add(d: string, tone: Tone = 'ink', w = 1.1, o = 1, sky?: 'day' | 'night'): this {
    if (d) this.items.push({ d, color: TONE_COLOR[tone], w, o, ...(sky ? { sky } : {}) })
    return this
  }

  cut(d: string): this {
    if (d) this.items.push({ cut: d })
    return this
  }
}
