"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { incomingStockSchema, outgoingStockSchema } from "@/lib/validations/stock.schema"
import { logActivity } from "./activity-log.actions"

export async function createIncomingStock(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData.entries())
  const data = {
    product_id: raw.product_id as string,
    supplier_id: (raw.supplier_id as string) || null,
    quantity: Number(raw.quantity),
    price_per_unit: Number(raw.price_per_unit) || 0,
    reference_no: (raw.reference_no as string) || null,
    notes: (raw.notes as string) || null,
    transaction_date: raw.transaction_date as string || new Date().toISOString(),
  }

  const parsed = incomingStockSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  // Fetch product name for logging
  const { data: product } = await supabase
    .from("products")
    .select("name, sku, current_stock")
    .eq("id", data.product_id)
    .single()

  // Use the PostgreSQL function for atomic stock update
  const { data: result, error } = await supabase.rpc("process_stock_transaction", {
    p_type: "incoming",
    p_product_id: data.product_id,
    p_quantity: data.quantity,
    p_price: data.price_per_unit,
    p_reference_no: data.reference_no,
    p_notes: data.notes,
    p_supplier_id: data.supplier_id,
    p_performed_by: user.id,
  })

  if (error) return { error: error.message }

  await logActivity({
    action: "stock_incoming",
    entity_type: "stock_transaction",
    entity_id: result?.id,
    entity_name: product?.name ?? "Unknown Product",
    new_values: {
      product: product?.name,
      sku: product?.sku,
      quantity: data.quantity,
      price_per_unit: data.price_per_unit,
      stock_before: product?.current_stock,
      stock_after: (product?.current_stock ?? 0) + data.quantity,
      reference_no: data.reference_no,
    },
  })

  revalidatePath("/stock/incoming")
  revalidatePath("/products")
  revalidatePath("/dashboard")
  return { data: result }
}

export async function createOutgoingStock(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData.entries())
  const data = {
    product_id: raw.product_id as string,
    quantity: Number(raw.quantity),
    price_per_unit: Number(raw.price_per_unit) || 0,
    reference_no: (raw.reference_no as string) || null,
    notes: (raw.notes as string) || null,
    transaction_date: raw.transaction_date as string || new Date().toISOString(),
  }

  const parsed = outgoingStockSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  // Check if enough stock is available (client-side + server-side double check)
  const { data: product } = await supabase
    .from("products")
    .select("current_stock, name, sku")
    .eq("id", data.product_id)
    .single()

  if (!product) return { error: "Product not found" }
  if (product.current_stock < data.quantity) {
    return { error: `Insufficient stock: only ${product.current_stock} available for ${product.name}` }
  }

  const { data: result, error } = await supabase.rpc("process_stock_transaction", {
    p_type: "outgoing",
    p_product_id: data.product_id,
    p_quantity: data.quantity,
    p_price: data.price_per_unit,
    p_reference_no: data.reference_no,
    p_notes: data.notes,
    p_supplier_id: null,
    p_performed_by: user.id,
  })

  if (error) return { error: error.message }

  await logActivity({
    action: "stock_outgoing",
    entity_type: "stock_transaction",
    entity_id: result?.id,
    entity_name: product.name,
    new_values: {
      product: product.name,
      sku: product.sku,
      quantity: data.quantity,
      price_per_unit: data.price_per_unit,
      stock_before: product.current_stock,
      stock_after: product.current_stock - data.quantity,
      reference_no: data.reference_no,
    },
  })

  revalidatePath("/stock/outgoing")
  revalidatePath("/products")
  revalidatePath("/dashboard")
  return { data: result }
}

export async function getTransactions(params?: {
  type?: string
  product_id?: string
  search?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}) {
  const supabase = await createClient()
  const page = params?.page || 1
  const limit = params?.limit || 10
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from("stock_transactions")
    .select("*, product:products(id, name, sku), supplier:suppliers(id, name), performer:profiles(id, full_name)", { count: "exact" })
    .range(from, to)
    .order("transaction_date", { ascending: false })

  if (params?.type) query = query.eq("type", params.type)
  if (params?.product_id) query = query.eq("product_id", params.product_id)
  if (params?.dateFrom) query = query.gte("transaction_date", params.dateFrom)
  if (params?.dateTo) query = query.lte("transaction_date", params.dateTo)

  const { data, error, count } = await query
  if (error) return { error: error.message }
  return { data, count, page, limit }
}
