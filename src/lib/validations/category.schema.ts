import { z } from "zod/v4"

export const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100),
  slug: z.string().min(1, "Slug is required").max(100),
  description: z.string().max(500).optional().or(z.literal("")),
  color: z.string().default("#6366f1"),
})

export const categoryUpdateSchema = categorySchema.partial()

export type CategoryFormValues = z.infer<typeof categorySchema>
