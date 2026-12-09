import { describe, expect, it } from "vitest";
import { contactSchema, loginSchema } from "@/lib/validation";

describe("loginSchema", () => {
  it("accepts a valid login", () => {
    expect(loginSchema.safeParse({ email: " a@b.org ", password: "12345678", remember: true }).success).toBe(true);
  });
  it("requires a valid email and 8+ character password", () => {
    const r = loginSchema.safeParse({ email: "nope", password: "123", remember: false });
    expect(r.success).toBe(false);
    const fields = r.error?.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["email", "password"]));
  });
});

describe("contactSchema", () => {
  const valid = { name: "Asha", email: "asha@example.org", type: "Student enquiry", message: "I would like to join the Amplified Track.", consent: true };
  it("accepts a complete enquiry", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects missing consent, short messages and unknown types", () => {
    expect(contactSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, type: "Hacking" }).success).toBe(false);
  });
});
