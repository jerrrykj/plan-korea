// My tips per place and tips received from friends (kept on this device, localStorage).
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { z } from 'zod'
import { mergeFriendTips, removeFriend, removeTip, upsertTip, type FriendTip } from '../core/tips'
import { TIP_NAME_MAX, TipSchema, type Tip } from '../data/tipShare'

export const TIPS_STORAGE_KEY = 'plan-korea-tips'

interface TipsState {
  mine: Tip[]
  friends: FriendTip[]
  /** Name shown to friends when sharing. */
  myName: string
  save: (tip: Tip) => void
  remove: (placeId: string) => void
  setMyName: (name: string) => void
  /** Adds a friend's shared tips; returns how many were new or changed. */
  addFromFriend: (from: string, tips: readonly Tip[]) => { added: number; updated: number }
  removeFriend: (from: string) => void
}

const FriendTipSchema = TipSchema.extend({ from: z.string().min(1).max(TIP_NAME_MAX) })
const valid = <T,>(schema: z.ZodType<T>, list: unknown): T[] =>
  (Array.isArray(list) ? list : []).flatMap((x) => {
    const r = schema.safeParse(x)
    return r.success ? [r.data] : []
  })

export const useTipsStore = create<TipsState>()(
  persist(
    (set, get) => ({
      mine: [],
      friends: [],
      myName: '',
      save: (tip) => set((s) => ({ mine: upsertTip(s.mine, tip) })),
      remove: (placeId) => set((s) => ({ mine: removeTip(s.mine, placeId) })),
      setMyName: (myName) => set({ myName: myName.slice(0, TIP_NAME_MAX) }),
      addFromFriend: (from, tips) => {
        const r = mergeFriendTips(get().friends, from, tips)
        set({ friends: r.tips })
        return { added: r.added, updated: r.updated }
      },
      removeFriend: (from) => set((s) => ({ friends: removeFriend(s.friends, from) })),
    }),
    {
      name: TIPS_STORAGE_KEY,
      version: 1,
      // Drop anything that is not valid (edited storage, older format).
      merge: (stored, current) => {
        const s = (stored ?? {}) as { mine?: unknown; friends?: unknown; myName?: unknown }
        return {
          ...current,
          mine: valid(TipSchema, s.mine),
          friends: valid(FriendTipSchema, s.friends),
          myName: typeof s.myName === 'string' ? s.myName.slice(0, TIP_NAME_MAX) : '',
        }
      },
    },
  ),
)
