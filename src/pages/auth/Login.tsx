import { motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { portal } from "@portal/config";
import { Logo } from "@/components/common/Logo";
import { SafeImage } from "@/components/common/SafeImage";
import { LoginForm } from "@/components/forms/LoginForm";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { images } from "@/data/images";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { easeOut } from "@/lib/motion";

/** /login for this portal. It says nothing about the other portals. */
export default function Login() {
  const { title, intro, points, register } = portal.login;
  useDocumentTitle(title);
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-abyss text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-12">
        <SafeImage src={images.laptopsTeam} alt="" loading="eager" className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-abyss)_50%,transparent),color-mix(in_srgb,var(--color-abyss)_94%,transparent)_72%)]" />
        <Logo tone="light" />
        <div>
          <h2 className="max-w-md text-[2.6rem] leading-[1.05] font-bold">{intro}</h2>
          <ul className="mt-6 space-y-2.5">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-white/80">
                <Check className="size-4 text-glow" aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main id="main" className="flex flex-col bg-cloud px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <Logo />
          </span>
          {portal.id === "student" && (
            <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
              <ArrowLeft className="size-4" aria-hidden /> Return to website
            </Link>
          )}
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: easeOut }} className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-[clamp(1.9rem,4vw,2.6rem)] leading-tight font-bold">{title}</h1>
          <p className="mt-2 text-muted">Sign in with your official college email.</p>
          <LoginForm
            onSubmit={async (values) => {
              const session = await signIn(values);
              toast({ title: `Welcome, ${session.name}` });
              navigate(portal.home, { replace: true });
            }}
          />
          {register && (
            <p className="mt-6 text-sm text-muted">
              New here?{" "}
              <Link to="/register" className="font-semibold text-ocean hover:underline">
                Create a student account
              </Link>
            </p>
          )}
        </motion.div>
      </main>
    </div>
  );
}
