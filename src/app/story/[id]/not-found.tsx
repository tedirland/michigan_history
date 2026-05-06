import Link from "next/link";

export default function StoryNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center px-6 py-12">
      <p className="font-sans text-xs uppercase tracking-widest text-ink-muted">
        404
      </p>
      <h1 className="mt-3 font-serif text-3xl text-ink">Story not found</h1>
      <p className="mt-3 font-sans text-sm text-ink-muted">
        That story is not in the archive. It may have been renamed.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center font-sans text-sm text-accent hover:text-accent-hover"
      >
        Return to the map
      </Link>
    </main>
  );
}
