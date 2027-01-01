# Instinct Design System

One system for every site built here. Derived from measurement, not taste: every token below traces to a number read from a live page, or to a named reference in the reference library. Where a value is a judgment call it is labelled **[taste]** and listed in one place at the end.

- Tokens: [`tokens/tokens.css`](tokens/tokens.css) (CSS custom properties) · [`tokens/tokens.json`](tokens/tokens.json) (machine-readable)
- Components: [`system/components.css`](system/components.css)
- Compositions (hero with figure, full-bleed band, dark section, price list, steps, sticky mobile bar, marquee): [`system/compositions.css`](system/compositions.css)
- Motion: [`system/motion.css`](system/motion.css) + [`system/motion.js`](system/motion.js)
- Documentation page: [`index.html`](index.html) · Component gallery: [`kitchen.html`](kitchen.html) · Proof page: [`proof.html`](proof.html)

## Adopt it in one step

```html
<html dir="rtl" lang="ar">
<link rel="stylesheet" href="https://kareemaboeluser.github.io/design-system/system/system.css">
<script src="https://kareemaboeluser.github.io/design-system/system/motion.js" defer></script>
```

`system.css` pulls in the tokens, the fonts, the base layer, the components and the motion layer. Nothing else is needed. To change a client's accent, override three values and nothing else:

```css
:root { --accent: #0E5A46; --accent-hover: #0A4335; --accent-soft: #E6F0EC; }
```

## Where the numbers come from

| Corpus | What was read | Used for |
| --- | --- | --- |
| Phase 3 — Arabic typography | 68 sites at 1280 + 69 at 390, 282,669 characters, computed CSS in a real browser | type scale, line heights, weights, measure, letter-spacing, numerals, RTL rules |
| Phase 2 — critique language | 95 sites at 1280×720, same script | container widths, grid columns and gaps, duration count per page, transform transitions |
| Phase 1 — reference library | 45 dissected references, durations read from live CSS | motion durations and easings, named motion behaviours |
| This pass | 22 page-loads across 17 sites (17 at 1280, 5 at 390) | spacing scale, radii, elevation recipes, container clusters, breakpoints |

### Type

| Token | Value | Evidence |
| --- | --- | --- |
| `--fs-2` body | 16px | median body size; used by 38 of 68 Arabic sites; p25 is 14 |
| `--lh-body` | 1.6 | paragraph line-height median 1.5, IQR 1.4–1.6, p90 1.73 |
| `--fs-8` h1 | 44px | h1/body ratio median 2.5 (40px against 16px); scale step 1.29 |
| `--fw-normal` | 400 | carries 93% of every measured Arabic letter |
| `--fw-bold` | 700 | carries 3.4% |
| `--ls-ar` | 0 | letter-spacing is 0 on 67 of 68 sites |
| `--measure-text` | 45ch | editorial sites 45 chars/line, news 48, health 99, sports 117 |

### Layout

| Token | Value | Evidence |
| --- | --- | --- |
| `--container` | 1200px | phase 2 median 1240px international, 1140px Arabic; this pass clusters at 1144, 1200, 1266 |
| `--grid-gap` | 24px | phase 2 gap median 20px international, 21px Arabic |
| breakpoints | 480 / 768 / 1024 / 1280 | 16 distinct breakpoints measured; these four repeat across the corpus, the rest are noise |

### Space

| Token | Value | Evidence |
| --- | --- | --- |
| `--sp-1`…`--sp-10` | 4 8 12 16 24 32 40 48 64 96 | padding: 16px (551 uses), 8px (479), 4px (468), 12px (338), 24px (230), 32px (104), 64px (28). gaps: 8px (1,295), 4px (655), 16px (338), 12px (256), 24px (190) |

A 4px base with an 8px rhythm is what the corpus does, so that is what the scale is.

### Radius and elevation

| Token | Value | Evidence |
| --- | --- | --- |
| `--r-md` | 8px | most used radius measured (482 uses); 4px (439), 20px (277), 16px (274), 6px (203), 12px (130) |
| `--e-2` | ring .02 + 2px 6px .04 + 4px 8px .10 | copied verbatim from a measured recipe (26 uses) |
| `--e-3` | ring .02 + 8px 24px .10 | copied verbatim (28 uses) |

Elevation in the corpus is a hairline plus one soft shadow. No glows, no large blur.

### Motion

| Token | Value | Evidence |
| --- | --- | --- |
| `--dur-3` | 200ms | 21.8% of 4,424 transition declarations (phase 5); 15 of 45 references in the library |
| `--dur-1` … `--dur-7` | 100 150 200 300 400 600 1000 | phase 5 counts: 150 + 200 + 300 are 60.6% of all transitions, 400 is 10.2%; 400 is the reveal |
| `--ease-standard` | `ease` | 32.6% of declarations (phase 5) |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | 12.2% of declarations — the most used hand-written curve in the corpus |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | leaves accelerating; `ease-in` was a guess |
| `--ease-emphasis` | `cubic-bezier(0.26, 0.88, 0.57, 0.9)` | measured verbatim on one reference |
| `--reveal-y` | 12px | distances measured 10–17px where keyframes carried one; 24px is the ceiling |
| `--reveal-stagger` | 60ms / 80ms | 80ms is 29% of all positive delays in the corpus; both cap at 8 steps |

The layer uses four durations (press 100ms, hover 150ms, state 200ms, reveal 400ms). Phase 2 measured designed sites at a median of 5 distinct durations per page and generic sites at 7: fewer durations, used deliberately, is the pattern that reads as designed. Phase 5 re-read motion as built, at 390x844 in Chrome, on 24 sites: 33,000 sampled elements, every animation started during the scroll, frame pacing while scrolling, and one forced-layout cost per page. It corrected the reveal from 500ms to 400ms, replaced the `[taste]` entrance curve with the corpus's own, added an exit curve and a press rule, and moved the performance rule off a property list and onto the page's measured layout cost.

