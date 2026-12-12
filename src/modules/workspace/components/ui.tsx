import { Archive, CheckCircle2, Circle, Clock3, TriangleAlert, OctagonAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { AccountStatus, DeliverableRow, DocumentStatus, Health, IssueRow, Workload } from "../types";

const pill = "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap";
const tone = {
  neutral: "bg-frost text-ink",
  info: "bg-ocean/12 text-ocean",
  warn: "bg-amber/14 text-amber",
  bad: "bg-danger/12 text-danger",
  done: "bg-ocean-dark text-white",
};
export type Tone = keyof typeof tone;

export function Pill({ tone: t = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn(pill, tone[t], className)}>{children}</span>;
}

const health: Record<Health, { label: string; tone: Tone; icon: typeof Circle }> = {
  on_track: { label: "On track", tone: "info", icon: CheckCircle2 },
  at_risk: { label: "At risk", tone: "warn", icon: TriangleAlert },
  delayed: { label: "Delayed", tone: "bad", icon: OctagonAlert },
  not_started: { label: "Not started", tone: "neutral", icon: Clock3 },
  completed: { label: "Completed", tone: "done", icon: CheckCircle2 },
  archived: { label: "Archived", tone: "neutral", icon: Archive },
};
export function HealthBadge({ value }: { value: Health }) {
  const { label, tone: t, icon: Icon } = health[value];
  return (
    <Pill tone={t}>
      <Icon className="size-3.5" aria-hidden /> {label}
    </Pill>
  );
}

const documentStatus: Record<DocumentStatus, [string, Tone]> = {
  leader_review: ["With the team lead", "info"],
  mentor_review: ["With the mentor", "info"],
  needs_changes: ["Needs changes", "warn"],
  approved: ["Approved", "done"],
};
export const DocumentBadge = ({ value }: { value: DocumentStatus }) => <Pill tone={documentStatus[value][1]}>{documentStatus[value][0]}</Pill>;

const deliverableState: Record<DeliverableRow["state"], [string, Tone]> = {
  approved: ["Approved", "done"],
  in_review: ["In review", "info"],
  overdue: ["Overdue", "bad"],
  pending: ["Pending", "neutral"],
};
export const DeliverableBadge = ({ value }: { value: DeliverableRow["state"] }) => <Pill tone={deliverableState[value][1]}>{deliverableState[value][0]}</Pill>;

const issueStatus: Record<IssueRow["status"], [string, Tone]> = { open: ["Open", "warn"], escalated: ["Escalated", "bad"], resolved: ["Resolved", "done"] };
export const IssueBadge = ({ value }: { value: IssueRow["status"] }) => <Pill tone={issueStatus[value][1]}>{issueStatus[value][0]}</Pill>;

const account: Record<AccountStatus, [string, Tone]> = { pending: ["Waiting for approval", "warn"], active: ["Active", "info"], deactivated: ["Deactivated", "neutral"] };
export const AccountBadge = ({ value }: { value: AccountStatus }) => <Pill tone={account[value][1]}>{account[value][0]}</Pill>;

const load: Record<Workload, [string, Tone]> = { light: ["Light", "neutral"], balanced: ["Balanced", "info"], heavy: ["Heavy", "bad"] };
export const WorkloadBadge = ({ value }: { value: Workload }) => <Pill tone={load[value][1]}>{load[value][0]}</Pill>;

/** One headline figure. `to` makes the whole tile a link to the list behind the number. */
export function Stat({ label, value, note, to, alert }: { label: string; value: ReactNode; note?: string; to?: string; alert?: boolean }) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className={cn("mt-1 font-display text-3xl font-bold lining-nums tabular-nums", alert && "text-danger")}>{value}</p>
      {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
    </>
  );
  const box = "block rounded-card border border-line bg-white p-4 shadow-soft";
  return to ? (
    <Link to={to} className={cn(box, "transition-colors hover:border-ocean/60")}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

export interface Column<T> {
  key: string;
  head: string;
  cell: (row: T) => ReactNode;
  /** Right-aligned figures. */
  num?: boolean;
}
/** A data table that scrolls sideways inside its own box on small screens. */
export function Table<T extends { id: string }>({ caption, columns, rows }: { caption: string; columns: Column<T>[]; rows: T[] }) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-white shadow-soft" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[46rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-4 py-3 font-semibold", c.num && "text-right")}>
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-frost/40">
              {columns.map((c) => (
                <td key={c.key} className={cn("px-4 py-3 align-middle", c.num && "text-right whitespace-nowrap tabular-nums")}>
                  {c.cell(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-control border border-line bg-white p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("rounded-[3px] px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors", value === o.value ? "bg-ocean-dark text-white" : "text-muted hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Text typed by people: keeps their line breaks. */
export const Prose = ({ children, className }: { children: string; className?: string }) => <p className={cn("text-sm leading-relaxed whitespace-pre-line break-words", className)}>{children}</p>;
