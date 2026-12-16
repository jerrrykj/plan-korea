// "서울 · Seoul": the trip's city with its name in the other language, when it is a known destination.
import en from '../../i18n/en.json'
import ko from '../../i18n/ko.json'

const EN = en.destinations as Record<string, string>
const KO = ko.destinations as Record<string, string>

export function cityLine(city: string): string {
  const key = city.trim().toLowerCase()
  const slug = Object.keys(EN).filter((s) => s !== 'label' && s !== 'availableIn').find((s) => s === key || EN[s]?.toLowerCase() === key || KO[s] === city.trim())
  if (!slug || !EN[slug] || !KO[slug]) return city
  // Korean first in both modes: the visitor sees the name they will meet on signs.
  return `${KO[slug]} · ${EN[slug]}`
}
