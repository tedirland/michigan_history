import { StorySkeleton } from "@/components/story/StorySkeleton";

export default function Loading() {
  return (
    <main className="min-h-dvh bg-paper">
      <StorySkeleton />
    </main>
  );
}
