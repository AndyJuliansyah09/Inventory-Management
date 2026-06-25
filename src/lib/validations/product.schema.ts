import { z } from "zod/v4"

export const productSchema = z.object({
  sku: z.string().min(1, "Product code is required").max(50),
  name: z.string().min(1, "Product name is required").max(200),
  description: z.string().max(1000).optional().or(z.literal("")),
  category_id: z.string().optional().or(z.literal("")),
  supplier_id: z.string().optional().or(z.literal("")),
  unit: z.string().default("pcs"),
  purchase_price: z.coerce.number().min(0, "Purchase price must be positive"),
  selling_price: z.coerce.number().min(0, "Selling price must be positive"),
  current_stock: z.coerce.number().int().min(0, "Stock must be non-negative").default(0),
  minimum_stock: z.coerce.number().int().min(0, "Minimum stock must be non-negative").default(5),
  maximum_stock: z.coerce.number().int().min(0).optional().or(z.literal("")),
  image_url: z.string().url("Invalid URL").optional().or(z.literal("")),
})

export const productUpdateSchema = productSchema.partial()

export type ProductFormValues = z.infer<typeof productSchema>
