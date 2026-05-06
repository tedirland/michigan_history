/**
 * Composed <article> for a single story. Shared between the hard
 * /story/[id] route and the intercepted modal route so the content stays in
 * one place. Variants are purely layout — inner composition is identical.
 */

import { AudioPlayer } from "./AudioPlayer";
import { BackToMapLink } from "./BackToMapLink";
import { MetaFooter } from "./MetaFooter";
import { StoryBody } from "./StoryBody";
import { StoryHero } from "./StoryHero";
import { TranscriptPanel } from "./TranscriptPanel";
import type { Story } from "@/lib/types";

interface StoryArticleProps {
  story: Story;
  /** Optional extra padding bottom — leave room for the docked audio bar. */
  dockedAudioPad?: boolean;
}

export function StoryArticle({ story, dockedAudioPad }: StoryArticleProps) {
  return (
    <article
      aria-labelledby="story-title"
      className={`mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-10 ${
        dockedAudioPad ? "pb-28" : ""
      }`}
    >
      <div className="mb-6">
        <BackToMapLink />
      </div>
      <div id="story-title">
        <StoryHero story={story} />
      </div>

      {story.audioUrl ? (
        <div className="mt-8 space-y-3">
          <AudioPlayer
            audioUrl={story.audioUrl}
            fallbackDurationSec={story.audioDurationSec}
            title={story.title}
          />
          {story.transcript ? (
            <TranscriptPanel transcript={story.transcript} />
          ) : null}
        </div>
      ) : null}

      <section className="mt-10">
        <StoryBody story={story} />
      </section>

      <MetaFooter story={story} />
    </article>
  );
}
