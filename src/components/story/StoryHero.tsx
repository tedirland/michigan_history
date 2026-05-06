/**
 * Story detail hero block — medium narrator portrait, serif title, narrator
 * metadata line, and era badge. Per PRD §5.2 the portrait is intentionally
 * NOT full-bleed.
 */

import Image from "next/image";

import { EraBadge } from "@/components/era-badge";
import type { Story } from "@/lib/types";

interface StoryHeroProps {
  story: Story;
}

export function StoryHero({ story }: StoryHeroProps) {
  const { narrator, title, era, location } = story;
  const birth = narrator.birthYear ? `b. ${narrator.birthYear}` : null;

  return (
    <header className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
      {narrator.portraitUrl ? (
        <div className="h-28 w-28 flex-none overflow-hidden rounded-full border border-rule shadow-sm sm:h-36 sm:w-36">
          <Image
            src={narrator.portraitUrl}
            alt={`Portrait of ${narrator.name}`}
            width={288}
            height={288}
            className="h-full w-full object-cover"
            priority
          />
        </div>
      ) : null}
      <div className="min-w-0">
        <EraBadge era={era} />
        <h1 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl md:text-5xl">
          {title}
        </h1>
        <p className="mt-3 font-sans text-sm text-ink-muted">
          <span className="text-ink">{narrator.name}</span>
          {birth ? <span>{` · ${birth}`}</span> : null}
          <span>{` · ${location.placeName}`}</span>
        </p>
      </div>
    </header>
  );
}
