/**
 * Map view is the default landing screen. Seed stories load statically at
 * build-time; the actual map rendering happens in a client component because
 * it needs Google Maps, clustering, and URL-bound filter state.
 */

import { Suspense } from "react";

import { MapSkeleton } from "@/components/map-skeleton";
import { MapView } from "@/components/map-view";
import { getAllStories } from "@/lib/stories";

export default function Home() {
  const stories = getAllStories();
  return (
    <main className="h-dvh w-dvw">
      <Suspense fallback={<MapSkeleton />}>
        <MapView stories={stories} />
      </Suspense>
    </main>
  );
}
