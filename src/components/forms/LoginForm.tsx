import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, Loader2, LockKeyhole, Wand2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { demoAccounts } from "@/data/demoAccounts";
import { roleCards } from "@/data/roles";
import { env } from "@/lib/env";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { AuthError, usesBackend } from "@/services/auth";
import type { Role } from "@/types";

/** Role-specific sign-in form (React Hook Form + Zod). Calls the SIMULATED auth in this prototype. */
export function LoginForm({
  role,
  onBack,
  onSubmit,
  onForgot,
}: {
  role: Role;
  onBack: () => void;
  onSubmit: (values: LoginValues) => Promise<void>;
  onForgot: () => void;
}) {
  const card = roleCards[role];
  const Icon = card.icon;
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "", remember: false } });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : "Sign-in failed. Please try again.");
    }
  });

  const fillDemo = () => {
    setValue("email", demoAccounts[role].email, { shouldValidate: true });
    setValue("password", ["demo", role, "access"].join("-"), { shouldValidate: true });
    setFormError(null);
  };

  return (
    <div>
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Back to role selection
      </button>

      <div className="mt-6 flex items-center gap-4 rounded-card border border-line bg-white p-4" style={{ ["--accent" as string]: card.accent }}>
        <span className="grid size-11 place-items-center rounded-[12px] bg-[var(--accent)] text-white">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Signing in as</p>
          <p className="font-display text-lg font-bold">{card.title}</p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-6 space-y-5" aria-label={`${card.title} sign in`}>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="username" placeholder="name@organization.edu" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="pr-12"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input type="checkbox" className="size-4 rounded border-line accent-ocean" {...register("remember")} /> Remember me
          </label>
          <button type="button" onClick={onForgot} className="text-sm font-medium text-ocean hover:underline">
            Forgot password?
          </button>
        </div>

        {formError && (
          <p role="alert" className="rounded-[10px] border border-amber/30 bg-amber/8 px-4 py-3 text-sm text-amber">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <LockKeyhole aria-hidden />}
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      {env.demoMode && !usesBackend && (
        <div className="mt-6 rounded-card border border-dashed border-glow bg-frost/60 p-4">
          <p className="text-sm font-semibold text-ink">Demo mode</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Sign-in is simulated: nothing is sent to a server and this is not secure authentication. Use <span className="font-mono text-ink">{demoAccounts[role].email}</span> with any password of 8+ characters.
          </p>
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={fillDemo}>
            <Wand2 aria-hidden /> Fill demo account
          </Button>
        </div>
      )}
    </div>
  );
}
