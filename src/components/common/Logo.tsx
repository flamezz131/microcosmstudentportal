import { cn } from "@/lib/utils";

/** Sustainability Intelligence wordmark with leaf mark. `tone` switches for dark backgrounds. */
export function Logo({ tone = "dark", compact = false, className }: { tone?: "dark" | "light"; compact?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className={cn("grid size-9 place-items-center rounded-[10px] transition-colors", tone === "light" ? "bg-white/12 text-white ring-1 ring-white/25" : "bg-ocean text-white")}>
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
          <path d="M19 4C11 4 6 7.5 6 13.6c0 1.7.8 3.2 2 4.2" />
          <path d="M6.6 20c1.8-5 5.2-8.4 10.9-10.8" />
        </svg>
      </span>
      {!compact && (
        <span className={cn("flex flex-col leading-none transition-colors", tone === "light" ? "text-white" : "text-ink")}>
          <span className="text-[0.62rem] font-semibold tracking-[0.2em] uppercase opacity-75">Sustainability</span>
          <span className="font-display text-[1.02rem] font-bold tracking-[-0.02em]">Intelligence</span>
        </span>
      )}
    </span>
  );
}
