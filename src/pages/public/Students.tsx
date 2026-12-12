import { useState } from "react";
import { StudentCard } from "@/components/cards/StudentCard";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { CardGridSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { Input } from "@/components/ui/input";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { contentService } from "@/services/content";

export default function Students() {
  useDocumentTitle("Students");
  const { status, data, retry } = useAsync(contentService.listStudents, []);
  const [query, setQuery] = useState("");
  const filtered = (data ?? []).filter((s) => `${s.name} ${s.department} ${s.role}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <PageHeader
        eyebrow="Amplified Tracks · Students"
        title="Student development, made visible."
        lead="Profiles of students in Amplified Tracks. The profiles below are demonstration data until consented, verified profiles are published."
        crumbs={[{ label: "Home", to: "/" }, { label: "Students" }]}
      />
      <section className="py-16 lg:py-24">
        <div className="container-page">
          <div className="flex justify-end">
            <label className="w-full lg:w-72">
              <span className="sr-only">Search students</span>
              <Input type="search" placeholder="Search by name, department or role…" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={80} />
            </label>
          </div>
          <div className="mt-10">
            {status === "loading" && <CardGridSkeleton count={6} />}
            {status === "error" && <ErrorState onRetry={retry} />}
            {status === "success" &&
              (filtered.length ? (
                <Stagger key={query} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((s) => (
                    <StaggerItem key={s.id}>
                      <StudentCard student={s} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title="No students match" text="Try a different search term." />
              ))}
          </div>
        </div>
      </section>
    </>
  );
}
