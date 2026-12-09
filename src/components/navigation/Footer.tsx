import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";
import { footerNav, site } from "@/data/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-abyss text-white">
      <div className="pointer-events-none absolute -bottom-48 -left-24 -z-10 size-[520px] rounded-full bg-ocean/40 blur-[140px]" aria-hidden />
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-20">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-5 text-sm leading-relaxed text-white/65">
            Connecting people, innovation and technology to create measurable impact across campus sustainability, livestock and livelihood initiatives.
          </p>
          <p className="mt-5 text-sm text-white/80">
            An initiative of <span className="font-semibold text-white">{site.organization}</span> · {site.institution}
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-white/65">
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 text-glow" aria-hidden /> {site.contact.general}
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 text-glow" aria-hidden /> {site.contact.phone}
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-glow" aria-hidden /> {site.contact.address}
            </li>
          </ul>
        </div>
        {footerNav.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-xs font-semibold tracking-[0.16em] text-glow uppercase">{col.title}</h2>
            <ul className="mt-5 space-y-3">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-white/70 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.name} · {site.organization}, {site.institution}
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {site.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="inline-flex items-center gap-1 transition-colors hover:text-white" aria-label={`${s.label} (link to be added)`}>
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
      </div>
    </footer>
  );
}
