/**
 * Lightweight placeholder for the map view — shown while the map client
 * bundle and Google Maps script load (PRD §5.3, "Loading Michigan's
 * stories…", under 1.5s perceived). Renders purely in the paper/ink palette
 * so it matches the final surface and minimises layout shift.
 */

export function MapSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Michigan's stories"
      className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-paper"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(0deg,rgba(140,122,82,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(140,122,82,0.06)_1px,transparent_1px)] bg-[size:64px_64px]"
      />
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <div className="h-2 w-24 animate-pulse rounded-full bg-rule" aria-hidden="true" />
        <p className="font-serif text-base text-ink-muted">
          Loading Michigan&apos;s stories…
        </p>
      </div>
    </div>
  );
}
