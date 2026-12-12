import { Upload } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import type { Role } from "@/types";
import { save } from "../api";
import type { PersonRow } from "../types";
import { downloadCsv, readStudents, type StudentLine } from "./csv";
import { FormDialog, FormError } from "./FormDialog";
import { commas, text } from "./formData";
import { Pill } from "./ui";
import { useAction } from "./useAction";

type Close = { onClose: () => void };
export interface Created {
  person: PersonRow;
  temporaryPassword: string;
}

/** Shown once after an account is made. There is no email service yet, so the password is passed on by hand. */
export function PasswordNotice({ created, title = "Account created", onClose }: Close & { created: Created; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    void navigator.clipboard.writeText(created.temporaryPassword).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  return (
    <Modal open onClose={onClose} title={title}>
      <p className="text-sm">
        Give this temporary password to <span className="font-semibold">{created.person.name}</span>. It is shown only now.
      </p>
      <dl className="mt-4 space-y-2 rounded-control bg-frost/60 p-4 text-sm">
        <div>
          <dt className="text-xs text-muted">Email</dt>
          <dd className="font-mono break-all">{created.person.email}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Temporary password</dt>
          <dd className="font-mono text-base font-semibold break-all">{created.temporaryPassword}</dd>
        </div>
      </dl>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={copy}>
          {copied ? "Copied" : "Copy password"}
        </Button>
        <Button onClick={onClose}>Done</Button>
      </div>
    </Modal>
  );
}

function NameFields() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id="a-name" label="Full name">
        <Input id="a-name" name="name" required minLength={2} maxLength={160} />
      </Field>
      <Field id="a-email" label="Email">
        <Input id="a-email" name="email" type="email" required />
      </Field>
    </div>
  );
}

function ProfileFields({ person }: { person?: PersonRow }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="a-roll" label="Register number">
          <Input id="a-roll" name="rollNumber" maxLength={40} defaultValue={person?.rollNumber} />
        </Field>
        <Field id="a-year" label="Year">
          <Input id="a-year" name="year" maxLength={40} placeholder="2nd year" defaultValue={person?.year} />
        </Field>
      </div>
      <Field id="a-dept" label="Department">
        <Input id="a-dept" name="department" maxLength={120} defaultValue={person?.department} />
      </Field>
      <Field id="a-skills" label="Skills" hint="Separate with commas">
        <Input id="a-skills" name="skills" defaultValue={person?.skills.join(", ")} />
      </Field>
    </>
  );
}
const profile = (f: FormData) => ({ name: text(f, "name"), rollNumber: text(f, "rollNumber"), year: text(f, "year"), department: text(f, "department"), skills: commas(f, "skills") });

/** Management creates an account that works straight away. */
export function PersonDialog({ onClose }: Close) {
  const [as, setAs] = useState<Role>("student");
  const [created, setCreated] = useState<Created | null>(null);
  if (created) return <PasswordNotice created={created} onClose={onClose} />;
  return (
    <FormDialog
      title="Add a person"
      description="To make a student a team lead or a student mentor, add them to a project with that role."
      submitLabel="Create account"
      onCancel={onClose}
      onSubmit={async (f) => setCreated(await save<Created>("POST", "/people", { ...profile(f), email: text(f, "email"), role: as }))}
    >
      <Field id="a-as" label="Role">
        <Select id="a-as" value={as} onChange={(e) => setAs(e.target.value as Role)}>
          <option value="student">Student</option>
          <option value="mentor">Staff mentor</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
      <NameFields />
      <ProfileFields />
    </FormDialog>
  );
}

