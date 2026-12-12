import { Award } from "lucide-react";
import { AchievementCard } from "@/components/cards/AchievementCard";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { projectPopupPath } from "@/data/projects";
import { useAsync } from "@/hooks/useAsync";
import { contentService } from "@/services/content";

/** Featured achievement (the dashboard launch) plus recognition cards. */
export function AchievementsSection() {
  const { status, data, retry } = useAsync(contentService.listAchievements, []);
  const featured = data?.find((a) => a.featured);
  const rest = data?.filter((a) => !a.featured).slice(0, 4) ?? [];

  return (
    <section aria-labelledby="achievements-title" className="py-24 lg:py-32">
      <div className="container-page">
        <SectionHeading
          eyebrow="Achievements and recognition"
          title={<span id="achievements-title">Work that has been launched, presented and recognized.</span>}
          lead="From a campus-wide dashboard launch to international research collaboration, our milestones are backed by evidence."
          align="split"
          action={
            <ButtonLink to="/achievements" variant="secondary">
              All achievements <ArrowNudge />
            </ButtonLink>
          }
        />

        {status === "loading" && <CardGridSkeleton className="mt-14" count={3} />}
        {status === "error" && (
          <div className="mt-14">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <>
            {featured && (
              <article className="mt-14 grid overflow-hidden rounded-card border border-line bg-white shadow-soft lg:grid-cols-[1.25fr_1fr]">
                <ImageReveal src={images.launchCrowd} alt={featured.imageAlt ?? ""} imgClassName="object-[center_72%]" className="aspect-[16/10] lg:aspect-auto lg:min-h-[26rem]" />
                <Reveal className="flex flex-col justify-center p-8 sm:p-12">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="dark">
                      <Award className="size-3.5" aria-hidden /> Featured
                    </Badge>
                    <Badge tone="outline">{featured.category}</Badge>
                  </div>
                  <h3 className="mt-6 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight font-bold">{featured.title}</h3>
                  <p className="mt-4 leading-relaxed text-muted">{featured.summary}</p>
                  <p className="mt-6 text-sm font-medium text-ink">{featured.people}</p>
                  <ButtonLink to={projectPopupPath("campus-sustainability-dashboard")} variant="link" className="mt-6 self-start">
                    About the dashboard <ArrowNudge />
                  </ButtonLink>
                </Reveal>
              </article>
            )}
            <Stagger className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {rest.map((a) => (
                <StaggerItem key={a.id}>
                  <AchievementCard achievement={a} />
                </StaggerItem>
              ))}
            </Stagger>
          </>
        )}
      </div>
    </section>
  );
}
