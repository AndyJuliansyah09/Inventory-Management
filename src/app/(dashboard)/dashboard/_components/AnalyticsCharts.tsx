// Server-rendered analytics charts — no "use client" needed here.
// Each Recharts component is wrapped in its own client island below.

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AnalyticsChartsClient } from "./AnalyticsChartsClient"

// ─── Types ────────────────────────────────────────────────────────────────────

interface StockMovementPoint {
  date: string
  incoming: number
  outgoing: number
  growth: number
}

interface CategoryPoint {
  name: string
  value: number
}

interface TopSellingPoint {
  name: string
  quantity: number
}

interface LowStockPoint {
  name: string
  currentStock: number
  minStock: number
}

export interface ChartsData {
  stockMovementTrend: StockMovementPoint[]
  categoryDistribution: CategoryPoint[]
  topSellingProducts: TopSellingPoint[]
  lowStockAnalysis: LowStockPoint[]
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AnalyticsCharts({ charts }: { charts: ChartsData }) {
  return (
    <>
      {/* Row 1: Movement trend + net growth line */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>Incoming Stock vs Outgoing Stock</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <AnalyticsChartsClient type="area" data={charts.stockMovementTrend} />
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Inventory Analytics</CardTitle>
            <CardDescription>Stock</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <AnalyticsChartsClient type="line" data={charts.stockMovementTrend} />
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Category pie + top selling bar + low stock bar */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Category</CardTitle>
            <CardDescription>Products</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <AnalyticsChartsClient type="pie" data={charts.categoryDistribution} />
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
            <CardDescription>Highest volume outgoing</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <AnalyticsChartsClient type="topSelling" data={charts.topSellingProducts} />
          </CardContent>
        </Card>

        <Card className="col-span-1 shadow-sm">
          <CardHeader>
            <CardTitle>Low Stock Analysis</CardTitle>
            <CardDescription>Current vs Minimum</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <AnalyticsChartsClient type="lowStock" data={charts.lowStockAnalysis} />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
