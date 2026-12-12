import { useState } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyBlock, Query } from "@/modules/student/components/States";
import { useData } from "../api";
import { roleNames } from "../components/labels";
import { Table } from "../components/ui";
import type { AuditPage as AuditData } from "../types";

const entities = ["account", "project", "task", "document", "milestone", "deliverable", "week", "issue", "meeting", "progress", "project_report"];

/** Who did what, for admins. */
export default function AuditPage() {
  const [q, setQ] = useState("");
  const [entity, setEntity] = useState("");
  const [since, setSince] = useState("");
  const [offset, setOffset] = useState(0);
  const state = useData<AuditData>(`/audit-logs?${new URLSearchParams({ q, entity, offset: String(offset), ...(since && { since }) })}`);
  const filter = (set: (v: string) => void) => (e: { target: { value: string } }) => {
    set(e.target.value);
    setOffset(0);
  };
  return (
    <PortalPage title="Audit log" subtitle="Important actions across the portal, newest first.">
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Input type="search" aria-label="Search the log" placeholder="Search by person or action" value={q} onChange={filter(setQ)} />
        <Select aria-label="Type" value={entity} onChange={filter(setEntity)}>
          <option value="">Everything</option>
          {entities.map((e) => (
            <option key={e} value={e}>
              {e === "issue" ? "Blocker" : e === "week" ? "Weekly plan" : e === "progress" ? "Weekly update" : e === "project_report" ? "Project report" : e[0]!.toUpperCase() + e.slice(1)}
            </option>
          ))}
        </Select>
        <Input type="date" aria-label="From date" value={since} onChange={filter(setSince)} />
      </div>
      <Query state={state} label="Loading the log">
        {(d) => (
          <>
            {d.items.length === 0 ? (
              <EmptyBlock title="No matching entries" />
            ) : (
              <Table
                caption="Audit log"
                rows={d.items}
                columns={[
                  { key: "at", head: "When", cell: (a) => <time dateTime={a.at}>{new Date(a.at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</time> },
                  {
                    key: "who",
                    head: "Who",
                    cell: (a) => (
                      <>
                        <span className="font-semibold">{a.actor}</span>
                        <span className="block text-xs text-muted">{roleNames[a.actorRole]}</span>
                      </>
                    ),
                  },
                  { key: "what", head: "What", cell: (a) => <span className="block max-w-md whitespace-normal">{a.text}</span> },
                  { key: "where", head: "Project", cell: (a) => a.projectTitle },
                ]}
              />
            )}
            <div className="mt-4 flex justify-between">
              <Button size="sm" variant="secondary" disabled={offset === 0} onClick={() => setOffset((n) => Math.max(0, n - 50))}>
                Newer
              </Button>
              <Button size="sm" variant="secondary" disabled={!d.more} onClick={() => setOffset((n) => n + 50)}>
                Older
              </Button>
            </div>
          </>
        )}
      </Query>
    </PortalPage>
  );
}
