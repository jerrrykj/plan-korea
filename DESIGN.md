---
name: Plan Korea
description: Bilingual Korea trip planner that keeps the day on track when plans break.
colors:
  obangsaek-blue: "#2d5be3"
  obangsaek-blue-deep: "#2148c4"
  obangsaek-blue-soft: "#e4eaff"
  dancheong-red: "#e0365a"
  dancheong-red-soft: "#ffe3e9"
  jade: "#087a67"
  jade-bright: "#17c3a5"
  jade-soft: "#d6f5ee"
  sun: "#ffc53d"
  sun-soft: "#fff3cf"
  ink: "#151826"
  ink-muted: "#5f6584"
  ink-faint: "#8f95b0"
  hairline: "#c6cadb"
  ground: "#f4f5fa"
typography:
  hero:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "-0.01em"
  label:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  hangul-mark:
    fontFamily: "Pretendard Variable, Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.06em"
rounded:
  control: "16px"
  tile: "20px"
  card: "24px"
  panel: "28px"
  hero: "32px"
  pill: "9999px"
spacing:
  gutter: "16px"
  card-pad: "20px"
  stack: "20px"
  nav-clearance: "112px"
components:
  button-primary:
    backgroundColor: "{colors.obangsaek-blue}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-secondary:
    backgroundColor: "rgb(255 255 255 / 0.65)"
    textColor: "{colors.obangsaek-blue-deep}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-plan-b:
    backgroundColor: "{colors.jade}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  pill-blue:
    backgroundColor: "{colors.obangsaek-blue-soft}"
    textColor: "{colors.obangsaek-blue-deep}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  pill-blue-hover:
    backgroundColor: "{colors.obangsaek-blue}"
    textColor: "#ffffff"
  pill-jade:
    backgroundColor: "{colors.jade-soft}"
    textColor: "{colors.jade}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  pill-sun:
    backgroundColor: "{colors.sun-soft}"
    textColor: "#7a4d00"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  pill-red:
    backgroundColor: "{colors.dancheong-red-soft}"
    textColor: "#a3173a"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  chip:
    backgroundColor: "rgb(255 255 255 / 0.65)"
    textColor: "#373b56"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  card:
    backgroundColor: "rgb(255 255 255 / 0.5)"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  input:
    backgroundColor: "rgb(255 255 255 / 0.75)"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "48px"
  icon-button:
    backgroundColor: "rgb(255 255 255 / 0.7)"
    textColor: "#373b56"
    rounded: "{rounded.pill}"
    size: "44px"
  hero-card:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.hero}"
    padding: "24px"
---

# Design System: Plan Korea

## Overview
**Creative North Star: "Obangsaek Glass"**

Seoul today, not a generic white planner: frosted glass panels float over four soft, fixed fields of the traditional five colours (오방색). The material is futuristic and transparent; the colour logic is centuries old. One painted-eave strip (dancheong) and an outlined Hangul word mark every page header, so each screen announces where you are in both languages without a word of chrome.

The app is used one-handed on the street and at a laptop at home. Everything that can be tapped is a pill, every pill carries a colour, and the one action that matters most when a plan breaks, Plan B, has its own gradient that nothing else may borrow. Text always sits on glass or on ink, never directly on a colour field. No raster imagery ships; icons are inline SVG.

