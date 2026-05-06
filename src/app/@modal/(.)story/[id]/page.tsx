/**
 * Intercepted story route — shown as a modal over the map. The hard
 * `/story/[id]` page handles deep links and refresh; this file handles the
 * "clicked a pin on the map" case without unmounting the map view.
 */

import { notFound } from "next/navigation";

import { StoryArticle } from "@/components/story/StoryArticle";
import { StoryModal } from "@/components/story/StoryModal";
import { getStoryById } from "@/lib/stories";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function InterceptedStoryModal({ params }: Props) {
  const { id } = await params;
  const story = getStoryById(id);
  if (!story) notFound();
  const dockedAudioPad = Boolean(story.audioUrl);
  return (
    <StoryModal>
      <StoryArticle story={story} dockedAudioPad={dockedAudioPad} />
    </StoryModal>
  );
}
