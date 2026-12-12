import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { portal } from "@portal/config";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { demoAccount, seededPassword } from "@/data/demoAccounts";
import { env } from "@/lib/env";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { AuthError, usesBackend } from "@/services/auth";

/** Email and password (React Hook Form + Zod). In a demo build it also offers this portal's sample accounts. */
export function LoginForm({ onSubmit }: { onSubmit: (values: LoginValues) => Promise<void> }) {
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
  const samples = usesBackend ? portal.samples : [{ label: "Student", email: demoAccount.email }];
  const fill = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", seededPassword, { shouldValidate: true });
    setFormError(null);
  };

  return (
    <div>
      <form onSubmit={submit} noValidate className="mt-8 space-y-5" aria-label="Sign in">
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="username" placeholder="yourname@kct.ac.in" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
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
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
          <input type="checkbox" className="size-4 rounded border-line accent-ocean" {...register("remember")} /> Remember me
        </label>
        {formError && (
          <p role="alert" className="rounded-control border border-danger/30 bg-danger/8 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <LockKeyhole aria-hidden />}
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      {env.demoMode && (
        <div className="mt-6 rounded-card border border-dashed border-line p-4">
          <p className="text-sm font-semibold">Sample accounts</p>
          <p className="mt-0.5 text-xs text-muted">{usesBackend ? "For trying the portal on this computer." : "Practice mode: nothing is sent to a server."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {samples.map((a) => (
              <Button key={a.email} variant="secondary" size="sm" onClick={() => fill(a.email)}>
                Fill {a.label.toLowerCase()}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
