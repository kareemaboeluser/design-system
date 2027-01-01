# Changelog

The rule for reading this repo: **`main` is the working branch.** It is where
work in progress lives, including the hour an agent is mid-change. A page that
needs a stable surface points at a tag, not at `main`, and not at the files
themselves.

```html
<!-- moving target, fine for the demo pages here -->
<link rel="stylesheet" href="https://kareemaboeluser.github.io/design-system/system/system.css">

<!-- pinned, for a client site: the tag is served from raw, not from Pages -->
<link rel="stylesheet" href="https://raw.githubusercontent.com/kareemaboeluser/design-system/v0.3.0/system/bundle.css">
```

A tag is cut only when the three checks pass: axe at 0 violations across every
page at 390 and 1280 in light, dark and high contrast; every focusable element
carries a visible ring measured by Tab; nothing is left invisible with
scripting off or with motion reduced.

## Unreleased

**Added**

- `system/cinema.js` v1.3.0 — the shot becomes a camera instead of a plate.
  Three mechanisms ride the shot's existing span and add no event:
  **depth** (the shot's blocks are layers moving at different rates, taken
  from the measured ladder 0.02 to 0.69 of the camera's travel, linear, no
  easing; a text block is always one layer, never several, because giving the
  lines inside one block different rates collapses the typography; layers
  settle into their drawn position as the shot completes, so nothing collides
  with the fixed banner and the composition is exact at the boundary),
  **camera** (the frame scales 3% linearly across the shot, so the frame never
  sits still), and **travel** (an event that only faded in now comes from a
  distance and settles). `measure()` returns a `camera` array: per shot the
  layer count, the rates used, the fastest and slowest travel in px, the
  adjacent-layer px per frame, the scale delta and the minimum px per frame.
  No shot length, event count or density changes.

**Added**

- `system/cinema.js` v1.2.0 — the boundary is played, not swapped. A shot
  takes a `seam` block and `buildSeam()` plays its cut with four mechanisms,
  each switchable per seam: **overlap** (both layers on screen for a window
  around the cut, in `through`, `dissolve` or `push` mode), **velocity
  matching** (both layers travel the same distance per frame, sampled one
  frame either side of the boundary in px per frame), **carry** (one element
  is cloned from its live rect at the moment the window opens, holds across
  the cut and releases into the incoming shot, optionally animating onto a
  matching element there) and **easing at the seam** (`soft`: outgoing
  decelerates in, incoming accelerates out; `stream`: constant velocity).
  `tail` moves the window relative to the cut, so the outgoing can stay on
  screen until the incoming shot's own first event has landed. The carry
  clone is placed from the live rect and the source is hidden at that same
  instant: one copy on screen, never two. `measure(true)` returns per seam
  its mode, window in ms, travel in px, ease, carried count, the mechanisms
  used, and `vOut`/`vIn`/`delta`/`continuous`. No shot length, event count or
  density changes: the seam plays the boundary, it does not lengthen a shot.

**Fixed**

- `system/cinema.js` v1.1.1 — `fill` now lands on the box that actually holds
  the shot's content, found by walking the single-child chain down from the
  layer (`.frame > .door`), instead of on the layer itself, where it styled
  nothing. Its `align-content` is doubled in the selector so a page's own
  `align-content: center` on that box no longer outranks it; the row template
  stays at one class so a page can still take the rows over at a breakpoint.
  On the pediatrics page the closing shot's bottom space went from 131px to
  25px at 390 (25px is its own padding), with the desktop card unchanged.
  `measure()` reads the same box. `checkerList()` now carries `slack` and
  `gap` as a percentage of the frame, which is what the rhythm checker's new
  «فسحة» verdict eats.

**Added**

- `system/rhythm.html` — a second verdict category, «فسحة», kept apart from
  the transition verdict: per shot it reads how much of the frame is left
  under the last block and the largest empty band between two blocks, flags
  anything over 20% and 25%, and prints both numbers for every shot. It never
  changes a length, a cut, an event count or a density, and it says so when a
  list carries no measurements.
