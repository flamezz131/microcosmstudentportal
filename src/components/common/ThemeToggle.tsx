import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const current = () => (document.documentElement.dataset.theme === "field" ? "field" : "night");

/**
 * One round button for the top right corner. Click it to flip between light (Field Journal)
 * and dark (Night Lab). It follows the page, so it also updates when the colour pop-up or
 * Auto mode changes the theme.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<"night" | "field">(current);

  useEffect(() => {
    const watcher = new MutationObserver(() => setTheme(current()));
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watcher.disconnect();
  }, []);

  const isNight = theme === "night";
  const flip = () => {
    const next = isNight ? "field" : "night";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("mc-theme", next);
      localStorage.setItem("mc-auto", "off");
    } catch {
      /* storage can be blocked; the mode still works for this visit */
    }
    window.dispatchEvent(new Event("mc-auto-off"));
  };

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={isNight ? "Switch to light mode" : "Switch to dark mode"}
      title={isNight ? "Light mode" : "Dark mode"}
      className={cn("relative grid size-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20", className)}
    >
      <Moon className={cn("absolute size-[1.15rem] transition-all duration-500", isNight ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")} aria-hidden />
      <Sun className={cn("absolute size-[1.15rem] transition-all duration-500", isNight ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} aria-hidden />
    </button>
  );
}
