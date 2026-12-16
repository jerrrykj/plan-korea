// Shared Tailwind classes for form controls, so every form looks the same.
export const INPUT_CLASS =
  'min-h-12 w-full rounded-2xl border border-edge/90 bg-surface/75 px-3.5 text-base text-slate-900 shadow-[inset_0_1px_2px_rgb(21_24_38/0.06)] placeholder:text-slate-400 transition focus:border-accent focus:bg-surface focus:outline-none focus:ring-4 focus:ring-accent/15 aria-[invalid=true]:border-red-500'

/** Main action: an obangsaek-blue pill. */
export const PRIMARY_BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-white shadow-[0_12px_24px_-12px_rgb(45_91_227/0.9)] hover:-translate-y-px hover:brightness-110 disabled:opacity-50 disabled:shadow-none'

/** Second action: a glass pill. */
export const SECONDARY_BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-edge/90 bg-surface/65 px-6 text-base font-semibold text-accent-strong shadow-card backdrop-blur-md hover:-translate-y-px hover:bg-surface/90 disabled:opacity-50'

/** Plan B: the jade-to-blue bar, reserved for the alternative. */
export const PLAN_B_BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-planb px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgb(11_143_121/0.8)] hover:-translate-y-px hover:brightness-110 disabled:opacity-50'

/** Small coloured pills (tools, stop actions): one obangsaek tint each, so every button has a colour. */
export const PILL = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-sm font-semibold disabled:opacity-40'
export const PILL_TONES = {
  blue: 'bg-accent-soft text-accent-strong hover:bg-accent hover:text-white',
  jade: 'bg-jade-soft text-jade hover:bg-jade hover:text-slate-50',
  sun: 'bg-sun-soft text-sun-ink hover:bg-sun',
  red: 'bg-brand-red-soft text-red-ink hover:bg-brand-red hover:text-white',
  ink: 'bg-slate-900/[0.06] text-slate-800 hover:bg-slate-900/10',
} as const
