/**
 * Loading skeleton for the story detail route. Hero + first paragraph only
 * per PRD §5.2. Uses tailwind pulse on plain ruled blocks — paper feel.
 */

export function StorySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading story"
      className="mx-auto max-w-3xl animate-pulse px-5 py-6 sm:px-8 sm:py-10"
    >
      <div className="h-4 w-28 rounded bg-rule" />
      <div className="mt-8 flex items-start gap-7">
        <div className="h-28 w-28 flex-none rounded-full bg-rule sm:h-36 sm:w-36" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-4 w-24 rounded bg-rule" />
          <div className="h-8 w-full max-w-sm rounded bg-rule" />
          <div className="h-4 w-48 rounded bg-rule" />
        </div>
      </div>
      <div className="mt-10 space-y-3">
        <div className="h-4 w-full rounded bg-rule" />
        <div className="h-4 w-11/12 rounded bg-rule" />
        <div className="h-4 w-10/12 rounded bg-rule" />
      </div>
    </div>
  );
}
