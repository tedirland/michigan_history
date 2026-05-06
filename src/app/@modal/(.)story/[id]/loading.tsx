import { StoryModal } from "@/components/story/StoryModal";
import { StorySkeleton } from "@/components/story/StorySkeleton";

export default function Loading() {
  return (
    <StoryModal>
      <StorySkeleton />
    </StoryModal>
  );
}
