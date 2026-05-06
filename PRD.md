# State History Map — MVP Spec

## 1. Concept

A geographic repository of first-person accounts, pinned to the places they happened. The thesis is that the navigation problem most oral history archives suffer from (linear lists, thin metadata, no spatial context) is best solved by making place the primary index and topic the primary filter.

MVP starts with Michigan. The state-scoped frame is deliberate: it forces density of content in a bounded area rather than sparse pins scattered globally, and it gives the product a clear editorial identity (regional history) instead of a generic "stories" platform.

## 2. Goals and non-goals

**In scope for MVP**
- Browsable map of Michigan with story pins
- Story detail view (text, audio, photos)
- Multi-dimensional filtering (era, theme, community, event type)
- Seeded content (~25–40 stories) to make the experience feel populated
- Frontend only — no auth, no story submission, no moderation

**Out of scope for MVP**
- User accounts and submission flow
- Moderation and editorial review tooling
- Audio recording in-browser
- Translation, transcription, search-within-audio
- Multi-state expansion
- Admin dashboard

## 3. Users and jobs

Two primary archetypes for the read-side MVP:

1. **The Wanderer** — opens the map with no specific intent, wants to browse and discover. Needs the map to look alive (clustered density), needs pins to preview enough to decide whether to tap in.
2. **The Researcher** — arrives with a topic in mind ("labor history in Flint," "Finnish immigrants in the UP"). Needs filters that narrow meaningfully, needs results that stay on the map so geographic patterns emerge.

The Wanderer's job drives the default view. The Researcher's job drives the filter architecture.

## 4. Information architecture

### 4.1 Story object
```
Story {
  id: string
  title: string
  narrator: { name: string, birthYear?: number, portraitUrl?: string }
  location: { lat: number, lng: number, placeName: string }
  era: Era                          // decade-level, see taxonomy
  themes: Theme[]                   // multi-select
  communities: Community[]          // multi-select
  eventTypes: EventType[]           // multi-select
  summary: string                   // 1–2 sentences, shown in pin preview
  bodyText: string                  // full account, markdown
  audioUrl?: string
  audioDurationSec?: number
  photos: Photo[]                   // { url, caption, credit }
  recordedDate: string              // ISO
  sourceAttribution?: string        // archive, collector, etc.
}
```

### 4.2 Filter taxonomy

Taxonomy is deliberately finite. Open-ended tagging creates a long tail of one-off tags that kill filter utility. Every dimension below is a closed vocabulary — new values require a content decision, not a user input.

**Era** (single-select, radio): `Pre-1900`, `1900s–1910s`, `1920s–1930s`, `1940s–1950s`, `1960s–1970s`, `1980s–1990s`, `2000s–present`

**Theme** (multi-select): `Labor & Industry`, `Immigration & Migration`, `Civil Rights`, `Military & War`, `Environment & Land`, `Religion & Faith`, `Arts & Music`, `Sports & Recreation`, `Education`, `Family & Domestic Life`, `Crime & Justice`, `Disaster & Tragedy`

**Community / identity** (multi-select): `Indigenous / Anishinaabe`, `Black / African American`, `Polish American`, `Finnish American`, `Dutch American`, `Arab American`, `Mexican American`, `LGBTQ+`, `Jewish`, `Deaf community`, `Appalachian migrants`, `Other`

**Event type** (multi-select): `Strike or labor action`, `Natural disaster`, `Political event`, `Cultural celebration`, `Personal milestone`, `Wartime experience`, `Workplace experience`, `Community tradition`, `Disaster or accident`, `Everyday life`

(Community list is Michigan-specific. For multi-state expansion this becomes per-state.)

## 5. Screens

### 5.1 Map view (default / home)

**Layout** — full-bleed map, filter panel as a left-side drawer (desktop) or bottom sheet (mobile), title and count in a minimal top bar.

