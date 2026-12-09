import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/context/ToastContext";
import { sanitizeText } from "@/lib/utils";
import { contactSchema, enquiryTypes, type ContactValues } from "@/lib/validation";

/**
 * Contact form with client-side validation. There is no backend endpoint yet,
 * so submission is simulated: nothing is sent or stored.
 */
export function ContactForm({ defaultType }: { defaultType?: ContactValues["type"] }) {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", type: defaultType ?? "General enquiry", message: "", consent: false as unknown as true },
  });

  const onSubmit = handleSubmit(async (values) => {
    const clean = { ...values, name: sanitizeText(values.name), message: values.message.trim() };
    await new Promise((r) => setTimeout(r, 700));
    toast({ title: "Thank you, " + clean.name.split(" ")[0], description: "Demo mode: your enquiry was validated but not sent. A backend endpoint will deliver it in production." });
    reset();
  });

  const describe = (k: keyof ContactValues) => (errors[k] ? `${k}-error` : undefined);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="name" label="Name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={describe("name")} {...register("name")} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={describe("email")} {...register("email")} />
        </Field>
      </div>
      <Field id="type" label="Enquiry type" error={errors.type?.message}>
        <Select id="type" aria-invalid={!!errors.type} {...register("type")}>
          {enquiryTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field id="message" label="Message" error={errors.message?.message}>
        <Textarea id="message" rows={6} maxLength={2000} aria-invalid={!!errors.message} aria-describedby={describe("message")} {...register("message")} />
      </Field>
      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted">
          <input type="checkbox" className="mt-0.5 size-4 accent-ocean" aria-invalid={!!errors.consent} {...register("consent")} />
          I agree to be contacted about this enquiry.
        </label>
        {errors.consent && (
          <p id="consent-error" role="alert" className="mt-1.5 text-[0.8rem] font-medium text-amber">
            {errors.consent.message}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
        {isSubmitting ? "Sending…" : "Send enquiry"}
      </Button>
    </form>
  );
}
