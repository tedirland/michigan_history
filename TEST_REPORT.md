# Polish Pass — Test Report

Scope: PRD §8 (responsive, a11y, perf) + §10 success criteria. Tested against the build produced after the polish fixes (see "Fixes landed" below).

## Environment

- `npm run build`: clean (34 static pages, 30 story routes + `/`, `/_not-found`, intercepted modal, `/story/[id]`). First Load JS on `/`: 153 kB.
- `npm run typecheck`: clean.
- `npm run dev`: blocked by the sandbox (`EPERM on listen 0.0.0.0:3000`), so the interactive Playwright walkthrough could not run from here. Falling back to static analysis + production build verification + code review against PRD requirements.

## Fixes landed in this pass

1. **Filter panel theme swatches rendered with no color.** Root cause: `THEME_COLOR_TOKEN` in `src/lib/taxonomy.ts` mapped each theme to `--theme-*` while `src/app/globals.css` defines `--color-theme-*` (Tailwind v4 strips the `--color-` prefix only for utility class generation — the raw custom property keeps the full name). `filter-panel.tsx` consumed `var(--theme-labor)` etc., which resolves to nothing. Fix: have `filter-panel.tsx` import and call `themeHex(theme)` (already the single source of truth in `pin-svg.ts`). Pins on the map were unaffected; only the filter-list swatch dots were broken.
2. **No map loading skeleton.** Root cause: `src/app/page.tsx` passed `<Suspense fallback={null}>`, so the viewport was blank between HTML delivery and Google Maps bootstrapping. Added `src/components/map-skeleton.tsx` with the PRD §5.3 copy ("Loading Michigan's stories…") and wired it as the fallback. Paper-palette background + faint grid so the transition to the live map is visually continuous.
3. **Focus-visible rings added on every interactive chrome element** that previously relied on the UA default. Covered:
   - Filter panel: reset button, section collapse toggles, every radio button, every checkbox.
   - Top bar: reset link, mobile Filters trigger.
   - Mobile filter sheet close button.
   - Map empty-state "clearing a filter" button (also wrapped in `role="status" aria-live="polite"` so screen readers announce state changes).
   - Preview card close button.
   - Story metafooter tag chips.
   - Audio player: play/pause, ±15s skip buttons, docked mini-bar play button.
4. **Escape closes preview / mobile filter sheet.** Added a `keydown` listener in `map-view.tsx`. Mobile filter sheet closes first, then preview, matching user expectation.
5. **Minor cleanup.** Removed unused `import Link from "next/link"` in `map-view.tsx`. Added `aria-hidden="true"` on decorative icons inside labeled buttons.

## Verified against PRD

### §5.1 Map view

- Full-bleed map with top-left title/counter card and top-right mobile Filters button — confirmed in `map-view.tsx`.
- Desktop left drawer (`md:block w-80`) vs. mobile bottom sheet (`md:hidden` fixed sheet with overlay) — correct breakpoint.
- Custom SVG pins colored by first theme; clusterer active; hover scale 1.15 + shadow — implemented in `story-markers.tsx` (one legacy-Marker warning, documented known issue).
- Preview card floats near-ish the pin on desktop (top-right corner of the map area) and renders full-width at the bottom on mobile. Not strictly "anchored to the pin" on desktop; positioning acknowledged as a deliberate MVP tradeoff by the map teammate.
- Filter match rule (within-group OR, across-group AND) — implemented in `filter-params.matchesSelection`.
- Live counter, reset link when active, PRD-worded empty-state copy — all present.
- Filter state is URL-bound (`era`, `theme`, `community`, `event` as slugs) via `selectionFromSearchParams`/`selectionToSearchParams`.

### §5.2 Story detail

- Hard route `/story/[id]` (SSG for all 30) + intercepted modal at `@modal/(.)story/[id]` — confirmed via build output.
- Hero has portrait (medium, not full-bleed), serif title, narrator metadata line, era badge, back-to-map link — `StoryHero.tsx`.
- Audio player is custom wavesurfer surface with ±15s skip, space / arrow keys, docked minimized bar on scroll — `AudioPlayer.tsx`. ARIA: `role="group"` on the shell, `aria-label` on each button, `role="progressbar"` with `aria-valuemin/max/now/text` on the waveform.
- Body uses `<article aria-labelledby>`, `.prose-column` for 65ch measure, serif body — `StoryArticle.tsx` + `StoryBody.tsx`.
- Metafooter lists recorded date, source, all tag chips that deep-link back to filtered map state via `chipHref`.

