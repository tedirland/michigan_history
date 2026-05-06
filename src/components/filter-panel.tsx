"use client";

/**
 * Left-drawer (desktop) / bottom-sheet (mobile) filter panel.
 *
 * Groups:
 *   Era         — radio (single-select)
 *   Theme       — checkbox group
 *   Community   — checkbox group
 *   EventType   — checkbox group
 *
 * Match rule lives in `filter-params.matchesSelection`. This component is
 * purely UI + URL sync — it receives a FilterSelection and a callback to
 * mutate it.
 */

import * as Checkbox from "@radix-ui/react-checkbox";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";

import { EraBadge } from "./era-badge";
import { themeHex } from "./pin-svg";
import {
  COMMUNITIES,
  ERAS,
  EVENT_TYPES,
  THEMES,
} from "@/lib/taxonomy";
import type { FilterSelection } from "@/lib/filter-params";
import { hasActiveSelection } from "@/lib/filter-params";
import type { Community, Era, EventType, Theme } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface FilterPanelProps {
  selection: FilterSelection;
  onChange: (next: FilterSelection) => void;
  shownCount: number;
  totalCount: number;
  className?: string;
}

export function FilterPanel({
  selection,
  onChange,
  shownCount,
  totalCount,
  className,
}: FilterPanelProps) {
  const active = hasActiveSelection(selection);
  const reset = () =>
    onChange({ era: null, themes: [], communities: [], eventTypes: [] });

  const setEra = (era: Era | null) => onChange({ ...selection, era });
  const toggleTheme = (t: Theme) =>
    onChange({ ...selection, themes: toggle(selection.themes, t) });
  const toggleCommunity = (c: Community) =>
    onChange({ ...selection, communities: toggle(selection.communities, c) });
  const toggleEvent = (e: EventType) =>
    onChange({ ...selection, eventTypes: toggle(selection.eventTypes, e) });

  return (
    <div className={cn("flex h-full flex-col", className)}>
      <header className="border-b border-rule p-4">
        <p className="font-sans text-[11px] uppercase tracking-widest text-ink-muted">
          Filters
        </p>
        <p className="mt-1 font-serif text-lg leading-snug text-ink">
          Showing {shownCount} of {totalCount} stories
        </p>
        {active ? (
          <button
            type="button"
            onClick={reset}
            className="mt-1 rounded font-sans text-xs text-accent underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Reset filters
          </button>
        ) : null}
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <Section title="Era">
          <RadioGroup.Root
            value={selection.era ?? ""}
            onValueChange={(v) => setEra(v === "" ? null : (v as Era))}
            className="flex flex-col gap-1.5"
          >
            <AnyEraRow
              selected={selection.era === null}
              onSelect={() => setEra(null)}
            />
            {ERAS.map((era) => (
              <EraRow
                key={era}
                era={era}
                selected={selection.era === era}
                onSelect={() => setEra(era)}
              />
            ))}
          </RadioGroup.Root>
        </Section>

        <Section title="Theme">
          <div className="flex flex-col gap-1.5">
            {THEMES.map((theme) => (
              <CheckboxRow
                key={theme}
                label={theme}
                checked={selection.themes.includes(theme)}
                onToggle={() => toggleTheme(theme)}
                swatch={themeHex(theme)}
              />
            ))}
          </div>
        </Section>

        <Section title="Community">
          <div className="flex flex-col gap-1.5">
            {COMMUNITIES.map((c) => (
              <CheckboxRow
                key={c}
                label={c}
                checked={selection.communities.includes(c)}
                onToggle={() => toggleCommunity(c)}
              />
            ))}
          </div>
        </Section>

        <Section title="Event type">
          <div className="flex flex-col gap-1.5">
            {EVENT_TYPES.map((e) => (
              <CheckboxRow
                key={e}
                label={e}
                checked={selection.eventTypes.includes(e)}
                onToggle={() => toggleEvent(e)}
              />
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b border-rule py-3 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded font-sans text-[11px] uppercase tracking-widest text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        <span>{title}</span>
        <ChevronDown
          size={14}
          className={cn("transition-transform", open ? "" : "-rotate-90")}
        />
      </button>
      {open ? <div className="mt-3">{children}</div> : null}
    </section>
  );
}

function AnyEraRow({
  selected,
  onSelect,
}: {
  selected: boolean;
  onSelect: () => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 font-sans text-sm text-ink"
    >
      <RadioGroup.Item
        id={id}
        value=""
        onClick={onSelect}
        className="grid h-4 w-4 flex-none place-items-center rounded-full border border-rule bg-paper data-[state=checked]:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        <RadioGroup.Indicator className="h-2 w-2 rounded-full bg-accent" />
      </RadioGroup.Item>
      <span className={selected ? "text-ink" : "text-ink-muted"}>Any era</span>
    </label>
  );
}

function EraRow({
  era,
  selected,
  onSelect,
}: {
  era: Era;
  selected: boolean;
  onSelect: () => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 font-sans text-sm text-ink"
    >
      <RadioGroup.Item
        id={id}
        value={era}
        onClick={onSelect}
        className="grid h-4 w-4 flex-none place-items-center rounded-full border border-rule bg-paper data-[state=checked]:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        <RadioGroup.Indicator className="h-2 w-2 rounded-full bg-accent" />
      </RadioGroup.Item>
      <EraBadge era={era} />
      {!selected ? null : <span className="sr-only">selected</span>}
    </label>
  );
}

function CheckboxRow({
  label,
  checked,
  onToggle,
  swatch,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
  swatch?: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center gap-2 font-sans text-sm text-ink"
    >
      <Checkbox.Root
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        className="grid h-4 w-4 flex-none place-items-center rounded border border-rule bg-paper data-[state=checked]:border-accent data-[state=checked]:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
      >
        <Checkbox.Indicator>
          <Check size={12} strokeWidth={3} className="text-paper" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      {swatch ? (
        <span
          aria-hidden
          className="h-2.5 w-2.5 flex-none rounded-full"
          style={{ backgroundColor: swatch }}
        />
      ) : null}
      <span>{label}</span>
    </label>
  );
}

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}
