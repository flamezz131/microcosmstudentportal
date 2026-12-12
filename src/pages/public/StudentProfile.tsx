import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { Avatar } from "@/components/common/Avatar";
import { ErrorState } from "@/components/common/States";
import { DemoBadge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import NotFound from "@/pages/public/NotFound";
import { PageFallback } from "@/components/common/PageFallback";
import { contentService } from "@/services/content";

export default function StudentProfile() {
  const { id = "" } = useParams();
  const { status, data: student, retry } = useAsync(() => contentService.getStudent(id), [id]);
  const { data: everyone } = useAsync(contentService.listStudents, []);
  useDocumentTitle(student?.name ?? "Student profile");

  if (status === "loading") return <div className="min-h-screen bg-navy pt-40"><PageFallback /></div>;
  if (status === "error") return <div className="container-page pt-40 pb-20"><ErrorState onRetry={retry} /></div>;
  if (!student) return <NotFound />;

  const others = (everyone ?? []).filter((s) => s.id !== student.id).slice(0, 3);
  const facts: [string, string][] = [
    ["Track", student.track],
    ["Department", student.department],
    ["Year", student.year],
    ["Role", student.role],
  ];

  return (
    <>
      {/* Header: plain dark band with the person's name up front */}
      <header className="bg-abyss pt-32 pb-12 text-white sm:pt-36 sm:pb-14">
        <div className="container-page">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
              <li>
                <Link to="/" className="transition-colors hover:text-white">Home</Link>
              </li>
              <ChevronRight className="size-3.5" aria-hidden />
              <li>
                <Link to="/students" className="transition-colors hover:text-white">Students</Link>
              </li>
              <ChevronRight className="size-3.5" aria-hidden />
              <li aria-current="page" className="text-white/90">{student.name}</li>
            </ol>
          </nav>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar initials={student.initials} hue={student.hue} size="xl" className="size-28 shrink-0 text-4xl sm:size-32 sm:text-5xl" />
            <div>
              <h1 className="text-[clamp(2rem,4vw,3rem)] leading-tight font-semibold">{student.name}</h1>
              <p className="mt-2 text-lg text-glow">{student.role}</p>
              <p className="mt-1 text-white/70">
                {student.department} · {student.year}
              </p>
              {student.isDemo && (
                <div className="mt-3">
                  <DemoBadge light />
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="bg-cloud py-14 lg:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_21rem]">
          <div className="space-y-6">
            <Reveal className="rounded-xl border border-line bg-white p-7 md:p-9">
              <h2 className="text-xl font-semibold">About</h2>
              <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{student.bio}</p>
              <h3 className="mt-7 text-sm font-semibold">Skills</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {student.skills.map((s) => (
                  <li key={s} className="rounded-md border border-line bg-frost px-3 py-1.5 text-sm font-medium text-ink">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.08} className="flex flex-col gap-5 rounded-xl bg-abyss p-7 text-white md:flex-row md:items-center md:justify-between md:p-9">
              <div>
                <p className="text-sm font-medium text-glow">Current project</p>
                <p className="mt-1.5 text-xl font-semibold">{student.project}</p>
                <p className="mt-1 text-sm text-white/70">Role: {student.role}</p>
              </div>
              {student.projectSlug && (
                <ButtonLink to={`/projects/${student.projectSlug}`} variant="light" size="sm" className="shrink-0 self-start md:self-auto">
                  View project <ArrowNudge />
                </ButtonLink>
              )}
            </Reveal>

            <Reveal delay={0.12} className="rounded-xl border border-line bg-white p-7 md:p-9">
              <h2 className="text-xl font-semibold">Highlights</h2>
              <ul className="mt-4 divide-y divide-line">
                {student.highlights.map((h) => (
                  <li key={h} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <Check className="mt-0.5 size-4 shrink-0 text-ocean" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              {student.isDemo && <p className="mt-6 text-xs text-muted">This is a demonstration profile. Real profiles are published only with the student&apos;s consent.</p>}
            </Reveal>
          </div>

          <Reveal className="h-fit rounded-xl border border-line bg-white p-6 lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold">Profile details</h2>
            <dl className="mt-4 divide-y divide-line text-sm">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3 first:pt-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <Link to="/students" className="mt-4 inline-block text-sm font-semibold text-ocean hover:underline">
              ← All students
            </Link>
          </Reveal>
        </div>

        {others.length > 0 && (
          <div className="container-page mt-14">
            <h2 className="text-xl font-semibold">More from the team</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {others.map((s) => (
                <li key={s.id}>
                  <Link to={`/students/${s.id}`} className="group flex items-center gap-4 rounded-xl border border-line bg-white p-4 transition-transform duration-300 hover:-translate-y-0.5">
                    <Avatar initials={s.initials} hue={s.hue} size="md" />
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{s.name}</span>
                      <span className="block truncate text-sm text-muted">{s.role}</span>
                    </span>
                    <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted transition-colors group-hover:text-ocean" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
