/**
 * Small neutral-toned era pill used in preview cards and filter UIs.
 * Per PRD §6 era is temporal metadata — it should recede; color is reserved
 * for theme.
 */

import type { Era } from "@/lib/types";
import { cn } from "@/lib/utils";

export function EraBadge({ era, className }: { era: Era; className?: string }) {
  // Render ASCII hyphens as typographic en-dashes at display time only.
  const display = era.replace(/-/, "\u2013");
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-rule bg-paper px-2 py-0.5 font-sans text-[11px] uppercase tracking-wider text-ink-muted",
        className,
      )}
    >
      {display}
    </span>
  );
}