**Map behavior**
- Google Maps JavaScript API (use `@vis.gl/react-google-maps` for the React wrapper — it's the current official-ish one and handles lifecycle properly)
- Initial viewport: bounds-fitted to Michigan's extent. Approximate bounds: SW `(41.70, -90.42)`, NE `(48.30, -82.12)`. Include the UP.
- Custom map style — desaturated, quiet base map so pins pop. Use a muted topographic palette; Michigan should read as "paper map" rather than default Google aesthetic. Hide POI labels, transit, business markers — only show state/county/city labels and water.
- State boundary rendered as a subtle outline using GeoJSON overlay (Michigan state boundary), slightly darker than the base to anchor the frame.
- Pan/zoom bounded — user can't pan indefinitely away. Restrict to a bounded region around the Great Lakes.
- Min zoom 6, max zoom 16.

**Pins**
- Custom SVG marker, not default Google pin. Circular with a small notch, colored by dominant theme (one color per theme — see design system).
- Cluster when density exceeds ~8 pins per viewport — use a clustering library (`@googlemaps/markerclusterer`). Cluster markers show count.
- Hover state (desktop): pin scales up 1.15x, drops a soft shadow.
- Tap / click: opens a preview card (not the full detail view yet).

**Preview card (on pin tap)**
- Appears as a small card anchored to the pin (desktop) or a bottom sheet (mobile).
- Contents: narrator portrait thumbnail, title, narrator name, era badge, place name, 1-sentence summary, "Read / Listen" CTA.
- Dismissing returns to map state.

**Filter panel**
- Collapsible. Four filter groups matching the taxonomy above.
- Era is radio buttons. Others are checkbox groups.
- A story matches if: era matches (or "any") AND at least one theme matches (or none selected) AND at least one community matches (or none selected) AND at least one event type matches (or none selected). I.e., within-group OR, across-group AND.
- Counter at top: "Showing X of Y stories." Updates live as filters change.
- "Reset filters" link when any filter is active.
- When filters exclude all pins in the current viewport, show a small empty-state overlay on the map: "No stories match these filters in this area. Try zooming out or clearing a filter."

### 5.2 Story detail view

Opens as a full-screen modal on desktop, full-screen push on mobile. URL updates to `/story/:id` so links are shareable.

**Hero section**
- Narrator portrait (if available) as a medium-sized image, not full-bleed — the photo is context, not spectacle.
- Title (serif, large)
- Narrator name, birth year if known, place name, era badge
- Back-to-map link (top-left) — preserves map state and active filters when returning.

**Audio player** (if audio exists)
- Appears directly below the hero. Custom styled, not the native HTML audio element.
- Waveform or progress bar, play/pause, current-time / total-time, skip ±15s.
- Persists across scroll — when user scrolls past the player, it docks to the bottom as a minimized bar with just play/pause and title.

**Body**
- Prose column, generous measure (~65ch), serif body type. This is for reading.
- Photos flow inline, pulled from the `photos` array. Each with a caption and credit line. Support both inline (in-flow) and pull-aside (margin) placements — MVP can just use in-flow.

**Metadata footer**
- Recorded date, source attribution, all applied tags as chips (tapping a chip returns to map filtered by that tag).

### 5.3 Empty / loading states

- Initial map load: skeleton of the map frame with "Loading Michigan's stories…" text. Keep it under 1.5s perceived.
- Filter panel loading: static, filters available immediately from seed data.
- Story detail loading: skeleton of hero + first paragraph.

## 6. Design system

Establish tokens up front so the handoff stays consistent.

**Typography**
- Headings: a serif with character (Fraunces, or Source Serif 4). Michigan history has a texture to it — the type should carry that.
- Body: a warm humanist sans (Inter is fine, or Söhne if licensing allows).
- Audio UI / metadata / labels: the same sans, smaller scale.

**Color**
- Base: off-white background (`#F7F4EE` — paper-feeling, not stark white), charcoal text (`#1F1D1A`).
- Map base style: muted greens for land, muted blues for water — specifically avoid Google's default saturated palette.
- Theme colors (pin fill) — assign one hue per theme, pulled from a restrained palette of 12 colors. Think "field guide" or "old almanac," not "brand deck." Colors should be distinguishable but harmonious when clustered.
- Accent: a single warm accent (burnt amber `#C2541B` or similar) used only for primary CTAs and active filter states.

**Era badges**
- Small pill, neutral-tone background, era text inside. Not colored — color is reserved for theme. Era is temporal metadata and should recede.

**Spacing and density**
- Map UI (filter panel, preview card) should feel information-dense but calm. No large hero marketing moments — this is a utility for finding stories.
- Story detail should feel spacious and readable — the opposite energy from the map.

## 7. Seed content

For MVP the app ships with 25–40 seeded stories. These need to feel real, not lorem ipsum. Requirements:

- Distributed across the state, not all clustered in Detroit. Include UP (Marquette, Calumet, Sault Ste. Marie), west Michigan (Grand Rapids, Holland, Muskegon), Traverse City area, Thumb region, and Detroit / southeast corridor.
- Distributed across eras — don't weight everything toward recent decades.
- Cover at least 8 of the 12 themes so filtering has meaningful variety.
- Each story includes: full body text (300–800 words), a placeholder portrait (use generated or public-domain images with clear placeholder labeling), optional short audio clip (can be a placeholder `.mp3` — silence or ambient — for MVP layout purposes), and at least one photo.
- Attribution should be clear that these are seed examples for MVP.

Suggested structure: a `seed/stories.json` file with all story objects, and a `seed/media/` folder with associated images and audio.

Story ideas spanning the state (as a starting set, not prescriptive):
- A copper miner's daughter recalling the 1913 Italian Hall disaster (Calumet)
- Polish families in Hamtramck in the 1930s
- A Ford River Rouge line worker on the 1941 strike (Dearborn)
- Finnish cooperative movement in the UP (Hancock)
- Great Lakes shipwreck survivor (Whitefish Point)
- Cherry orchard families (Leelanau)
- Civil rights march memories in Detroit (1963)
- Anishinaabe stories of treaty boundaries (Sault Ste. Marie, Mount Pleasant)
- Tulip Time traditions (Holland)
- 1967 Detroit uprising, first-person
- Furniture industry worker (Grand Rapids)
- Arab American experiences (Dearborn, post-1970s)
- Farmer's perspective on the 1988 drought (Thumb)
- UAW retiree reflections (Flint, 2000s)
- Iron ore miner (Marquette range)

## 8. Technical notes for handoff

**Stack suggestion** — Next.js App Router, TypeScript, Tailwind, `@vis.gl/react-google-maps`, `@googlemaps/markerclusterer`, shadcn/ui for the filter controls and dialogs, Howler.js or a wavesurfer wrapper for the audio player.

**State management** — filter state should live in URL search params so filtered views are shareable. Map viewport state can be local to the map component. Active story ID goes in the URL (`/story/:id`) but the map stays rendered underneath (parallel routes or intercepting routes in Next.js App Router are a clean way to do this).

**Data loading** — all seed data loads on initial page load for MVP (it's ~40 records, fine to ship as a static JSON import). No API layer yet.

**Accessibility**
- All pins reachable via keyboard (tab through a sorted list, arrow keys to navigate, enter to open).
- Filter panel operable via keyboard with visible focus states.
- Audio player has full keyboard controls and ARIA labels.
- Story body uses semantic HTML (`<article>`, proper heading hierarchy).
- Alt text on all photos. Portrait alt text includes narrator name.
- Transcripts for audio when available (even if just the body text serving as a rough transcript).
- Color contrast meets WCAG AA on all UI chrome, including over the map base.

**Responsive breakpoints**
- Mobile: filter panel becomes bottom sheet, preview card becomes full-width bottom card, story detail is push-nav.
- Tablet and up: filter panel is left drawer (collapsible), preview card floats near pin.

**Performance budget**
- Initial load < 3s on mid-tier connection.
- Map interaction (pan/zoom) stays at 60fps — cluster aggressively at low zoom.
- Images lazy-loaded, audio loaded on-demand when player opens.

## 9. Open questions

1. **Audio transcripts** — MVP punts on actual transcription, but should the spec commit to displaying a transcript field if one exists in the data model? Leaning yes — add `transcript?: string` to the Story object now so seed data can include it where available.
2. **Story length bounds** — 300–800 words is a guideline. For the actual read-side, do we want a "continue reading" fold for long stories, or always show full?
3. **Cluster click behavior** — zoom into the cluster, or open a list of stories in that cluster? Zoom-in is simpler and is the standard pattern; list-on-click is better UX for dense urban clusters. MVP: zoom-in.
4. **Offline / PWA** — nice-to-have, not MVP. Flag for post-MVP.

## 10. Success criteria for MVP

The MVP is successful if:
- A first-time visitor can land, see the map populated, tap a pin, read/listen to a story, and return to the map without confusion.
- A visitor with a topic in mind can narrow to a subset of relevant stories in under 20 seconds using filters.
- The seeded content feels like a real archive, not a demo — meaning the stories have voice, the photos have specificity, and the geography feels meaningful (UP vs. Detroit vs. west Michigan read as distinct).
- The design feels like a historical archive project, not a generic map app.
