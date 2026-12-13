# LIFEBridge AI: Design System (MASTER)

Single source of truth for colour, type, spacing and motion. Use no value that is not defined here. To add one, change this file first.

## 1. Direction

Calm civic-tech: editorial, clean, soft bento grid. A public-information leaflet that happens to be fast, not a dashboard or a startup landing page.

- Users may be stressed, on a small phone, in bright sun. Legibility beats style.
- Urgency is carried by the urgency scale only. The rest of the interface stays quiet.
- One primary action per screen.

## 2. Colour

Theme with CSS variables. Light is the default. Dark applies through `prefers-color-scheme`, with a manual override on `<html data-theme>`.

### Core

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F7F8F6` | `#0F161B` | Page |
| `--surface` | `#FFFFFF` | `#172128` | Cards, inputs |
| `--surface-muted` | `#EDF0EE` | `#1F2C34` | Section fill, skeletons |
| `--text` | `#14212B` | `#E8EEF0` | Body and headings |
| `--text-muted` | `#4A5A66` | `#A9B8C0` | Secondary text |
| `--border` | `#D5DCD9` | `#2C3B44` | Decorative dividers only |
| `--border-control` | `#6B7A83` | `#6F8591` | Input and button outlines |
| `--primary` | `#0B5C7A` | `#6CC3E0` | Actions, links |
| `--primary-hover` | `#084A63` | `#8AD2EA` | Hover and press |
| `--on-primary` | `#FFFFFF` | `#06222D` | Text on primary |
| `--primary-tint` | `#E1F0F5` | `#12303C` | Gemini node fill, linked-source highlight |
| `--focus` | `#0B5C7A` | `#8AD2EA` | Focus ring |
| `--caution` | `#A3214F` | `#FF8FB1` | "Do NOT do" accent only: left border, heading, icon. Never a fill, never urgency |

`--caution` is a crimson kept apart from `--critical` (CIE ΔE76 34 in light, 25 in dark), so a "Do NOT do" box never reads as an urgency level.

### Urgency scale

`solid` is for the urgency badge and the Call 112 button. `tint` is for card backgrounds, with `ink` text.

| Level | Token prefix | Light solid / on | Light tint / ink | Dark solid / on | Dark tint / ink | Lucide icon |
|---|---|---|---|---|---|---|
| Critical | `--critical` | `#B3261E` / `#FFFFFF` | `#FCE9E7` / `#8C1D18` | `#FF8A80` / `#2A0503` | `#3A1A18` / `#FFB4AB` | `Siren` |
| High | `--high` | `#A4470A` / `#FFFFFF` | `#FDEEE0` / `#7C3405` | `#FFA866` / `#2A1200` | `#38230F` / `#FFC599` | `TriangleAlert` |
| Medium | `--medium` | `#7A5D00` / `#FFFFFF` | `#FBF1CC` / `#5C4600` | `#E8C547` / `#221A00` | `#332B0D` / `#F2D97A` | `CircleAlert` |
| Low | `--low` | `#2E6B46` / `#FFFFFF` | `#E3F2E8` / `#1F4D31` | `#7FCB9A` / `#04210F` | `#15301F` / `#A8E0BB` | `Info` |

Variables per level: `--critical`, `--on-critical`, `--critical-tint`, `--critical-ink`, and the same for the other levels.

Urgency is never shown by colour alone. Always pair it with the icon and the translated word.

### Measured contrast

WCAG 2 ratios, computed from the hex values above. Text needs 4.5:1, UI boundaries 3:1. All pass.

