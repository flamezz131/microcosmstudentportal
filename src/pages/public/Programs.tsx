import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Stagger, StaggerItem } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { SafeImage } from "@/components/common/SafeImage";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { images } from "@/data/images";
import { programs } from "@/data/programs";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function Programs() {
  useDocumentTitle("Programs");
  return (
    <>
      <PageHeader
        eyebrow="Programs"
        title="Where learning meets responsibility."
        lead="Amplified Tracks develops people; our four program areas give that development real work to do."
        crumbs={[{ label: "Home", to: "/" }, { label: "Programs" }]}
        image={images.solarClose}
      />
      <section className="py-20 lg:py-28">
        <div className="container-page">
          <Link to="/amplified-tracks" className="group grid overflow-hidden rounded-card bg-navy text-white shadow-lift lg:grid-cols-2">
            <ImageReveal src={images.coding} alt="Students coding together (reference photo)" className="aspect-[16/10] lg:aspect-auto lg:min-h-[22rem]" />
            <div className="flex flex-col justify-center p-8 sm:p-12">
              <span className="eyebrow text-glow">Flagship program</span>
              <h2 className="mt-4 text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold">Amplified Tracks</h2>
              <p className="mt-4 leading-relaxed text-white/70">A mentored development journey: pick a domain, learn from experts, own real work and grow into a leader.</p>
              <span className="mt-8 inline-flex items-center gap-2 font-semibold text-glow">
                Discover Amplified Tracks <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </span>
            </div>
          </Link>
          <Stagger className="mt-6 grid gap-6 md:grid-cols-2">
            {programs.map((p) => (
              <StaggerItem key={p.slug}>
                <Link to={`/programs/${p.slug}`} className="group relative block overflow-hidden rounded-card shadow-soft">
                  <SafeImage src={p.image} alt={p.imageAlt} className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-abyss/90 via-abyss/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-7 text-white">
                    <p className="text-xs font-semibold tracking-wider text-glow uppercase">{p.tags.join(" · ")}</p>
                    <h3 className="mt-2 text-2xl font-bold">{p.title}</h3>
                    <p className="mt-1 text-sm text-white/75">{p.short}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-14 text-center">
            <ButtonLink to="/projects" variant="secondary">
              Browse all projects <ArrowNudge />
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
