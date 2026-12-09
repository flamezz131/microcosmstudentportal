import { Mail, MapPin, Phone } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Reveal } from "@/components/animations/Reveal";
import { PageHeader } from "@/components/common/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { site } from "@/data/site";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { enquiryTypes, type ContactValues } from "@/lib/validation";

export default function Contact() {
  useDocumentTitle("Contact");
  const [params] = useSearchParams();
  const t = params.get("type");
  const defaultType = (enquiryTypes as readonly string[]).includes(t ?? "") ? (t as ContactValues["type"]) : undefined;

  return (
    <>
      <PageHeader eyebrow="Contact" title="Start a meaningful conversation." lead="Questions about programs, projects or partnerships? Send us a message." crumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]} />
      <section className="py-16 lg:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal>
            <h2 className="text-2xl font-bold">Reach us</h2>
            <p className="mt-2 text-muted">Official contact details will be published here once confirmed.</p>
            <ul className="mt-8 space-y-5">
              {[
                [Mail, "General enquiries", site.contact.general],
                [Mail, "Student enquiries", site.contact.students],
                [Mail, "Partnerships", site.contact.partnerships],
                [Phone, "Phone", site.contact.phone],
                [MapPin, "Address", site.contact.address],
              ].map(([Icon, label, value]) => {
                const I = Icon as typeof Mail;
                return (
                  <li key={label as string} className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-frost text-ocean">
                      <I className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="font-semibold">{label as string}</p>
                      <p className="text-sm text-muted">{value as string}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-card border border-line bg-white p-6 shadow-soft sm:p-10">
            <ContactForm key={defaultType ?? "default"} defaultType={defaultType} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
