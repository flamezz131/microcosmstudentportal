import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { SafeImage } from "@/components/common/SafeImage";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { cn } from "@/lib/utils";
import { contentService } from "@/services/content";
import type { Project } from "@/types";

const statusDot: Record<Project["status"], string> = {
  Active: "bg-emerald-400",
  Pilot: "bg-sky-400",
  Planning: "bg-amber-400",
  Completed: "bg-blue-400",
};

/**
 * Major projects on one screen: tall photo panels side by side. Point the mouse at a panel
 * (or tab to it) and it widens to pop up the summary, partner and link right there.
 * On phones the panels stack and always show their summary.
 */
export function FeaturedProjects() {
  const { status, data, retry } = useAsync(contentService.listProjects, []);
  const featured = data?.slice(0, 4) ?? [];
  return (
    <section aria-labelledby="projects-title" className="bg-white py-14 lg:flex lg:h-[100svh] lg:min-h-[40rem] lg:flex-col lg:py-10">
      <div className="container-page flex w-full flex-1 flex-col lg:min-h-0">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="sr-only">
              Major projects
            </span>
            <h2 id="projects-title" className="text-[clamp(1.7rem,3.2vw,2.6rem)] leading-[1.05] font-bold text-ink">
              15+ real-world projects. Boots on the ground, partners by our side.
            </h2>
          </div>
          <ButtonLink to="/projects" variant="secondary">
            Explore all projects <ArrowNudge />
          </ButtonLink>
        </Reveal>

        {status === "loading" && <CardGridSkeleton className="mt-8" />}
        {status === "error" && (
          <div className="mt-8">
            <ErrorState onRetry={retry} />
          </div>
        )}
        {status === "success" && (
          <ul className="mt-8 flex flex-1 flex-col gap-3 lg:min-h-0 lg:flex-row">
            {featured.map((p) => (
              <li key={p.slug} className="group min-w-0 overflow-hidden rounded-xl transition-[flex-grow] duration-700 ease-[var(--ease-out-expo)] max-lg:min-h-[19rem] lg:flex-[1_1_0%] lg:hover:flex-[2.6_1_0%] lg:focus-within:flex-[2.6_1_0%]">
                <Link to={`/projects/${p.slug}`} className="relative block size-full min-h-[19rem] ring-1 ring-inset ring-white/0 transition-shadow duration-500 group-hover:ring-white/30 focus-visible:outline-offset-[-4px]">
                  <SafeImage src={p.image} alt={p.imageAlt} style={{ objectPosition: p.imagePosition }} className="absolute inset-0 size-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-abyss/95 via-navy/35 to-abyss/20 transition-colors duration-500" aria-hidden />

                  {/* Top row: number and status */}
                  <span className="absolute inset-x-0 top-0 flex items-start justify-between p-5 lg:p-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-abyss/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                      <span className={cn("size-1.5 rounded-full", statusDot[p.status])} aria-hidden />
                      {p.status}
                    </span>
                  </span>

                  {/* Bottom: title always, details pop up on hover or focus (always shown on phones) */}
                  <span className="absolute inset-x-0 bottom-0 flex flex-col p-5 text-white lg:p-6">
                    <span className="text-[0.7rem] font-semibold tracking-[0.16em] text-glow uppercase">{p.category}</span>
                    <span className="mt-2 block text-xl leading-tight font-bold lg:text-[1.65rem]">{p.title}</span>
                    <span className="grid grid-rows-[1fr] opacity-100 transition-all duration-500 lg:grid-rows-[0fr] lg:opacity-0 lg:group-focus-within:grid-rows-[1fr] lg:group-focus-within:opacity-100 lg:group-hover:grid-rows-[1fr] lg:group-hover:opacity-100">
                      <span className="overflow-hidden">
                        <span className="mt-4 block border-t border-white/20 pt-4 text-sm leading-relaxed text-white/85">{p.summary}</span>
                        {p.partner && (
                          <span className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs text-white/90 backdrop-blur-sm">
                            <span className="size-1.5 shrink-0 rounded-full bg-glow" aria-hidden />
                            <span className="truncate">With {p.partner}</span>
                          </span>
                        )}
                        <span className="mt-4 flex">
                          <span className="inline-flex items-center gap-2 rounded-full bg-white py-2 pr-2 pl-5 text-sm font-semibold text-ink transition-colors group-hover:bg-glow">
                            Explore project
                            <span className="grid size-7 place-items-center rounded-full bg-ink text-white">
                              <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                          </span>
                        </span>
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
