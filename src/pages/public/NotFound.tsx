import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <section className="grain flex min-h-[80vh] items-center bg-navy pt-24 text-white">
      <div className="container-page text-center">
        <p className="font-display text-[clamp(5rem,14vw,10rem)] leading-none font-bold text-glow/40">404</p>
        <h1 className="mt-4 text-[clamp(1.8rem,4vw,3rem)] font-bold">This page could not be found.</h1>
        <p className="mx-auto mt-3 max-w-md text-white/70">The link may be outdated, or the page may have moved.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/" variant="light">
            Back to home <ArrowNudge />
          </ButtonLink>
          <ButtonLink to="/projects" variant="outline-light">
            Explore projects
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
