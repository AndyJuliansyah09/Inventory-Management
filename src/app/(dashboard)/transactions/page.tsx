"use client"

import { useEffect, useState, useCallback } from "react"
import { Receipt, ArrowDownCircle, ArrowUpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getTransactions } from "@/lib/actions/stock.actions"
import { formatDate, formatCurrency } from "@/lib/utils/format"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")

  const loadData = useCallback(async () => {
    setLoading(true)
    const params: any = { limit: 100 }
    if (typeFilter && typeFilter !== "all") params.type = typeFilter
    if (dateFrom) params.dateFrom = dateFrom
    if (dateTo) params.dateTo = dateTo
    const result = await getTransactions(params) as any
    if (result?.data) setTransactions(result.data || [])
    setLoading(false)
  }, [typeFilter, dateFrom, dateTo])

  useEffect(() => { loadData() }, [loadData])

  function resetFilters() {
    setTypeFilter("all")
    setDateFrom("")
    setDateTo("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">View all stock movements</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="incoming">Incoming</SelectItem>
                  <SelectItem value="outgoing">Outgoing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>From</Label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>To</Label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={resetFilters} className="w-full">Reset</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8"><PageLoader /></div>
          ) : transactions.length === 0 ? (
            <EmptyState title="No transactions found" description="Try adjusting your filters." icon={<Receipt className="h-12 w-12" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Product</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Supplier</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qty</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Price</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Stock Change</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">By</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">{formatDate(t.transaction_date)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={t.type === "incoming" ? "success" : "destructive"} className="gap-1">
                          {t.type === "incoming" ? <ArrowDownCircle className="h-3 w-3" /> : <ArrowUpCircle className="h-3 w-3" />}
                          {t.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{t.product?.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{t.product?.sku}</p>
                      </td>
                      <td className="px-4 py-3">{t.supplier?.name || "—"}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {t.type === "incoming" ? "+" : "-"}{t.quantity}
                      </td>
                      <td className="px-4 py-3 text-right">{t.price_per_unit ? formatCurrency(t.price_per_unit) : "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {t.stock_before} → {t.stock_after}
                      </td>
                      <td className="px-4 py-3">{t.reference_no || "—"}</td>
                      <td className="px-4 py-3">{t.performer?.full_name || "—"}</td>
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
