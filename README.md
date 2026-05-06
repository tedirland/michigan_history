# Michigan History Map

A geographic archive of first-person Michigan stories, pinned to the places they happened. Browse the map, filter by era / theme / community / event, open a story to read or listen. MVP, frontend only — 30 seeded stories.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind v4 · `@vis.gl/react-google-maps` + `@googlemaps/markerclusterer` · Radix UI primitives · `wavesurfer.js` for audio.

## Run locally

```bash
cp .env.local.example .env.local   # set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (a key may already be present)
npm install
npm run dev                        # http://localhost:3000
```

Useful scripts:

- `npm run build` — production build (generates all 30 story pages statically)
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — Next's ESLint config

## Layout

- `src/app` — App Router routes. `/` is the map; `/story/[id]` is the hard detail page; the `@modal` parallel slot + `(.)story/[id]` intercept renders the same article as a modal over the map on in-app navigation.
- `src/components` — map view, markers, filter panel, preview card, keyboard pin list, boundary overlay, era badge, map skeleton, and the `story/` article pieces.
- `src/lib` — filter URL schema, Google Maps style, Michigan outline, seed loaders, taxonomy, types.
- `seed/stories.json` + `public/seed/{portraits,photos,audio}` — content.

## Known issues

- Google Maps prints a single legacy-`Marker` deprecation warning in the console. We use `google.maps.Marker` directly (with custom SVG icons) because `AdvancedMarkerElement` does not accept the inline SVG data-URL pattern our themed pins rely on. Cosmetic — no runtime impact. Revisit once AdvancedMarker supports data-URL icons.
- Seed content is placeholder: portraits are generated/public-domain stand-ins, audio files are silence or ambient, attribution says so explicitly. Real content swaps in one JSON file.
- `npm run dev` requires an unrestricted network sandbox to bind `0.0.0.0:3000`; on sandboxed environments use `npm run build && npm run start` or disable the sandbox for dev.

See `TEST_REPORT.md` for the polish-pass verification notes.