What the numbers forbid, in order of how often the corpus breaks them: animating a layout property (18% of declarations do), `transition: all` (503 elements), a permanent `will-change` (440 elements), taking the scroll (the one page that did dropped to a 78.6ms median frame), and hiding content until JavaScript reveals it (4,672 elements across the corpus started invisible, 891 of them carrying text).

### Colour

Structure measured on 22 pages: white surfaces (348 uses), near-black text `rgb(8,9,10)` / `rgb(15,15,15)`, muted text `rgba(0,0,0,.6)` (52 uses), light surface `rgb(247,247,250)` (139), borders `rgb(217,217,217)` (233). Contrast is computed, not estimated:

| Pair | Ratio | Use |
| --- | --- | --- |
| `--ink-900` on paper | 19.17 | body text |
| `--ink-600` on paper | 8.78 | secondary text |
| `--ink-500` on paper | 5.95 | muted text, still AA at body sizes |
| `--ink-400` on paper | 3.42 | large text and UI edges only |
| `--ink-300` on paper | 2.18 | decoration only, never text |
| `--accent` on paper | 8.17 | accent text and filled buttons |

## What is taste, not measurement

1. **The accent hue.** One slot, three values. The contrast is measured; the colour is a decision. Each client site swaps it.
2. **`--ease-out` curve** (`cubic-bezier(0.16,1,0.3,1)`). The library names `ease-out`; this specific curve is a choice.
3. **`--reveal-y: 12px`.** Half the 24px spacing step, so a reveal reads as arrival rather than flight. Provisional.
4. **`--reveal-stagger: 60ms`.** Provisional.
5. **`--ls-latin-tight: -0.011em`.** Latin display only. Arabic never gets letter-spacing.

## What is provisional

- Spacing, radius and elevation come from 17 sites, not 95. They agree with the larger corpora where they overlap, but the counts are smaller.
- Breakpoints are inferred from media-query values found in CSS, not from where layouts were observed to break.
- Mobile (390) evidence covers 5 sites in this pass plus the 69-site type corpus; spacing and radius at 390 are the thinnest part.
- No dark theme yet. The palette is built to accept one (every value is a variable), but it has not been measured or tested.

## What does not move

Deliberately still, because moving them is what makes a site feel cheap:

- body text, headings, prices, table rows
- images on load (no parallax on text pages)
- navigation links (no underline sweeps on Arabic, where they cut the joins)
- anything already in view when the page loads: it is visible, not faded in

## Licences

- Code and tokens: MIT (provisional — say the word and it changes).
- Fonts: IBM Plex Sans Arabic, Tajawal, Noto Sans Arabic, Inter — all **SIL Open Font License 1.1**, free for client sites, licence must be credited.
- No icons are bundled: the system uses inline SVG so no icon licence travels with it.
- Commercial families measured in the corpus (29LT Bukra, TheSans Arabic, GE SS Two) are not used anywhere in this system.

## What the system actually buys

Two real pages were built on it. The first took about 7 minutes of build and QA after research; the second about 4, roughly 40-45% faster, and the second page is smaller than the first. That is the honest number: the saving is real but it is not a multiplier, and part of it comes from the smaller page.

## Review pass (1 Jan 2027)

The proof page was opened at 390 and 1280 and inspected pixel by pixel. Four defects were found and fixed in the system, not in the page:

1. Numbers inside cards drifted to the far edge, because `direction: ltr` was set on the value. The bidi algorithm already keeps digits left-to-right; the property only moved them. Removed from `.stat-value`, `.num` and table cells.
2. The accordion chevron pointed right when closed and left when open in Arabic, because it was built from a border triangle that follows the inline axis. Replaced with a rotating SVG mask: down when closed, up when open, in both directions.
3. `.split-reverse` mirrored with `order`, which collided the two columns on the doctor section at 1280. Mirrored by template instead.
4. `.grid-2` could not fit two columns inside a narrow split, so four stat cards stacked into a 700px column. Minimum track reduced from 18rem to 13rem.

A second review, from the two pages built in parallel on this system, added the gaps they had to fill by hand: `.container-ar` used alone dropped its gutter (padding moved to the shared container rule), table row headers no longer carry the column tint, card media takes a ratio option and a crop focus, an accent button exists, and `compositions.css` now holds the hero-with-figure, full-bleed band with scrim, dark section, dotted-leader price list, numbered step card, sticky mobile action bar with safe-area padding, drawer link styles and the text marquee. All additive.

Screenshots and print: reveal elements are invisible until observed, so use `?static=1` on the URL (or `data-motion-off` on `<html>`) to show everything at once.

Also added in this pass: `system/ui.js` (drawer and tabs, keyboard-aware, Escape closes, arrow keys follow reading direction), and a mobile nav drawer on the docs and proof pages.

## Rules for using it

1. Direction once, on `<html>`. Logical properties everywhere. No `left` / `right` in layout.
2. One accent slot per site. Three variables, nothing else changes.
3. Body text at 16px and 1.6. Do not shrink Arabic below 14px, do not open it past 1.73 without diacritics.
4. Reading column 45ch for editorial, 60ch for UI, never past 90.
5. Latin numerals, `tabular-nums` in tables, `<bdi>` around every Latin fragment inside Arabic.
6. Three durations, one easing family. If a new duration appears, something else must be wrong.
7. Every interactive element has all seven states before it ships.
8. Nothing is added to this system without the number it came from.
