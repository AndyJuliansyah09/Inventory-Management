"use client"

import { useEffect, useState, useCallback } from "react"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getTransactions } from "@/lib/actions/stock.actions"
import { formatCurrency, formatDate } from "@/lib/utils/format"
import { exportToExcel, exportToPDF } from "@/lib/utils/export"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function OutgoingReportPage() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await getTransactions({ type: "outgoing", dateFrom: dateFrom || undefined, dateTo: dateTo || undefined, limit: 500 }) as any
    if (result?.data) setTransactions(result.data || [])
    setLoading(false)
  }, [dateFrom, dateTo])

  useEffect(() => { loadData() }, [loadData])

  const totalQty = transactions.reduce((s, t) => s + t.quantity, 0)
  const totalValue = transactions.reduce((s, t) => s + (t.quantity * (t.price_per_unit || 0)), 0)

  function handleExportExcel() {
    const data = transactions.map((t) => ({
      Date: formatDate(t.transaction_date),
      Product: t.product?.name || "-",
      SKU: t.product?.sku || "-",
      Quantity: t.quantity,
      Price_Per_Unit: t.price_per_unit || 0,
      Total: t.quantity * (t.price_per_unit || 0),
      Reference: t.reference_no || "-",
      Notes: t.notes || "-",
      Performed_By: t.performer?.full_name || "-",
    }))
    exportToExcel(data, "outgoing-stock-report", "Outgoing")
  }

  function handleExportPDF() {
    const headers = ["Date", "Product", "Qty", "Price", "Total", "By"]
    const rows = transactions.map((t) => [
      formatDate(t.transaction_date),
      t.product?.name || "-",
      t.quantity,
      formatCurrency(t.price_per_unit || 0),
      formatCurrency(t.quantity * (t.price_per_unit || 0)),
      t.performer?.full_name || "-",
    ])
    exportToPDF("Outgoing Stock Report", headers, rows, "outgoing-stock-report")
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Outgoing Stock Report</h1>
          <p className="text-muted-foreground">All outgoing stock transactions</p>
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
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">Total Transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{totalQty}</div>
            <p className="text-xs text-muted-foreground">Total Units Dispatched</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-muted-foreground">Total Value</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transactions</CardTitle>
            <div className="flex gap-2">
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-40" placeholder="From" />
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-40" placeholder="To" />
              {(dateFrom || dateTo) && (
                <Button variant="ghost" size="sm" onClick={() => { setDateFrom(""); setDateTo("") }}>Clear</Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <PageLoader />
          ) : transactions.length === 0 ? (
            <EmptyState title="No transactions found" description="No outgoing stock transactions in the selected period." />
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">Date</th>
                    <th className="text-left py-2 px-2">Product</th>
                    <th className="text-right py-2 px-2">Qty</th>
                    <th className="text-right py-2 px-2">Price</th>
                    <th className="text-right py-2 px-2">Total</th>
                    <th className="text-left py-2 px-2">Performed By</th>
                    <th className="text-left py-2 px-2">Reference</th>
                    <th className="text-left py-2 px-2">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="border-b last:border-0">
                      <td className="py-2 px-2">{formatDate(t.transaction_date)}</td>
                      <td className="py-2 px-2">{t.product?.name || "-"}</td>
                      <td className="py-2 px-2 text-right font-medium">{t.quantity}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(t.price_per_unit || 0)}</td>
                      <td className="py-2 px-2 text-right font-medium">{formatCurrency(t.quantity * (t.price_per_unit || 0))}</td>
                      <td className="py-2 px-2 text-muted-foreground">{t.performer?.full_name || "-"}</td>
                      <td className="py-2 px-2 text-muted-foreground">{t.reference_no || "-"}</td>
                      <td className="py-2 px-2 text-muted-foreground">{t.notes || "-"}</td>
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
