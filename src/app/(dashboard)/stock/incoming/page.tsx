"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowDownCircle, Plus } from "lucide-react"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getTransactions } from "@/lib/actions/stock.actions"
import { getSuppliers } from "@/lib/actions/supplier.actions"
import { formatDate, formatCurrency } from "@/lib/utils/format"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function IncomingStockPage() {
  const [transactions, setTransactions] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    const [txnResult, supResult] = await Promise.all([
      getTransactions({ type: "incoming", limit: 50 }),
      getSuppliers(),
    ]) as any[]
    if (txnResult?.data) setTransactions(txnResult.data || [])
    if (supResult?.data) setSuppliers(supResult.data || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Incoming Stock</h1>
          <p className="text-muted-foreground">Track stock received from suppliers</p>
        </div>
        <Button asChild>
          <Link href="/stock/incoming/new">
            <Plus className="mr-2 h-4 w-4" /> Add Incoming
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <EmptyState title="No incoming stock" description="Add your first incoming stock transaction." icon={<ArrowDownCircle className="h-12 w-12" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Product</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Supplier</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Qty</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Price</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Reference</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">{formatDate(t.transaction_date)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{t.product?.name || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">{t.product?.sku}</p>
                      </td>
                      <td className="px-4 py-3">{t.supplier?.name || "—"}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        <Badge variant="success">+{t.quantity}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">{t.price_per_unit ? formatCurrency(t.price_per_unit) : "—"}</td>
                      <td className="px-4 py-3">{t.reference_no || "—"}</td>
                      <td className="px-4 py-3 max-w-[200px] truncate">{t.notes || "—"}</td>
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
