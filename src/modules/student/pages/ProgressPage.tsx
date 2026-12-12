import { useState, type FormEvent } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/context/ToastContext";
import { cn, formatDate } from "@/lib/utils";
import { EvidenceInput } from "../components/EvidenceInput";
import { errorMessage } from "../components/forms";
import { useEvidence } from "../components/useEvidence";
import { Panel } from "../components/Panel";
import { ProgressBar } from "../components/ProgressBar";
import { EmptyBlock, Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import { studentApi } from "../services";
import { timeAgo, todayISO, weekStart } from "../services/dates";

const empty = {
  workCompleted: "",
  tasksPending: "",
  challenges: "",
  skillsLearned: "",
  projectContributions: "",
  nextWeekPlan: "",
  hours: "4",
};

function WeeklyForm() {
  const { toast } = useToast();
  const projects = useStudentData((api) => api.listProjects());
  const [picked, setPicked] = useState<string | null>(null);
  const running = (projects.data ?? []).filter((p) => p.status !== "Completed");
  const projectId = picked ?? running[0]?.id ?? null;
  const [week, setWeek] = useState(weekStart(todayISO()));
  const [f, setF] = useState(empty);
  const evidence = useEvidence();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await studentApi.submitWeeklyProgress({
        projectId,
        weekStart: week,
        workCompleted: f.workCompleted,
        tasksPending: f.tasksPending,
        challenges: f.challenges,
        skillsLearned: f.skillsLearned,
        projectContributions: f.projectContributions,
        nextWeekPlan: f.nextWeekPlan,
        evidenceLinks: evidence.all(),
        hours: Number(f.hours),
      });
      toast({
        title: "Weekly update sent",
        description: "Your mentor can see it now.",
      });
      setF(empty);
      evidence.reset();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Send this week's update">
      <form
        onSubmit={submit}
        aria-label="Weekly progress"
        className="space-y-4"
      >
        {running.length > 0 && (
          <Field id="project" label="Project">
            <Select
              id="project"
              value={projectId ?? ""}
              onChange={(e) => setPicked(e.target.value)}
            >
              {running.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="week" label="Week starting (Monday)">
            <Input
              id="week"
              type="date"
              value={week}
              onChange={(e) => setWeek(e.target.value)}
              max={weekStart(todayISO())}
            />
          </Field>
          <Field id="hours" label="Hours worked">
            <Input
              id="hours"
              type="number"
              min={0}
              max={80}
              value={f.hours}
              onChange={set("hours")}
            />
          </Field>
        </div>
        <Field id="work" label="Work completed">
          <Textarea
            id="work"
            value={f.workCompleted}
            onChange={set("workCompleted")}
          />
        </Field>
        <Field id="pending" label="Tasks still pending">
          <Textarea
            id="pending"
            className="min-h-20"
            value={f.tasksPending}
            onChange={set("tasksPending")}
          />
        </Field>
        <Field id="challenges" label="Challenges">
          <Textarea
            id="challenges"
            className="min-h-20"
            value={f.challenges}
            onChange={set("challenges")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="skills" label="Skills learned" hint="Separate with commas">
            <Input
              id="skills"
              value={f.skillsLearned}
              onChange={set("skillsLearned")}
            />
          </Field>
          <Field id="contrib" label="Project contributions">
            <Input
              id="contrib"
              value={f.projectContributions}
              onChange={set("projectContributions")}
            />
          </Field>
        </div>
        <Field id="plan" label="Plan for next week">
          <Textarea
            id="plan"
            className="min-h-20"
            value={f.nextWeekPlan}
            onChange={set("nextWeekPlan")}
          />
        </Field>
        <EvidenceInput
          id="evidence"
          label="Evidence"
          hint="Optional. Links (one per line), or attach a file."
          evidence={evidence}
          minHeight="min-h-16"
        />
        {error && (
          <p role="alert" className="text-sm font-medium text-amber">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : "Send update"}
        </Button>
      </form>
    </Panel>
  );
}

function Weekly() {
  const state = useStudentData((api) => api.listWeeklyProgress());
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <WeeklyForm />
      <Panel title="Past updates">
        <Query state={state} label="Loading updates">
          {(list) =>
            list.length === 0 ? (
              <EmptyBlock
                title="No updates yet"
                text="Your first update will show up here."
              />
            ) : (
              <ul className="space-y-4">
                {list.map((w) => (
                  <li
                    key={w.id}
                    className="rounded-control border border-line p-4"
                  >
                    <p className="text-sm font-semibold">
                      Week of {formatDate(w.weekStart)} · {w.hours} h
                    </p>
                    <p className="text-xs text-muted">
                      Sent {timeAgo(w.submittedAt)}
                    </p>
                    <p className="mt-2 text-sm">
                      <span className="font-semibold">Done:</span>{" "}
                      {w.workCompleted}
                    </p>
                    {w.challenges && (
                      <p className="mt-1 text-sm">
                        <span className="font-semibold">Challenges:</span>{" "}
                        {w.challenges}
                      </p>
                    )}
                    <p className="mt-1 text-sm">
                      <span className="font-semibold">Next:</span>{" "}
                      {w.nextWeekPlan}
                    </p>
                    {w.feedback?.map((f) => (
                      <p key={f.id} className="mt-2 rounded-control bg-frost/70 p-2.5 text-sm">
                        <span className="font-semibold">{f.author}:</span> {f.text}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            )
          }
        </Query>
      </Panel>
    </div>
  );
}

function Monthly() {
  const state = useStudentData((api) => api.listMonthlyProgress());
  return (
    <Query state={state} label="Loading monthly progress">
      {(months) => (
        <div className="grid gap-6 md:grid-cols-2">
          {months.map((m) => (
            <Panel key={m.month} title={m.label}>
              <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {[
                  ["Updates", m.weeklyUpdates],
                  ["Hours", m.hours],
                  ["Tasks done", m.tasksCompleted],
                  ["Milestones", m.milestonesReached],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-control bg-frost/70 p-3 text-center"
                  >
                    <dd className="font-display text-2xl font-bold">{v}</dd>
                    <dt className="text-xs text-muted">{k}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 mb-1 flex justify-between text-xs text-muted">
                <span>Plan for this month</span>
                <span>{m.planProgress}%</span>
              </p>
              <ProgressBar
                value={m.planProgress}
                label={`${m.label} plan progress`}
                tone="gold"
              />
              {m.skillsLearned.length > 0 && (
                <p className="mt-4 text-sm">
                  <span className="font-semibold">Skills learned:</span>{" "}
                  {m.skillsLearned.join(", ")}
                </p>
              )}
              {m.highlights.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
                  {m.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </Panel>
          ))}
        </div>
      )}
    </Query>
  );
}

/** /student/progress */
export default function ProgressPage() {
  const [tab, setTab] = useState<"weekly" | "monthly">("weekly");
  return (
    <PortalPage
      title="Progress"
      subtitle="Tell your mentor what you did each week. The monthly view is worked out for you."
    >
      <div
        role="tablist"
        aria-label="Progress view"
        className="mb-6 inline-flex rounded-full border border-line bg-white p-1"
      >
        {(["weekly", "monthly"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-5 py-1.5 text-sm font-semibold capitalize transition",
              tab === t ? "bg-gold text-abyss" : "text-muted hover:text-ink",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel">{tab === "weekly" ? <Weekly /> : <Monthly />}</div>
    </PortalPage>
  );
}
