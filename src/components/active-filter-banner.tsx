"use client";

import { useCallback, useMemo, useState } from "react";
import type { Requirement } from "@/lib/requirements";
import { Chevron } from "@/components/chevron";

type ActiveFilterBannerProps = {
  query: string;
  requirement: Requirement;
  onClear: () => void;
};

export function ActiveFilterBanner({
  query,
  requirement,
  onClear,
}: ActiveFilterBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const json = useMemo(
    () => JSON.stringify(requirement, null, 2),
    [requirement],
  );

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable.
    }
  }, [json]);

  return (
    <div className="w-full rounded-2xl border border-black/[.15] bg-white dark:border-white/[.2] dark:bg-zinc-950">
      <div className="flex items-start justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-start gap-1.5 text-left"
        >
          <Chevron expanded={expanded} className="mt-0.5" />
          <div className="min-w-0">
            <p className="section-label">Custom filter active</p>
            <p className="mt-1 break-words text-sm text-zinc-800 dark:text-zinc-300">
              {query}
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear custom filter"
          className="btn-secondary shrink-0 px-3 py-1"
        >
          Clear
        </button>
      </div>

      {expanded && (
        <div className="border-t border-black/[.1] px-4 py-3 dark:border-white/[.15]">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="section-label">Interpreted requirement (dev)</p>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="btn-secondary shrink-0 px-3 py-1 text-xs"
            >
              {copied ? "Copied!" : "Copy JSON"}
            </button>
          </div>
          <pre className="max-h-64 overflow-auto rounded-xl border border-black/[.1] bg-zinc-50 px-3 py-2 font-mono text-xs whitespace-pre-wrap break-words text-zinc-800 dark:border-white/[.15] dark:bg-zinc-900/50 dark:text-zinc-300">
            {json}
          </pre>
        </div>
      )}
    </div>
  );
}
