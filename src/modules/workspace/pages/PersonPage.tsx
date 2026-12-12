import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { portal } from "@portal/config";
import { designationNames, useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/modules/student/components/BackLink";
import { Panel } from "@/modules/student/components/Panel";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { StatusBadge } from "@/modules/student/components/StatusBadge";
import { formatDate } from "@/lib/utils";
import { useData } from "../api";
import { AccountButtons } from "../components/AccountButtons";
import { Documents } from "../components/Documents";
import { textLink } from "../components/format";
import { teamRoleNames } from "../components/labels";
import { PersonAvatar } from "../components/PersonAvatar";
import { PersonEditDialog } from "../components/peopleDialogs";
import { TaskDialog } from "../components/planDialogs";
import { ProfileLinkList } from "../components/ProfileLinks";
import { PortfolioView } from "../components/PortfolioView";
import { StudentNumbersView } from "../components/StudentNumbersView";
import { AccountBadge, Segmented, Stat, Table, type Column } from "../components/ui";
import { Update } from "../components/WeeklyTab";
import type { PersonRow, Portfolio, StudentFull } from "../types";

const sections = [
  { value: "performance", label: "Performance" },
  { value: "tasks", label: "Tasks" },
  { value: "documents", label: "Documents" },
  { value: "weekly", label: "Weekly updates" },
  { value: "portfolio", label: "Portfolio" },
] as const;

function StudentSections({ s }: { s: StudentFull }) {
  const [tab, setTab] = useState<(typeof sections)[number]["value"]>("performance");
  const portfolio = useData<Portfolio>(tab === "portfolio" ? `/people/${s.id}/portfolio` : null);
  const taskColumns: Column<StudentFull["taskList"][number]>[] = [
    {
      key: "t",
      head: "Task",
      cell: (t) => (
        <Link to={`${portal.base}/tasks/${t.id}`} className={textLink}>
          {t.title}
        </Link>
      ),
    },
    { key: "p", head: "Project", cell: (t) => t.projectTitle },
    { key: "d", head: "Due", cell: (t) => formatDate(t.dueDate) },
    { key: "s", head: "Status", cell: (t) => <StatusBadge status={t.status} /> },
  ];
  return (
    <>
      <div className="mb-5">
        <Segmented label="Student record" value={tab} options={[...sections]} onChange={setTab} />
      </div>
      {tab === "performance" && <StudentNumbersView s={s} />}
      {tab === "tasks" && (s.taskList.length === 0 ? <EmptyBlock title="No tasks yet" /> : <Table caption="Tasks" rows={s.taskList} columns={taskColumns} />)}
      {tab === "documents" && <Documents documents={s.documents} />}
      {tab === "weekly" && (
        <div className="space-y-5">
          {s.weekly.length === 0 && <EmptyBlock title="No weekly updates yet" />}
          {s.weekly.map((u) => (
            <section key={u.id}>
              <h3 className="mb-2 text-sm font-bold">Week of {formatDate(u.weekStart)}</h3>
              <ul>
                <Update u={u} canReply={u.projectId !== null} />
              </ul>
            </section>
          ))}
        </div>
      )}
      {tab === "portfolio" && <Query state={portfolio}>{(p) => <PortfolioView p={p} />}</Query>}
    </>
  );
}

function Person({ p }: { p: PersonRow | StudentFull }) {
  const [editing, setEditing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const working = p.projects.filter((x) => x.running && x.teamRole !== "mentor").map((x) => x.id);
  const canManage = useMe().role === "admin";
  const student = "byProject" in p ? p : null;
  const facts = [
    ["Role", designationNames[p.designation]],
    ["Email", p.email],
    ["Register number", p.rollNumber],
    ["Department", p.department],
    ["Year", p.year],
    ["Phone", p.phone],
  ].filter(([, v]) => v);

  return (
    <PortalPage
      title={p.name}
      subtitle={p.headline || designationNames[p.designation]}
      actions={
        canManage && (
          <div className="flex flex-wrap items-center gap-2">
            {p.role === "student" && working.length > 0 && (
              <Button size="sm" onClick={() => setAssigning(true)}>
                Assign a task
              </Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
              Edit details
            </Button>
            <AccountButtons p={p} />
          </div>
        )
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
        <Panel>
          <PersonAvatar id={p.id} name={p.name} photoId={p.photoId} size="lg" />
          {p.status !== "active" && (
            <div className="mt-4">
              <AccountBadge value={p.status} />
            </div>
          )}
          <dl className="mt-5 space-y-3 text-sm">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {p.skills.length > 0 && (
            <>
              <h2 className="mt-5 text-sm font-bold">Skills</h2>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {p.skills.map((s) => (
                  <li key={s} className="rounded-full bg-frost px-2.5 py-1 text-xs">
                    {s}
                  </li>
                ))}
              </ul>
            </>
          )}
          {p.role === "student" && (
            <>
              <h2 className="mt-5 mb-2 text-sm font-bold">Links</h2>
              <ProfileLinkList github={p.github} linkedin={p.linkedin} />
            </>
          )}
        </Panel>
        <div className="min-w-0">
          <Panel title="Projects and roles" className="mb-6">
            {p.projects.length === 0 && <p className="text-sm text-muted">Not on a project yet.</p>}
            <ul className="divide-y divide-line text-sm">
              {p.projects.map((x) => (
                <li key={x.id} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                  <Link to={`${portal.base}/projects/${x.id}`} className={textLink}>
                    {x.title}
                  </Link>
                  <span className="text-right text-muted">
                    {[teamRoleNames[x.teamRole], x.isMentor && "student mentor", ![teamRoleNames[x.teamRole].toLowerCase(), "staff mentor"].includes(x.memberRole.toLowerCase()) && x.memberRole].filter(Boolean).join(", ")}
                    {!x.running && " (finished)"}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
          {p.mentoring && (
            <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
              <Stat label="Students guided" value={p.mentoring.students} />
              <Stat label="Tasks assigned" value={p.mentoring.assigned} />
              <Stat label="Reviews done" value={p.mentoring.reviewed} />
              <Stat label="Waiting for review" value={p.mentoring.waiting} />
            </div>
          )}
          {student && <StudentSections s={student} />}
        </div>
      </div>
      {assigning && <TaskDialog studentIds={[p.id]} only={working} daily onClose={() => setAssigning(false)} />}
      {editing && <PersonEditDialog person={p} onClose={() => setEditing(false)} />}
    </PortalPage>
  );
}

/** One person: a student's full record, or a mentor's projects and reviews. */
export default function PersonPage() {
  const { personId = "" } = useParams();
  const state = useData<PersonRow | StudentFull>(`/people/${encodeURIComponent(personId)}`);
  return (
    <div className="mx-auto max-w-7xl">
      <BackLink to={portal.id === "student" ? `${portal.base}/lead/progress` : `${portal.base}/people`}>Back to the list</BackLink>
      <Query state={state} label="Loading person">
        {(p) => <Person p={p} />}
      </Query>
    </div>
  );
}
