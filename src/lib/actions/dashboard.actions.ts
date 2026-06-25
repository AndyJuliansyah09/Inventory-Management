"use server"

import { createClient } from "@/lib/supabase/server"

export async function getDashboardStats() {
  const supabase = await createClient()

  const [products, lowStock, todayIncoming, todayOutgoing, totalStock] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("products").select("id", { count: "exact", head: true }).lt("current_stock", 1),
    supabase.from("stock_transactions").select("id, quantity, total_price").eq("type", "incoming").gte("transaction_date", new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
    supabase.from("stock_transactions").select("id, quantity, total_price").eq("type", "outgoing").gte("transaction_date", new Date(new Date().setHours(0, 0, 0, 0)).toISOString()),
    supabase.from("products").select("current_stock"),
  ])

  const totalStockQty = totalStock.data?.reduce((sum, p) => sum + p.current_stock, 0) || 0
  const incomingQty = todayIncoming.data?.reduce((sum, t) => sum + t.quantity, 0) || 0
  const outgoingQty = todayOutgoing.data?.reduce((sum, t) => sum + t.quantity, 0) || 0

  return {
    totalProducts: products.count || 0,
    totalStockQty,
    lowStockCount: lowStock.count || 0,
    incomingToday: incomingQty,
    outgoingToday: outgoingQty,
  }
}

export async function getMonthlyChartData() {
  const supabase = await createClient()
  const now = new Date()
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString()

  const { data, error } = await supabase
    .from("stock_transactions")
    .select("type, quantity, transaction_date")
    .gte("transaction_date", sixMonthsAgo)

  if (error) return { error: error.message }

  // Group by month
  const months: Record<string, { incoming: number; outgoing: number }> = {}
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = d.toISOString().slice(0, 7)
    months[key] = { incoming: 0, outgoing: 0 }
  }

  data?.forEach((t) => {
    const key = t.transaction_date.slice(0, 7)
    if (months[key]) {
      if (t.type === "incoming") months[key].incoming += t.quantity
      else months[key].outgoing += t.quantity
    }
  })

  return Object.entries(months).map(([month, val]) => ({
    month,
    incoming: val.incoming,
    outgoing: val.outgoing,
  }))
}

export async function getRecentTransactions() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("stock_transactions")
    .select("*, product:products(name, sku)")
    .order("transaction_date", { ascending: false })
    .limit(10)

  if (error) return { error: error.message }
  return { data }
}

export async function getLowStockProducts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products_with_status")
    .select("*")
    .in("stock_status", ["low_stock", "out_of_stock"])
    .order("current_stock")
    .limit(10)

  if (error) return { error: error.message }
  return { data }
}
