"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { supplierSchema } from "@/lib/validations/supplier.schema"
import { logActivity } from "./activity-log.actions"

export async function createSupplier(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData.entries())
  const data = {
    name: raw.name as string,
    contact_name: (raw.contact_name as string) || null,
    email: (raw.email as string) || null,
    phone: (raw.phone as string) || null,
    address: (raw.address as string) || null,
    city: (raw.city as string) || null,
    notes: (raw.notes as string) || null,
    created_by: user.id,
  }

  const parsed = supplierSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: supplier, error } = await supabase
    .from("suppliers").insert(parsed.data).select().single()
  if (error) return { error: error.message }

  await logActivity({
    action: "create",
    entity_type: "supplier",
    entity_id: supplier.id,
    entity_name: supplier.name,
    new_values: {
      name: supplier.name,
      contact_name: supplier.contact_name,
      email: supplier.email,
      phone: supplier.phone,
      city: supplier.city,
    },
  })

  revalidatePath("/suppliers")
  return { data: supplier }
}

export async function updateSupplier(id: string, formData: FormData) {
  const supabase = await createClient()

  // Fetch old values for diff
  const { data: oldSupplier } = await supabase
    .from("suppliers").select("*").eq("id", id).single()

  const raw = Object.fromEntries(formData.entries())
  const data = {
    name: raw.name as string,
    contact_name: (raw.contact_name as string) || null,
    email: (raw.email as string) || null,
    phone: (raw.phone as string) || null,
    address: (raw.address as string) || null,
    city: (raw.city as string) || null,
    notes: (raw.notes as string) || null,
  }

  const parsed = supplierSchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: supplier, error } = await supabase
    .from("suppliers").update(parsed.data).eq("id", id).select().single()
  if (error) return { error: error.message }

  if (oldSupplier) {
    const oldVals: Record<string, unknown> = {}
    const newVals: Record<string, unknown> = {}
    const trackedFields = ["name", "contact_name", "email", "phone", "address", "city", "notes"] as const
    for (const field of trackedFields) {
      if (oldSupplier[field] !== (parsed.data as any)[field]) {
        oldVals[field] = oldSupplier[field]
        newVals[field] = (parsed.data as any)[field]
      }
    }
    await logActivity({
      action: "update",
      entity_type: "supplier",
      entity_id: supplier.id,
      entity_name: supplier.name,
      old_values: Object.keys(oldVals).length ? oldVals : undefined,
      new_values: Object.keys(newVals).length ? newVals : undefined,
    })
  }

  revalidatePath("/suppliers")
  return { data: supplier }
}

export async function deleteSupplier(id: string) {
  const supabase = await createClient()

  // Fetch name before delete
  const { data: supplier } = await supabase
    .from("suppliers").select("name").eq("id", id).single()

  const { error } = await supabase.from("suppliers").delete().eq("id", id)
  if (error) return { error: error.message }

  await logActivity({
    action: "delete",
    entity_type: "supplier",
    entity_id: id,
    entity_name: supplier?.name,
  })

  revalidatePath("/suppliers")
  return { success: true }
}

export async function getSupplier(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("id", id)
    .single()
  if (error) return { error: error.message }
  return { data }
}

export async function getSuppliers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .eq("is_active", true)
    .order("name")
  if (error) return { error: error.message }
  return { data }
}
