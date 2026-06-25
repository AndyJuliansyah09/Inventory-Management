"use client"

import { useEffect, useState, useCallback } from "react"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { getSuppliers } from "@/lib/actions/supplier.actions"
import { getTransactions } from "@/lib/actions/stock.actions"
import { formatCurrency } from "@/lib/utils/format"
import { exportToExcel, exportToPDF } from "@/lib/utils/export"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function SupplierReportPage() {
  const [suppliersData, setSuppliersData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    const [supResult, txResult] = await Promise.all([
      getSuppliers(),
      getTransactions({ type: "incoming", limit: 5000 })
    ]) as any[]

    if (supResult?.data) {
      let suppliers = supResult.data
      if (search) {
        suppliers = suppliers.filter((s: any) => s.name.toLowerCase().includes(search.toLowerCase()))
      }

      const transactions = txResult?.data || []

      const aggregated = suppliers.map((supplier: any) => {
        const supplierTxs = transactions.filter((t: any) => t.supplier_id === supplier.id)
        const totalItems = supplierTxs.reduce((sum: number, t: any) => sum + t.quantity, 0)
        const totalSpend = supplierTxs.reduce((sum: number, t: any) => sum + (t.quantity * (t.price_per_unit || 0)), 0)
        
        return {
          ...supplier,
          totalItems,
          totalSpend,
          transactionCount: supplierTxs.length
        }
      })
      setSuppliersData(aggregated)
    }
    setLoading(false)
  }, [search])

  useEffect(() => { loadData() }, [loadData])

  const totalSpendAll = suppliersData.reduce((s, sup) => s + sup.totalSpend, 0)
  const totalItemsAll = suppliersData.reduce((s, sup) => s + sup.totalItems, 0)

  function handleExportExcel() {
    const data = suppliersData.map((s) => ({
      Name: s.name,
      Contact: s.contact_name || "-",
      Email: s.email || "-",
      Phone: s.phone || "-",
      Total_Transactions: s.transactionCount,
      Total_Items_Supplied: s.totalItems,
      Total_Spend: s.totalSpend,
      Status: s.is_active ? "Active" : "Inactive"
    }))
    exportToExcel(data, "supplier-report", "Suppliers")
  }

  function handleExportPDF() {
    const headers = ["Name", "Contact", "Phone", "Transactions", "Items Supplied", "Total Spend", "Status"]
    const rows = suppliersData.map((s) => [
      s.name,
      s.contact_name || "-",
      s.phone || "-",
      s.transactionCount,
      s.totalItems,
      formatCurrency(s.totalSpend),
      s.is_active ? "Active" : "Inactive"
    ])
    exportToPDF("Supplier Performance Report", headers, rows, "supplier-report")
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Supplier Report</h1>
          <p className="text-muted-foreground">Supplier performance and historical spend</p>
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
            <div className="text-2xl font-bold">{suppliersData.length}</div>
            <p className="text-xs text-muted-foreground">Total Suppliers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{totalItemsAll}</div>
            <p className="text-xs text-muted-foreground">Total Units Sourced</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-emerald-600">{formatCurrency(totalSpendAll)}</div>
            <p className="text-xs text-muted-foreground">Total Historical Spend</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Suppliers Metrics</CardTitle>
            <div className="flex gap-2">
              <Input
                placeholder="Search suppliers..."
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
          ) : suppliersData.length === 0 ? (
            <EmptyState title="No suppliers found" description="Adjust your search filters." />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-3">Name</th>
                    <th className="text-left py-3 px-3">Contact</th>
                    <th className="text-center py-3 px-3">Transactions</th>
                    <th className="text-right py-3 px-3">Items Supplied</th>
                    <th className="text-right py-3 px-3">Total Spend</th>
                    <th className="text-center py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliersData.map((s: any) => (
                    <tr key={s.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="py-3 px-3 font-medium">{s.name}</td>
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span>{s.contact_name || "-"}</span>
                          <span className="text-xs text-muted-foreground">{s.email || s.phone || ""}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">{s.transactionCount}</td>
                      <td className="py-3 px-3 text-right">{s.totalItems}</td>
                      <td className="py-3 px-3 text-right font-medium">{formatCurrency(s.totalSpend)}</td>
                      <td className="py-3 px-3 text-center">
                        <Badge variant={s.is_active ? "success" : "secondary"}>
                          {s.is_active ? "Active" : "Inactive"}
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
