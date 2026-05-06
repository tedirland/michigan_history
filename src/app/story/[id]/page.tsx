/**
 * Hard route `/story/[id]` — used for deep links and browser refresh. On
 * desktop the intercepting modal at `@modal/(..)story/[id]` renders instead
 * when the user arrives from the map.
 */

import { notFound } from "next/navigation";

import { StoryArticle } from "@/components/story/StoryArticle";
import { getAllStoryIds, getStoryById } from "@/lib/stories";

interface StoryPageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams(): { id: string }[] {
  return getAllStoryIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: StoryPageProps) {
  const { id } = await params;
  const story = getStoryById(id);
  if (!story) return { title: "Story not found" };
  return {
    title: `${story.title} — Michigan History Map`,
    description: story.summary,
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { id } = await params;
  const story = getStoryById(id);
  if (!story) notFound();
  const dockedAudioPad = Boolean(story.audioUrl);
  return (
    <main className="min-h-dvh bg-paper">
      <StoryArticle story={story} dockedAudioPad={dockedAudioPad} />
    </main>
  );
}
