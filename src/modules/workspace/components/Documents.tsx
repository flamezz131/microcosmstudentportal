import { Link } from "react-router-dom";
import { portal } from "@portal/config";
import { useMe } from "@/portals/me";
import { EmptyBlock } from "@/modules/student/components/States";
import { timeAgo } from "@/modules/student/services/dates";
import { formatDate } from "@/lib/utils";
import type { DocumentRow } from "../types";
import { textLink } from "./format";
import { documentKinds } from "./labels";
import { DocumentBadge, Table, type Column } from "./ui";

export function Documents({ documents, showProject = true }: { documents: DocumentRow[]; showProject?: boolean }) {
  const me = useMe();
  const onlyMine = documents.every((d) => d.student.id === me.id);
  if (documents.length === 0) return <EmptyBlock title="No documents" text="Submitted reports are listed here with their review status." />;
  const columns: Column<DocumentRow>[] = [
    {
      key: "title",
      head: "Document",
      cell: (d) => (
        <>
          <Link to={`${portal.base}/documents/${d.id}`} className={textLink}>
            {d.title}
          </Link>
          <span className="block text-xs text-muted">
            {documentKinds[d.kind]}
            {d.periodStart && `, ${formatDate(d.periodStart)} to ${formatDate(d.periodEnd)}`}
          </span>
        </>
      ),
    },
    ...(onlyMine ? [] : [{ key: "student", head: "Student", cell: (d: DocumentRow) => d.student.name }]),
    ...(showProject ? [{ key: "project", head: "Project", cell: (d: DocumentRow) => <span className="block max-w-56 truncate">{d.projectTitle}</span> }] : []),
    { key: "version", head: "Version", num: true, cell: (d) => d.version },
    { key: "sent", head: "Submitted", cell: (d) => (d.submittedAt ? timeAgo(d.submittedAt) : "") },
    { key: "status", head: "Status", cell: (d) => <DocumentBadge value={d.status} /> },
  ];
  return <Table caption="Documents" columns={columns} rows={documents} />;
}
