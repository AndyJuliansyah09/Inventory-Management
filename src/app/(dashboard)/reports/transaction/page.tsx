"use client"

import { useEffect, useState, useCallback } from "react"
import { FileSpreadsheet, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { getTransactions } from "@/lib/actions/stock.actions"
import { formatCurrency, formatDate } from "@/lib/utils/format"
import { exportToExcel, exportToPDF } from "@/lib/utils/export"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function TransactionReportPage() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await getTransactions({ 
      type: typeFilter === "all" ? undefined : typeFilter, 
      dateFrom: dateFrom || undefined, 
      dateTo: dateTo || undefined, 
      limit: 1000 
    }) as any
    if (result?.data) setTransactions(result.data || [])
    setLoading(false)
  }, [dateFrom, dateTo, typeFilter])

  useEffect(() => { loadData() }, [loadData])

  const totalIncomingQty = transactions.filter(t => t.type === 'incoming').reduce((s, t) => s + t.quantity, 0)
  const totalOutgoingQty = transactions.filter(t => t.type === 'outgoing').reduce((s, t) => s + t.quantity, 0)
  const totalIncomingValue = transactions.filter(t => t.type === 'incoming').reduce((s, t) => s + (t.quantity * (t.price_per_unit || 0)), 0)
  const totalOutgoingValue = transactions.filter(t => t.type === 'outgoing').reduce((s, t) => s + (t.quantity * (t.price_per_unit || 0)), 0)

  function handleExportExcel() {
    const data = transactions.map((t) => ({
      Date: formatDate(t.transaction_date),
      Type: t.type.toUpperCase(),
      Product: t.product?.name || "-",
      SKU: t.product?.sku || "-",
      Supplier: t.supplier?.name || "-",
      Performed_By: t.performer?.full_name || "-",
      Quantity: t.quantity,
      Price_Per_Unit: t.price_per_unit || 0,
      Total: t.quantity * (t.price_per_unit || 0),
      Reference: t.reference_no || "-",
      Notes: t.notes || "-",
    }))
    exportToExcel(data, "transaction-ledger-report", "Transactions")
  }

  function handleExportPDF() {
    const headers = ["Date", "Type", "Product", "Qty", "Price", "Total", "User"]
    const rows = transactions.map((t) => [
      formatDate(t.transaction_date),
      t.type.toUpperCase(),
      t.product?.name || "-",
      t.quantity,
      formatCurrency(t.price_per_unit || 0),
      formatCurrency(t.quantity * (t.price_per_unit || 0)),
      t.performer?.full_name || "-",
    ])
    exportToPDF("Unified Transaction Ledger", headers, rows, "transaction-ledger-report")
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Transaction Report</h1>
          <p className="text-muted-foreground">Unified ledger of all stock movements</p>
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
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">Total Transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-teal-600">{totalIncomingQty}</div>
            <p className="text-xs text-muted-foreground">Total Items In</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-orange-600">{totalOutgoingQty}</div>
            <p className="text-xs text-muted-foreground">Total Items Out</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-semibold text-emerald-600">IN: {formatCurrency(totalIncomingValue)}</div>
              <div className="text-sm font-semibold text-rose-600">OUT: {formatCurrency(totalOutgoingValue)}</div>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Transaction Values</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <CardTitle>Transactions Ledger</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="incoming">Incoming</SelectItem>
                  <SelectItem value="outgoing">Outgoing</SelectItem>
                </SelectContent>
              </Select>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-36" placeholder="From" />
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-36" placeholder="To" />
              {(dateFrom || dateTo || typeFilter !== 'all') && (
                <Button variant="ghost" size="sm" onClick={() => { setDateFrom(""); setDateTo(""); setTypeFilter("all") }}>Clear Filters</Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <PageLoader />
          ) : transactions.length === 0 ? (
            <EmptyState title="No transactions found" description="Adjust your filters." />
          ) : (
            <div className="overflow-auto max-h-[600px]">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-2 px-2">Date</th>
                    <th className="text-center py-2 px-2">Type</th>
                    <th className="text-left py-2 px-2">Product</th>
                    <th className="text-right py-2 px-2">Qty</th>
                    <th className="text-right py-2 px-2">Price</th>
                    <th className="text-right py-2 px-2">Total</th>
                    <th className="text-left py-2 px-2">Performer</th>
                    <th className="text-left py-2 px-2">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="py-2 px-2">{formatDate(t.transaction_date)}</td>
                      <td className="py-2 px-2 text-center">
                        <Badge variant={t.type === "incoming" ? "success" : "destructive"} className="uppercase text-[10px]">
                          {t.type}
                        </Badge>
                      </td>
                      <td className="py-2 px-2">
                        <div className="font-medium">{t.product?.name || "-"}</div>
                        <div className="text-[10px] font-mono text-muted-foreground">{t.product?.sku}</div>
                      </td>
                      <td className="py-2 px-2 text-right font-medium">{t.quantity}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(t.price_per_unit || 0)}</td>
                      <td className="py-2 px-2 text-right font-medium">{formatCurrency(t.quantity * (t.price_per_unit || 0))}</td>
                      <td className="py-2 px-2 text-muted-foreground text-xs">{t.performer?.full_name || "-"}</td>
                      <td className="py-2 px-2 text-muted-foreground text-xs">{t.reference_no || "-"}</td>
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
