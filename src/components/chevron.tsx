type ChevronProps = {
  expanded: boolean;
  className?: string;
};

/** Right-pointing chevron that rotates 90° when `expanded`. Shared by all disclosure controls. */
export function Chevron({ expanded, className = "" }: ChevronProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform dark:text-zinc-400 ${expanded ? "rotate-90" : ""} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4l4 4-4 4" />
    </svg>
  );
}
