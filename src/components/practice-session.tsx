"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { type CoreDimensionId, type Question } from "@/lib/questions";
import {
  EMPTY_FILTERS,
  getMatchingQuestions,
  getVisibleValuesByDimension,
  toggleFilter,
  type Filters,
} from "@/lib/filters";
import {
  getMatchingByRequirement,
  type Requirement,
} from "@/lib/requirements";
import { pickNextQuestion } from "@/lib/session";
import { DEFAULT_SHOW_QUESTION_TAGS } from "@/lib/display-settings";
import { FilterControls } from "@/components/filter-controls";
import { QuestionCard } from "@/components/question-card";
import { ActiveFilterBanner } from "@/components/active-filter-banner";
import { CustomFilterChat } from "@/components/custom-filter-chat";
import { CollapsibleSection } from "@/components/collapsible-section";

type CustomFilter = { query: string; requirement: Requirement };

type PracticeSessionProps = {
  questions: Question[];
};

export function PracticeSession({ questions }: PracticeSessionProps) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [customFilter, setCustomFilter] = useState<CustomFilter | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [isSolutionOpen, setIsSolutionOpen] = useState(false);
  // Seeded from code config; wire a UI toggle to `setShowQuestionTags` later.
  const [showQuestionTags] = useState(DEFAULT_SHOW_QUESTION_TAGS);

  const visibleValues = useMemo(
    () => getVisibleValuesByDimension(questions, filters),
    [questions, filters],
  );

  const matchingQuestions = useMemo(
    () =>
      customFilter
        ? getMatchingByRequirement(questions, customFilter.requirement)
        : getMatchingQuestions(questions, filters),
    [questions, filters, customFilter],
  );

  const resetQuestion = useCallback(() => {
    setCurrentQuestion(null);
    setIsSolutionOpen(false);
  }, []);

  const generateNextQuestion = useCallback(() => {
    const next = pickNextQuestion(matchingQuestions, currentQuestion);
    setCurrentQuestion(next);
    setIsSolutionOpen(false);
  }, [matchingQuestions, currentQuestion]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        generateNextQuestion();
        return;
      }

      if (
        event.key.toLowerCase() === "s" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        currentQuestion?.solution
      ) {
        event.preventDefault();
        setIsSolutionOpen((open) => !open);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [generateNextQuestion, currentQuestion]);

  const handleToggle = useCallback(
    (dimensionId: CoreDimensionId, value: string) => {
      setCustomFilter(null);
      setFilters((prev) => toggleFilter(questions, prev, dimensionId, value));
      resetQuestion();
    },
    [questions, resetQuestion],
  );

  const handleClear = () => {
    setCustomFilter(null);
    setFilters(EMPTY_FILTERS);
    resetQuestion();
  };

  const handleApplyCustomFilter = useCallback(
    (next: CustomFilter) => {
      setCustomFilter(next);
      resetQuestion();
    },
    [resetQuestion],
  );

  const handleClearCustomFilter = useCallback(() => {
    setCustomFilter(null);
    resetQuestion();
  }, [resetQuestion]);

  const hasNoMatches = matchingQuestions.length === 0;

  const selectedChipCount = useMemo(
    () =>
      Object.values(filters).reduce(
        (count, values) => count + (values?.length ?? 0),
        0,
      ),
    [filters],
  );

  const chipCollapsedHint =
    selectedChipCount > 0
      ? `${selectedChipCount} selected`
      : undefined;

  const customCollapsedHint = customFilter?.query;

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="rounded-2xl border border-black/[.1] bg-zinc-50/80 p-4 sm:p-5 dark:border-white/[.12] dark:bg-zinc-900/40">
        <div className="space-y-6">
          <CollapsibleSection
            title="Filter by tags"
            collapsedHint={chipCollapsedHint}
            defaultExpanded={false}
          >
            <FilterControls
              filters={filters}
              visibleValues={visibleValues}
              onToggle={handleToggle}
              onClear={handleClear}
            />
          </CollapsibleSection>

          <div className="border-t border-black/[.1] dark:border-white/[.12]" />

          <CollapsibleSection
            title="Describe what you want to practice"
            defaultExpanded={false}
            collapsedHint={customCollapsedHint}
          >
            <div className="space-y-4 pl-5">
              <CustomFilterChat onApply={handleApplyCustomFilter} />
              {customFilter && (
                <ActiveFilterBanner
                  query={customFilter.query}
                  requirement={customFilter.requirement}
                  onClear={handleClearCustomFilter}
                />
              )}
            </div>
          </CollapsibleSection>
        </div>
      </section>

      <section className="space-y-5">
        {currentQuestion ? (
          <QuestionCard
            question={currentQuestion}
            isSolutionOpen={isSolutionOpen}
            onToggleSolution={() => setIsSolutionOpen((open) => !open)}
            showTags={showQuestionTags}
          />
        ) : (
          <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-black/[.2] px-6 py-14 text-center dark:border-white/[.25]">
            <p className="max-w-sm text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {hasNoMatches
                ? "No questions match these filters. Try removing some or broadening your search."
                : "Set your filters above, then press Enter or click Start practice."}
            </p>
          </div>
        )}

        {/* Sticky so "Next question" stays reachable below long questions/solutions. */}
        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-2xl border border-black/[.1] bg-white/95 px-4 py-3 shadow-md backdrop-blur sm:flex-row sm:items-center sm:justify-between dark:border-white/[.15] dark:bg-zinc-950/95">
          <button
            type="button"
            onClick={generateNextQuestion}
            disabled={hasNoMatches}
            className="btn-primary"
          >
            {currentQuestion ? "Next question" : "Start practice"}
          </button>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-700 dark:text-zinc-300">
            <span className="tag-pill">{matchingQuestions.length} matching</span>
            <span aria-hidden className="text-zinc-400 dark:text-zinc-500">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="kbd-hint">Enter</kbd>
              next question
            </span>
            {currentQuestion?.solution && (
              <>
                <span aria-hidden className="text-zinc-400 dark:text-zinc-500">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="kbd-hint">S</kbd>
                  solution
                </span>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
