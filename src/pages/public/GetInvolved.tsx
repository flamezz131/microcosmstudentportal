import { Check } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { useLocation } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { audiences, journeySteps } from "@/data/involvement";
import { openDomains } from "@/data/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { cn } from "@/lib/utils";

const paths = [
  {
    id: "students",
    tab: "Students",
    title: "For students",
    image: images.team,
    alt: "Microcosm students and mentors at Dr. N. Mahalingam Vigyan Bhavan",
    enquiry: "Student enquiry",
    points: ["Attend the recruitment orientation", "Choose one of the open domains", "Get a mentor and a project team", "Plan monthly, deliver weekly, build your portfolio"],
  },
  {
    id: "mentors",
    tab: "Mentors",
    title: "For mentors",
    image: images.launch,
    alt: "The Microcosm team and mentors on stage at the dashboard launch",
    enquiry: "Mentor enquiry",
    points: ["Guide a small team of students", "Review submissions and give structured feedback", "Help plan monthly milestones with student leads", "Share domain expertise in workshops"],
  },
  {
    id: "partners",
    tab: "Partners",
    title: "For organizational partners",
    image: images.fieldResearch,
    alt: "Students doing field research with a tablet",
    enquiry: "Partnership enquiry",
    points: ["Co-design research and field projects", "Host students on real problems", "Share data and expertise responsibly", "Present outcomes together"],
  },
] as const;

type PathId = (typeof paths)[number]["id"];

function fromHash(hash: string): PathId {
  return paths.find((p) => `#${p.id}` === hash)?.id ?? "students";
}

export default function GetInvolved() {
  useDocumentTitle("Get Involved");
  const { hash } = useLocation();
  // The picked tab belongs to the hash it was picked on, so arriving on /get-involved#mentors opens Mentors.
  const [picked, setPicked] = useState<{ hash: string; id: PathId } | null>(null);
  const activeId: PathId = picked && picked.hash === hash ? picked.id : fromHash(hash);
  const active = paths.find((p) => p.id === activeId) ?? paths[0];
  const audience = audiences[paths.findIndex((p) => p.id === activeId)]; // same order: students, mentors, partners
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const pick = (id: PathId) => setPicked({ hash, id });
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = paths[(paths.findIndex((p) => p.id === activeId) + (e.key === "ArrowRight" ? 1 : paths.length - 1)) % paths.length];
    if (!next) return;
    pick(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <>
      <PageHeader
        eyebrow="Get involved"
        title="Find your place in the work."
        lead="Whether you are building skills, sharing expertise or proposing a partnership, there is a clear path to contribution."
        crumbs={[{ label: "Home", to: "/" }, { label: "Get Involved" }]}
        image={images.launchCrowd}
      />

      {/* Pick a path: three text tabs, a photo, and a tinted panel */}
      <section id={active.id} aria-labelledby="paths-title" className="scroll-mt-24 bg-cloud py-16 lg:py-24">
        <div className="container-page">
          <Reveal className="text-center">
            <h2 id="paths-title" className="text-[clamp(1.9rem,3.6vw,2.8rem)] leading-tight font-bold tracking-[-0.01em]">
              Choose how you want to take part
            </h2>
          </Reveal>

          <div role="tablist" aria-label="Ways to get involved" onKeyDown={onKey} className="mx-auto mt-8 flex max-w-xl justify-center gap-2 border-b border-line">
            {paths.map((p) => {
              const on = p.id === activeId;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    refs.current[p.id] = el;
                  }}
                  role="tab"
                  id={`tab-${p.id}`}
                  aria-selected={on}
                  aria-controls={`panel-${p.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => pick(p.id)}
                  className={cn("-mb-px border-b-2 px-5 py-3 text-base font-semibold transition-colors", on ? "border-ocean-dark text-ink" : "border-transparent text-muted hover:text-ink")}
                >
                  {p.tab}
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id={`panel-${active.id}`} aria-labelledby={`tab-${active.id}`} className="mx-auto mt-10 grid max-w-6xl overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-[1.05fr_1fr]">
            <div className="relative min-h-[18rem] bg-navy lg:min-h-[28rem]">
              <SafeImage key={active.id} src={active.image} alt={active.alt} className="absolute inset-0 size-full object-cover" />
            </div>
            <div className="flex flex-col justify-center bg-frost p-7 md:p-10">
              <h3 className="text-2xl font-semibold text-ink md:text-3xl">{active.title}</h3>
              {audience && <p className="mt-3 leading-relaxed text-muted">{audience.text}</p>}
              <p className="mt-6 text-sm font-semibold text-ink">What you will do</p>
              <ul className="mt-3 space-y-2.5">
                {active.points.map((pt) => (
                  <li key={pt} className="flex gap-3 text-ink">
                    <Check className="mt-1 size-4 shrink-0 text-ocean" aria-hidden />
                    {pt}
                  </li>
                ))}
              </ul>
              <ButtonLink to={`/contact?type=${encodeURIComponent(active.enquiry)}`} className="mt-8 self-start">
                {audience?.cta ?? "Get in touch"} <ArrowNudge />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {/* The path itself, in order */}
      <section aria-labelledby="journey-title" className="py-16 lg:py-24">
        <div className="container-page">
          <h2 id="journey-title" className="text-[clamp(1.7rem,3vw,2.4rem)] leading-tight font-bold">
            What happens after you join
          </h2>
          <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {journeySteps.map((s, i) => (
              <li key={s} className="border-t-2 border-line pt-4 first:border-ocean lg:[&:nth-child(-n+4)]:border-ocean">
                <p className="text-xs font-medium text-muted tabular-nums">Step {i + 1}</p>
                <p className="mt-1 text-lg font-semibold text-ink">{s}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="domains-title" className="bg-cloud py-16 lg:py-20">
        <div className="container-page">
          <h2 id="domains-title" className="text-[clamp(1.7rem,3vw,2.4rem)] leading-tight font-bold">
            Open domains
          </h2>
          <p className="mt-2 text-muted">Pick the one you want to grow in.</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {openDomains.map((d) => (
              <li key={d} className="rounded-md border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-abyss py-14 text-white">
        <div className="container-page flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold md:text-3xl">Not sure where you fit?</h2>
            <p className="mt-1.5 text-white/70">Tell us what you are interested in and the team will point you the right way.</p>
          </div>
          <ButtonLink to="/contact" variant="light">
            Contact the team <ArrowNudge />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
