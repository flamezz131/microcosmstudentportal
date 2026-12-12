import { Plus, Upload } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { designationNames } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { useData } from "../api";
import { AccountButtons } from "../components/AccountButtons";
import { ImportDialog, PersonDialog } from "../components/peopleDialogs";
import { nameColumn, studyColumn, workColumns } from "../components/personColumns";
import { AccountBadge, Pill, Segmented, Table, type Column } from "../components/ui";
import type { PersonRow } from "../types";

const kinds = [
  { value: "all", label: "Everyone" },
  { value: "students", label: "Students" },
  { value: "leads", label: "Team leads" },
  { value: "mentors", label: "All mentors" },
  { value: "student_mentors", label: "Student mentors" },
  { value: "staff_mentors", label: "Staff mentors" },
  { value: "unassigned", label: "No project" },
] as const;
type Kind = (typeof kinds)[number]["value"];

/** An admin who mentors projects counts as a staff mentor too. */
const staffMentor = (p: PersonRow) => p.role === "mentor" || (p.role === "admin" && !!p.mentoring);

/** A person can match several groups: a student mentor is also a student, and may lead a team. */
const matches: Record<Kind, (p: PersonRow) => boolean> = {
  all: () => true,
  students: (p) => p.role === "student",
  leads: (p) => p.projects.some((x) => x.running && x.teamRole === "lead"),
  mentors: (p) => staffMentor(p) || p.designation === "student_mentor",
  student_mentors: (p) => p.designation === "student_mentor",
  staff_mentors: (p) => staffMentor(p),
  unassigned: (p) => p.role !== "admin" && p.projects.length === 0,
};
const roles = (p: PersonRow) => {
  const running = p.projects.filter((x) => x.running);
  const count = (r: string) => running.filter((x) => x.teamRole === r).length;
  const mentors = running.filter((x) => x.teamRole === "mentor" || x.isMentor).length;
  return [count("member") && `member of ${count("member")}`, count("lead") && `leads ${count("lead")}`, mentors && `mentors ${mentors}`].filter(Boolean).join(", ") || (p.role === "admin" ? "" : "not in a project");
};
const tone = { student: "neutral", team_lead: "info", student_mentor: "warn", staff_mentor: "done", admin: "neutral" } as const;
const columns: Column<PersonRow>[] = [
  ...nameColumn,
  {
    key: "role",
    head: "Role",
    cell: (p) => (
      <>
        <Pill tone={tone[p.designation]}>{designationNames[p.designation]}</Pill>
        {p.role !== "student" && p.headline && <span className="mt-1 block text-xs font-semibold">{p.headline}</span>}
        <span className="mt-1 block text-xs text-muted">{roles(p)}</span>
      </>
    ),
  },
  ...studyColumn,
  ...workColumns,
  { key: "status", head: "Account", cell: (p) => <AccountBadge value={p.status} /> },
];

/** Every person in one place: students, team leads, student mentors and staff mentors. */
export function PeoplePage() {
  const [params, setParams] = useSearchParams();
  const state = useData<PersonRow[]>("/people");
  const [find, setFind] = useState("");
  const [dialog, setDialog] = useState<"add" | "import" | null>(null);
  const kind: Kind = kinds.find((k) => k.value === params.get("kind"))?.value ?? "all";
  const needle = find.trim().toLowerCase();
  return (
    <PortalPage
      title="People"
      subtitle="Every student and mentor. Roles come from the projects they are in; open a project to change them."
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setDialog("import")}>
            <Upload aria-hidden /> Import CSV
          </Button>
          <Button onClick={() => setDialog("add")}>
            <Plus aria-hidden /> Add a person
          </Button>
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented label="Show" value={kind} options={[...kinds]} onChange={(v) => setParams(v === "all" ? {} : { kind: v }, { replace: true })} />
        <Input type="search" aria-label="Search people" placeholder="Name, register number or skill" value={find} onChange={(e) => setFind(e.target.value)} className="sm:max-w-xs" />
      </div>
      <Query state={state} label="Loading people">
        {(all) => {
          const shown = all.filter((p) => p.status !== "pending" && matches[kind](p) && (!needle || [p.name, p.email, p.rollNumber, p.department, ...p.skills].some((x) => x.toLowerCase().includes(needle))));
          return shown.length === 0 ? <EmptyBlock title="Nobody matches" /> : <Table caption="People" columns={columns} rows={shown} />;
        }}
      </Query>
      {dialog === "add" && <PersonDialog onClose={() => setDialog(null)} />}
      {dialog === "import" && <ImportDialog onClose={() => setDialog(null)} />}
    </PortalPage>
  );
}

/** Students who registered themselves and cannot sign in yet. */
export function ApprovalsPage() {
  const state = useData<PersonRow[]>("/people");
  const decision: Column<PersonRow> = {
    key: "act",
    head: "Decision",
    cell: (p) => (
      <div className="flex items-center gap-2">
        <AccountButtons p={p} />
      </div>
    ),
  };
  return (
    <PortalPage title="Approvals" subtitle="Students who registered and are waiting to sign in.">
      <Query state={state} label="Loading requests">
        {(all) => {
          const waiting = all.filter((p) => p.status === "pending");
          return waiting.length === 0 ? <EmptyBlock title="No accounts are waiting" /> : <Table caption="Waiting for approval" columns={[...nameColumn, ...studyColumn, decision]} rows={waiting} />;
        }}
      </Query>
    </PortalPage>
  );
}
