import { useState, type FormEvent } from "react";
import { PortalPage } from "@/components/portal/PortalPage";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { useToast } from "@/context/ToastContext";
import { errorMessage } from "../components/forms";
import { Panel } from "../components/Panel";
import { Query } from "../components/States";
import { useStudentData } from "../hooks/useStudentData";
import { studentApi } from "../services";
import type { StudentProfileData } from "../types";

const list = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

function ProfileForm({ profile }: { profile: StudentProfileData }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    headline: profile.headline,
    bio: profile.bio,
    skills: profile.skills.join(", "),
    interests: profile.interests.join(", "),
    github: profile.github,
    linkedin: profile.linkedin,
    phone: profile.phone,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await studentApi.updateProfile({
        ...form,
        skills: list(form.skills),
        interests: list(form.interests),
      });
      toast({ title: "Profile saved" });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} aria-label="Edit profile" className="space-y-4">
      <Field id="headline" label="Headline">
        <Input
          id="headline"
          value={form.headline}
          onChange={set("headline")}
          maxLength={120}
        />
      </Field>
      <Field id="bio" label="About you" hint={`${form.bio.length} / 500`}>
        <Textarea
          id="bio"
          value={form.bio}
          onChange={set("bio")}
          maxLength={500}
        />
      </Field>
      <Field id="skills" label="Skills" hint="Separate with commas">
        <Input id="skills" value={form.skills} onChange={set("skills")} />
      </Field>
      <Field id="interests" label="Interests" hint="Separate with commas">
        <Input
          id="interests"
          value={form.interests}
          onChange={set("interests")}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="github" label="GitHub link">
          <Input
            id="github"
            value={form.github}
            onChange={set("github")}
            placeholder="https://github.com/…"
          />
        </Field>
        <Field id="linkedin" label="LinkedIn link">
          <Input
            id="linkedin"
            value={form.linkedin}
            onChange={set("linkedin")}
            placeholder="https://www.linkedin.com/in/…"
          />
        </Field>
      </div>
      <Field id="phone" label="Phone (optional)">
        <Input id="phone" value={form.phone} onChange={set("phone")} />
      </Field>
      {error && (
        <p role="alert" className="text-sm font-medium text-amber">
          {error}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

/** /student/profile */
export default function ProfilePage() {
  const state = useStudentData((api) => api.getProfile());
  return (
    <PortalPage
      title="My profile"
      subtitle="Keep your details and skills up to date. Your mentor can see them."
    >
      <Query state={state} label="Loading your profile">
        {(p) => (
          <div className="grid gap-6 lg:grid-cols-3">
            <Panel className="lg:col-span-1">
              <div className="flex flex-col items-center text-center">
                <Avatar
                  initials={p.name
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                  hue={150}
                  size="xl"
                />
                <h2 className="mt-4 text-lg font-bold">{p.name}</h2>
                <p className="text-sm text-muted">{p.headline}</p>
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                {[
                  ["Email", p.email],
                  ["Roll number", p.rollNumber],
                  ["Department", p.department],
                  ["Year", p.year],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      {k}
                    </dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-xs text-muted">
                Name, email and roll number come from the college records. Ask
                an admin to change them.
              </p>
            </Panel>
            <Panel title="Edit your details" className="lg:col-span-2">
              <ProfileForm key={p.id} profile={p} />
            </Panel>
          </div>
        )}
      </Query>
    </PortalPage>
  );
}