export function PersonEditDialog({ person, onClose }: Close & { person: PersonRow }) {
  return (
    <FormDialog title="Edit details" submitLabel="Save details" done="Details saved" onClose={onClose} onSubmit={(f) => save("PATCH", `/people/${person.id}`, { ...profile(f), ...Object.fromEntries(["email", "headline", "phone", "github", "linkedin"].map((k) => [k, text(f, k)])) })}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="a-name" label="Full name">
          <Input id="a-name" name="name" required minLength={2} maxLength={160} defaultValue={person.name} />
        </Field>
        <Field id="a-email" label="College email">
          <Input id="a-email" name="email" type="email" required defaultValue={person.email} />
        </Field>
      </div>
      <ProfileFields person={person} />
      <Field id="a-headline" label="Headline">
        <Input id="a-headline" name="headline" maxLength={120} defaultValue={person.headline} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="a-github" label="GitHub">
          <Input id="a-github" name="github" type="url" placeholder="https://github.com/your-name" defaultValue={person.github} />
        </Field>
        <Field id="a-linkedin" label="LinkedIn">
          <Input id="a-linkedin" name="linkedin" type="url" placeholder="https://www.linkedin.com/in/your-name" defaultValue={person.linkedin} />
        </Field>
      </div>
      <Field id="a-phone" label="Phone">
        <Input id="a-phone" name="phone" defaultValue={person.phone} />
      </Field>
    </FormDialog>
  );
}

interface ImportResult {
  row: number;
  name: string;
  email: string;
  created: boolean;
  message: string;
  temporaryPassword: string | null;
}
const template = () =>
  downloadCsv("student-import-template.csv", ["name", "email", "register number", "department", "year", "skills"], [["Example Student", "example@college.edu", "26BCS001", "Computer Science", "1st year", "Python; Data analysis"]]);

function Preview({ rows }: { rows: StudentLine[] }) {
  return (
    <div className="max-h-64 overflow-auto rounded-control border border-line">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="px-3 py-2">Name</th>
            <th className="px-3 py-2">Email</th>
            <th className="px-3 py-2">Register number</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="px-3 py-2">{r.name}</td>
              <td className="px-3 py-2">{r.email}</td>
              <td className="px-3 py-2">{r.rollNumber}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Bulk onboarding: choose a CSV, check the preview, import, then download the passwords. */
export function ImportDialog({ onClose }: Close) {
  const { busy, error, run } = useAction();
  const [rows, setRows] = useState<StudentLine[] | null>(null);
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const made = results?.filter((r) => r.created) ?? [];

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setRows(null);
    await run(async () => setRows(readStudents(await file.text())));
  };

  if (results) {
    return (
      <Modal open onClose={onClose} title="Import finished" description={`${made.length} of ${results.length} accounts created.`}>
        {made.length > 0 && <p className="mb-4 text-sm font-semibold">Download the temporary passwords now. They are not shown again.</p>}
        <ul className="max-h-64 divide-y divide-line overflow-auto rounded-control border border-line text-sm">
          {results.map((r) => (
            <li key={r.row} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0">
                <span className="block font-semibold">{r.name || `Row ${r.row}`}</span>
                <span className="block truncate text-xs text-muted">{r.created ? r.email : r.message}</span>
              </span>
              <Pill tone={r.created ? "info" : "warn"}>{r.created ? "Created" : "Skipped"}</Pill>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end gap-3">
          {made.length > 0 && (
            <Button variant="secondary" onClick={() => downloadCsv("new-student-passwords.csv", ["name", "email", "temporary password"], made.map((r) => [r.name, r.email, r.temporaryPassword]))}>
              Download passwords
            </Button>
          )}
          <Button onClick={onClose}>Done</Button>
        </div>
      </Modal>
    );
  }
  return (
    <Modal open onClose={onClose} title="Import students" description="Use a CSV file with the headings name, email, register number, department, year and skills. Only name and email are needed. Separate skills with semicolons.">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <label className="relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-control border border-line bg-white px-3.5 text-sm font-medium hover:border-ocean hover:text-ocean has-focus-visible:outline-2 has-focus-visible:outline-aqua">
            <Upload className="size-4" aria-hidden /> Choose a CSV file
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                void pick(file);
              }}
            />
          </label>
          <Button size="sm" variant="ghost" onClick={template}>
            Download a template
          </Button>
        </div>
        {rows && <Preview rows={rows} />}
        <FormError error={error} />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy || !rows} onClick={() => void run(async () => setResults(await save<ImportResult[]>("POST", "/people/import", { rows })))}>
            {busy ? "Importing…" : rows ? `Import ${rows.length}` : "Import"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
