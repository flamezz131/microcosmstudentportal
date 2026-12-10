import { Moon, Sprout } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "night", name: "Night Lab", icon: Moon },
  { id: "field", name: "Field Journal", icon: Sprout },
] as const;
type ThemeId = (typeof THEMES)[number]["id"];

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
 * Two colour modes, Night Lab and Field Journal. Pick one, or leave Auto on and the page
 * switches between them every 30 seconds.
 */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>(() => (read("mc-theme") === "field" ? "field" : "night"));
  const [auto, setAuto] = useState(() => read("mc-auto") === "on");
  const [left, setLeft] = useState(SECONDS);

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

  return (
    <div role="group" aria-label="Page colours" className="fixed bottom-4 left-4 z-50 flex items-center gap-1 rounded-full border border-line bg-cloud/90 p-1 text-xs shadow-lift backdrop-blur-md">
      {THEMES.map(({ id, name, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={theme === id}
          onClick={() => {
            setAuto(false);
            write("mc-auto", "off");
            apply(id);
          }}
          className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition-colors", theme === id ? "bg-ink text-cloud" : "text-ink hover:bg-frost")}
        >
          <Icon className="size-3.5" aria-hidden />
          {name}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={auto}
        onClick={() => {
          const next = !auto;
          setLeft(SECONDS);
          setAuto(next);
          write("mc-auto", next ? "on" : "off");
        }}
        className={cn("rounded-full px-3 py-1.5 font-medium tabular-nums transition-colors", auto ? "bg-aqua/20 text-ink" : "text-muted hover:bg-frost")}
      >
        {auto ? `Auto · ${left}s` : "Auto off"}
      </button>
    </div>
  );
}