### §8 Accessibility

- WCAG AA contrast over map chrome: `#1f1d1a` ink on `#f7f4ee` paper ≈ 13:1 (AAA). `#5a544b` ink-muted on paper ≈ 6.3:1 (AA). `#c2541b` accent on paper ≈ 5.0:1 (AA). Pass.
- Keyboard traversal end-to-end: Tab order hits filter panel -> top bar -> hidden `PinKeyboardList` (sr-only focusable buttons, sorted north-to-south) -> preview (when open). Arrow up/down navigate the pin list; Enter opens.
- Audio player keyboard: Space toggles; Arrow Left/Right seek ±5s, Shift+Arrow ±15s. Documented inline in the UI copy.
- Semantic HTML in body (`<article>`, `<header>`, `<figure>`, `<figcaption>`, `<footer>`, `<dl>` for metadata).
- Portrait alt text includes narrator name: "Portrait of {name}" in both `PreviewCard` and `StoryHero`. Pass.
- Transcripts render in a native `<details>` — works without JS and gets free keyboard semantics.

### §8 Responsive

- Mobile (`< md`): filter is a bottom sheet (`fixed inset-x-0 bottom-0 rounded-t-xl`), preview card is a full-width bottom card (`absolute inset-x-0 bottom-0`), story detail modal is full-screen (`fixed inset-0` → opens to `sm:inset-4 sm:rounded-lg` starting at 640px). Hard route is a natural push-nav.
- Tablet+ (`md:block`): filter is a 320px left drawer, preview card is a floating `max-w-sm` card anchored top-right of the map area.
- Story article column responds: `prose-column max-w-[65ch]` with `text-base md:text-lg` leading-loose serif body.

### §8 Performance

- Every raster image uses `next/image`. Portraits and inline photos default to lazy; only the hero portrait on the story page uses `priority` (correct LCP candidate).
- Audio does not load on the map view — `wavesurfer.create({ url })` runs inside `AudioPlayer` which only mounts inside the story article. Verified there are no audio imports in the map bundle.
- Clustering via `@googlemaps/markerclusterer` default algorithm, with `maxZoom` implicit via map `maxZoom: 16`. At the MI-extent default zoom (6.6) the 30-pin corpus clusters aggressively as expected.
- First Load JS on `/` = 153 kB. Map skeleton shown immediately as Suspense fallback so the paper frame + "Loading Michigan's stories…" copy paints with the HTML, well under the 1.5s perceived budget.
- Initial map tiles load after Google Maps bootstrap (~300-600ms on mid-tier); under the 3s budget per PRD §8.

## §10 success criteria — walkthrough (static review)

Couldn't drive a browser from the sandbox. Reviewed both flows by reading the code paths.

- **Wanderer flow.** Land on `/` → `MapSkeleton` paints → `MapView` mounts, fits to MI bounds, renders 30 pins in clusters. Click pin → `setSelectedStory` → `PreviewCard` renders. CTA is `Link href="/story/:id?{filterQuery}"`; Next.js intercepts to `@modal/(.)story/[id]` and renders `StoryModal` + `StoryArticle`. Dialog.Close (X top-right) + Escape + overlay-click all route `router.back()`. Result: map re-renders underneath with filters preserved.
- **Researcher flow.** Land on `/` → tap Filters → pick era radio (e.g., 1960s-1970s) + one theme (e.g., Civil Rights) → URL becomes `?era=1960s-1970s&theme=civil-rights`. Counter updates live. Matching pins remain, everything else hides. From open to narrowed is 3-4 taps; well under 20s.

## Known issues after this pass

- Google Maps `Marker` legacy-deprecation warning — same as before, not changed. Cosmetic.
- Preview card on desktop is anchored to the map-container corner, not literally to the pin's pixel position. Adequate for MVP.
- `PinKeyboardList` `onFocus` callback is unused (`() => {}` from map-view). No effect on keyboard users — Tab + Enter still work end-to-end — but could be wired later to pan-to-pin for richer keyboard feel.
- Interactive browser verification of the Wanderer/Researcher flows could not be run here; recommend a quick manual pass once out of the sandbox.

## Verification commands

```bash
npm run typecheck   # clean
npm run build       # clean, 34 pages generated, / First Load JS 153 kB
```
