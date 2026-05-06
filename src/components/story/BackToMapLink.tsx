"use client";

/**
 * Back-to-map link anchored top-left of the story view. Forwards the existing
 * URL search params so the map's filters and viewport are preserved on return.
 */

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

interface BackToMapLinkProps {
  label?: string;
}

export function BackToMapLink({ label = "Back to map" }: BackToMapLinkProps) {
  const params = useSearchParams();
  const href = useMemo(() => {
    const q = params?.toString();
    return q ? `/?${q}` : "/";
  }, [params]);

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 font-sans text-sm text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
