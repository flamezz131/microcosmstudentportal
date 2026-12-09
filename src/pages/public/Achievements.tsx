import { Quote } from "lucide-react";
import { useMemo, useState } from "react";
import { AchievementCard } from "@/components/cards/AchievementCard";
import { achievementIcons } from "@/data/achievementIcons";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { impactStories } from "@/data/achievements";
import { images } from "@/data/images";
import { useAsync } from "@/hooks/useAsync";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn, formatDate } from "@/lib/utils";
import { contentService } from "@/services/content";

export default function Achievements() {
  useDocumentTitle("Achievements");
  const { status, data, retry } = useAsync(contentService.listAchievements, []);
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(data?.map((a) => a.category) ?? [])], [data]);
  const featured = data?.find((a) => a.featured);
  // The featured record's photo is already shown large above the grid, so its card goes without it.
  const list = (data ?? []).filter((a) => category === "All" || a.category === category).map((a) => (a.featured ? { ...a, image: undefined } : a));

  return (
    <>
      <PageHeader
        eyebrow="Impact · Achievements"
        title="Recognizing progress with evidence."
        lead="Launches, research collaborations, leadership and project milestones from the Microcosm team."
        crumbs={[{ label: "Home", to: "/" }, { label: "Impact" }, { label: "Achievements" }]}
        image={images.stage}
      />

      {status === "loading" && <div className="container-page py-20"><CardGridSkeleton /></div>}
      {status === "error" && <div className="container-page py-20"><ErrorState onRetry={retry} /></div>}
      {status === "success" && (
        <>
          <section id="recognition" className="scroll-mt-24 py-20 lg:py-28">
            <div className="container-page">
              {featured && (
                <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
                  <ImageReveal src={images.launchCrowd} alt={featured.imageAlt ?? ""} imgClassName="object-[center_72%]" className="aspect-[16/10] rounded-card shadow-lift" />
                  <Reveal>
                    <Badge tone="dark">Our recognition</Badge>
                    <h2 className="mt-5 text-[clamp(1.8rem,3.2vw,2.6rem)] leading-tight font-bold">{featured.title}</h2>
                    <p className="mt-4 leading-relaxed text-muted">{featured.summary}</p>
                  </Reveal>
                </div>
              )}
              <div className="mt-20">
                <div role="group" aria-label="Filter achievements by category" className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <button key={c} onClick={() => setCategory(c)} aria-pressed={category === c} className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", category === c ? "border-ocean bg-ocean text-white" : "border-line bg-white hover:border-glow")}>
                      {c}
                    </button>
                  ))}
                </div>
                <Stagger key={category} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((a) => (
                    <StaggerItem key={a.id}>
                      <AchievementCard achievement={a} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </div>
            </div>
          </section>

          <section className="bg-white py-20 lg:py-28">
            <div className="container-page">
              <SectionHeading eyebrow="Timeline" title="Milestones along the way." />
              <ol className="relative mt-12 max-w-3xl border-l border-glow pl-8">
                {data.map((a, i) => {
                  const Icon = achievementIcons[a.category];
                  return (
                    <Reveal key={a.id} delay={i * 0.05} className="relative pb-10 last:pb-0">
                      <span className="absolute top-0 -left-[49px] grid size-9 place-items-center rounded-full border border-glow bg-white text-ocean">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <p className="text-xs font-semibold tracking-wider text-aqua uppercase">{formatDate(a.date)}</p>
                      <h3 className="mt-1 text-lg font-bold">{a.title}</h3>
                      <p className="mt-1 text-muted">{a.summary}</p>
                    </Reveal>
                  );
                })}
              </ol>
            </div>
          </section>
        </>
      )}

      <section id="stories" className="scroll-mt-24 py-20 lg:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Impact stories" title="In the team's words." lead="Story text below is demonstration copy until the team supplies its own." align="split" />
          <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
            {impactStories.map((s) => (
              <StaggerItem key={s.title} className="flex flex-col rounded-card bg-navy p-8 text-white">
                <Quote className="size-7 text-glow" aria-hidden />
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-white/75">“{s.quote}”</p>
                <p className="mt-6 text-xs text-white/50">{s.by}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
