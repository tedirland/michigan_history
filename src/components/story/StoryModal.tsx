"use client";

/**
 * Full-screen modal wrapper for the intercepted `/story/[id]` route. On desktop
 * the map stays rendered behind; the modal takes focus and locks page scroll.
 * On mobile the modal fills the viewport so it reads like a route push.
 *
 * Built on `@radix-ui/react-dialog` for focus trap, escape-to-close, and
 * aria-modal wiring. Closing the modal navigates back to restore the map view.
 */

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface StoryModalProps {
  children: React.ReactNode;
  /** Optional label for the close button — defaults to "Close". */
  closeLabel?: string;
}

export function StoryModal({ children, closeLabel = "Close story" }: StoryModalProps) {
  const router = useRouter();

  // Close on esc / overlay click via Radix — both unwind the intercepted route.
  const onOpenChange = (open: boolean) => {
    if (!open) router.back();
  };

  // Lock body scroll while the modal is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <Dialog.Root open onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-paper sm:inset-4 sm:rounded-lg sm:shadow-2xl md:inset-8 lg:inset-x-[10vw] lg:inset-y-10"
        >
          <Dialog.Title className="sr-only">Story detail</Dialog.Title>
          <Dialog.Close
            aria-label={closeLabel}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-paper/80 text-ink-muted shadow-sm transition-colors hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Dialog.Close>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
