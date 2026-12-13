import { FILTER_DIMENSION_REGISTRY, type Question } from "@/lib/questions";
import { DEFAULT_SHOW_QUESTION_TAGS } from "@/lib/display-settings";
import { MarkdownMath } from "@/components/markdown-math";
import { QuestionIdCopy } from "@/components/question-id-copy";

type QuestionCardProps = {
  question: Question;
  isSolutionOpen: boolean;
  onToggleSolution: () => void;
  /** Whether to render the topic/course/method tag pills. */
  showTags?: boolean;
};

const proseBase =
  "prose prose-zinc dark:prose-invert max-w-none prose-p:my-0 prose-headings:mb-2 prose-headings:mt-4 prose-headings:first:mt-0";

function formatPartLabel(partId: string): string {
  return partId === "main" ? "" : `(${partId})`;
}

/** Human-readable tag text: use the dimension's label map when it has one, else the raw tag. */
function formatTag(dimensionId: "topic" | "course" | "method", tag: string) {
  return FILTER_DIMENSION_REGISTRY[dimensionId]?.labels?.[tag] ?? tag;
}

export function QuestionCard({
  question,
  isSolutionOpen,
  onToggleSolution,
  showTags = DEFAULT_SHOW_QUESTION_TAGS,
}: QuestionCardProps) {
  const tags = [
    ...(question.tags.topic ?? []).map((tag) => ({
      key: `topic:${tag}`,
      text: formatTag("topic", tag),
    })),
    ...(question.tags.course ?? []).map((tag) => ({
      key: `course:${tag}`,
      text: formatTag("course", tag),
    })),
    ...(question.tags.method ?? []).map((tag) => ({
      key: `method:${tag}`,
      text: formatTag("method", tag),
    })),
  ];

  const hasSolution = Boolean(question.solution);
  const isMultipart = question.parts.length > 1 || question.parts[0]?.id !== "main";

  return (
    <div className="group/card relative w-full rounded-2xl border border-black/[.15] bg-white p-6 shadow-md sm:p-8 dark:border-white/[.2] dark:bg-zinc-950">
      <div className="absolute right-4 top-4 opacity-0 transition-opacity group-hover/card:opacity-100 has-[:focus-visible]:opacity-100">
        <QuestionIdCopy questionId={question.id} />
      </div>

      {showTags && (
        <div className="mb-5 flex flex-wrap gap-2 pr-8">
          {tags.map((tag) => (
            <span key={tag.key} className="tag-pill">
              {tag.text}
            </span>
          ))}
        </div>
      )}

      {question.stem && (
        <MarkdownMath className={`${proseBase} text-lg leading-8`}>
          {question.stem}
        </MarkdownMath>
      )}

      <div className={question.stem ? "mt-4 space-y-4" : "space-y-4"}>
        {question.parts.map((part) => {
          const label = formatPartLabel(part.id);
          return (
            <div key={part.id}>
              {isMultipart && label && (
                <p className="mb-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Part {label}
                </p>
              )}
              <MarkdownMath className={`${proseBase} text-lg leading-8`}>
                {part.prompt}
              </MarkdownMath>
            </div>
          );
        })}
      </div>

      <div className="mt-8 border-t border-black/[.1] pt-5 dark:border-white/[.15]">
        <button
          type="button"
          onClick={onToggleSolution}
          disabled={!hasSolution}
          aria-expanded={isSolutionOpen}
          className="btn-secondary"
        >
          {isSolutionOpen ? "Hide solution" : "Show solution"}
        </button>

        {isSolutionOpen && hasSolution && (
          <div className="mt-5 space-y-5">
            {question.parts.map((part) => {
              const label = formatPartLabel(part.id);
              return (
                <div key={part.id}>
                  <h3 className="section-label">
                    {isMultipart && label ? `Answer ${label}` : "Answer"}
                  </h3>
                  <MarkdownMath className={`${proseBase} mt-1 text-base`}>
                    {part.answer}
                  </MarkdownMath>
                </div>
              );
            })}
            <div>
              <h3 className="section-label">Solution</h3>
              <MarkdownMath
                className={`${proseBase} mt-1 text-base leading-7 text-zinc-800 dark:text-zinc-300`}
              >
                {question.solution!}
              </MarkdownMath>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
