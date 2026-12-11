import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/Reveal";
import { Logo } from "@/components/common/Logo";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { footerNav, site } from "@/data/site";
import { easeOut, inView } from "@/lib/motion";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-abyss text-white">
      {/* Closing line with two actions */}
      <div className="border-b border-white/10">
        <Stagger
          className="container-page flex flex-col gap-8 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20"
          gap={0.18}
        >
          <StaggerItem from="left" className="max-w-3xl tracking-[-0.01em]">
            <span className="block text-[clamp(1.2rem,2.2vw,1.9rem)] leading-tight font-light text-glow">
              Students, mentors and partners,
            </span>
            <span className="mt-1.5 block text-[clamp(2rem,4.6vw,3.8rem)] leading-[1.05] font-semibold">
              building for communities.
            </span>
          </StaggerItem>
          <StaggerItem from="right" className="flex flex-wrap gap-3">
            <ButtonLink to="/get-involved" variant="light" size="lg">
              Get Involved <ArrowNudge />
            </ButtonLink>
            <ButtonLink to="/contact" variant="outline-light" size="lg">
              Contact the team
            </ButtonLink>
          </StaggerItem>
        </Stagger>
      </div>

      <Stagger
        className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-16"
        gap={0.12}
      >
        <StaggerItem className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-sm leading-relaxed text-white/65">
            Connecting people, innovation and technology to create measurable
            impact across campus sustainability, livestock and livelihood
            initiatives.
          </p>
          <p className="mt-5 text-sm text-white/80">
            An initiative of{" "}
            <span className="font-semibold text-white">
              {site.organization}
            </span>{" "}
            · {site.institution}
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-white/65">
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 text-glow" aria-hidden />
              <Link
                to="/contact"
                className="transition-colors hover:text-white"
              >
                Write to us through the contact form
              </Link>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-glow"
                aria-hidden
              />{" "}
              {site.contact.address}
            </li>
          </ul>
        </StaggerItem>
        {footerNav.map((col) => (
          <StaggerItem key={col.title}>
            <nav aria-label={col.title}>
              <h2 className="border-b border-white/15 pb-3 text-sm font-semibold text-glow">
                {col.title}
              </h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </StaggerItem>
        ))}
      </Stagger>

      {/* Large wordmark, cropped at the bottom edge */}
      <motion.div
        initial={{ opacity: 0, y: "30%" }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={inView}
        transition={{ duration: 1.2, ease: easeOut }}
        aria-hidden
        className="pointer-events-none -mb-[0.16em] select-none overflow-hidden px-4 text-center font-display text-[clamp(3.5rem,16.5vw,17rem)] leading-[0.9] font-semibold tracking-[-0.03em] text-white/[0.07]"
      >
        Microcosm
      </motion.div>

      <Reveal className="relative border-t border-white/10 bg-abyss">
        <div className="container-page flex flex-col gap-4 py-6 text-xs text-white/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name} · {site.organization}, {site.institution}
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {site.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                  aria-label={`${s.label} (link to be added)`}
                >
                  {s.label} <ArrowUpRight className="size-3" aria-hidden />
                </a>
              </li>
            ))}
            <li>
              <Link to="/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="hover:text-white">
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </Reveal>
    </footer>
  );
}
