import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { RoleSelection } from "@/components/auth/RoleSelection";
import { Logo } from "@/components/common/Logo";
import { Modal } from "@/components/common/Modal";
import { SafeImage } from "@/components/common/SafeImage";
import { LoginForm } from "@/components/forms/LoginForm";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { images } from "@/data/images";
import { roleCards } from "@/data/roles";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { easeOut } from "@/lib/motion";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/validation";
import { dashboardPath, usesBackend } from "@/services/auth";
import type { Role } from "@/types";

function isRole(v: string | null): v is Role {
  return v === "student" || v === "mentor" || v === "admin";
}

/** /login: role selection, then a role-specific sign-in form. The chosen role lives in ?role= so Back works. */
export default function Login() {
  useDocumentTitle("Login");
  const [params, setParams] = useSearchParams();
  const roleParam = params.get("role");
  const role = isRole(roleParam) ? roleParam : null;
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [forgotOpen, setForgotOpen] = useState(false);
  const visual = role ? roleCards[role] : null;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Visual side */}
      <aside className="grain relative hidden overflow-hidden bg-abyss text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-12">
        <motion.div initial={{ scale: 1.1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: easeOut }} className="absolute inset-0 -z-20">
          <SafeImage src={images.laptopsTeam} alt="" loading="eager" className="size-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-abyss)_50%,transparent),color-mix(in_srgb,var(--color-abyss)_94%,transparent)_72%)]" />
        <Link to="/" aria-label="Back to the public website">
          <Logo tone="light" />
        </Link>
        <AnimatePresence mode="wait">
          <motion.div key={role ?? "none"} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: easeOut }}>
            <p className="eyebrow text-glow">{visual ? `${visual.title} workspace` : "One connected workspace"}</p>
            <h2 className="mt-4 max-w-md text-[2.6rem] leading-[1.05] font-bold">{visual ? visual.description : "Purposeful work, in one place."}</h2>
            {visual && (
              <ul className="mt-6 space-y-2.5">
                {visual.points.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-white/80">
                    <Check className="size-4 text-glow" aria-hidden /> {p}
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </aside>

      {/* Form side */}
      <main id="main" className="flex flex-col bg-cloud px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden" aria-label="Back to the public website">
            <Logo />
          </Link>
          <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> Return to website
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: easeOut }}>
            <h1 className="text-[clamp(1.9rem,4vw,2.6rem)] leading-tight font-bold">Welcome to Sustainability Intelligence.</h1>
            <p className="mt-3 text-muted">Your workspace for collaboration, progress and sustainable impact.</p>
          </motion.div>
          <div className="mt-8">
            <AnimatePresence mode="wait">
              {role ? (
                <motion.div key={role} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: easeOut }}>
                  <LoginForm
                    role={role}
                    onBack={() => setParams({})}
                    onForgot={() => setForgotOpen(true)}
                    onSubmit={async (values) => {
                      const session = await signIn({ role, email: values.email, password: values.password, remember: values.remember });
                      toast({ title: `Welcome, ${session.name}`, description: session.simulated ? "Signed in to the demo workspace." : "You are signed in." });
                      navigate(dashboardPath[session.role], { replace: true });
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div key="roles" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.35, ease: easeOut }}>
                  <p className="mb-4 text-sm font-medium text-ink">Choose how you want to sign in</p>
                  <RoleSelection onSelect={(r) => setParams({ role: r })} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="text-center text-xs text-muted">{usesBackend ? "Your sign-in is checked by the portal server." : "Prototype · simulated sign-in only · no credentials are transmitted"}</p>
      </main>
      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} />
    </div>
  );
}

function ForgotPasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  const close = () => {
    reset();
    onClose();
  };
  return (
    <Modal open={open} onClose={close} title="Reset your password" description="Password reset will be handled by the organization's identity service. In this prototype no email is sent.">
      <form
        noValidate
        onSubmit={handleSubmit(async () => {
          await new Promise((r) => setTimeout(r, 500));
          toast({ title: "Request recorded (demo)", description: "In production, a reset link would be emailed if the account exists.", tone: "info" });
          close();
        })}
        className="space-y-5"
      >
        <Field id="reset-email" label="Email" error={errors.email?.message}>
          <Input id="reset-email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Send reset link
          </Button>
        </div>
      </form>
    </Modal>
  );
}
