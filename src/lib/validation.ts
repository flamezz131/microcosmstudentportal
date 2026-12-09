import { z } from "zod";
import { DEMO_MIN_PASSWORD_LENGTH } from "@/services/auth";

/** Form schemas. Server-side validation must repeat these checks; client checks are for UX only. */
export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(254),
  password: z
    .string()
    .min(1, "Password is required")
    .min(DEMO_MIN_PASSWORD_LENGTH, `Password must be at least ${DEMO_MIN_PASSWORD_LENGTH} characters`)
    .max(128, "Password is too long"),
  remember: z.boolean(),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(254),
});
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const enquiryTypes = ["General enquiry", "Student enquiry", "Mentor enquiry", "Partnership enquiry"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address").max(254),
  type: z.enum(enquiryTypes, { message: "Choose an enquiry type" }),
  message: z.string().trim().min(20, "Please write at least 20 characters").max(2000, "Please keep it under 2000 characters"),
  consent: z.literal(true, { message: "Please confirm we may contact you about this enquiry" }),
});
export type ContactValues = z.infer<typeof contactSchema>;
