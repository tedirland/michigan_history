/**
 * Metadata footer: recording date, source attribution, and tag chips.
 * Each chip links back to the map filtered by that tag (PRD §5.2).
 */

import Link from "next/link";

import { chipHref, type FilterKey } from "@/lib/filter-params";
import type { Story } from "@/lib/types";

interface MetaFooterProps {
  story: Story;
}

export function MetaFooter({ story }: MetaFooterProps) {
  const recordedLabel = formatRecordedDate(story.recordedDate);

  return (
    <footer className="mt-10 space-y-6 border-t border-rule pt-6">
      <dl className="grid gap-4 font-sans text-sm sm:grid-cols-2">
        {recordedLabel ? (
          <div>
            <dt className="text-xs uppercase tracking-wider text-ink-muted">Recorded</dt>
            <dd className="mt-1 text-ink">{recordedLabel}</dd>
          </div>
        ) : null}
        {story.sourceAttribution ? (
          <div>
            <dt className="text-xs uppercase tracking-wider text-ink-muted">Source</dt>
            <dd className="mt-1 text-ink">{story.sourceAttribution}</dd>
          </div>
        ) : null}
      </dl>
      <div className="space-y-2">
        <h2 className="text-xs uppercase tracking-wider text-ink-muted">Tags</h2>
        <div className="flex flex-wrap gap-2">
          <ChipLink filterKey="era" label={story.era} display={story.era.replace(/-/, "\u2013")} />
          {story.themes.map((t) => (
            <ChipLink key={t} filterKey="theme" label={t} />
          ))}
          {story.communities.map((c) => (
            <ChipLink key={c} filterKey="community" label={c} />
          ))}
          {story.eventTypes.map((e) => (
            <ChipLink key={e} filterKey="event" label={e} />
          ))}
        </div>
      </div>
    </footer>
  );
}

interface ChipLinkProps {
  filterKey: FilterKey;
  label: string;
  /** Optional display label — defaults to `label` but can differ for era. */
  display?: string;
}

function ChipLink({ filterKey, label, display }: ChipLinkProps) {
  return (
    <Link
      href={chipHref(filterKey, label)}
      className="inline-flex items-center rounded-full border border-rule bg-paper px-3 py-1 font-sans text-xs text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      {display ?? label}
    </Link>
  );
}

function formatRecordedDate(raw: string | undefined): string | null {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
