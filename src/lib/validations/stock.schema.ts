import { z } from "zod/v4"

export const incomingStockSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  supplier_id: z.string().optional().or(z.literal("")),
  quantity: z.coerce.number().int().positive("Quantity must be greater than 0"),
  price_per_unit: z.coerce.number().min(0, "Price must be positive"),
  reference_no: z.string().max(100).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  transaction_date: z.string().default(new Date().toISOString()),
})

export const outgoingStockSchema = z.object({
  product_id: z.string().min(1, "Product is required"),
  quantity: z.coerce.number().int().positive("Quantity must be greater than 0"),
  price_per_unit: z.coerce.number().min(0, "Price must be positive"),
  reference_no: z.string().max(100).optional().or(z.literal("")),
  notes: z.string().max(500).optional().or(z.literal("")),
  transaction_date: z.string().default(new Date().toISOString()),
})

export type IncomingStockFormValues = z.infer<typeof incomingStockSchema>
export type OutgoingStockFormValues = z.infer<typeof outgoingStockSchema>