The built primary action is an obangsaek-blue gradient pill, not the ink pill named in the original direction contract; ink is used for selected states (active chip, today's day pill) and the Home hero card.

**Key Characteristics:**
- Frosted glass (white 50%, 22px blur, white hairline) as the one surface material.
- Four blurred colour fields (blue, red, sun, jade) fixed behind every screen.
- Dancheong band on top of page headers and the hero card; the active tab carries the same colours as one blended field.
- Outlined Hangul watermark (오늘, 일정, 탐방, 지갑, 추억) per tab.
- Pills everywhere, each in one of five tones.
- Short ease-out motion on transform and opacity only.

## Colors
Five saturated Korean colours, each with a soft tint, over a cool blue-grey ink scale that replaces Tailwind's slate.

### Primary
- **Obangsaek Blue** (#2d5be3): primary action gradient (#4a76ff to #2d5be3 to #2148c4), links, focus ring, selection, caret, map accent.
- **Obangsaek Blue Deep** (#2148c4): secondary-button text, blue pill text, gradient end.
- **Obangsaek Blue Soft** (#e4eaff): blue pill fill.

### Secondary
- **Jade** (#087a67) and **Jade Bright** (#17c3a5): Plan B, done and visited states; Jade Soft (#d6f5ee) for jade pills.
- **Dancheong Red** (#e0365a): alerts, closed and crowded stops (red outline), today marker; Red Soft (#ffe3e9) for red pills, text #a3173a.

### Tertiary
- **Sun** (#ffc53d): today's day dot, checklist and prep tools; Sun Soft (#fff3cf) with text #7a4d00.

### Neutral
- **Ink** (#151826): text, active chip, selected day pill, hero card ground.
- **Ink Muted** (#5f6584): subtitles and secondary text; Ink Faint (#8f95b0) for placeholders and "other".
- **Hairline** (#c6cadb): map lines, dividers.
- **Ground** (#f4f5fa): page ground under the colour fields.

### Named Rules
**The Plan B Gradient Rule.** The jade-to-blue gradient (115deg, #0b8f79 to #2d5be3) appears only on Plan B controls. Wishes and memories have their own red-to-orange "spark" gradient (#e0365a to #c2410c); the blue primary gradient is for main actions. No fourth gradient.

**The Glass Carries Text Rule.** Text sits on glass, ink or a solid pill, never directly on a colour field or a glow.

**The Data Palette Rule.** Leaflet and Recharts read plain values from `src/config/theme.ts`, `categories.ts` and `expenseColors.ts`; these must match the tokens in `src/index.css`. No violet.

## Typography
**Font:** Pretendard Variable (fallbacks Pretendard, system-ui, Apple SD Gothic Neo, Noto Sans KR), one family for English and Korean. Body tracking -0.01em, headings -0.03em. Money and times use tabular figures (`.tabular`). Korean wraps at spaces (`word-break: keep-all`).

### Hierarchy
- **Hero** (800, 2.5rem, line-height 1): Home countdown headline on the ink card only.
- **Headline** (800, 1.75rem, 1.25): page header titles, clamped to two lines.
- **Title** (700, 1.125rem): card and section titles.
- **Body** (500, 0.875rem): the working size of the app; subtitles in Ink Muted.
- **Label** (600, 0.875rem): buttons, pills, chips; tab labels at 11px on phone, 15px on the desktop rail.
- **Hangul Mark** (900, 3.75rem, -0.06em, transparent fill, 1.5px stroke at blue 28%): header watermark only, aria-hidden.

## Layout
Phone first: a single centred column (max 448px) with 16px gutters, cards stacked 20px apart, and 112px bottom clearance for the floating tab bar, which sits 12px from the edges and respects the safe area. At `lg` (1024px) the tab bar becomes a 256px glass rail on the left with the app name and a dancheong strip; the content column widens to 672px with 32px side padding. Touch targets are at least 40px (pills, chips) and 44 to 56px for icon buttons and tabs. The colour fields are fixed and fill the window at every size.

## Elevation & Depth
Depth comes from glass over colour, plus two soft, blue-tinted shadows with an inner top highlight.

**Shadow Vocabulary**
- **card** (`0 1px 1px rgb(21 24 38 / 0.04), 0 12px 32px -14px rgb(38 52 130 / 0.22), inset 0 1px 0 rgb(255 255 255 / 0.75)`): every glass card, icon button, secondary button.
- **float** (`0 18px 40px -16px rgb(30 40 110 / 0.35), inset 0 1px 0 rgb(255 255 255 / 0.8)`): tab bar, bottom sheet, hero card.
- **Coloured glows** under gradient buttons (`0 12px 24px -12px` in the button's own colour at 0.8 to 0.9).

**The Glow Not Edge Rule.** Shadows are soft and tinted; no hard offset shadows.

## Shapes
Rounded and soft throughout. Inputs 16px; action tiles 20px; cards 24px; page headers, tab bar and bottom sheet 28px; hero card 32px; every button, pill and chip fully round. Borders are 1px white hairlines (85 to 90% white) on glass; state borders switch to jade (visited) or red (closed, crowded). The dancheong band is 6px tall in a repeating rhythm: blue 14, red 6, sun 10, white 3, jade 12, ink 3.

## Components
**Buttons.** Confident pills, 48px tall. Primary: blue gradient, white label, coloured glow, lifts 1px and brightens on hover. Secondary: glass pill with Blue Deep text. Plan B: 44px jade-to-blue gradient pill. Spark tiles (wishes, memories video): 56px, 20px radius, red-to-orange gradient. All presses scale to 0.97; disabled at 50% opacity without shadow.

**Pills (five tones).** 40px tool and stop-action pills: soft tint fill with deep text, filling with the full colour on hover. Tones: blue, jade, sun, red, ink (ink is 6% ink on glass). Every button carries one of these tones or a gradient above.

**Chips.** Filter toggles, 40px, glass with white hairline; active is solid ink with white text and `aria-pressed`.

**Cards.** One glass card for the whole app: 24px radius, 20px padding, card shadow. Stop cards use 70% white and change border for visited (jade) or closed (red).

**Inputs.** 48px glass fields, 16px radius, inset hairline shadow; focus goes white with a blue border and a 4px blue ring at 15%; invalid turns the border red.

**Landmark backdrop.** Each main tab has its own large hand-drawn outline of a famous Korean place: clean outlines only (no fill, no shading) in the five scene colours, with a few soft colour glows behind (radial gradients in `--scene-glow-*`). Things in front hide the lines behind them through SVG masks (`cut` items), so the background stays transparent. Built in `src/components/landmarks/` (`primitives.ts`, `hanok.ts` for roofs with tile courses, rafter ends, brackets, dancheong beams, columns, doors, stone work and pines; scenes in `scenesSeoul.ts` and `scenesTravel.ts`; drawn by `SceneArt.tsx`): Home = N Seoul Tower on Namsan with the city wall and love locks, Plan = Gwanghwamun under Bugaksan with haetae, Explore = a Dol hareubang in front of Seongsan Ilchulbong, Wallet = Cheomseongdae among the royal tombs of Gyeongju, Memories = Bulguksa with its stone stair bridge under lotus lanterns. Lines use `--scene-*` colours (deep obangsaek by day, pale at night) at 34% (night 38%) opacity with a light 1.5px blur, so text in front stays easy to read. Parts marked day or night swap the sun for the moon. Phones show the full height (1.55x the screen width, centred); desktop puts it on the right 62%. Scenes crossfade; decorative only.

**Light and dark.** Settings → Appearance offers Automatic (light 6:00 to 17:59, dark from 18:00; re-checked every minute), Light and Dark, stored as `theme` in the settings store; the logic is `src/core/theme.ts`. Dark is a `dark` class on `<html>` (set before the app loads by a small script in `index.html`, so a night visit never flashes white). It changes values, not class names: the slate scale flips, `surface` and `edge` (card fill and hairline, used as `bg-surface/..` and `border-edge/..` instead of white) turn night blue, soft tints and status colours darken, accents lift. `ink` stays dark in both. At night the page is a deep blue sky with dimmed colour fields, a field of stars (some twinkle) and dark map tiles. Text on a solid dark chip uses `text-slate-50`, so it flips with the chip.

**Navigation.** Floating glass bar (70% white, float shadow, 28px radius) with five tabs; the active tab is an "obang" pill: red, sun, jade and blue blended left to right (interpolated in oklch so no violet or mud appears), with a soft white highlight on top; it settles in from scale 0.9. On desktop it becomes the left rail.

**Page Header (signature).** Glass card, 28px radius, dancheong band along the top edge, optional back and settings icon buttons, the bilingual title, and the tab's outlined Hangul watermark at the right.

**Home Hero Card (signature).** Ink card, 32px radius, dancheong band on top, blurred blue and jade glows drifting slowly (the one ambient animation), hero headline and day dots (today a longer sun bar).

**Bottom Sheet.** Glass at 80% over the map, 28px radius, collapses to 128px and expands to 62% height (260ms, ease-out).

## Do's and Don'ts
### Do:
- **Do** build every surface from the `glass` utility and the one Card component.
- **Do** give every button a tone: blue gradient for the main action, glass for second, Plan B gradient for the alternative, or one of the five pill tones.
- **Do** animate only transform and opacity with ease-out cubic-bezier(0.23, 1, 0.32, 1) in 160 to 280ms; stagger lists 40ms apart, capped at 200ms.
- **Do** let `prefers-reduced-motion` switch off all animations and transitions.
- **Do** use inline SVG icons and tabular figures for money and times.
- **Do** keep Leaflet and Recharts colours in the config files in step with `src/index.css`.

### Don't:
- **Don't** use the Plan B gradient for anything except Plan B.
- **Don't** place text directly on a colour field or glow.
- **Don't** add raster imagery, emoji icons or violet.
- **Don't** use the dancheong band anywhere but page header tops, the desktop rail title and the hero card.
- **Don't** start an entrance from scale 0 or animate layout properties such as height or width.
- **Don't** use uppercase, letter-spaced eyebrow labels above or as section titles.
