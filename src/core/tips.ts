// Personal tips per place (stars + a short text) and tips received from friends. Pure, no React.
import { TIP_TEXT_MAX, type Tip } from '../data/tipShare'

export interface FriendTip extends Tip {
  from: string
}

export interface TipDraft {
  stars: number
  text: string
}

export type TipProblem = 'empty' | 'tooLong'

/** Checks a draft and stamps it with today's date. */
export function buildTip(placeId: string, draft: TipDraft, today: string): { tip: Tip } | { problem: TipProblem } {
  const text = draft.text.trim().replace(/\s+\n/g, '\n')
  if (!text) return { problem: 'empty' }
  if (text.length > TIP_TEXT_MAX) return { problem: 'tooLong' }
  const stars = Math.max(0, Math.min(5, Math.round(draft.stars)))
  return { tip: { placeId, stars, text, date: today } }
}

/** My tips: one per place, the new one replaces the old. */
export function upsertTip(tips: readonly Tip[], tip: Tip): Tip[] {
  return [...tips.filter((t) => t.placeId !== tip.placeId), tip]
}

export function removeTip(tips: readonly Tip[], placeId: string): Tip[] {
  return tips.filter((t) => t.placeId !== placeId)
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/**
 * Adds a friend's tips: one tip per friend and place; a newer (or same-day) tip from the same friend
 * replaces the old one, an older one is ignored.
 */
export function mergeFriendTips(
  existing: readonly FriendTip[],
  from: string,
  incoming: readonly Tip[],
): { tips: FriendTip[]; added: number; updated: number } {
  const tips = [...existing]
  let added = 0
  let updated = 0
  for (const tip of incoming) {
    const i = tips.findIndex((t) => t.placeId === tip.placeId && sameName(t.from, from))
    if (i < 0) {
      tips.push({ ...tip, from: from.trim() })
      added += 1
    } else if (tip.date >= tips[i]!.date && (tip.text !== tips[i]!.text || tip.stars !== tips[i]!.stars)) {
      tips[i] = { ...tip, from: tips[i]!.from }
      updated += 1
    }
  }
  return { tips, added, updated }
}

/** Friends' tips for one place, newest first. */
export function friendTipsFor(tips: readonly FriendTip[], placeId: string): FriendTip[] {
  return tips.filter((t) => t.placeId === placeId).sort((a, b) => b.date.localeCompare(a.date))
}

/** Remove everything received from one friend. */
export function removeFriend(tips: readonly FriendTip[], from: string): FriendTip[] {
  return tips.filter((t) => !sameName(t.from, from))
}
