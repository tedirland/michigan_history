"use client";

/**
 * Map view — the default landing screen (PRD §5.1).
 *
 * Responsibilities:
 *   - Load Google Maps via APIProvider, fit to MI bounds, apply muted style.
 *   - Restrict pan/zoom, draw the MI state outline.
 *   - Render story pins (clustered), preview card on click.
 *   - Render filter panel (drawer on desktop, bottom sheet on mobile).
 *   - Sync filter selection to URL search params (shareable).
 */

import { APIProvider, Map, useMap } from "@vis.gl/react-google-maps";
import { Filter, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { BoundaryOverlay } from "./boundary-overlay";
import { FilterPanel } from "./filter-panel";
import { PinKeyboardList } from "./pin-keyboard-list";
import { PreviewCard } from "./preview-card";
import { StoryMarkers } from "./story-markers";
import {
  EMPTY_SELECTION,
  type FilterSelection,
  hasActiveSelection,
  matchesSelection,
  selectionFromSearchParams,
  selectionToSearchParams,
} from "@/lib/filter-params";
import { MAP_STYLE } from "@/lib/map-style";
import type { Story } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Michigan bounding box per PRD §5.1. */
const MI_BOUNDS = {
  south: 41.7,
  west: -90.42,
  north: 48.3,
  east: -82.12,
};

/** Default view: fitted to MI extent; zoom is set once the map is ready. */
const DEFAULT_CENTER = { lat: 44.95, lng: -85.8 };
const DEFAULT_ZOOM = 6.6;

const MAP_OPTIONS = {
  styles: MAP_STYLE,
  disableDefaultUI: true,
  zoomControl: true,
  gestureHandling: "greedy" as const,
  clickableIcons: false,
  restriction: {
    latLngBounds: {
      north: 49.4,
      south: 40.5,
      east: -80.5,
      west: -92.0,
    },
    strictBounds: true,
  },
  minZoom: 6,
  maxZoom: 16,
};

export interface MapViewProps {
  stories: Story[];
}

export function MapView({ stories }: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper p-6 text-center font-sans text-sm text-ink-muted">
        Missing <code className="font-mono">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code>.
        Copy <code className="font-mono">.env.local.example</code> to
        <code className="font-mono">.env.local</code> and set a key.
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <MapViewInner stories={stories} />
    </APIProvider>
  );
}

