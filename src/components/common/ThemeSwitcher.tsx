import { Check, Moon, RefreshCw, Sprout, Sun } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ThemeId = "night" | "field";

const SECONDS = 30;
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage can be blocked; the mode still works for this visit */
  }
};

/**
 * Two colour modes, Night Lab and Field Journal. Only a round symbol shows in the top right
 * corner (moon at night, sun by day). Point at it or tap it and a small card pops up with
 * the two modes and Auto, which switches the page every 30 seconds.
 */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(() => (read("mc-theme") === "field" ? "field" : "night"));
  const [auto, setAuto] = useState(() => read("mc-auto") === "on");
  const [left, setLeft] = useState(SECONDS);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const apply = useCallback((id: ThemeId) => {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    write("mc-theme", id);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s > 1) return s - 1;
        apply(document.documentElement.dataset.theme === "night" ? "field" : "night");
        return SECONDS;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [auto, apply]);

  // Keep in step with the round light/dark button in the menu bar.
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme === "field" ? "field" : "night");
    const stopAuto = () => setAuto(false);
    const watcher = new MutationObserver(sync);
    watcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("mc-auto-off", stopAuto);
    return () => {
      watcher.disconnect();
      window.removeEventListener("mc-auto-off", stopAuto);
    };
  }, []);

  // Close the pop-up on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isNight = theme === "night";
  const choose = (id: ThemeId) => {
    setAuto(false);
    write("mc-auto", "off");
    apply(id);
  };
  const toggleAuto = () => {
    const next = !auto;
    setLeft(SECONDS);
    setAuto(next);
    write("mc-auto", next ? "on" : "off");
  };

  const row = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors";

  return (
    <div ref={box} className="fixed top-[5.25rem] right-4 z-50" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Page colours"
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-11 place-items-center rounded-full border border-white/30 bg-gradient-to-br from-[#2a7049] to-[#1f5b3a] text-white shadow-[0_14px_40px_-10px_rgba(5,25,14,0.7)] transition-transform duration-300 hover:scale-110 active:scale-90"
      >
        <Moon className={cn("absolute size-5 transition-all duration-500", isNight ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0")} aria-hidden />
        <Sun className={cn("absolute size-5 transition-all duration-500", isNight ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100")} aria-hidden />
      </button>

      {/* Pop-up card. The invisible top padding keeps it open while the mouse moves down to it. */}
      <div
        role="group"
        aria-label="Page colours"
        className={cn(
          "absolute top-full right-0 w-[17rem] origin-top-right pt-3 transition-all duration-300 ease-[var(--ease-out-expo)]",
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-90 opacity-0",
        )}
      >
        <div className="relative overflow-hidden rounded-[1.2rem] border border-white/70 bg-white/[0.82] text-[#0f2a1c] shadow-[0_24px_60px_-14px_rgba(5,25,14,0.7)] backdrop-blur-2xl backdrop-saturate-150">
          <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#2a7049] via-[#1f5b3a] to-[#0b7a80]" aria-hidden />
          <div className="py-3 pr-3 pl-5">
            <p className="px-3 pb-1 text-[0.65rem] font-semibold tracking-[0.16em] text-[#1f5b3a] uppercase">Page colours</p>
            <button type="button" aria-pressed={isNight && !auto} onClick={() => choose("night")} className={cn(row, isNight && !auto ? "bg-[#1f5b3a]/12" : "hover:bg-[#1f5b3a]/8")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#0f2217] text-[#b7e0c2]">
                <Moon className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Night Lab</span>
                <span className="block text-xs text-[#4a6354]">Dark and calm</span>
              </span>
              {isNight && !auto && <Check className="size-4 text-[#1f5b3a]" aria-hidden />}
            </button>
            <button type="button" aria-pressed={!isNight && !auto} onClick={() => choose("field")} className={cn(row, !isNight && !auto ? "bg-[#1f5b3a]/12" : "hover:bg-[#1f5b3a]/8")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e1eee5] text-[#1f5b3a]">
                <Sprout className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Field Journal</span>
                <span className="block text-xs text-[#4a6354]">Light and fresh</span>
              </span>
              {!isNight && !auto && <Check className="size-4 text-[#1f5b3a]" aria-hidden />}
            </button>
            <button type="button" aria-pressed={auto} onClick={toggleAuto} className={cn(row, auto ? "bg-[#1f5b3a]/12" : "hover:bg-[#1f5b3a]/8")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1f5b3a] text-white">
                <RefreshCw className={cn("size-4", auto && "animate-spin [animation-duration:3s]")} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">Auto</span>
                <span className="block text-xs text-[#4a6354]">Switches every 30 seconds</span>
              </span>
              {auto && <span className="text-xs font-semibold text-[#1f5b3a] tabular-nums">{left}s</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
