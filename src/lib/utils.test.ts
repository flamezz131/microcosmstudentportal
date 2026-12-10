import { describe, expect, it } from "vitest";
import { activeGroup } from "@/lib/nav";
import { dateParts, formatDate, sanitizeText } from "@/lib/utils";

describe("utils", () => {
  it("formats ISO dates and passes labels through", () => {
    expect(formatDate("2026-10-12")).toMatch(/12 Oct 2026/);
    expect(formatDate("Launch event")).toBe("Launch event");
    expect(formatDate(null)).toBe("Date to be announced");
  });
  it("splits dates for calendar blocks", () => {
    expect(dateParts("2027-02-06")).toEqual({ day: "06", month: "FEB", year: "2027" });
    expect(dateParts("soon")).toBeNull();
  });
  it("strips control characters and collapses whitespace", () => {
    expect(sanitizeText("  Asha\u0000  \u0007Kumar \n ")).toBe("Asha Kumar");
  });
});

describe("activeGroup", () => {
  it.each([
    ["/", "Home"],
    ["/about", "The Institution"],
    ["/amplified-tracks", "Capabilities"],
    ["/programs/livestock", "Capabilities"],
    ["/events", "Results"],
    ["/projects/dairy-cv", "Solutions"],
    ["/contact", null],
  ])("%s → %s", (path, group) => {
    expect(activeGroup(path)).toBe(group);
  });
});
