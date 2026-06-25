"use client"

// This is the only client-side orchestrator for the analytics dashboard.
// It holds the date filter state and re-fetches data when filters change.

import { useCallback, useState } from "react"
import { Package, Tags, Truck, DollarSign, ArrowDownCircle, ArrowUpCircle, AlertTriangle, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { getAnalyticsDashboardData } from "@/lib/actions/analytics.actions"
import { useLocale } from "@/context/LocaleContext"
import { formatCurrency } from "@/lib/utils/format"
import { AnalyticsFilters, type DateRange } from "./AnalyticsFilters"
import { AnalyticsCharts } from "./AnalyticsCharts"
import { AnalyticsTables } from "./AnalyticsTables"
import { subDays } from "date-fns"

// ─── Types ────────────────────────────────────────────────────────────────────

type AnalyticsData = Awaited<ReturnType<typeof getAnalyticsDashboardData>>

// ─── KPI Card ─────────────────────────────────────────────────────────────────

interface StatCardConfig {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: string
  bg: string
}

function StatCard({ card }: { card: StatCardConfig }) {
  return (
    <Card className="overflow-hidden group hover:border-primary/50 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
        <div className={`p-2 rounded-full ${card.bg} group-hover:scale-110 transition-transform`}>
          <card.icon className={`h-4 w-4 ${card.color}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold truncate" title={String(card.value)}>
          {card.value}
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main shell ───────────────────────────────────────────────────────────────

interface Props {
  initialData: AnalyticsData
}

export function AnalyticsDashboardShell({ initialData }: Props) {
  const { t } = useLocale()
  const [data, setData] = useState<AnalyticsData>(initialData)
  const [loading, setLoading] = useState(false)

  const handleRangeChange = useCallback(async (range: DateRange) => {
    setLoading(true)
    try {
      const result = await getAnalyticsDashboardData(range.from, range.to)
      setData(result)
    } finally {
      setLoading(false)
    }
  }, [])

  const { stats, charts, tables } = data

  const statCards: StatCardConfig[] = [
    { title: t("Total Products"), value: stats.totalProducts, icon: Package, color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" },
    { title: t("Total Categories"), value: stats.totalCategories, icon: Tags, color: "text-indigo-600", bg: "bg-indigo-100 dark:bg-indigo-900/30" },
    { title: t("Total Suppliers"), value: stats.totalSuppliers, icon: Truck, color: "text-pink-600", bg: "bg-pink-100 dark:bg-pink-900/30" },
    { title: t("Inventory Value"), value: formatCurrency(stats.currentInventoryValue), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
    { title: t("Incoming Stock"), value: stats.incomingStock, icon: ArrowDownCircle, color: "text-teal-600", bg: "bg-teal-100 dark:bg-teal-900/30" },
    { title: t("Outgoing Stock"), value: stats.outgoingStock, icon: ArrowUpCircle, color: "text-orange-600", bg: "bg-orange-100 dark:bg-orange-900/30" },
    { title: t("Low Stock Items"), value: stats.lowStockCount, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-100 dark:bg-red-900/30" },
    { title: t("Top Selling"), value: stats.topSellingProduct, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-100 dark:bg-purple-900/30" },
  ]

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("Analytics")} {t("Dashboard")}
          </h1>
          <p className="text-muted-foreground">{t("Business Overview")}</p>
        </div>
        <AnalyticsFilters onRangeChange={handleRangeChange} />
      </div>

      {/* Loading overlay — preserves layout while refreshing */}
      <div className={loading ? "opacity-60 pointer-events-none transition-opacity" : ""}>
        {/* KPI Cards */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
          {statCards.map((card, idx) => (
            <StatCard key={idx} card={card} />
          ))}
        </div>

        {/* Charts */}
        <div className="mt-6 space-y-6">
          <AnalyticsCharts charts={charts} />
        </div>

        {/* Tables */}
        <div className="mt-6">
          <AnalyticsTables tables={tables} />
        </div>
      </div>

      {/* Full-screen loader only shown on first load (before initial data) */}
      {loading && !data && <PageLoader />}
    </div>
  )
}
