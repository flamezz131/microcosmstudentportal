import { cn } from "@/lib/utils";

/**
 * Kumaraguru Institutions logo and Microcosm logo, side by side with a thin divider.
 * `tone="light"` uses the white versions for dark backgrounds. `tone="dark"` uses the black
 * versions, which turn white by themselves in Night Lab (see `.logo-dark` in globals.css).
 * `compact` shows only the Kumaraguru logo. `narrowHidesSecond` drops the Microcosm logo on screens narrower than xl.
 * `fluid` sets both logos a little smaller on phones, so the pair fits the menu bar on any screen.
 */
export function Logo({ tone = "dark", compact = false, narrowHidesSecond = false, fluid = false, className }: { tone?: "dark" | "light"; compact?: boolean; narrowHidesSecond?: boolean; fluid?: boolean; className?: string }) {
  const suffix = tone === "light" ? "-white" : "";
  const tint = tone === "light" ? "" : "logo-dark";
  return (
    <span className={cn("inline-flex items-center", fluid ? "gap-2.5 sm:gap-3.5" : "gap-3.5", className)}>
      <img src={`/images/logo-kumaraguru-institutions${suffix}.png`} alt="Kumaraguru Institutions" className={cn("w-auto", fluid ? "h-6 sm:h-7" : "h-7", tint)} />
      {!compact && (
        <>
          <span className={cn("w-px", fluid ? "h-7 sm:h-8" : "h-8", narrowHidesSecond && "max-xl:hidden", tone === "light" ? "bg-white/30" : "bg-ink/25")} aria-hidden />
          <img src={`/images/logo-microcosm${suffix}.png`} alt="Microcosm, the co-existing architecture" className={cn("w-auto", fluid ? "h-8 sm:h-10" : "h-10", narrowHidesSecond && "max-xl:hidden", tint)} />
        </>
      )}
    </span>
  );
}
