import { PageHeader } from "@/components/common/PageHeader";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const content = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["Draft notice", "This is a placeholder policy for the prototype. The organization's approved privacy policy will replace it before launch."],
      ["What this prototype stores", "Nothing is sent to a server. The demo sign-in keeps a small session record in your browser (session or local storage) so the demo dashboards work. Signing out removes it."],
      ["Student information", "Student profiles shown on this site are demonstration data. Real profiles will be published only with consent, and students will be able to request corrections."],
      ["AI features", "The future AI assistant will run on privately hosted infrastructure, answer within each user's permissions and label AI-generated content."],
    ],
  },
  terms: {
    title: "Terms of Use",
    sections: [
      ["Draft notice", "These are placeholder terms for the prototype. The organization's approved terms will replace them before launch."],
      ["Prototype status", "This website is a demonstration. Sign-in is simulated and provides no real access to any system."],
      ["Content", "Content marked “Demo” or “Illustrative” is placeholder material and must not be quoted as organizational fact."],
    ],
  },
} as const;

export default function Legal({ kind }: { kind: keyof typeof content }) {
  const c = content[kind];
  useDocumentTitle(c.title);
  return (
    <>
      <PageHeader eyebrow="Legal" title={c.title} crumbs={[{ label: "Home", to: "/" }, { label: c.title }]} />
      <section className="py-16 lg:py-24">
        <div className="container-page max-w-3xl space-y-10">
          {c.sections.map(([h, p]) => (
            <div key={h}>
              <h2 className="text-xl font-bold">{h}</h2>
              <p className="mt-2 leading-relaxed text-muted">{p}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
