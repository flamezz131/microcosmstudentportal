/**
 * CSV in and out. Exported text that starts with = + - @ is prefixed with an apostrophe, so a
 * spreadsheet shows it as text instead of running it as a formula.
 */
export type Cell = string | number | null | undefined;

const cell = (v: Cell): string => {
  if (v === null || v === undefined) return "";
  if (typeof v === "number") return String(v);
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (head: string[], rows: Cell[][]): string => [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");

export function downloadCsv(name: string, head: string[], rows: Cell[][]): void {
  // The byte-order mark makes Excel read the file as UTF-8.
  const url = URL.createObjectURL(new Blob(["\ufeff" + toCsv(head, rows)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Reads quoted cells, doubled quotes and line breaks inside quotes. Blank lines are skipped. */
export function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  const src = input.replace(/^\ufeff/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        value += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else value += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(value);
      value = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      rows.push([...row, value]);
      row = [];
      value = "";
    } else value += ch;
  }
  rows.push([...row, value]);
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

const columns = { name: "name", fullname: "name", studentname: "name", email: "email", emailid: "email", rollnumber: "rollNumber", registernumber: "rollNumber", rollno: "rollNumber", regno: "rollNumber", department: "department", dept: "department", year: "year", skills: "skills" } as const;
export interface StudentLine {
  name: string;
  email: string;
  rollNumber: string;
  department: string;
  year: string;
  skills: string;
}

/** Turns a student CSV into rows, matching common heading spellings. Throws a readable message when a needed column is missing. */
export function readStudents(input: string): StudentLine[] {
  const [head, ...body] = parseCsv(input);
  const keys = (head ?? []).map((h) => columns[h.toLowerCase().replace(/[^a-z]/g, "") as keyof typeof columns]);
  if (!keys.includes("name") || !keys.includes("email")) throw new Error("The first line must have the headings name and email.");
  if (body.length === 0) throw new Error("The file has headings but no students.");
  if (body.length > 100) throw new Error("Import up to 100 students at a time.");
  return body.map((r) => {
    const out: StudentLine = { name: "", email: "", rollNumber: "", department: "", year: "", skills: "" };
    keys.forEach((k, i) => {
      if (k) out[k] = (r[i] ?? "").trim();
    });
    return out;
  });
}