function MapViewInner({ stories }: MapViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selection = useMemo<FilterSelection>(
    () => selectionFromSearchParams(searchParams),
    [searchParams],
  );
  const visible = useMemo(
    () => stories.filter((s) => matchesSelection(s, selection)),
    [stories, selection],
  );

  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  // Escape closes the mobile filter sheet first, then the preview card. Keeps
  // keyboard dismissal predictable without trapping focus.
  useEffect(() => {
    if (!selectedStory && !filterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (filterOpen) setFilterOpen(false);
      else if (selectedStory) setSelectedStory(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filterOpen, selectedStory]);

  const applySelection = useCallback(
    (next: FilterSelection) => {
      const q = selectionToSearchParams(next).toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const handleReset = () => applySelection(EMPTY_SELECTION);

  return (
    <div className="relative flex h-dvh w-full bg-paper">
      <div
        className={cn(
          "hidden border-r border-rule bg-paper md:block",
          "h-full w-80 flex-none",
        )}
      >
        <FilterPanel
          selection={selection}
          onChange={applySelection}
          shownCount={visible.length}
          totalCount={stories.length}
        />
      </div>

      <div className="relative flex-1">
        <TopBar
          shownCount={visible.length}
          totalCount={stories.length}
          onOpenFilters={() => setFilterOpen(true)}
          onReset={handleReset}
          active={hasActiveSelection(selection)}
        />

        <Map
          mapTypeId="roadmap"
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={DEFAULT_ZOOM}
          {...MAP_OPTIONS}
          reuseMaps
          style={{ width: "100%", height: "100%" }}
        >
          <FitToMichigan />
          <BoundaryOverlay />
          <StoryMarkers
            stories={visible}
            selectedId={selectedStory?.id ?? null}
            onPinClick={(s) => setSelectedStory(s)}
          />
        </Map>

        {visible.length === 0 ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-x-4 top-20 mx-auto max-w-md rounded-lg border border-rule bg-paper/95 p-4 text-center font-sans text-sm text-ink shadow"
          >
            No stories match these filters in this area. Try zooming out or
            <button
              type="button"
              onClick={handleReset}
              className="pointer-events-auto ml-1 rounded text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              clearing a filter
            </button>
            .
          </div>
        ) : null}

        <PinKeyboardList
          stories={visible}
          onFocus={() => {}}
          onOpen={(s) => setSelectedStory(s)}
        />

        {selectedStory ? (
          <div
            className={cn(
              // Desktop: floating card anchored top-right of the map.
              "absolute right-4 top-16 z-10 hidden max-w-sm md:block",
            )}
          >
            <PreviewCard
              story={selectedStory}
              onClose={() => setSelectedStory(null)}
              href={previewHref(selectedStory.id, searchParams)}
            />
          </div>
        ) : null}

        {selectedStory ? (
          <div
            className="absolute inset-x-0 bottom-0 z-10 p-3 pb-4 md:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedStory(null);
            }}
          >
            <PreviewCard
              story={selectedStory}
              onClose={() => setSelectedStory(null)}
              className="mx-auto"
              href={previewHref(selectedStory.id, searchParams)}
            />
          </div>
        ) : null}
      </div>

      {filterOpen ? (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-label="Filters">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-ink/30"
            onClick={() => setFilterOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl bg-paper">
            <div className="flex items-center justify-between border-b border-rule px-4 py-3">
              <span className="font-sans text-[11px] uppercase tracking-widest text-ink-muted">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
                className="rounded p-1 text-ink-muted hover:bg-rule/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-[70dvh] overflow-y-auto">
              <FilterPanel
                selection={selection}
                onChange={applySelection}
                shownCount={visible.length}
                totalCount={stories.length}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Tiny top-bar with app title, counter, and mobile filter-open trigger. */
function TopBar({
  shownCount,
  totalCount,
  onOpenFilters,
  onReset,
  active,
}: {
  shownCount: number;
  totalCount: number;
  onOpenFilters: () => void;
  onReset: () => void;
  active: boolean;
}) {
  return (
    <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-start justify-between p-3">
      <div className="pointer-events-auto rounded-lg border border-rule bg-paper/95 px-3 py-2 shadow-sm">
        <p className="font-sans text-[10px] uppercase tracking-widest text-ink-muted">
          Michigan History Map
        </p>
        <p className="mt-0.5 font-serif text-sm text-ink">
          Showing {shownCount} of {totalCount}
          {active ? (
            <>
              {" \u00b7 "}
              <button
                type="button"
                onClick={onReset}
                className="rounded text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                reset
              </button>
            </>
          ) : null}
        </p>
      </div>
      <button
        type="button"
        onClick={onOpenFilters}
        aria-label="Open filters"
        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper/95 px-3 py-2 font-sans text-sm text-ink shadow-sm hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper md:hidden"
      >
        <Filter size={14} aria-hidden="true" />
        Filters
      </button>
    </div>
  );
}

/**
 * Build the story route href, carrying the current filter query so the user's
 * filter selection survives a Back-to-map action.
 */
function previewHref(
  storyId: string,
  params: { toString(): string },
): string {
  const q = params.toString();
  return q ? `/story/${storyId}?${q}` : `/story/${storyId}`;
}

/** Ensures the map opens bounds-fitted to MI exactly once on mount. */
function FitToMichigan() {
  const map = useMap();
  const fitted = useRef(false);
  useEffect(() => {
    if (!map || fitted.current) return;
    fitted.current = true;
    map.fitBounds({
      north: MI_BOUNDS.north,
      south: MI_BOUNDS.south,
      east: MI_BOUNDS.east,
      west: MI_BOUNDS.west,
    });
  }, [map]);
  return null;
}
