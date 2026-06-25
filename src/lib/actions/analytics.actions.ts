"use server"

import { createClient } from "@/lib/supabase/server"
import { subDays } from "date-fns"

// ─── Types ────────────────────────────────────────────────────────────────────

interface TransactionRow {
  id: string
  type: "incoming" | "outgoing"
  quantity: number
  price_per_unit: number | null
  transaction_date: string
  product: { name: string; sku: string } | null
}

interface ProductSummaryRow {
  name: string
  sku: string
  current_stock: number
  minimum_stock: number
  purchase_price: number
  category_name: string | null
}

// ─── Action ───────────────────────────────────────────────────────────────────

export async function getAnalyticsDashboardData(dateFrom?: string, dateTo?: string) {
  const supabase = await createClient()

  // Default to last 30 days if no filter is specified
  const fromDate = dateFrom ?? subDays(new Date(), 30).toISOString()
  const toDate = dateTo ?? new Date().toISOString()

  // ── 1. Aggregate counts + transaction data in parallel ─────────────────────
  // Fetch only the columns needed for each calculation — no SELECT *.
  const [productsRes, categoriesRes, suppliersRes, txRes, productsForCalc] =
    await Promise.all([
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),

      supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),

      supabase
        .from("suppliers")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),

      // Transactions within the selected date range
      supabase
        .from("stock_transactions")
        .select(
          "id, type, quantity, price_per_unit, transaction_date, product:products(name, sku)"
        )
        .gte("transaction_date", fromDate)
        .lte("transaction_date", toDate),

      // Minimal product fields needed for inventory calculations
      supabase
        .from("products_with_status")
        .select("name, sku, current_stock, minimum_stock, purchase_price, category_name")
        .eq("is_active", true),
    ])

  const products = (productsForCalc.data ?? []) as ProductSummaryRow[]
  const transactions = (txRes.data ?? []) as unknown as TransactionRow[]

  // ── 2. Inventory calculations (done in JS from minimal data) ───────────────

  const totalInventoryValue = products.reduce(
    (sum, p) => sum + p.current_stock * p.purchase_price,
    0
  )
  const lowStockCount = products.filter(
    (p) => p.current_stock <= p.minimum_stock
  ).length

  // Category distribution (product count per category)
  const categoryCounts = new Map<string, number>()
  const categoryValues = new Map<string, number>()

  for (const p of products) {
    const cat = p.category_name ?? "Uncategorized"
    categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1)
    categoryValues.set(
      cat,
      (categoryValues.get(cat) ?? 0) + p.current_stock * p.purchase_price
    )
  }

  const categoryDistribution = Array.from(categoryCounts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  const inventoryValueDistribution = Array.from(categoryValues.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  // Stock level tables (sorted slices of the products array)
  const sortedByStockDesc = [...products].sort(
    (a, b) => b.current_stock - a.current_stock
  )
  const highestStockProducts = sortedByStockDesc
    .slice(0, 10)
    .map((p) => ({ name: p.name, stock: p.current_stock, sku: p.sku }))

  const lowestStockProducts = sortedByStockDesc
    .slice(-10)
    .reverse()
    .map((p) => ({ name: p.name, stock: p.current_stock, sku: p.sku }))

  const lowStockAnalysis = products
    .filter((p) => p.current_stock <= p.minimum_stock)
    .sort((a, b) => a.current_stock - b.current_stock)
    .slice(0, 15)
    .map((p) => ({
      name: p.name,
      currentStock: p.current_stock,
      minStock: p.minimum_stock,
    }))

  // ── 3. Transaction aggregations ────────────────────────────────────────────

  let incomingStock = 0
  let outgoingStock = 0

  const productSales = new Map<string, { name: string; quantity: number; revenue: number }>()
  const productActivity = new Map<string, { name: string; txCount: number }>()
  const dailyMovements = new Map<string, { date: string; incoming: number; outgoing: number; net: number }>()

  for (const t of transactions) {
    const dateKey = t.transaction_date.substring(0, 10)
    const prodName = t.product?.name ?? "Unknown"

    // Daily movement bucket
    if (!dailyMovements.has(dateKey)) {
      dailyMovements.set(dateKey, { date: dateKey, incoming: 0, outgoing: 0, net: 0 })
    }

    // Product activity count
    const activity = productActivity.get(prodName) ?? { name: prodName, txCount: 0 }
    activity.txCount++
    productActivity.set(prodName, activity)

    const dayEntry = dailyMovements.get(dateKey)!

    if (t.type === "incoming") {
      incomingStock += t.quantity
      dayEntry.incoming += t.quantity
      dayEntry.net += t.quantity
    } else {
      outgoingStock += t.quantity
      dayEntry.outgoing += t.quantity
      dayEntry.net -= t.quantity

      // Sales tracking
      const sale = productSales.get(prodName) ?? { name: prodName, quantity: 0, revenue: 0 }
      sale.quantity += t.quantity
      sale.revenue += t.quantity * (t.price_per_unit ?? 0)
      productSales.set(prodName, sale)
    }
  }

  // Top selling products
  const topSellingProducts = Array.from(productSales.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10)

  // Most / least active products
  const activeList = Array.from(productActivity.values()).sort(
    (a, b) => b.txCount - a.txCount
  )
  const mostActiveProducts = activeList.slice(0, 10)

  // Least active = those with fewest transactions OR zero transactions
  const inactiveProducts = products
    .filter((p) => !productActivity.has(p.name))
    .map((p) => ({ name: p.name, txCount: 0 }))
  const leastActiveProducts = [
    ...activeList.slice(-10).reverse(),
    ...inactiveProducts,
  ].slice(0, 10)

  // Build the cumulative stock growth trend (sorted chronologically)
  let cumulativeGrowth = 0
  const stockMovementTrend = Array.from(dailyMovements.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => {
      cumulativeGrowth += d.net
      return { ...d, growth: cumulativeGrowth }
    })

  // Recent transactions for the table view (most recent first, limited to 10)
  const recentTransactions = [...transactions]
    .sort(
      (a, b) =>
        new Date(b.transaction_date).getTime() -
        new Date(a.transaction_date).getTime()
    )
    .slice(0, 10)

  return {
    stats: {
      totalProducts: productsRes.count ?? 0,
      totalCategories: categoriesRes.count ?? 0,
      totalSuppliers: suppliersRes.count ?? 0,
      currentInventoryValue: totalInventoryValue,
      incomingStock,
      outgoingStock,
      lowStockCount,
      topSellingProduct: topSellingProducts[0]?.name ?? "-",
    },
    charts: {
      categoryDistribution,
      inventoryValueDistribution,
      topSellingProducts,
      lowStockAnalysis,
      stockMovementTrend,
    },
    tables: {
      topSellingProducts,
      mostActiveProducts,
      leastActiveProducts,
      highestStockProducts,
      lowestStockProducts,
      recentTransactions,
    },
  }
}