- `system/cinema.js` v1.1.0 — a shot can declare `fill: true`, and the engine
  gives the leftover frame height to the shot's first child instead of leaving
  it as dead space at the bottom: the image grows, the rest keeps its height,
  the last line closes the frame. `measure()` now reports `slackPx` (space
  between the last visible child and the frame's bottom) and `overflowPx`
  (content past the frame) per shot, so the gap that used to be judged by eye
  has a number. Nothing about a shot's length, event count or density changes.
  `cinema.html` documents the contract; the pediatrics page is the first page
  built with it.
- `system/cinema.js` v1.0.0 with `cinema.html`: the cinema grammar as an
  engine instead of a page. A shot list — the same shape the rhythm checker
  eats (name, from/to vh, cut, density) plus the choreography inside each shot
  — drives a whole page on GSAP 3, ScrollTrigger and Lenis. The five cuts are
  first-class transitions (`none`, `hc`, `ca`, `ds`, `mc`), sub-shot events sit
  at percentage positions, and one pace (1.4 s per 100vh) turns every
  millisecond in a storyboard into vh. `measure()` returns the built numbers,
  `checkerList()` returns the list in the checker's format, and the MC cut
  measures the pixel gap between the two anchors it swaps. The worked example
  on `cinema.html` is five shots, four cut types, 400vh, and it prints its own
  measurement. GSAP, ScrollTrigger and Lenis are vendored under
  `system/vendor/` so the page works from a tag.
- `rhythm.html`: the phase-6 yardstick as a working tool rather than a table in
  a PDF. Paste or edit a shot list (name, from/to vh, cut type, event density,
  yardstick row) and it returns a verdict per shot against the seven-row
  reference with the reason stated, the total height, the felt seconds at one
  pace (1.4 s per 100vh, the same factor for every shot), the rhythm curve over
  scroll, and a reading of where the page accelerates and where it dwells
  against the three measured scenes. Seeded with the seven dermatology shots
  (660vh, 9.2 felt seconds). It reuses the tokens, themes and header of the
  other pages: no new layer, no new token, no new dependency.

## 0.3.0 — 1 January 2027

**Added**

- `system/motion-presets.css`: nine named presets — reveal, stagger (line and
  card), press, leave, magnetic, drag, tilt, scroll-linked reveal, page
  transition. Every one reads the phase-5 tokens; none invents a duration.
- `system/motion-rtl.css`: the RTL module. `--dir-sign`, `--origin-inline` and
  `--mirror-sign` are the only three properties that know about direction, the
  never-mirror list is written as rules, and every mirror has a named
  replacement.
- `system/motion-presets.js`: the pointer half — magnetic, tilt, drag — plus
  `motionLibrary.vt()` and `motionLibrary.mirrorAudit()`. No dependency.
- `motion.html`: every preset running, with its real byte cost, the RTL module
  running in Arabic, and a live mirror audit.
- `tools/build-motion-costs.mjs`: reads the `@preset` markers and writes the
  real numbers into `motion.html` and `tokens/motion-presets.json`.
- Motion tokens: `--reveal-x`, `--press-scale`, `--stagger-max`,
  `--magnetic-range`, `--tilt-max`, `--tilt-perspective`, `--tilt-lift`,
  `--drag-limit`, `--drag-decay`, `--dir-sign`, `--mirror-sign`,
  `--origin-inline`, `--marquee-dir`. All of them collapse under
  `prefers-reduced-motion`.

**Changed**

- `system/motion.css` is now the foundation only: the evidence, the four
  durations, progress and rail. The presets moved out of it, and the old
  attributes are the same rules under their new names, so published pages did
  not change.
- `motion.js` observes the named attributes too, and leaves the scroll-linked
  preset to the compositor where `animation-timeline` exists.
- `.alert`, `.banner` and `.toast` children can shrink — a `<pre>` inside an
  alert was widening the document by 145px at 500px.
- `.num` and `.ref` carry `direction: ltr` in `base.css`, where the numerals
  are defined, instead of in the RTL module: a page that drops the RTL layer
  used to lose it. Measured: `+1`, `-5%`, `3.5`, `12-15`, `4:30`, `1,250` and
  `COVID-19` all render in reading order inside an Arabic line.

**Audited, then tagged v0.3.0**

- axe-core 4.10.2, 30 runs (5 pages × 390 and 1280 × light, dark, high
  contrast): **0 violations, 1,347 checks passed**.
- Focus on the motion page: 147 stops at 1280 and 146 at 390, every one with a
  visible ring.
- Reduced motion: 18 motion elements, **0 animating, 0 hidden**.
- Scripting off: the motion page renders whole.
- `…/design-system/v0.2.0/…` on Pages is a 404 and always was: Pages serves the
  branch, not the tags. The pinning example now uses the tag on
  raw.githubusercontent, which was checked.
- Two violations the pass found and closed: the scroll-linked demo box was
  scrollable but not reachable by keyboard (`tabindex="0"`, `role="region"`),
  and muted text on the tinted card was 4.45:1 in dark (stepped up to
  `--text-secondary`).

## 0.2.0 — 1 January 2027

**Added**

- Dark theme as tokens: `data-theme="dark"` or `"auto"`, 34 custom properties,
  the ink ramp solved to the light theme's contrast ratios. Opt-in, so no
  existing page changed.
- High-contrast theme: `data-contrast="high"`, plus forced-colors rules.
- `system/forms.css`: validation wired to `aria-invalid`/`aria-describedby`, an
  error summary that takes focus, stepper, multi-step form, file upload, date
  field, pagination, choice cards, switch.
- `system/feedback.css`: toast region, native `<dialog>` modal, banner, spinner.
- `system/a11y.css`: focus tokens, skip links, forced colours, reduced-motion
  backstop, target size, screen-reader-only alias.
- `system/print.css`, loaded with `media="print"`.
- `templates/email.html`: RTL transactional email, table layout, inline styles.
- Compositions: app scaffold, order tray, dense data table, result card.
- `audit.html`: the measured record, published.

**Changed**

- Fonts: self-hosted IBM Plex Sans Arabic 400/500/600/700, subset with
  pyftsubset, metric-matched local fallback. The Google Fonts `@import` and the
  Inter import are gone. Measured on the clinic page at 390 over throttled 3G:
  10 font requests / 243 KB → 4 / 149 KB; page 348 KB → 276 KB; load
  2073 ms → 1779 ms.
- Reveal timing and easing from the phase-5 motion corpus (400 ms reveal,
  `.23,1,.32,1` entrance, `data-press`, wide stagger).
- `--fw-normal` becomes 500 inside the dark theme: measured, the same Arabic
  text renders 21.8% less ink light-on-dark at 16px, and weight 500 restores it
  to within 0.5%.

**Fixed**

- `.nav-toggle` stayed visible on desktop: the base rule sat after the desktop
  media block, and a media query adds no specificity.
- The focus ring was invisible on inverted surfaces (2.35:1). Inverted surfaces
  now declare their own ring; 180 focusable elements measured at ≥3:1.
- `[data-reveal]` left the page empty with scripting off. The system now answers
  `@media (scripting: none)`, and every page carries the `<noscript>` line for
  older engines.
- `[hidden]` lost to `display: flex` on every flex component.
- Flex and grid children defaulted to `min-inline-size: auto` and could push the
  document to 1800px on a 390px screen.
- Alert tints mixed against `white` and produced bright boxes in the dark theme.
- Wide tables scrolled by touch but not by keyboard; only the wrappers that
  actually overflow are now focusable regions.
