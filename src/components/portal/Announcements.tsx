import { Megaphone, X } from "lucide-react";
import { useState } from "react";
import { sampleAnnouncements } from "@/data/studentPortal";
import { cn } from "@/lib/utils";

const tagStyle = {
  Deadline: "bg-amber/15 text-amber",
  Event: "bg-frost text-ocean",
  Team: "bg-gold/25 text-abyss",
} as const;

/** Short team notices for the top of the dashboard. Each one can be dismissed. */
export function Announcements() {
  const [items, setItems] = useState(sampleAnnouncements);
  if (items.length === 0) return null;
  return (
    <section
      aria-label="Announcements"
      className="rounded-card border border-line bg-white p-4 shadow-soft sm:p-5"
    >
      <h2 className="flex items-center gap-2 text-sm font-bold">
        <Megaphone className="size-4 text-gold" aria-hidden /> Announcements
      </h2>
      <ul className="mt-3 divide-y divide-line">
        {items.map((a) => (
          <li key={a.id} className="flex items-center gap-3 py-2.5">
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-bold uppercase",
                tagStyle[a.tag],
              )}
            >
              {a.tag}
            </span>
            <p className="min-w-0 flex-1 text-sm">{a.title}</p>
            <span className="hidden shrink-0 text-xs text-muted sm:block">
              {a.date}
            </span>
            <button
              type="button"
              onClick={() =>
                setItems((all) => all.filter((x) => x.id !== a.id))
              }
              aria-label={`Dismiss: ${a.title}`}
              className="grid size-6 place-items-center rounded text-muted hover:bg-frost hover:text-ink"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