| Foreground | Background | Kind | Light | Dark | Minimum |
|---|---|---|---|---|---|
| `--text` | `--bg` | Text | 15.37 | 15.57 | 4.5 |
| `--text-muted` | `--bg` | Text | 6.69 | 8.95 | 4.5 |
| `--primary` | `--bg` | Text | 6.98 | 9.14 | 4.5 |
| `--caution` | `--bg` | Text | 6.83 | 8.53 | 4.5 |
| `--border-control` | `--bg` | UI | 4.16 | 4.73 | 3 |
| `--focus` | `--bg` | UI | 6.98 | 10.85 | 3 |
| `--text` | `--surface` | Text | 16.38 | 13.95 | 4.5 |
| `--text-muted` | `--surface` | Text | 7.13 | 8.02 | 4.5 |
| `--primary` | `--surface` | Text | 7.43 | 8.19 | 4.5 |
| `--caution` | `--surface` | Text | 7.27 | 7.64 | 4.5 |
| `--border-control` | `--surface` | UI | 4.43 | 4.23 | 3 |
| `--focus` | `--surface` | UI | 7.43 | 9.72 | 3 |
| `--text` | `--surface-muted` | Text | 14.27 | 12.21 | 4.5 |
| `--text-muted` | `--surface-muted` | Text | 6.21 | 7.02 | 4.5 |
| `--primary` | `--surface-muted` | Text | 6.48 | 7.17 | 4.5 |
| `--caution` | `--surface-muted` | Text | 6.34 | 6.69 | 4.5 |
| `--border-control` | `--surface-muted` | UI | 3.86 | 3.71 | 3 |
| `--focus` | `--surface-muted` | UI | 6.48 | 8.51 | 3 |
| `--on-primary` | `--primary` | Text | 7.43 | 8.25 | 4.5 |
| `--on-primary` | `--primary-hover` | Text | 9.68 | 9.80 | 4.5 |
| `--primary` | `--primary-tint` | Text | 6.36 | 6.95 | 4.5 |
| `--text` | `--primary-tint` | Text | 14.03 | 11.84 | 4.5 |
| `--on-critical` | `--critical` | Text | 6.54 | 8.20 | 4.5 |
| `--critical-ink` | `--critical-tint` | Text | 7.79 | 9.22 | 4.5 |
| `--on-high` | `--high` | Text | 6.03 | 9.32 | 4.5 |
| `--high-ink` | `--high-tint` | Text | 7.86 | 9.68 | 4.5 |
| `--on-medium` | `--medium` | Text | 6.19 | 10.29 | 4.5 |
| `--medium-ink` | `--medium-tint` | Text | 7.96 | 10.04 | 4.5 |
| `--on-low` | `--low` | Text | 6.35 | 8.87 | 4.5 |
| `--low-ink` | `--low-tint` | Text | 8.38 | 9.53 | 4.5 |
| `--medium` | `--medium-tint` | UI (border) | 5.47 | 8.38 | 3 |

## 3. Typography

| Role | Family | Weights | Fallback |
|---|---|---|---|
| Display (headings) | Hind | 600, 700 | `system-ui, sans-serif` |
| Body and UI | Mukta | 400, 500, 700 | `system-ui, sans-serif` |

Both families include Latin and Devanagari, so English and Hindi use the same stack.

```
https://fonts.googleapis.com/css2?family=Hind:wght@600;700&family=Mukta:wght@400;500;700&display=swap
```

| Token | Size / line height | Use |
|---|---|---|
| `text-xs` | 14 / 20 | Meta, timestamps (smallest allowed) |
| `text-sm` | 16 / 24 | Labels, badges |
| `text-base` | 18 / 28 | Body |
| `text-lg` | 20 / 30 | Lead, card title (body font, 700) |
| `text-xl` | 24 / 36 | Section heading (display) |
| `text-2xl` | 30 / 44 | Page heading (display) |
| `text-3xl` | 36 / 52 | Reserved |
| `text-hero` | 36 / 44 | Hero headline, below 768px (display 700) |
| `text-hero-md` | 56 / 64 | Hero headline, 768px and up |
| `text-hero-lg` | 64 / 72 | Hero headline, 1024px and up |

- Sizes are in px at a 16px root. Implement them in `rem`.
- Keep the generous line heights: Devanagari matras clip when tight. Never set a line height below the token's. Measured with stacked marks (कृ, ह्रु, ठ्ठ), Devanagari ink can pass the line box by up to 2px at body sizes and 4px at heading sizes. Lines may touch, but nothing clips while overflow stays visible. So: never put `overflow: hidden` on Hindi text, except the excerpt clamp, which uses `text-xs` with a 24px line height (measured: ink stays inside).
- No all-caps. No letter-spacing changes, with one exception: the hero headline uses `-0.02em` when the page language is English (`:lang(en)`). Devanagari is never tracked.
- Hero headline in Hindi (`:lang(hi)`) uses line height 1.35 so matras stay clear.
- Hind has no 800 weight, so the hero uses 700.
- Line length at most 65 characters. Use tabular figures for phone numbers and times.

