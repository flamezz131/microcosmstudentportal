import { Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { Avatar } from "@/components/common/Avatar";
import { PageHeader } from "@/components/common/PageHeader";
import { ErrorState } from "@/components/common/States";
import { DemoBadge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import NotFound from "@/pages/public/NotFound";
import { PageFallback } from "@/layouts/PublicLayout";
import { contentService } from "@/services/content";

export default function StudentProfile() {
  const { id = "" } = useParams();
  const { status, data: student, retry } = useAsync(() => contentService.getStudent(id), [id]);
  useDocumentTitle(student?.name ?? "Student profile");

  if (status === "loading") return <div className="min-h-screen bg-navy pt-40"><PageFallback /></div>;
  if (status === "error") return <div className="container-page pt-40 pb-20"><ErrorState onRetry={retry} /></div>;
  if (!student) return <NotFound />;

  return (
    <>
      <PageHeader eyebrow={student.track} title={student.name} lead={`${student.department} · ${student.year}`} crumbs={[{ label: "Home", to: "/" }, { label: "Students", to: "/students" }, { label: student.name }]}>
        {student.isDemo && <DemoBadge light />}
      </PageHeader>
      <section className="py-16 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[22rem_1fr]">
          <Reveal className="h-fit rounded-card border border-line bg-white p-8 text-center shadow-soft lg:sticky lg:top-28">
            <Avatar initials={student.initials} hue={student.hue} size="xl" className="mx-auto" />
            <h2 className="mt-5 text-2xl font-bold">{student.name}</h2>
            <p className="text-sm text-muted">{student.role}</p>
            <dl className="mt-6 space-y-3 border-t border-line pt-6 text-left text-sm">
              {[
                ["Track", student.track],
                ["Department", student.department],
                ["Year", student.year],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <div className="space-y-6">
            <Reveal className="rounded-card border border-line bg-white p-8 shadow-soft">
              <h2 className="text-xl font-bold">About</h2>
              <p className="mt-3 leading-relaxed text-muted">{student.bio}</p>
              <h3 className="mt-8 text-xs font-semibold tracking-[0.14em] uppercase">Skills</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {student.skills.map((s) => (
                  <li key={s} className="rounded-full bg-frost px-3 py-1 text-sm text-ocean">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="rounded-card border border-line bg-white p-8 shadow-soft">
              <h2 className="text-xl font-bold">Current project</h2>
              <p className="mt-3 text-lg font-semibold">{student.project}</p>
              <p className="text-sm text-muted">Role: {student.role}</p>
              {student.projectSlug && (
                <ButtonLink to={`/projects/${student.projectSlug}`} variant="secondary" size="sm" className="mt-5">
                  View project <ArrowNudge />
                </ButtonLink>
              )}
            </Reveal>
            <Reveal delay={0.15} className="rounded-card border border-line bg-white p-8 shadow-soft">
              <h2 className="text-xl font-bold">Highlights</h2>
              <ul className="mt-4 space-y-3">
                {student.highlights.map((h) => (
                  <li key={h} className="flex gap-3">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-aqua" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>
              {student.isDemo && <p className="mt-6 text-xs text-muted">This is a demonstration profile. Real profiles are published only with the student&apos;s consent.</p>}
            </Reveal>
            <Link to="/students" className="inline-block text-sm font-semibold text-ocean hover:underline">
              ← All students
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
