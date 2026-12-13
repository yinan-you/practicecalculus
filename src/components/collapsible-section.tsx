"use client";

import { useState } from "react";
import { Chevron } from "@/components/chevron";

type CollapsibleSectionProps = {
  title: string;
  defaultExpanded?: boolean;
  collapsedHint?: string;
  children: React.ReactNode;
};

export function CollapsibleSection({
  title,
  defaultExpanded = true,
  collapsedHint,
  children,
}: CollapsibleSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <section className="w-full">
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        className="-mx-1 mb-3 flex w-[calc(100%+0.5rem)] items-center gap-1.5 rounded-lg px-1 py-1.5 text-left transition-colors hover:bg-black/[.04] dark:hover:bg-white/[.06]"
      >
        <Chevron expanded={expanded} />
        <span className="section-label">{title}</span>
        {!expanded && collapsedHint && (
          <span className="truncate text-xs font-medium text-zinc-600 dark:text-zinc-400">
            · {collapsedHint}
          </span>
        )}
      </button>
      {expanded && children}
    </section>
  );
}
