// Shared Tailwind classes for form controls, so every form looks the same.
export const INPUT_CLASS =
  'min-h-12 w-full rounded-2xl border border-white/90 bg-white/75 px-3.5 text-base text-slate-900 shadow-[inset_0_1px_2px_rgb(21_24_38/0.06)] placeholder:text-slate-400 transition focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-accent/15 aria-[invalid=true]:border-red-500'

/** Main action: an ink pill. */
export const PRIMARY_BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-slate-900 px-6 text-base font-semibold text-white shadow-[0_10px_22px_-10px_rgb(21_24_38/0.6)] hover:-translate-y-px hover:bg-slate-800 disabled:opacity-50 disabled:shadow-none'

/** Second action: a glass pill. */
export const SECONDARY_BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/90 bg-white/65 px-6 text-base font-semibold text-slate-800 shadow-card backdrop-blur-md hover:-translate-y-px hover:bg-white/90 disabled:opacity-50'

/** Plan B: the jade-to-blue bar, reserved for the alternative. */
export const PLAN_B_BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-planb px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgb(11_143_121/0.8)] hover:-translate-y-px hover:brightness-110 disabled:opacity-50'
