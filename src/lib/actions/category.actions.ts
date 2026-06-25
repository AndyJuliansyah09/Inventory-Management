"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { categorySchema } from "@/lib/validations/category.schema"
import { slugify } from "@/lib/utils/format"
import { logActivity } from "./activity-log.actions"

export async function createCategory(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const raw = Object.fromEntries(formData.entries())
  const name = raw.name as string
  const data = {
    name,
    slug: slugify(name),
    description: (raw.description as string) || null,
    color: (raw.color as string) || "#6366f1",
    created_by: user.id,
  }

  const parsed = categorySchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: category, error } = await supabase
    .from("categories").insert(parsed.data).select().single()

  if (error) return { error: error.message }

  await logActivity({
    action: "create",
    entity_type: "category",
    entity_id: category.id,
    entity_name: category.name,
    new_values: { name: category.name, color: category.color },
  })

  revalidatePath("/categories")
  return { data: category }
}

export async function updateCategory(id: string, formData: FormData) {
  const supabase = await createClient()

  // Fetch old values for diff
  const { data: oldCategory } = await supabase
    .from("categories").select("*").eq("id", id).single()

  const raw = Object.fromEntries(formData.entries())
  const name = raw.name as string
  const data = {
    name,
    slug: slugify(name),
    description: (raw.description as string) || null,
    color: (raw.color as string) || "#6366f1",
  }

  const parsed = categorySchema.safeParse(data)
  if (!parsed.success) return { error: parsed.error.flatten() }

  const { data: category, error } = await supabase
    .from("categories").update(parsed.data).eq("id", id).select().single()

  if (error) return { error: error.message }

  if (oldCategory) {
    const oldVals: Record<string, unknown> = {}
    const newVals: Record<string, unknown> = {}
    const trackedFields = ["name", "description", "color"] as const
    for (const field of trackedFields) {
      if (oldCategory[field] !== (parsed.data as any)[field]) {
        oldVals[field] = oldCategory[field]
        newVals[field] = (parsed.data as any)[field]
      }
    }
    await logActivity({
      action: "update",
      entity_type: "category",
      entity_id: category.id,
      entity_name: category.name,
      old_values: Object.keys(oldVals).length ? oldVals : undefined,
      new_values: Object.keys(newVals).length ? newVals : undefined,
    })
  }

  revalidatePath("/categories")
  return { data: category }
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()

  const { data: category } = await supabase
    .from("categories").select("name").eq("id", id).single()

  const { error } = await supabase.from("categories").delete().eq("id", id)
  if (error) return { error: error.message }

  await logActivity({
    action: "delete",
    entity_type: "category",
    entity_id: id,
    entity_name: category?.name,
  })

  revalidatePath("/categories")
  return { success: true }
}

export async function getCategory(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .single()
  if (error) return { error: error.message }
  return { data }
}

export async function getCategories() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("name")
  if (error) return { error: error.message }
  return { data }
}
