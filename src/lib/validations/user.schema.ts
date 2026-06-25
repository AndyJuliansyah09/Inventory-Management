import { z } from "zod/v4"

export const userSchema = z.object({
  full_name: z.string().min(1, "Full name is required").max(200),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal("")),
  role: z.enum(["owner", "staff"]).default("staff"),
  is_active: z.boolean().default(true),
})

export const userUpdateSchema = userSchema.partial().extend({
  id: z.string(),
})

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export type UserFormValues = z.infer<typeof userSchema>
export type LoginFormValues = z.infer<typeof loginSchema>
