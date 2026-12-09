import { useMemo, useState } from "react";
import { StudentCard } from "@/components/cards/StudentCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { Input } from "@/components/ui/input";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";
import { contentService } from "@/services/content";

export default function Students() {
  useDocumentTitle("Students");
  const { status, data, retry } = useAsync(contentService.listStudents, []);
  const [track, setTrack] = useState("All");
  const [query, setQuery] = useState("");
  const tracks = useMemo(() => ["All", ...new Set(data?.map((s) => s.track) ?? [])], [data]);
  const filtered = (data ?? []).filter((s) => (track === "All" || s.track === track) && `${s.name} ${s.project} ${s.department}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <PageHeader
        eyebrow="Amplified Tracks · Students"
        title="Student development, made visible."
        lead="Profiles of students in Amplified Tracks. The profiles below are demonstration data until consented, verified profiles are published."
        crumbs={[{ label: "Home", to: "/" }, { label: "Amplified Tracks", to: "/amplified-tracks" }, { label: "Students" }]}
      />
      <section className="py-16 lg:py-24">
        <div className="container-page">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="group" aria-label="Filter by track" className="flex flex-wrap gap-2">
              {tracks.map((t) => (
                <button key={t} onClick={() => setTrack(t)} aria-pressed={track === t} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", track === t ? "border-ocean bg-ocean text-white" : "border-line bg-white text-ink hover:border-glow")}>
                  {t}
                </button>
              ))}
            </div>
            <label className="w-full lg:w-72">
              <span className="sr-only">Search students</span>
              <Input type="search" placeholder="Search by name, project…" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} />
            </label>
          </div>
          <div className="mt-10">
            {status === "loading" && <CardGridSkeleton count={6} />}
            {status === "error" && <ErrorState onRetry={retry} />}
            {status === "success" &&
              (filtered.length ? (
                <Stagger key={track + query} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((s) => (
                    <StaggerItem key={s.id}>
                      <StudentCard student={s} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title="No students match" text="Try a different track or search term." />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
