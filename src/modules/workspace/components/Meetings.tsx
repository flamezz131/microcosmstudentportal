import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyBlock } from "@/modules/student/components/States";
import { cn, formatDate } from "@/lib/utils";
import { save } from "../api";
import type { MeetingRow } from "../types";
import { FormDialog, FormError } from "./FormDialog";
import { MeetingDialog } from "./teamDialogs";
import { Pill, Prose } from "./ui";
import { useAction } from "./useAction";

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

function Meeting({ m, showProject, readOnly }: { m: MeetingRow; showProject: boolean; readOnly: boolean }) {
  const { busy, error, run } = useAction();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const canEdit = !readOnly && m.canEdit;
  return (
    <li className="rounded-card border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{m.title}</h3>
          <p className="mt-0.5 text-sm text-muted">
            {when(m.startsAt)}
            {m.location && ` · ${m.location}`}
          </p>
          <p className="text-xs text-muted">
            {m.createdBy.name}
            {showProject && ` · ${m.projectTitle}`}
          </p>
        </div>
        {m.kind === "mentoring" && <Pill tone="info">Mentoring session</Pill>}
      </div>
      {m.minutes && <Prose className="mt-3">{m.minutes}</Prose>}
      {m.actionItems.length > 0 && (
        <ul className="mt-4 space-y-1.5 border-t border-line pt-3" aria-label="Action items">
          {m.actionItems.map((a) => (
            <li key={a.id}>
              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-4 accent-[var(--color-ocean)]"
                  checked={a.done}
                  disabled={busy || readOnly || !a.canTick}
                  onChange={(e) => void run(() => save("PATCH", `/action-items/${a.id}`, { done: e.target.checked }))}
                />
                <span>
                  <span className={cn(a.done && "text-muted line-through")}>{a.text}</span>{" "}
                  <span className="text-xs text-muted">{[a.owner, a.dueDate && `due ${formatDate(a.dueDate)}`].filter(Boolean).join(", ")}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <FormError error={error} />
      {canEdit && (
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDialog("edit")}>
            {m.minutes ? "Edit" : "Add minutes"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDialog("delete")}>
            Delete
          </Button>
        </div>
      )}
      {dialog === "edit" && <MeetingDialog row={m} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <FormDialog
          title="Delete this record?"
          description={`“${m.title}” with its minutes and action items will be deleted.`}
          submitLabel="Delete"
          danger
          done="Deleted"
          onClose={() => setDialog(null)}
          onSubmit={() => save("DELETE", `/meetings/${m.id}`)}
        />
      )}
    </li>
  );
}

/** Coming meetings first (soonest on top), then past ones (newest on top). */
export function Meetings({ meetings, showProject = true, readOnly = false }: { meetings: MeetingRow[]; showProject?: boolean; readOnly?: boolean }) {
  const [now] = useState(() => new Date().toISOString());
  if (meetings.length === 0) return <EmptyBlock title="No meetings yet" text="Meetings, minutes and action items will be listed here." />;
  const coming = meetings.filter((m) => m.startsAt >= now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = meetings.filter((m) => m.startsAt < now).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return (
    <div className="space-y-8">
      {[
        { title: "Coming up", rows: coming },
        { title: "Past", rows: past },
      ].map(
        ({ title, rows }) =>
          rows.length > 0 && (
            <section key={title}>
              <h2 className="mb-3 text-lg font-bold">{title}</h2>
              <ul className="space-y-3">
                {rows.map((m) => (
                  <Meeting key={m.id} m={m} showProject={showProject} readOnly={readOnly} />
                ))}
              </ul>
            </section>
          ),
      )}
    </div>
  );
}
