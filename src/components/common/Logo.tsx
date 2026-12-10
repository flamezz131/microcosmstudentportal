import { cn } from "@/lib/utils";

/**
 * Kumaraguru Institutions logo and Microcosm logo, side by side with a thin divider.
 * `tone="light"` uses the white versions for dark backgrounds. `tone="dark"` uses the black
 * versions, which turn white by themselves in Night Lab (see `.logo-dark` in globals.css).
 * `compact` shows only the Kumaraguru logo. `narrowHidesSecond` drops the Microcosm logo on screens narrower than xl, for the menu bar.
 */
export function Logo({ tone = "dark", compact = false, narrowHidesSecond = false, className }: { tone?: "dark" | "light"; compact?: boolean; narrowHidesSecond?: boolean; className?: string }) {
  const suffix = tone === "light" ? "-white" : "";
  const tint = tone === "light" ? "" : "logo-dark";
  return (
    <span className={cn("inline-flex items-center gap-3.5", className)}>
      <img src={`/images/logo-kumaraguru-institutions${suffix}.png`} alt="Kumaraguru Institutions" className={cn("h-7 w-auto", tint)} />
      {!compact && (
        <>
          <span className={cn("h-8 w-px", narrowHidesSecond && "max-xl:hidden", tone === "light" ? "bg-white/30" : "bg-ink/25")} aria-hidden />
          <img src={`/images/logo-microcosm${suffix}.png`} alt="Microcosm, the co-existing architecture" className={cn("h-10 w-auto", narrowHidesSecond && "max-xl:hidden", tint)} />
        </>
      )}
    </span>
  );
}
