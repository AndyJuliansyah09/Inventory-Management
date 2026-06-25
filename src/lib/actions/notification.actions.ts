"use server"

import { createClient } from "@/lib/supabase/server"

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationItem =
  | {
      type: "low_stock"
      id: string
      title: string
      message: string
      href: string
      created_at: string
      severity: "out_of_stock" | "low_stock"
    }
  | {
      type: "activity"
      id: string
      title: string
      message: string
      href: string
      created_at: string
      action: string
    }
  | {
      type: "stock_movement"
      id: string
      title: string
      message: string
      href: string
      created_at: string
      movement_type: "incoming" | "outgoing"
    }

// Raw row types for Supabase join results
interface ActivityLogRow {
  id: string
  action: string
  entity_type: string
  entity_name: string | null
  created_at: string
  user: { full_name: string } | null
}

interface StockTransactionRow {
  id: string
  type: "incoming" | "outgoing"
  quantity: number
  created_at: string
  product: { name: string; sku: string } | null
}

// ─── Query ────────────────────────────────────────────────────────────────────

export async function getNotifications(): Promise<NotificationItem[]> {
  const supabase = await createClient()

  // Run all three queries in parallel for best performance
  const [stockResult, activityResult, movementsResult] = await Promise.all([
    // Low-stock / out-of-stock product alerts
    supabase
      .from("products_with_status")
      .select("id, name, sku, current_stock, minimum_stock, stock_status, updated_at")
      .in("stock_status", ["low_stock", "out_of_stock"])
      .order("current_stock", { ascending: true })
      .limit(8),

    // Recent activity log entries
    supabase
      .from("activity_logs")
      .select("id, action, entity_type, entity_name, created_at, user:profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(6),

    // Recent stock movements (incoming + outgoing)
    supabase
      .from("stock_transactions")
      .select("id, type, quantity, created_at, product:products(name, sku)")
      .order("created_at", { ascending: false })
      .limit(6),
  ])

  // Map each result set to its notification type
  const stockNotifications: NotificationItem[] = (stockResult.data ?? []).map((p) => ({
    type: "low_stock" as const,
    id: `stock-${p.id}`,
    title: p.stock_status === "out_of_stock" ? "Out of Stock" : "Low Stock Alert",
    message: `${p.name} — ${p.current_stock} / ${p.minimum_stock} min`,
    href: `/products/${p.id}`,
    created_at: p.updated_at,
    severity: p.stock_status as "out_of_stock" | "low_stock",
  }))

  const activityNotifications: NotificationItem[] = (
    (activityResult.data ?? []) as unknown as ActivityLogRow[]
  ).map((log) => ({
    type: "activity" as const,
    id: `activity-${log.id}`,
    title: log.action
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    message: `${log.user?.full_name ?? "System"} · ${log.entity_type}${log.entity_name ? ` "${log.entity_name}"` : ""}`,
    href: "/activity-log",
    created_at: log.created_at,
    action: log.action,
  }))

  const movementNotifications: NotificationItem[] = (
    (movementsResult.data ?? []) as unknown as StockTransactionRow[]
  ).map((txn) => ({
    type: "stock_movement" as const,
    id: `movement-${txn.id}`,
    title: txn.type === "incoming" ? "Stock Received" : "Stock Issued",
    message: `${txn.product?.name ?? "Unknown"} · ${txn.type === "incoming" ? "+" : "-"}${txn.quantity} units`,
    href: "/transactions",
    created_at: txn.created_at,
    movement_type: txn.type,
  }))

  // Merge all notifications and sort by most recent first
  return [
    ...stockNotifications,
    ...movementNotifications,
    ...activityNotifications,
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}
