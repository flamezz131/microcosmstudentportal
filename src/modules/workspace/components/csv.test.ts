import { describe, expect, it } from "vitest";
import { parseCsv, readStudents, toCsv } from "./csv";

describe("csv", () => {
  it("reads quotes, commas and line breaks inside cells", () => {
    expect(parseCsv('a,b\r\n"x, ""y""","line 1\nline 2"\n\n')).toEqual([
      ["a", "b"],
      ['x, "y"', "line 1\nline 2"],
    ]);
  });
  it("writes what it can read back", () => {
    const rows = [["Asha, K", 'said "hi"'], ["two\nlines", ""]];
    expect(parseCsv(toCsv(["n", "t"], rows)).slice(1)).toEqual(rows);
  });
  it("stops spreadsheet formulas but keeps negative numbers", () => {
    expect(toCsv(["a"], [["=1+1"], ["@x"], [-3]])).toBe("a\r\n'=1+1\r\n'@x\r\n-3");
  });
  it("matches common student headings in any order", () => {
    expect(readStudents("\ufeffEmail,Full Name,Register Number,Dept\na@b.edu, Asha ,21,CSE")).toEqual([{ name: "Asha", email: "a@b.edu", rollNumber: "21", department: "CSE", year: "", skills: "" }]);
  });
  it("explains what is missing", () => {
    expect(() => readStudents("name,phone\nA,1")).toThrow(/name and email/);
    expect(() => readStudents("name,email\n")).toThrow(/no students/);
  });
});
