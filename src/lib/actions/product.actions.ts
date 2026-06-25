"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { productSchema } from "@/lib/validations/product.schema"
import { logActivity } from "./activity-log.actions"

// Fields that are audited when a product is updated
const AUDITED_FIELDS = [
  "sku",
  "name",
  "description",
  "unit",
  "purchase_price",
  "selling_price",
  "minimum_stock",
  "maximum_stock",
] as const

type AuditedField = (typeof AUDITED_FIELDS)[number]

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Parse the raw FormData fields shared by create and update operations.
 * Returns a typed object ready for Zod validation.
 */
function parseProductFormData(raw: Record<string, FormDataEntryValue>) {
  return {
    sku: raw.sku as string,
    name: raw.name as string,
    description: (raw.description as string) || null,
    category_id:
      raw.category_id && raw.category_id !== "none"
        ? (raw.category_id as string)
        : null,
    supplier_id:
      raw.supplier_id && raw.supplier_id !== "none"
        ? (raw.supplier_id as string)
        : null,
    unit: (raw.unit as string) || "pcs",
    purchase_price: Number(raw.purchase_price) || 0,
    selling_price: Number(raw.selling_price) || 0,
    minimum_stock: Number(raw.minimum_stock) || 5,
    maximum_stock: raw.maximum_stock ? Number(raw.maximum_stock) : null,
    image_url: (raw.image_url as string) || null,
  }
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export async function createProduct(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData.entries())
  const data = {
    ...parseProductFormData(raw),
    current_stock: Number(raw.current_stock) || 0,
    created_by: user.id,
  }

  const parsed = productSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: product, error } = await supabase
    .from("products")
    .insert(parsed.data)
    .select()
    .single()

  if (error) return { error: error.message }

  await logActivity({
    action: "create",
    entity_type: "product",
    entity_id: product.id,
    entity_name: product.name,
    new_values: {
      sku: product.sku,
      name: product.name,
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
      current_stock: product.current_stock,
      minimum_stock: product.minimum_stock,
    },
  })

  revalidatePath("/products")
  return { data: product }
}

export async function updateProduct(id: string, formData: FormData) {
  const supabase = await createClient()

  // Fetch old values for the audit diff
  const { data: oldProduct } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single()

  const raw = Object.fromEntries(formData.entries())
  const data = parseProductFormData(raw)

  const parsed = productSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: product, error } = await supabase
    .from("products")
    .update(parsed.data)
    .eq("id", id)
    .select()
    .single()

  if (error) return { error: error.message }

  // Build a diff of only the fields that actually changed
  if (oldProduct) {
    const oldVals: Partial<Record<AuditedField, unknown>> = {}
    const newVals: Partial<Record<AuditedField, unknown>> = {}

    for (const field of AUDITED_FIELDS) {
      const newValue = parsed.data[field as keyof typeof parsed.data]
      if (oldProduct[field] !== newValue) {
        oldVals[field] = oldProduct[field]
        newVals[field] = newValue
      }
    }

    await logActivity({
      action: "update",
      entity_type: "product",
      entity_id: product.id,
      entity_name: product.name,
      old_values: Object.keys(oldVals).length ? oldVals : undefined,
      new_values: Object.keys(newVals).length ? newVals : undefined,
    })
  }

  revalidatePath("/products")
  return { data: product }
}

export async function deleteProduct(id: string) {
  const supabase = await createClient()

  // Fetch name before deleting so we can log it
  const { data: product } = await supabase
    .from("products")
    .select("name, sku")
    .eq("id", id)
    .single()

  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) return { error: error.message }

  await logActivity({
    action: "delete",
    entity_type: "product",
    entity_id: id,
    entity_name: product?.name,
    old_values: product ? { sku: product.sku, name: product.name } : undefined,
  })

  revalidatePath("/products")
  return { success: true }
}

// ─── Queries ──────────────────────────────────────────────────────────────────

export async function getProducts(params?: {
  search?: string
  category?: string
  status?: string
  page?: number
  limit?: number
}) {
  const supabase = await createClient()
  const page = params?.page ?? 1
  const limit = params?.limit ?? 10
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from("products_with_status")
    .select("*", { count: "exact" })
    .range(from, to)
    .order("name")

  if (params?.search) {
    query = query.or(`name.ilike.%${params.search}%,sku.ilike.%${params.search}%`)
  }
  if (params?.category) {
    query = query.eq("category_id", params.category)
  }
  if (params?.status === "low_stock") {
    query = query.in("stock_status", ["low_stock", "out_of_stock"])
  }

  const { data, error, count } = await query
  if (error) return { error: error.message }
  return { data, count, page, limit }
}

export async function getProduct(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products_with_status")
    .select("*")
    .eq("id", id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

/** Search a product by exact SKU — used by the barcode scanner */
export async function getProductBySku(sku: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products_with_status")
    .select("*")
    .eq("sku", sku.trim().toUpperCase())
    .maybeSingle()

  if (error) return { error: error.message }
  return { data }
}