## 4. Spacing, grid, radius, shadow

Spacing (px): `1`=4, `2`=8, `3`=12, `4`=16, `6`=24, `8`=32, `12`=48, `16`=64. These match Tailwind's default steps.

Breakpoints: design at 375, then 768, 1024, 1440. Content max width 1040. Page gutter 16 (mobile), 32 (768 and up).

Bento grid: 1 column (mobile), 6 columns (768), 12 columns (1024). Gap 12 mobile, 16 above. Cards span by importance. DOM order equals visual and reading order.

| Radius | Value | Use |
|---|---|---|
| `--radius-sm` | 8px | Inputs, small controls |
| `--radius-md` | 12px | Buttons |
| `--radius-lg` | 20px | Cards |
| `--radius-full` | 9999px | Badges, sticky 112 button |

| Shadow | Light | Dark |
|---|---|---|
| `--shadow-1` | `0 1px 2px rgb(20 33 43 / 0.08)` | none (use border) |
| `--shadow-2` | `0 6px 20px rgb(20 33 43 / 0.12)` | `0 6px 20px rgb(0 0 0 / 0.45)` |

`--shadow-1` for resting cards. `--shadow-2` for the sticky button, sheets and menus.

## 5. Motion

| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 150ms | Press, hover |
| `--dur-base` | 200ms | Expand, toggle, fade |
| `--dur-slow` | 320ms | Section or result reveal |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Entering |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving (use `--dur-fast`) |

- Animate only `opacity` and `transform`. Maximum offset 12px. Stagger 40ms, at most 5 items.
- Motion explains a state change. No looping, pulsing, flashing, parallax or bounce.
- With `prefers-reduced-motion`, remove movement and stagger. Show the final state at once.
- Critical results and the 112 button never wait on an animation.
- One looping exception: a spinner with a text label, only for the indeterminate live-mode wait. It is static under reduced motion. Sample analysis uses staged progress steps that do not loop.
- The hero triage card builds once: connectors draw left to right (`scaleX`), nodes fade up with a 60ms stagger (all seven). It does not loop.
- Shared values live in `src/lib/motion.ts` and the CSS tokens in `src/index.css`.
- Sections containing urgency (demo, report) have no scroll reveal.
- Demo replay: four stages of 300ms (Reading, Understanding, Triage, Matching), then brief cards fade up 40ms apart (delay capped at the 5th). Labelled as a replay of a prepared sample. A critical sample keeps the whole brief visible; only the stage strip runs. Reduced motion skips the stages.
- Scenario switch: the brief body fades in (200ms). Critical briefs appear at once. Below 1024, list and brief slide 12px (transform only).
- Micro-interactions: buttons press to 97%, checkboxes pop on tick, the language indicator slides, linked-source chips grow 5% on hover, the toast rises 8px.

## 6. Components

All interactive elements: minimum 48 by 48px target (header controls and linked-source chips: 44 by 44px), 8px apart, `3px solid var(--focus)` outline with 2px offset on `:focus-visible`.

### Buttons

| Variant | Style | Use |
|---|---|---|
| Primary | `--primary` fill, `--on-primary` text | The one main action |
| Secondary | `--surface` fill, `--border-control` 1.5px, `--text` | Other actions |
| Quiet | No fill, `--primary` text, underlined | Tertiary |
| Emergency | `--critical` fill, `--on-critical`, `Phone` icon | Call 112 only |

- Height 48, horizontal padding 24, `text-sm` 700, `--radius-md`. Full width on mobile for Primary.
- Loading: keep the width, show a text label, set `aria-busy`. Spinner only as allowed in section 5.
- Sticky 112: a `tel:112` link, fixed bottom, inside `env(safe-area-inset-bottom)`. Reserve page padding and `scroll-padding-bottom` of 96px so it never covers content or focus.

### Cards

`--surface`, 1px `--border`, `--radius-lg`, `--shadow-1`, padding 16 (mobile) or 24. Urgency cards use the level's `tint` and `ink`, with a full 2px border in its `solid`. A card is clickable only if it contains a visible button or link. No cards inside cards.

### Badges

