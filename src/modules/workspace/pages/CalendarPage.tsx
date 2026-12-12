import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Panel } from "@/modules/student/components/Panel";
import { Query } from "@/modules/student/components/States";
import { addDays, todayISO, weekStart } from "@/modules/student/services/dates";
import { cn } from "@/lib/utils";
import { useData } from "../api";
import type { CalendarItem } from "../types";

const types: Record<CalendarItem["type"], { label: string; chip: string; dot: string }> = {
  task: { label: "Tasks", chip: "bg-ocean/12 text-ocean", dot: "ring-2 ring-ocean ring-inset" },
  milestone: { label: "Milestones", chip: "bg-gold/30 text-ink", dot: "bg-gold" },
  deliverable: { label: "Deliverables", chip: "bg-ocean-dark text-white", dot: "bg-ocean-dark" },
  meeting: { label: "Meetings", chip: "bg-frost text-ink ring-1 ring-line ring-inset", dot: "bg-muted" },
  event: { label: "Events", chip: "border border-dashed border-amber text-amber", dot: "bg-amber" },
};
const order = Object.keys(types) as CalendarItem["type"][];
const time = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : "");
const shiftMonth = (month: string, by: number) => {
  const d = new Date(`${month}-01T00:00:00`);
  d.setMonth(d.getMonth() + by);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

function Chip({ item, full = false }: { item: CalendarItem; full?: boolean }) {
  const { late } = item;
  const className = cn("block rounded-[3px] px-1.5 py-0.5 text-xs", full ? "px-3 py-2 text-sm" : "truncate", types[item.type].chip, item.done && "line-through opacity-60", late && "ring-1 ring-danger ring-inset");
  const label = `${types[item.type].label.slice(0, -1)}: ${item.title}${item.projectTitle ? ` (${item.projectTitle})` : ""}${late ? ", overdue" : ""}`;
  const body = (
    <>
      {item.at && <span className="font-semibold">{time(item.at)} </span>}
      {item.title}
      {full && <span className="block text-xs opacity-80">{[types[item.type].label.slice(0, -1), item.projectTitle, late && "overdue", item.done && "done"].filter(Boolean).join(" · ")}</span>}
    </>
  );
  return item.path ? (
    <Link to={portal.base + item.path} className={cn(className, "hover:brightness-95")} title={label}>
      {body}
    </Link>
  ) : (
    <span className={className} title={label}>
      {body}
    </span>
  );
}

/** /<role>/calendar: deadlines, milestones, deliverables, meetings and events in one month view. */
export default function CalendarPage() {
  const today = todayISO();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [hidden, setHidden] = useState<CalendarItem["type"][]>([]);
  const [day, setDay] = useState<string | null>(today);
  const first = weekStart(`${month}-01`);
  const last = addDays(weekStart(addDays(`${shiftMonth(month, 1)}-01`, -1)), 6);
  const state = useData<CalendarItem[]>(`/calendar?start=${first}&end=${last}`);
  const days: string[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) days.push(d);
  const go = (to: string) => {
    setMonth(to);
    setDay(to === today.slice(0, 7) ? today : null);
  };
  const longDay = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <PortalPage title="Calendar" subtitle="Deadlines, milestones, deliverables, meetings and events from your projects.">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="secondary" aria-label="Previous month" onClick={() => go(shiftMonth(month, -1))}>
            <ChevronLeft aria-hidden />
          </Button>
          <h2 className="min-w-44 text-center text-lg font-bold" aria-live="polite">
            {new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </h2>
          <Button size="icon" variant="secondary" aria-label="Next month" onClick={() => go(shiftMonth(month, 1))}>
            <ChevronRight aria-hidden />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => go(today.slice(0, 7))}>
            Today
          </Button>
        </div>
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {order.map((t) => {
            const on = !hidden.includes(t);
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setHidden((h) => (on ? [...h, t] : h.filter((x) => x !== t)))}
                className={cn("inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold", !on && "text-muted line-through opacity-60")}
              >
                <span className={cn("size-2 rounded-full", types[t].dot)} aria-hidden /> {types[t].label}
              </button>
            );
          })}
        </div>
      </div>
      <Query state={state} label="Loading calendar">
        {(all) => {
          const items = all.filter((i) => !hidden.includes(i.type));
          const on = (d: string) => items.filter((i) => i.date === d);
          const chosen = day ? on(day) : [];
          return (
            <div className="grid items-start gap-6 xl:grid-cols-[1fr_20rem]">
              <div className="overflow-hidden rounded-card border border-line bg-white shadow-soft">
                <div className="grid grid-cols-7 border-b border-line text-center text-xs font-semibold text-muted" aria-hidden>
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                    <span key={d} className="py-2">
                      {d}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7">
                  {days.map((d) => {
                    const list = on(d);
                    return (
                      <div key={d} className={cn("min-h-16 min-w-0 border-r border-b border-line p-1 sm:min-h-28 sm:p-1.5 [&:nth-child(7n)]:border-r-0", !d.startsWith(month) && "bg-cloud/70 opacity-60", d === day && "bg-frost/70")}>
                        <button
                          type="button"
                          onClick={() => setDay(d)}
                          aria-label={`${longDay(d)}, ${list.length} item${list.length === 1 ? "" : "s"}`}
                          aria-pressed={d === day}
                          className={cn("grid size-7 place-items-center rounded-full text-xs font-semibold tabular-nums hover:bg-frost", d === today && "bg-gold text-abyss hover:bg-gold")}
                        >
                          {Number(d.slice(8))}
                        </button>
                        <div className="mt-1 hidden space-y-1 sm:block">
                          {list.slice(0, 3).map((i) => (
                            <Chip key={i.type + i.id} item={i} />
                          ))}
                          {list.length > 3 && (
                            <button type="button" onClick={() => setDay(d)} className="px-1 text-xs font-semibold text-muted hover:text-ink">
                              {list.length - 3} more
                            </button>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap justify-center gap-1 sm:hidden" aria-hidden>
                          {list.slice(0, 4).map((i) => (
                            <span key={i.type + i.id} className={cn("size-1.5 rounded-full", types[i.type].dot)} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <Panel title={day ? longDay(day) : "Choose a day"}>
                {day && chosen.length === 0 && <p className="text-sm text-muted">Nothing on this day.</p>}
                {!day && <p className="text-sm text-muted">Select a date to see everything on it.</p>}
                <ul className="space-y-2">
                  {chosen.map((i) => (
                    <li key={i.type + i.id}>
                      <Chip item={i} full />
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          );
        }}
      </Query>
    </PortalPage>
  );
}
