"use client";

import { useState } from "react";
import { FILTER_DIMENSIONS, type CoreDimensionId } from "@/lib/questions";
import type { Filters } from "@/lib/filters";
import { Chevron } from "@/components/chevron";

type FilterControlsProps = {
  filters: Filters;
  visibleValues: Partial<Record<CoreDimensionId, string[]>>;
  onToggle: (dimensionId: CoreDimensionId, value: string) => void;
  onClear: () => void;
};

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={
        selected
          ? "rounded-full border border-black bg-black px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:border-white dark:bg-white dark:text-black dark:hover:bg-zinc-300"
          : "rounded-full border border-black/[.2] bg-white px-3 py-1.5 text-sm font-medium text-zinc-800 transition-colors hover:border-black/[.4] hover:bg-zinc-100 dark:border-white/[.25] dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-white/[.5] dark:hover:bg-zinc-800"
      }
    >
      {label}
    </button>
  );
}

function FilterGroup({
  title,
  selectedCount,
  children,
}: {
  title: string;
  selectedCount: number;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((open) => !open)}
        aria-expanded={expanded}
        className="mb-2 flex w-full items-center gap-1.5 text-left"
      >
        <Chevron expanded={expanded} />
        <span className="section-label">{title}</span>
        {!expanded && selectedCount > 0 && (
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            · {selectedCount} selected
          </span>
        )}
      </button>
      {expanded && <div className="flex flex-wrap gap-2 pl-5">{children}</div>}
    </div>
  );
}

export function FilterControls({
  filters,
  visibleValues,
  onToggle,
  onClear,
}: FilterControlsProps) {
  const hasFilters = Object.values(filters).some(
    (values) => values && values.length > 0,
  );

  return (
    <div className="w-full space-y-5">
      {FILTER_DIMENSIONS.map((dimension) => {
        const dimensionId = dimension.id as CoreDimensionId;
        const visible = visibleValues[dimensionId] ?? [];
        if (dimension.hiddenInChips || visible.length === 0) {
          return null;
        }

        const selected = filters[dimensionId] ?? [];

        return (
          <FilterGroup
            key={dimensionId}
            title={dimension.label}
            selectedCount={selected.length}
          >
            {visible.map((value) => (
              <Chip
                key={value}
                label={dimension.labels?.[value] ?? value}
                selected={selected.includes(value)}
                onClick={() => onToggle(dimensionId, value)}
              />
            ))}
          </FilterGroup>
        );
      })}

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-medium text-zinc-600 underline underline-offset-4 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
