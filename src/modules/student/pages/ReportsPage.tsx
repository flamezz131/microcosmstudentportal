import { Printer } from "lucide-react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { registrationLabel } from "../components/labels";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import type { StudentReport } from "../types";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="break-inside-avoid border-t border-line pt-5 print:border-gray-300">
      <h2 className="mb-3 text-base font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Sheet({ r }: { r: StudentReport }) {
  return (
    <article
      id="student-report"
      aria-label="Individual report"
      className="space-y-6 rounded-card border border-line bg-white p-6 shadow-soft sm:p-8 print:border-0 print:p-0 print:shadow-none"
    >
      <header>
        <p className="text-xs font-semibold tracking-wider text-amber uppercase">
          Kumaraguru Microcosm · Tech and Research Team
        </p>
        <h2 className="mt-1 text-2xl font-bold">Individual progress report</h2>
        <p className="text-sm text-muted">
          {r.student.name} · {r.student.rollNumber} · {r.student.department},{" "}
          {r.student.year}
        </p>
        <p className="text-sm text-muted">
          Period: {r.periodLabel} · Made on{" "}
          {formatDate(r.generatedAt.slice(0, 10))}
        </p>
      </header>

      <Section title="Summary">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            ["Tasks", r.taskStats.total],
            ["Approved", r.taskStats.approved],
            ["Submitted", r.taskStats.submitted],
            ["In progress", r.taskStats.inProgress],
            ["Hours", r.totalHours],
          ].map(([k, v]) => (
            <div
              key={k}
              className="rounded-control bg-frost/70 p-3 text-center print:border print:border-gray-300 print:bg-transparent"
            >
              <dd className="font-display text-2xl font-bold">{v}</dd>
              <dt className="text-xs text-muted">{k}</dt>
            </div>
          ))}
        </dl>
        {r.taskStats.overdue > 0 && (
          <p className="mt-2 text-sm text-muted">
            {r.taskStats.overdue} task
            {r.taskStats.overdue === 1 ? " is" : "s are"} overdue.
          </p>
        )}
      </Section>

      <Section title="Projects">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="pb-1">Project</th>
              <th className="pb-1">My role</th>
              <th className="pb-1 text-right">Progress</th>
            </tr>
          </thead>
          <tbody>
            {r.projects.map((p) => (
              <tr key={p.title} className="border-t border-line">
                <td className="py-1.5 pr-2">{p.title}</td>
                <td className="pr-2">{p.role}</td>
                <td className="text-right">{p.progress}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="Milestones">
        <ul className="space-y-1 text-sm">
          {r.milestones.map((m) => (
            <li key={m.title}>
              {m.reached ? "✔" : "○"} {m.title}{" "}
              <span className="text-muted">· {m.project}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Monthly progress">
        <ul className="space-y-2 text-sm">
          {r.monthly.map((m) => (
            <li key={m.month}>
              <span className="font-semibold">{m.label}:</span>{" "}
              {m.weeklyUpdates} update{m.weeklyUpdates === 1 ? "" : "s"},{" "}
              {m.hours} hours, {m.tasksCompleted} task
              {m.tasksCompleted === 1 ? "" : "s"} approved, plan{" "}
              {m.planProgress}% done.
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Weekly updates">
        <ul className="space-y-3 text-sm">
          {r.weekly.map((w) => (
            <li key={w.id}>
              <span className="font-semibold">
                Week of {formatDate(w.weekStart)} ({w.hours} h):
              </span>{" "}
              {w.workCompleted}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Events">
        {r.events.length === 0 ? (
          <p className="text-sm text-muted">No events attended yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {r.events.map((e) => (
              <li key={e.title}>
                {e.title}{" "}
                <span className="text-muted">
                  · {formatDate(e.date)} · {registrationLabel[e.status]}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Achievements">
        {r.achievements.length === 0 ? (
          <p className="text-sm text-muted">None yet.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {r.achievements.map((a) => (
              <li key={a.id}>
                {a.title}{" "}
                <span className="text-muted">
                  · {a.kind} · {formatDate(a.awardedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Mentor feedback">
        {r.feedback.length === 0 ? (
          <p className="text-sm text-muted">No feedback yet.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {r.feedback.map((f) => (
              <li key={f.id}>
                <span className="font-semibold">{f.mentor}:</span> {f.text}
              </li>
            ))}
          </ul>
        )}
      </Section>
      <p className="text-xs text-muted">
        Demonstration data. This report is made from your own records only.
      </p>
    </article>
  );
}

/** /student/reports. The report is printable; choose "Save as PDF" in the print window for a PDF file. */
export default function ReportsPage() {
  const state = useStudentData((api) => api.getReport());
  return (
    <PortalPage
      title="My report"
      subtitle="A one-page summary of your work, ready to print or save as a PDF."
      actions={
        <Button type="button" onClick={() => window.print()}>
          <Printer aria-hidden /> Print or save as PDF
        </Button>
      }
    >
      <Query state={state} label="Preparing your report">
        {(r) => <Sheet r={r} />}
      </Query>
    </PortalPage>
  );
}
