"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { logActivity } from "./activity-log.actions"

export async function getUsers(params?: { search?: string; role?: string; page?: number; limit?: number }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  // Check if user is owner
  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "owner") return { error: "Forbidden" }

  const page = params?.page || 1
  const limit = params?.limit || 10
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .range(from, to)
    .order("created_at", { ascending: false })

  if (params?.search) {
    query = query.or(`full_name.ilike.%${params.search}%,email.ilike.%${params.search}%`)
  }
  if (params?.role) {
    query = query.eq("role", params.role)
  }

  const { data, error, count } = await query
  if (error) return { error: error.message }
  return { data, count, page, limit }
}

export async function getUser(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single()
  if (error) return { error: error.message }
  return { data }
}

export async function updateUserRole(id: string, role: "owner" | "staff") {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "owner") return { error: "Forbidden" }

  const { data, error } = await supabase
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) return { error: error.message }

  await logActivity({
    action: "update_role",
    entity_type: "user",
    entity_id: id,
    entity_name: data.full_name,
    new_values: { role },
  })

  revalidatePath("/users")
  return { data }
}

export async function toggleUserActive(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single()
  if (profile?.role !== "owner") return { error: "Forbidden" }

  const { data: targetUser } = await supabase
    .from("profiles").select("is_active, full_name").eq("id", id).single()

  const newActive = !targetUser?.is_active

  const { data, error } = await supabase
    .from("profiles")
    .update({ is_active: newActive, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single()

  if (error) return { error: error.message }

  await logActivity({
    action: newActive ? "activate_user" : "deactivate_user",
    entity_type: "user",
    entity_id: id,
    entity_name: data.full_name,
  })

  revalidatePath("/users")
  return { data }
}
