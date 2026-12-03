// Phrasebook lookups (proposal F8.1). Pure, no React.
import type { Phrase, PhraseTopic } from '../data/phraseSchema'

/** Lower case, no spaces or punctuation, so "Where is" matches "whereis" and "어디예요?" matches "어디". */
export function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s.,!?'"“”‘’()/-]+/g, '')
}

/**
 * Phrases of one topic (or all topics), filtered by a search text that may be English,
 * Korean or romanization. An empty search keeps every phrase of the topic.
 */
export function findPhrases(phrases: readonly Phrase[], topic: PhraseTopic | 'all', query: string): Phrase[] {
  const q = normalize(query)
  return phrases.filter(
    (p) =>
      (topic === 'all' || p.topic === topic) &&
      (q === '' || [p.en, p.ko, p.romanization].some((text) => normalize(text).includes(q))),
  )
}
