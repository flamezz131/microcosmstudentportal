import { Plus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { ProgressBar } from "@/modules/student/components/ProgressBar";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { formatDate } from "@/lib/utils";
import { todayISO } from "@/modules/student/services/dates";
import { save, useData } from "../api";
import { FormDialog } from "../components/FormDialog";
import { orNull, text } from "../components/formData";
import { ProjectDialog } from "../components/planDialogs";
import { HealthBadge, Segmented } from "../components/ui";
import { withScope } from "../scope";
import type { ProjectRow, Scope } from "../types";

export function ProjectCard({ p }: { p: ProjectRow }) {
  return (
    <Link to={`${portal.base}/projects/${p.id}`} className="flex h-full flex-col rounded-card border border-line bg-white p-5 shadow-soft transition-colors hover:border-ocean/60">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg leading-snug font-bold">{p.title}</h2>
        <HealthBadge value={p.health} />
      </div>
      {(p.myRole === "lead" || p.myRole === "member") && <p className="mt-1 text-xs font-semibold text-ocean">{p.myRole === "lead" ? "You lead this project" : "You are a member"}</p>}
      <p className="mt-1 text-sm text-muted">{p.summary}</p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
        {[
          ["Students", p.students],
          ["Tasks", `${p.approvedTasks} / ${p.tasks}`],
          ["To review", p.pendingReviews],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted">
        {p.leads.length ? `Led by ${p.leads.join(", ")}` : "No team lead yet"}
        {p.mentors.length > 0 && ` · Mentor: ${p.mentors.join(", ")}`}
      </p>
      <div className="mt-auto pt-4">
        <p className="mb-1 flex justify-between text-xs text-muted">
          <span>
            {p.stageName}
            {p.endDate && ` · ends ${formatDate(p.endDate)}`}
          </span>
          <span className="tabular-nums">{p.progress}% verified</span>
        </p>
        <ProgressBar value={p.progress} label={`${p.title} verified progress`} />
      </div>
    </Link>
  );
}

const filters = [
  { value: "current", label: "Current" },
  { value: "Completed", label: "Completed" },
  { value: "Archived", label: "Archive" },
] as const;

/** Project cards: every project for an admin, otherwise the ones in scope. */
export default function ProjectsPage({ scope = "" }: { scope?: Scope }) {
  const admin = useMe().role === "admin";
  const navigate = useNavigate();
  const state = useData<ProjectRow[]>(withScope("/projects", scope));
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("current");
  const [find, setFind] = useState("");
  const [adding, setAdding] = useState(false);
  const [starting, setStarting] = useState(false);
  const planned = (state.data ?? []).filter((p) => p.status === "Planning").length;
  return (
    <PortalPage
      title={admin ? "Projects" : scope === "mentor" ? "Projects I mentor" : "My projects"}
      subtitle="Progress counts only tasks and deliverables a mentor has approved."
      actions={
        admin && (
          <div className="flex flex-wrap gap-2">
            {planned > 0 && (
              <Button variant="secondary" onClick={() => setStarting(true)}>
                Start the semester
              </Button>
            )}
            <Button onClick={() => setAdding(true)}>
              <Plus aria-hidden /> New project
            </Button>
          </div>
        )
      }
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Segmented label="Show projects" value={filter} options={[...filters]} onChange={setFilter} />
        <Input type="search" aria-label="Search projects" placeholder="Search projects" value={find} onChange={(e) => setFind(e.target.value)} className="sm:max-w-xs" />
      </div>
      <Query state={state} label="Loading projects">
        {(all) => {
          const shown = all.filter((p) => (filter === "current" ? p.status === "Active" || p.status === "Planning" : p.status === filter) && p.title.toLowerCase().includes(find.trim().toLowerCase()));
          return shown.length === 0 ? (
            <EmptyBlock title="No projects here" text={admin && filter === "current" ? "Create a project, then add its team and plan." : undefined} />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((p) => (
                <ProjectCard key={p.id} p={p} />
              ))}
            </div>
          );
        }}
      </Query>
      {starting && (
        <FormDialog
          title="Start the semester"
          description={`${planned} planned ${planned === 1 ? "project becomes" : "projects become"} active with these dates. Weekly updates are expected from then on.`}
          submitLabel="Start projects"
          done="Projects started"
          onClose={() => setStarting(false)}
          onSubmit={(f) => save("POST", "/projects/start", { startDate: text(f, "startDate"), endDate: orNull(f, "endDate") })}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="s-start" label="Start date">
              <Input id="s-start" name="startDate" type="date" required defaultValue={todayISO()} />
            </Field>
            <Field id="s-end" label="End date">
              <Input id="s-end" name="endDate" type="date" />
            </Field>
          </div>
        </FormDialog>
      )}
      {adding && <ProjectDialog onClose={() => setAdding(false)} onSaved={(p) => navigate(`${portal.base}/projects/${p.id}`)} />}
    </PortalPage>
  );
}
