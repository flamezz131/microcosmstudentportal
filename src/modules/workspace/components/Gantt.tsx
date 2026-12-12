import { Link } from "react-router-dom";
import { addDays, daysBetween, todayISO } from "@/modules/student/services/dates";
import { cn, formatDate } from "@/lib/utils";

export interface GanttRow {
  id: string;
  label: string;
  note?: string;
  to?: string;
  /** A bar from start to end, filled up to `progress` percent. */
  start?: string;
  end?: string;
  progress?: number;
  tone?: "main" | "late" | "done";
  /** Diamonds on the row, for milestones and deliverables. */
  points?: { id: string; date: string; label: string; done: boolean }[];
}

const fill = { main: "bg-[var(--chart-1)]", late: "bg-danger", done: "bg-ocean-dark" };
const track = { main: "bg-[var(--chart-1)]/25", late: "bg-danger/20", done: "bg-ocean-dark/25" };

/** Timeline with one row per item, month marks and a line for today. Scrolls sideways on small screens. */
export function Gantt({ rows, caption }: { rows: GanttRow[]; caption: string }) {
  const days = rows.flatMap((r) => [r.start, r.end, ...(r.points ?? []).map((p) => p.date)]).filter((d): d is string => !!d);
  if (days.length === 0) return <p className="text-sm text-muted">Nothing has a date yet.</p>;
  const today = todayISO();
  const from = addDays([...days, today].sort()[0]!, -4);
  const to = addDays([...days, today].sort().at(-1)!, 6);
  const span = Math.max(1, daysBetween(from, to));
  const at = (d: string) => (daysBetween(from, d) / span) * 100;

  const months: string[] = [];
  for (let d = new Date(`${from.slice(0, 7)}-01T00:00:00`); ; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
    if (iso > to) break;
    if (iso >= from) months.push(iso);
  }
  const every = Math.ceil(months.length / 9);

  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <div className="min-w-[720px]">
        <div className="flex border-b border-line pb-2 text-xs text-muted">
          <span className="w-56 shrink-0" />
          <div className="relative h-4 flex-1">
            {months.map((m, i) =>
              i % every === 0 ? (
                <span key={m} className="absolute" style={{ left: `${at(m)}%` }}>
                  {new Date(`${m}T00:00:00`).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })}
                </span>
              ) : null,
            )}
          </div>
        </div>
        <ul>
          {rows.map((r) => {
            const tone = r.tone ?? "main";
            const name = <span className="block truncate text-sm font-semibold">{r.label}</span>;
            return (
              <li key={r.id} className="flex items-center border-b border-line/60 py-2">
                <div className="w-56 shrink-0 pr-4">
                  {r.to ? (
                    <Link to={r.to} className="hover:text-ocean hover:underline" title={r.label}>
                      {name}
                    </Link>
                  ) : (
                    <span title={r.label}>{name}</span>
                  )}
                  {r.note && <span className="block truncate text-xs text-muted">{r.note}</span>}
                </div>
                <div className="relative h-8 flex-1">
                  {months.map((m) => (
                    <span key={m} className="absolute inset-y-0 w-px bg-line/70" style={{ left: `${at(m)}%` }} aria-hidden />
                  ))}
                  {r.start && r.end && (
                    <div
                      className={cn("absolute top-2 h-4 min-w-1 overflow-hidden rounded-[4px]", track[tone])}
                      style={{ left: `${at(r.start)}%`, width: `${Math.max(0.6, at(r.end) - at(r.start))}%` }}
                      title={`${r.label}: ${formatDate(r.start)} to ${formatDate(r.end)}${r.progress === undefined ? "" : `, ${r.progress}%`}`}
                    >
                      <div className={cn("h-full", fill[tone])} style={{ width: `${r.progress ?? 100}%` }} />
                      <span className="sr-only">
                        {formatDate(r.start)} to {formatDate(r.end)}
                      </span>
                    </div>
                  )}
                  {(r.points ?? []).map((p) => (
                    <span
                      key={p.id}
                      title={`${p.label}: ${formatDate(p.date)}${p.done ? " (done)" : ""}`}
                      className={cn("absolute top-2.5 size-3 -translate-x-1/2 rotate-45 rounded-[2px] border-2 ring-2 ring-[var(--color-cloud)]", p.done ? "border-ocean-dark bg-ocean-dark" : p.date < today ? "border-danger bg-cloud" : "border-amber bg-cloud")}
                      style={{ left: `${at(p.date)}%` }}
                    >
                      <span className="sr-only">
                        {p.label}, {formatDate(p.date)}
                      </span>
                    </span>
                  ))}
                  <span className="absolute -inset-y-2 w-0.5 bg-gold" style={{ left: `${at(today)}%` }} aria-hidden />
                </div>
              </li>
            );
          })}
        </ul>
        <ul className="mt-3 flex flex-wrap gap-5 text-xs text-muted">
          <li className="flex items-center gap-2">
            <span className="h-3.5 w-0.5 bg-gold" aria-hidden /> Today
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2.5 rotate-45 rounded-[2px] border-2 border-amber" aria-hidden /> Coming up
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2.5 rotate-45 rounded-[2px] bg-ocean-dark" aria-hidden /> Done
          </li>
          <li className="flex items-center gap-2">
            <span className="size-2.5 rotate-45 rounded-[2px] border-2 border-danger" aria-hidden /> Missed
          </li>
        </ul>
      </div>
    </div>
  );
}
