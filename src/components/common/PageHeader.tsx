import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SafeImage } from "@/components/common/SafeImage";
import { easeOut } from "@/lib/motion";

export interface Crumb {
  label: string;
  to?: string;
}

/** Dark page header with breadcrumbs, used by every inner public page. The navbar sits transparently on top. */
export function PageHeader({ eyebrow, title, lead, crumbs, image, imagePosition, children }: { eyebrow: string; title: ReactNode; lead?: ReactNode; crumbs: Crumb[]; image?: string; imagePosition?: string; children?: ReactNode }) {
  return (
    <header className="grain relative overflow-hidden bg-navy pt-36 pb-16 text-white sm:pt-40 sm:pb-20">
      {image && (
        <>
          <motion.div className="absolute inset-0 -z-20" initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: easeOut }}>
            <SafeImage src={image} alt="" loading="eager" style={{ objectPosition: imagePosition }} className="size-full object-cover opacity-40" />
          </motion.div>
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,var(--color-navy)_15%,color-mix(in_srgb,var(--color-navy)_84%,transparent)_55%,color-mix(in_srgb,var(--color-navy)_50%,transparent))]" />
        </>
      )}
      <div className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[520px] animate-aurora rounded-full bg-sky/30 blur-[120px]" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 left-[-8rem] -z-10 size-[420px] animate-aurora rounded-full bg-aqua/20 blur-[120px] [animation-delay:-7s]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,rgb(127_227_242/0.5),transparent)]" aria-hidden />
      <div className="container-page">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-white/60">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                {c.to ? (
                  <Link to={c.to} className="transition-colors hover:text-white">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-white/90">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: easeOut, delay: 0.3 }} className="mt-10 max-w-3xl">
          <span className="sr-only">
            {eyebrow}
          </span>
          {/* Mask reveal: the title slides up from behind an invisible edge. */}
          <h1 className="mt-4 overflow-hidden pb-[0.12em] text-[clamp(2.4rem,5.6vw,4.4rem)] leading-[1.02] font-bold">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.95, ease: easeOut, delay: 0.38 }}>
              {title}
            </motion.span>
          </h1>
          {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">{lead}</p>}
          {children && <div className="mt-8">{children}</div>}
        </motion.div>
      </div>
    </header>
  );
}
