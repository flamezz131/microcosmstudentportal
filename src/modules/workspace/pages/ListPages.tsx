import { Plus } from "lucide-react";
import { useState } from "react";
import { useMe } from "@/portals/me";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Query } from "@/modules/student/components/States";
import { useData } from "../api";
import { Board } from "../components/Board";
import { Documents } from "../components/Documents";
import { Issues } from "../components/Issues";
import { Meetings } from "../components/Meetings";
import { TaskDialog } from "../components/planDialogs";
import { DocumentDialog, IssueDialog, MeetingDialog } from "../components/teamDialogs";
import { Segmented } from "../components/ui";
import type { DocumentRow, DocumentStatus, IssueRow, MeetingRow, Scope, TaskRow } from "../types";
import { withScope } from "../scope";

/** Filter by project (and student) over rows that are already loaded. */
function useFilters<T extends { projectId: string; projectTitle: string; title: string }>(rows: T[], student?: (row: T) => { id: string; name: string }) {
  const [project, setProject] = useState("");
  const [person, setPerson] = useState("");
  const [find, setFind] = useState("");
  const projects = [...new Map(rows.map((r) => [r.projectId, r.projectTitle]))].sort((a, b) => a[1].localeCompare(b[1]));
  const people = student ? [...new Map(rows.map((r) => [student(r).id, student(r).name]))].sort((a, b) => a[1].localeCompare(b[1])) : [];
  const needle = find.trim().toLowerCase();
  const shown = rows.filter((r) => (!project || r.projectId === project) && (!person || student?.(r).id === person) && (!needle || r.title.toLowerCase().includes(needle)));
  const bar = (
    <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Input type="search" aria-label="Search by title" placeholder="Search by title" value={find} onChange={(e) => setFind(e.target.value)} />
      <Select aria-label="Project" value={project} onChange={(e) => setProject(e.target.value)}>
        <option value="">All projects</option>
        {projects.map(([id, title]) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </Select>
      {people.length > 1 && (
        <Select aria-label="Student" value={person} onChange={(e) => setPerson(e.target.value)}>
          <option value="">All students</option>
          {people.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      )}
    </div>
  );
  return { shown, bar };
}

const AddButton = ({ children, onClick }: { children: string; onClick: () => void }) => (
  <Button onClick={onClick}>
    <Plus aria-hidden /> {children}
  </Button>
);

type Scoped = { scope?: Scope };

function BoardBody({ tasks }: { tasks: TaskRow[] }) {
  const { shown, bar } = useFilters(tasks, (t) => t.student);
  return (
    <>
      {bar}
      <Board tasks={shown} />
    </>
  );
}

export function BoardPage({ scope = "" }: Scoped) {
  const own = scope === "mine";
  const state = useData<TaskRow[]>(withScope("/tasks", scope));
  const [adding, setAdding] = useState(false);
  return (
    <PortalPage
      title={own ? "My tasks" : "Task board"}
      subtitle={own ? "Drag a card to start it. To send work for review, open the task and submit it." : "Every task in your projects, by stage."}
      actions={!own && <AddButton onClick={() => setAdding(true)}>New task</AddButton>}
    >
      <Query state={state} label="Loading tasks">
        {(tasks) => <BoardBody tasks={tasks} />}
      </Query>
      {adding && <TaskDialog scope={scope} onClose={() => setAdding(false)} />}
    </PortalPage>
  );
}

const documentFilters: { value: DocumentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "leader_review", label: "With the team lead" },
  { value: "mentor_review", label: "With the mentor" },
  { value: "needs_changes", label: "Needs changes" },
  { value: "approved", label: "Approved" },
];
function DocumentsBody({ documents }: { documents: DocumentRow[] }) {
  const [status, setStatus] = useState<DocumentStatus | "all">("all");
  const { shown, bar } = useFilters(documents, (d) => d.student);
  return (
    <>
      {bar}
      <div className="mb-5">
        <Segmented label="Status" value={status} options={documentFilters} onChange={setStatus} />
      </div>
      <Documents documents={shown.filter((d) => status === "all" || d.status === status)} />
    </>
  );
}

export function DocumentsPage({ scope = "" }: Scoped) {
  const own = scope === "mine";
  const state = useData<DocumentRow[]>(withScope("/documents", scope));
  const [adding, setAdding] = useState(false);
  return (
    <PortalPage
      title="Documents"
      subtitle={own ? "Your reports and deliverables, with every version and review." : "Reports and deliverables from your projects, with every version and review."}
      actions={own && <AddButton onClick={() => setAdding(true)}>Submit a document</AddButton>}
    >
      <Query state={state} label="Loading documents">
        {(documents) => <DocumentsBody documents={documents} />}
      </Query>
      {adding && <DocumentDialog onClose={() => setAdding(false)} />}
    </PortalPage>
  );
}

function IssuesBody({ issues }: { issues: IssueRow[] }) {
  const { shown, bar } = useFilters(issues);
  return (
    <>
      {bar}
      <Issues issues={shown} />
    </>
  );
}

export function IssuesPage({ scope = "" }: Scoped) {
  const me = useMe();
  const own = scope === "mine";
  const state = useData<IssueRow[]>(withScope("/issues", scope));
  const [adding, setAdding] = useState(false);
  return (
    <PortalPage
      title={own ? "Blockers" : "Blockers and risks"}
      subtitle={own ? "Tell your team lead and mentor what is slowing you down." : "What is slowing the work down, and who needs to act."}
      actions={me.role !== "admin" && <AddButton onClick={() => setAdding(true)}>Report</AddButton>}
    >
      <Query state={state} label="Loading blockers">
        {(issues) => <IssuesBody issues={issues} />}
      </Query>
      {adding && <IssueDialog scope={scope} onClose={() => setAdding(false)} />}
    </PortalPage>
  );
}

function MeetingsBody({ meetings }: { meetings: MeetingRow[] }) {
  const { shown, bar } = useFilters(meetings);
  return (
    <>
      {bar}
      <Meetings meetings={shown} />
    </>
  );
}

export function MeetingsPage({ scope = "" }: Scoped) {
  const guiding = scope === "mentor";
  const state = useData<MeetingRow[]>(withScope("/meetings", scope));
  const [adding, setAdding] = useState(false);
  return (
    <PortalPage
      title={guiding ? "Sessions and meetings" : "Meetings"}
      subtitle="Schedules, minutes and action items."
      actions={scope !== "mine" && <AddButton onClick={() => setAdding(true)}>{guiding ? "Record a session" : "Add a meeting"}</AddButton>}
    >
      <Query state={state} label="Loading meetings">
        {(meetings) => <MeetingsBody meetings={meetings} />}
      </Query>
      {adding && <MeetingDialog scope={scope} onClose={() => setAdding(false)} />}
    </PortalPage>
  );
}