Height at least 28, padding 4 by 12, `text-sm` 500, `--radius-full`. Text may wrap, never truncate.

| Badge | Style |
|---|---|
| Urgency | Square-cornered (`--radius-sm`), level `tint` fill, `ink` text, 2px `solid` border, level icon and word. Never pill-shaped or solid: that shape belongs to Call 112 (solid `--critical`, `--radius-full`, `Phone` icon) |
| AI-generated, not confirmed | `--surface-muted`, `--text`, `Sparkles` icon. On every AI output block |
| Observed in media | `--surface`, `--border-control`, `Eye` icon |
| Reported by user | `--surface`, `--border-control`, `User` icon |
| Sample output | `--surface-muted`, `--text`. On every prepared sample |
| Verify before use | `--medium-tint`, `--medium-ink`, `CircleAlert` icon |

"Observed in media" and "Reported by user" are also separate titled sections, not only badges.

### Inputs

- Visible label above. A placeholder is never the label.
- Height at least 48, `text-base`, `--surface`, 1.5px `--border-control`, `--radius-sm`, padding 12 by 16.
- Error: border `--critical`, message below in `--critical-ink` on `--critical-tint` with icon, linked by `aria-describedby`. Say what to do next.
- Voice and photo: a labelled button with a visible state (recording, processing, done) and a text alternative. Recognised text stays editable before analysis.
- Never clear user input on error.

### Icons

Lucide only, 2px stroke, 20 or 24px. Decorative icons get `aria-hidden="true"`.

### Small chips

| Chip | Style | Use |
|---|---|---|
| Source | `--surface-muted`, `--text-muted`, `text-xs` 500, `--radius-full`, padding 2 by 8, Lucide icon 16px (`MessageSquare`, `Mic`, `Type`, `Image`) plus word | After each fact |
| Language | `--surface`, 1px `--border-control`, `--text`, `text-xs` 700 | `EN`, `HI`, `HI+EN` on each report. `aria-label` gives the full language name |

Chips use `text-xs` (14px) at minimum. Every chip pair is a tested token pair from section 2.

## 7. Layouts

### Header

Height 56px. Wordmark "LIFEBridge AI", nav links to real sections only (Demo, How it works, Trust & Safety, Report, Use cases), language toggle, theme toggle. No sign-in, pricing, version tag, search or analytics.

Below 1024px the links move into a "Sections" menu: a 48px button with `Menu` icon and visible word, `aria-expanded`, `aria-controls`. It opens a full-width list under the header (no overlay, no scroll lock). Escape and choosing a link close it and return focus to the button. The skip link stays first in tab order, and the Call 112 button stays visible with the menu open.

Header controls: a segmented `EN | हिन्दी` control (two buttons with `aria-pressed`, 44px tall) and an icon-only theme button (44 by 44, `Sun`/`Moon`, with `aria-label` and `title`). Below 1024px the theme button sits inside the menu and the menu button is icon-only with `aria-label` "Sections". These two are the only icon-only buttons allowed. Each has an `aria-label` in the page language, the standard focus ring, a 44px target and, at 768px and up, a text tooltip on hover and keyboard focus that Escape dismisses. The menu button has `aria-expanded`.

Nav links also include Future work.

### Hero spacing

Hero padding 32px top and bottom (both sizes), gaps 16px between headline, lead and button, 24px above the pipeline card. The Problem section sits between the hero and the demo, so the demo is not expected above the fold.

### Hero pipeline card

Static card, `--surface`, `--radius-lg`, `--shadow-1`. Three columns at 768px and up, stacked below:

1. Raw inputs: two sample report snippets, each with a source chip and a language tag.
2. Gemini step: one box, `--primary-tint` fill, `--primary` border, `Workflow` icon, label "Gemini".
3. Outputs: four plain rows with icons: Reported facts, Missing information, Next steps, Sourced contacts.

Connectors are 1.5px `--border-control` lines, hidden when stacked. Labelled "Sample data". Nothing animates or loops. This card is the hero's triage preview.

### Demo: split pane

Container `--surface`, 1px `--border`, `--radius-lg`. No fake window chrome.

**Inbox (left, 360px at 1024px and up).** Heading "Sample reports" and a "Sample data" badge. One row per sample, a `button` in a list:

