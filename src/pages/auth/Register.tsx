import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { save } from "@/modules/workspace/api";
import { commas, text } from "@/modules/workspace/components/formData";
import { usesBackend } from "@/services/auth";

/** /register: a student asks for an account. Management approves it before the first sign-in. */
export default function Register() {
  useDocumentTitle("Create a student account");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password") ?? "");
    if (password !== String(f.get("again") ?? "")) return setError("The two passwords are different.");
    setBusy(true);
    setError(null);
    try {
      await save("POST", "/auth/register", {
        name: text(f, "name"),
        email: text(f, "email"),
        password,
        rollNumber: text(f, "rollNumber"),
        department: text(f, "department"),
        year: text(f, "year"),
        skills: commas(f, "skills"),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-cloud px-5 py-8 sm:px-10">
      <div className="mx-auto flex max-w-2xl items-center justify-between">
        <Link to="/" aria-label="Back to the public website">
          <Logo />
        </Link>
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Back to sign in
        </Link>
      </div>
      <main id="main" className="mx-auto mt-12 max-w-2xl">
        {sent ? (
          <div className="rounded-card border border-line bg-white p-8 shadow-soft">
            <CheckCircle2 className="size-8 text-ocean" aria-hidden />
            <h1 className="mt-4 text-2xl font-bold">Your request is sent</h1>
            <p className="mt-2 text-muted">An admin will check your details. You can sign in with your email and password once your account is approved.</p>
            <ButtonLink to="/login" className="mt-6">
              Go to sign in
            </ButtonLink>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold">Create a student account</h1>
            <p className="mt-2 text-muted">An admin approves each account before the first sign-in.</p>
            {!usesBackend && <p className="mt-4 rounded-control bg-frost px-4 py-3 text-sm">You are in practice mode, so registration is off. Run “npm run portal” to use it.</p>}
            <form onSubmit={submit} aria-label="Create a student account" className="mt-8 space-y-5 rounded-card border border-line bg-white p-6 shadow-soft sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="name" label="Full name">
                  <Input id="name" name="name" autoComplete="name" required minLength={2} maxLength={160} />
                </Field>
                <Field id="email" label="Official college email" hint="Ends in @kct.ac.in">
                  <Input id="email" name="email" type="email" autoComplete="email" required />
                </Field>
                <Field id="rollNumber" label="Register number">
                  <Input id="rollNumber" name="rollNumber" required minLength={2} maxLength={40} />
                </Field>
                <Field id="year" label="Year">
                  <Input id="year" name="year" placeholder="2nd year" maxLength={40} />
                </Field>
              </div>
              <Field id="department" label="Department">
                <Input id="department" name="department" required maxLength={120} />
              </Field>
              <Field id="skills" label="Skills" hint="Separate with commas. You can change these later.">
                <Input id="skills" name="skills" placeholder="Python, Data analysis" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="password" label="Password" hint="At least 8 characters">
                  <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={64} />
                </Field>
                <Field id="again" label="Password again">
                  <Input id="again" name="again" type="password" autoComplete="new-password" required minLength={8} maxLength={64} />
                </Field>
              </div>
              {error && (
                <p role="alert" className="text-sm font-medium text-danger">
                  {error}
                </p>
              )}
              <Button type="submit" size="lg" disabled={busy || !usesBackend}>
                {busy ? "Sending…" : "Request account"}
              </Button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
