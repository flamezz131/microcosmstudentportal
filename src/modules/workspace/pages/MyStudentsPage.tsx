import { useState } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Input } from "@/components/ui/input";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { useData } from "../api";
import { nameColumn, studyColumn, workColumns } from "../components/personColumns";
import { Table } from "../components/ui";
import type { PersonRow } from "../types";

/** The students in the projects this person mentors, and nobody else. */
export default function MyStudentsPage() {
  const state = useData<PersonRow[]>("/people?scope=mentor");
  const [find, setFind] = useState("");
  const needle = find.trim().toLowerCase();
  return (
    <PortalPage title="My students" subtitle="Students in the projects you mentor. Open one to see their tasks, updates and results.">
      <Input type="search" aria-label="Search students" placeholder="Name, register number or skill" value={find} onChange={(e) => setFind(e.target.value)} className="mb-5 sm:max-w-xs" />
      <Query state={state} label="Loading students">
        {(all) => {
          const shown = all.filter((p) => p.role === "student" && (!needle || [p.name, p.rollNumber, p.department, ...p.skills].some((x) => x.toLowerCase().includes(needle))));
          return shown.length === 0 ? <EmptyBlock title="No students here" /> : <Table caption="My students" columns={[...nameColumn, ...studyColumn, ...workColumns]} rows={shown} />;
        }}
      </Query>
    </PortalPage>
  );
}