- Source icon, title (`text-sm` 700), two-line excerpt (`text-xs`, `--text-muted`). The excerpt is the only text on the whole site allowed to clamp, because the full text is in the brief. Title, urgency pill and language tag always wrap, never truncate.
- Urgency pill (icon plus word) and language tag on every row.
- No timestamps. Each row shows "Sample".
- Selected row: `--surface-muted` fill, 3px `--primary` left border, `aria-current="true"`.

**Brief (right).** In this order:

1. "AI-generated, not confirmed" banner: full width, `--surface-muted`, `Sparkles` icon, at the top before any content. Prepared samples also show "Sample output".
2. Header: report title (`text-lg`), urgency pill, incident type and confidence (a word: Low, Medium or High, never a number or percentage). Actions "Share report" and "Copy contacts", both Secondary. No dispatch, deploy or request actions.
3. Summary paragraph, then the report as received in a quoted block with its source chip and language tag.
4. Observed in media: facts with source chips. With no media attached it shows only "No photo or media attached". Never invent observations.
5. Reported by user: facts with source chips.
6. Not confirmed: unverified claims, `--surface-muted` box, `CircleHelp` icon.
7. Missing information: `--medium-tint` callout, 2px `--medium` border, `--medium-ink` text, `CircleAlert` icon and the heading "Missing information". It differs from High urgency by hue (tint ΔE76 12 light, 9 dark; ink ΔE76 26 light, 27 dark), by icon (`CircleAlert`, not `TriangleAlert`) and by its heading word.
8. Risks, people at risk, location clues: three columns between two divider lines (not boxed: no cards inside cards), one column on mobile, three at 768px and up.
9. Next steps in two groups, "Next 5 minutes" and "Next hour": native checkboxes, 24px box inside a 48px label target, `accent-color: var(--primary)`. "Not saved: clears on reload" shows beside the heading in `text-xs` `--text-muted`. The two groups sit side by side at 768px and up. Ticks are kept in memory per scenario for the session, so switching samples keeps each list.
10. Do NOT do: `--surface` card, 1px `--border`, 4px `--caution` left border. Heading in `--caution` with `Ban` icon and the word "Do NOT". Each item in `--text` with an `X` icon. Red is the accent only, never the fill.
11. First aid, where present, is basic guidance labelled "First aid basics only, not a diagnosis" above the steps.
12. Contacts: only entries in `src/data/contacts.json` whose `categories` match the scenario's `resourceCategories`; categories with no entry are dropped. Empty state: "No matching contacts in the list yet", each with source link and `lastVerified`. Unverified entries show the "Verify before use" badge. No distances, availability or capacity.

**Mobile (below 1024px).** The inbox is the full view. Selecting a row shows the brief full screen with a "Back to reports" button at the top. Focus moves to the brief heading on open and back to the selected row on return. The sticky 112 button stays visible in both views.

### Linked sources

Each reported fact has a source chip that is a button (`aria-pressed`). Pressing it highlights the matching phrase in "Report as received" (and its translation) and outlines the source icon of the inbox row. Each highlighted phrase is also a button with the same state, so the link works both ways. Only one fact is linked at a time; pressing again or Escape clears it. Highlight: `--primary-tint` fill plus 2px `--primary` underline, so it is not colour alone. Unpressed phrases carry a dotted `--border-control` underline so they are discoverable. Inline phrases are exempt from the 44px target (inline text). Phrases are exact substrings of the sample input; never a paraphrase.

### Translation gloss

"Report as received" shows the report in its own language. A translation sits below it when the original is Hindi, or when the page is Hindi and the original is English. A Secondary button "Hide translation" / "Show translation" (`aria-expanded`) toggles it. Shown by default.

### Inbox keyboard

With focus on an inbox row: Up/Down or K/J move between rows, Enter opens, Escape clears the linked highlight (and on mobile, in the brief, returns to the list). Shortcuts work only while focus is inside the demo, never globally. A one-line hint shows at 1024px and up.

### Future work card

A plain card titled "Future work" with a badge "Planned, not built": responder dashboard and map, as a short text list. No mock screenshots, maps, numbers or live indicators.

### Language tags

A tag describes the exact text it sits with, in both page languages. Inbox rows and the hero pipeline card therefore show the report excerpt in its original language, with `lang` set. In the brief the tag sits beside "Report as received". Any translation is labelled "Translation" and carries no tag. `HI+EN` is only for text that really mixes both.

