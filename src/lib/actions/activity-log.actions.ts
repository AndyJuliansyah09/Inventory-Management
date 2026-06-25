"use server"

import { createClient } from "@/lib/supabase/server"

// ─── Types ────────────────────────────────────────────────────────────────────

interface LogActivityParams {
  action: string
  entity_type: string
  entity_id?: string
  entity_name?: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
}

interface GetActivityLogsParams {
  page?: number
  limit?: number
  action?: string
  entity_id?: string
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getActivityLogs(params?: GetActivityLogsParams) {
  const supabase = await createClient()

  const page = params?.page ?? 1
  const limit = params?.limit ?? 20
  const from = (page - 1) * limit
  const to = from + limit - 1

  let query = supabase
    .from("activity_logs")
    .select("*, user:profiles(full_name, email)", { count: "exact" })
    .range(from, to)
    .order("created_at", { ascending: false })

  if (params?.action) query = query.eq("action", params.action)
  if (params?.entity_id) query = query.eq("entity_id", params.entity_id)

  const { data, error, count } = await query
  if (error) return { error: error.message }
  return { data, count, page, limit }
}

// ─── Write ────────────────────────────────────────────────────────────────────

/**
 * Log a user action to the activity_logs table.
 * Intentionally fire-and-forget — logging failures should never
 * break the main operation that triggered this call.
 */
export async function logActivity(params: LogActivityParams) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  try {
    await supabase.from("activity_logs").insert({
      user_id: user?.id,
      action: params.action,
      entity_type: params.entity_type,
      entity_id: params.entity_id,
      entity_name: params.entity_name,
      old_values: params.old_values,
      new_values: params.new_values,
    })
  } catch {
    // Silently ignore — logging should never block the main flow
  }
}
