import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { SplitText } from "@/components/animations/SplitText";
import { SafeImage } from "@/components/common/SafeImage";
import { CardGridSkeleton, ErrorState } from "@/components/common/States";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useAsync } from "@/hooks/useAsync";
import { inView, stagger } from "@/lib/motion";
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
 * (or tab to it) and it widens and a white and green card pops up inside the picture with the project information.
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
              <SplitText text="15+ real-world projects. Boots on the ground, partners by our side." />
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
          <motion.ul initial="hidden" whileInView="show" viewport={inView} variants={stagger(0.14)} className="mt-8 flex flex-1 flex-col gap-3 lg:min-h-0 lg:flex-row">
            {featured.map((p) => (
              <motion.li key={p.slug} variants={{ hidden: { opacity: 0, y: 70, clipPath: "inset(12% 0% 0% 0%)" }, show: { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } } }} className="group relative min-w-0 overflow-hidden rounded-xl transition-[flex-grow] duration-700 ease-[var(--ease-out-expo)] max-lg:min-h-[26rem] lg:flex-[1_1_0%] lg:hover:flex-[2.6_1_0%] lg:focus-within:flex-[2.6_1_0%]">
                <Link to={`/projects/${p.slug}`} className="relative block size-full overflow-hidden rounded-xl min-h-[26rem] lg:min-h-0 ring-1 ring-inset ring-white/0 transition-shadow duration-500 group-hover:ring-white/30 focus-visible:outline-offset-[-4px]">
                  <SafeImage src={p.image} alt={p.imageAlt} style={{ objectPosition: p.imagePosition }} className="absolute inset-0 size-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-abyss/95 via-navy/35 to-abyss/20 transition-colors duration-500" aria-hidden />
                  <span className="absolute inset-0 bg-abyss/0 transition-colors duration-500 lg:group-hover:bg-abyss/40 lg:group-focus-within:bg-abyss/40" aria-hidden />

                  {/* Top row: number and status */}
                  <span className="absolute inset-x-0 top-0 flex items-start justify-between p-5 lg:p-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-abyss/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                      <span className={cn("size-1.5 rounded-full", statusDot[p.status])} aria-hidden />
                      {p.status}
                    </span>
                  </span>

                  {/* Bottom: title on the photo; on hover or focus it swaps for a solid white and green info card */}
                  <span className="absolute inset-x-0 bottom-0 flex flex-col p-5 text-white transition-opacity duration-300 max-lg:hidden lg:p-6 lg:group-focus-within:opacity-0 lg:group-hover:opacity-0">
                    <span className="text-[0.7rem] font-semibold tracking-[0.16em] text-glow uppercase">{p.category}</span>
                    <span className="mt-2 block text-xl leading-tight font-bold lg:text-[1.65rem]">{p.title}</span>
                  </span>

                  <span className="absolute inset-x-5 bottom-5 overflow-hidden rounded-xl border border-[#e3d9c0] bg-[#f6efdc]/95 text-abyss backdrop-blur-md shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)] transition-all duration-500 ease-[var(--ease-out-expo)] lg:pointer-events-none lg:translate-y-6 lg:scale-95 lg:opacity-0 lg:group-focus-within:pointer-events-auto lg:group-focus-within:translate-y-0 lg:group-focus-within:scale-100 lg:group-focus-within:delay-[450ms] lg:group-focus-within:opacity-100 lg:group-hover:pointer-events-auto lg:group-hover:translate-y-0 lg:group-hover:scale-100 lg:group-hover:delay-[450ms] lg:group-hover:opacity-100">
                    <span className="flex items-center justify-between gap-3 bg-[#4a7a5d] px-4 py-2 text-[0.65rem] font-semibold tracking-[0.16em] text-white uppercase">
                      <span>{p.category}</span>
                      <span className="inline-flex items-center gap-1.5 tracking-normal normal-case">
                        <span className={cn("size-1.5 rounded-full", statusDot[p.status])} aria-hidden />
                        {p.status}
                      </span>
                    </span>
                    <span className="block p-4">
                      <span className="block text-lg leading-tight font-bold text-abyss">{p.title}</span>
                      <span className="mt-2 block text-[0.8rem] leading-snug text-abyss/80">{p.summary}</span>
                      {p.objectives.length > 0 && (
                        <span className="mt-3 block">
                          <span className="block text-[0.65rem] font-semibold tracking-[0.14em] text-[#3f6b50] uppercase">What it aims to do</span>
                          {p.objectives.slice(0, 3).map((o) => (
                            <span key={o} className="mt-1.5 flex items-start gap-2 text-[0.78rem] leading-snug text-abyss/80">
                              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#4a7a5d]" aria-hidden />
                              <span>{o}</span>
                            </span>
                          ))}
                        </span>
                      )}
                      {p.methods.length > 0 && (
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {p.methods.slice(0, 3).map((m) => (
                            <span key={m} className="rounded-full bg-[#4a7a5d]/15 px-2.5 py-1 text-[0.68rem] font-medium text-abyss">{m}</span>
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-3 bg-[#4a7a5d] px-4 py-2.5 text-white">
                      <span className="flex min-w-0 items-center gap-2 text-[0.7rem]">
                        {p.partner && (
                          <>
                            <span className="size-1.5 shrink-0 rounded-full bg-glow" aria-hidden />
                            <span className="truncate">With {p.partner}</span>
                          </>
                        )}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#f6efdc] py-1 pr-1 pl-3 text-xs font-semibold text-[#3f6b50]">
                        Explore
                        <span className="grid size-5 place-items-center rounded-full bg-[#4a7a5d] text-white">
                          <ArrowUpRight className="size-3.5" aria-hidden />
                        </span>
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