### Page order

Two pages in one app, chosen by the URL hash. Home: `hero`, `problem`, `how`, `trust`, `uses`, `future`, `cta`. Demo page (`#demo`, `#report`): `demo` (its heading is the h1), `report`. Both end with the footer. Header links: Problem, Demo, How it works, Trust, Report, Future.

### Section frame

Every section after the hero uses the same frame: content max width 1040, padding 32px top and bottom (48px from 768). Head: optional eyebrow (`text-xs` 700 `--primary`), heading (`text-xl`, `text-2xl` from 768), one-line intro (`text-base` `--text-muted`, 60 characters wide), then 24px to the body. The heading fades in once on scroll. Home cards pop up once as they enter the viewport: 32px rise and 94% scale with fade, 400ms, 80ms apart across a row. These cards are the one exception to the 12px offset.

### Section bodies

- Problem: three cards. Scattered inputs, unclear urgency, unclear who to contact.
- Demo: eyebrow, heading, intro and the "Sample data" badge above the split pane.
- How it works: a numbered timeline, not cards and not the hero's three-column pipeline. 40px `--primary` circles joined by a 1.5px `--border-control` line: vertical below 1024, horizontal at 1024 and up.
- Trust: bento of six cards, 1 column, then 6 (768), then 12 (1024) with spans 7+5, 4+4+4, 12. Claims describe what the build does today. Unbuilt behaviour is written as planned.
- Where it helps: six compact cards (icon, title, one line), 1, 2 (768), 3 (1024) columns, one "Illustrative" badge per card.
- Footer: "Prototype, not an emergency service", the 112 reminder, and the repository link ("not added yet" until the owner supplies it).

### Report preview

Built from the sample selected in the demo. Order: title, generation time from the device clock (never a written date), urgency, summary, observed, reported, not confirmed, missing information, next 5 minutes, next hour, Do NOT do, contacts, then "AI-generated, not confirmed. Sample output." Actions, all Secondary: "Copy WhatsApp text" (plain text, `*bold*` headings, no emoji), "Copy as Markdown", "Print / Save as PDF" (prints only the report, light colours). Report data goes to the clipboard, share sheet or printer only, never into a URL.

### Toast

Confirms copy and share. Fixed at the bottom centre, above the Call 112 button, `--text` fill with `--bg` text, `--radius-md`, `role="status"`, gone after 4 seconds, never takes focus.

On desktop the demo inbox stays in view (sticky) while the brief scrolls. Report buttons are full width below 640px.

Language tags and translation rules above still apply.

### Live mode

Below the sample split pane: one card holding a form, then the result in the same brief component as the samples. Order: report text with speech button, image and audio inputs, key field with the "Get a free key" link beside it, privacy notice, error, submit, stages. From 1024px the report text is the left column and the attachments and key are the right one. One Primary button (Analyse). Text inputs and textarea: `--radius-sm`, 1.5px `--border-control`, 48px minimum. Errors: `--critical-tint` box, input kept. The spinner shows only while waiting for Gemini and is static under reduced motion.

## 8. Anti-patterns

- Neon, glows, gradients, glassmorphism, purple AI styling, sparkle decoration.
- Red used for anything other than critical urgency, errors, the "Do NOT do" accent (`--caution`) and Call 112.
- "Verified" wording on AI output. "Verified" appears only on contacts with `verified: true` and a `lastVerified` date.
- Dispatch or coordination claims ("Deploy help", "real time"), invented distances, availability or capacity.
- Live-looking timestamps or "verified" labels on sample data.
- Pulsing alarms, countdowns, sirens, or panic wording.
- AI output shown as fact, without its label, or with an invented confidence score.
- Contacts without source and verification state.
- Placeholder or sample phone numbers, addresses or organisations.
- Urgency by colour alone, emoji as icons, icon-only buttons.
- Sign-in, onboarding carousels, cookie walls or splash screens before the report box.
- Hover-only information, carousels, horizontal scrolling, long text in modals.
- Spinner with no text during analysis, and no fallback when it fails. Always offer retry and Call 112.
- Disabled zoom, text below 14px, truncated safety instructions.
