"use client"

import { useEffect, useState, useCallback } from "react"
import { Download, FileSpreadsheet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProducts } from "@/lib/actions/product.actions"
import { getCategories } from "@/lib/actions/category.actions"
import { formatCurrency } from "@/lib/utils/format"
import { exportToExcel, exportToPDF } from "@/lib/utils/export"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function InventoryReportPage() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const loadData = useCallback(async () => {
    setLoading(true)
    const [prodResult, catResult] = await Promise.all([
      getProducts({ search, category: categoryFilter === "all" ? undefined : categoryFilter, limit: 500 }),
      getCategories(),
    ]) as any[]
    if (prodResult?.data) setProducts(prodResult.data || [])
    if (catResult?.data) setCategories(catResult.data || [])
    setLoading(false)
  }, [search, categoryFilter])

  useEffect(() => { loadData() }, [loadData])

  const totalValue = products.reduce((sum, p) => sum + (p.current_stock * p.purchase_price), 0)
  const totalSellingValue = products.reduce((sum, p) => sum + (p.current_stock * p.selling_price), 0)
  const lowStockCount = products.filter((p) => p.current_stock <= p.minimum_stock).length

  function handleExportExcel() {
    const data = products.map((p) => ({
      SKU: p.sku,
      Name: p.name,
      Category: categories.find((c) => c.id === p.category_id)?.name || "-",
      Stock: p.current_stock,
      Min_Stock: p.minimum_stock,
      Purchase_Price: p.purchase_price,
      Selling_Price: p.selling_price,
      Stock_Value: p.current_stock * p.purchase_price,
      Status: p.current_stock <= 0 ? "Out of Stock" : p.current_stock <= p.minimum_stock ? "Low Stock" : "In Stock",
    }))
    exportToExcel(data, "inventory-report", "Inventory")
  }

  function handleExportPDF() {
    const headers = ["SKU", "Name", "Stock", "Min", "Purchase Price", "Selling Price", "Status"]
    const rows = products.map((p) => [
      p.sku,
      p.name,
      p.current_stock,
      p.minimum_stock,
      formatCurrency(p.purchase_price),
      formatCurrency(p.selling_price),
      p.current_stock <= 0 ? "Out of Stock" : p.current_stock <= p.minimum_stock ? "Low Stock" : "In Stock",
    ])
    exportToPDF("Inventory Report", headers, rows, "inventory-report")
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Report</h1>
          <p className="text-muted-foreground">Current stock levels and valuation</p>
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

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground">Total Products</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{products.reduce((s, p) => s + p.current_stock, 0)}</div>
            <p className="text-xs text-muted-foreground">Total Stock Units</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-muted-foreground">Purchase Value</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">{lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Low Stock Items</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Products</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-48"
              />
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40"><SelectValue placeholder="All Categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((c: any) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <PageLoader />
          ) : products.length === 0 ? (
            <EmptyState title="No products found" description="No products match your filters." />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">SKU</th>
                    <th className="text-left py-2 px-2">Name</th>
                    <th className="text-left py-2 px-2">Category</th>
                    <th className="text-right py-2 px-2">Stock</th>
                    <th className="text-right py-2 px-2">Min</th>
                    <th className="text-right py-2 px-2">Purchase Price</th>
                    <th className="text-right py-2 px-2">Selling Price</th>
                    <th className="text-right py-2 px-2">Value</th>
                    <th className="text-center py-2 px-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p: any) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-2 px-2 font-mono text-xs">{p.sku}</td>
                      <td className="py-2 px-2">{p.name}</td>
                      <td className="py-2 px-2 text-muted-foreground">
                        {categories.find((c) => c.id === p.category_id)?.name || "-"}
                      </td>
                      <td className="py-2 px-2 text-right font-medium">{p.current_stock}</td>
                      <td className="py-2 px-2 text-right text-muted-foreground">{p.minimum_stock}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(p.purchase_price)}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(p.selling_price)}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(p.current_stock * p.purchase_price)}</td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={p.current_stock <= 0 ? "destructive" : p.current_stock <= p.minimum_stock ? "warning" : "success"}>
                          {p.current_stock <= 0 ? "Out" : p.current_stock <= p.minimum_stock ? "Low" : "OK"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
