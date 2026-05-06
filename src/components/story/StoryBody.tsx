/**
 * Prose body with inline photos. Renders the narrator summary as a lede,
 * then splits `bodyText` on blank lines into paragraphs. Photos are placed
 * between paragraphs with caption + credit — alt text defaults to the
 * caption since seed captions describe the image.
 */

import Image from "next/image";

import type { Photo, Story } from "@/lib/types";

interface StoryBodyProps {
  story: Story;
}

export function StoryBody({ story }: StoryBodyProps) {
  const paragraphs = splitParagraphs(story.bodyText);
  const photos = story.photos ?? [];

  return (
    <div className="prose-column">
      <p className="font-serif text-lg italic leading-relaxed text-ink-muted">
        {story.summary}
      </p>
      {paragraphs.map((p, i) => {
        const photo = photos[0];
        const showPhotoAfter = photo && i === Math.min(1, paragraphs.length - 1);
        return (
          <div key={i}>
            <p className="mt-6 font-serif text-base leading-[1.75] text-ink md:text-lg">
              {p}
            </p>
            {showPhotoAfter ? <InlinePhoto photo={photo} /> : null}
          </div>
        );
      })}
      {photos.slice(1).map((photo, i) => (
        <InlinePhoto key={`extra-${i}`} photo={photo} />
      ))}
    </div>
  );
}

/** Split on blank lines while preserving paragraph order. */
function splitParagraphs(body: string): string[] {
  return body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

interface InlinePhotoProps {
  photo: Photo;
}

function InlinePhoto({ photo }: InlinePhotoProps) {
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-md border border-rule bg-rule/30">
        <Image
          src={photo.url}
          alt={photo.caption}
          width={1600}
          height={1067}
          sizes="(min-width: 1024px) 65ch, 100vw"
          className="h-auto w-full object-cover"
        />
      </div>
      <figcaption className="mt-2 font-sans text-xs text-ink-muted">
        <span className="text-ink">{photo.caption}</span>
        {photo.credit ? <span>{` — ${photo.credit}`}</span> : null}
      </figcaption>
    </figure>
  );
}
