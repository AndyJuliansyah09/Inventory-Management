"use client"

import { useEffect, useState, useCallback } from "react"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getProducts } from "@/lib/actions/product.actions"
import { formatCurrency } from "@/lib/utils/format"
import { exportToExcel, exportToPDF } from "@/lib/utils/export"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function LowStockReportPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await getProducts({ search, limit: 1000 }) as any
    if (result?.data) {
      const lowStockItems = result.data.filter((p: any) => p.current_stock <= p.minimum_stock)
      setProducts(lowStockItems)
    }
    setLoading(false)
  }, [search])

  useEffect(() => { loadData() }, [loadData])

  const totalValueAtRisk = products.reduce((sum, p) => sum + (p.minimum_stock * p.purchase_price), 0)
  const outOfStockCount = products.filter((p) => p.current_stock === 0).length

  function getUrgencyBadge(current: number, min: number) {
    if (current === 0) return <Badge variant="destructive">Out of Stock</Badge>
    if (current <= min / 2) return <Badge variant="destructive" className="bg-orange-600 hover:bg-orange-700">Critical</Badge>
    return <Badge variant="warning">Low</Badge>
  }

  function getUrgencyText(current: number, min: number) {
    if (current === 0) return "Out of Stock"
    if (current <= min / 2) return "Critical"
    return "Low"
  }

  function handleExportExcel() {
    const data = products.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: p.category_name || "-",
      Current_Stock: p.current_stock,
      Minimum_Stock: p.minimum_stock,
      Shortage: p.minimum_stock - p.current_stock,
      Purchase_Price: p.purchase_price,
      Estimated_Restock_Cost: (p.minimum_stock - p.current_stock) * p.purchase_price,
      Urgency: getUrgencyText(p.current_stock, p.minimum_stock)
    }))
    exportToExcel(data, "low-stock-report", "Low_Stock")
  }

  function handleExportPDF() {
    const headers = ["SKU", "Name", "Category", "Current", "Min", "Shortage", "Restock Cost", "Urgency"]
    const rows = products.map((p) => [
      p.sku,
      p.name,
      p.category_name || "-",
      p.current_stock,
      p.minimum_stock,
      p.minimum_stock - p.current_stock,
      formatCurrency((p.minimum_stock - p.current_stock) * p.purchase_price),
      getUrgencyText(p.current_stock, p.minimum_stock)
    ])
    exportToPDF("Low Stock Analysis Report", headers, rows, "low-stock-report")
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Low Stock Report</h1>
          <p className="text-muted-foreground">Items that require immediate restocking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportExcel}>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Excel
          </Button>
          <Button variant="outline" onClick={handleExportPDF}>
            <FileText className="mr-2 h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">Items Below Minimum</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-red-600">{outOfStockCount}</div>
            <p className="text-xs text-muted-foreground">Completely Out of Stock</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalValueAtRisk)}</div>
            <p className="text-xs text-muted-foreground">Estimated Restock Value</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Low Stock Items</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <PageLoader />
          ) : products.length === 0 ? (
            <EmptyState title="All good!" description="No products are below minimum stock levels." />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="text-left py-3 px-3">SKU</th>
                    <th className="text-left py-3 px-3">Product Name</th>
                    <th className="text-left py-3 px-3">Category</th>
                    <th className="text-right py-3 px-3">Current</th>
                    <th className="text-right py-3 px-3">Minimum</th>
                    <th className="text-right py-3 px-3">Shortage</th>
                    <th className="text-right py-3 px-3">Restock Cost</th>
                    <th className="text-center py-3 px-3">Urgency</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p: any) => {
                    const shortage = p.minimum_stock - p.current_stock
                    const restockCost = shortage * p.purchase_price
                    return (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-muted/20">
                        <td className="py-3 px-3 font-mono text-xs">{p.sku}</td>
                        <td className="py-3 px-3 font-medium">{p.name}</td>
                        <td className="py-3 px-3 text-muted-foreground">{p.category_name || "-"}</td>
                        <td className="py-3 px-3 text-right font-bold text-red-600">{p.current_stock}</td>
                        <td className="py-3 px-3 text-right">{p.minimum_stock}</td>
                        <td className="py-3 px-3 text-right font-medium">{shortage}</td>
                        <td className="py-3 px-3 text-right">{formatCurrency(restockCost)}</td>
                        <td className="py-3 px-3 text-center">{getUrgencyBadge(p.current_stock, p.minimum_stock)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
