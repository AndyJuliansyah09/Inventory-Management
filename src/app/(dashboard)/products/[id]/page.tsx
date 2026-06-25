"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, Edit, Package, Barcode, Clock,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getProduct } from "@/lib/actions/product.actions"
import { getTransactions } from "@/lib/actions/stock.actions"
import { getActivityLogs } from "@/lib/actions/activity-log.actions"
import { formatCurrency, formatDate } from "@/lib/utils/format"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { ActivityTimeline } from "@/components/common/ActivityTimeline"

export default function ProductDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [product, setProduct] = useState<any>(null)
  const [transactions, setTransactions] = useState<any[]>([])
  const [activityLogs, setActivityLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [prodResult, txnResult, logsResult] = await Promise.all([
        getProduct(id),
        getTransactions({ product_id: id, limit: 20 }),
        getActivityLogs({ entity_id: id, limit: 10 }),
      ]) as any[]
      if (prodResult?.data) setProduct(prodResult.data)
      if (txnResult?.data) setTransactions(txnResult.data || [])
      if (logsResult?.data) setActivityLogs(logsResult.data || [])
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <PageLoader />
  if (!product) return <div className="text-center py-12">Product not found</div>

  const stockStatus = product.current_stock <= 0
    ? { label: "Out of Stock", variant: "destructive" as const }
    : product.current_stock <= product.minimum_stock
    ? { label: "Low Stock", variant: "warning" as const }
    : { label: "In Stock", variant: "success" as const }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Link href="/products" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Products
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href={`/products/${id}/barcode`}>
              <Barcode className="mr-2 h-4 w-4" />
              Barcode
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/products/${id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Product
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {product.name}
              </CardTitle>
              <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">SKU</p>
                <p className="font-medium font-mono">{product.sku}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Unit</p>
                <p className="font-medium">{product.unit || "pcs"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Purchase Price</p>
                <p className="font-medium">{formatCurrency(product.purchase_price)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Selling Price</p>
                <p className="font-medium">{formatCurrency(product.selling_price)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Stock</p>
                <p className="text-2xl font-bold">{product.current_stock}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Minimum Stock</p>
                <p className="font-medium">{product.minimum_stock}</p>
              </div>
            </div>
            {product.description && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="mt-1">{product.description}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Value (Purchase)</span>
              <span className="font-medium">{formatCurrency(product.current_stock * product.purchase_price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Total Value (Selling)</span>
              <span className="font-medium">{formatCurrency(product.current_stock * product.selling_price)}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Margin</span>
              <span className="font-medium text-green-600">
                {formatCurrency(product.selling_price - product.purchase_price)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Stock Transactions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent Stock Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">No transactions yet</p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2">Date</th>
                    <th className="text-left py-2 px-2">Type</th>
                    <th className="text-right py-2 px-2">Quantity</th>
                    <th className="text-right py-2 px-2">Price</th>
                    <th className="text-left py-2 px-2">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t: any) => (
                    <tr key={t.id} className="border-b last:border-0">
                      <td className="py-2 px-2">{formatDate(t.transaction_date)}</td>
                      <td className="py-2 px-2">
                        <Badge variant={t.type === "incoming" ? "success" : "destructive"}>
                          {t.type}
                        </Badge>
                      </td>
                      <td className="py-2 px-2 text-right">{t.quantity}</td>
                      <td className="py-2 px-2 text-right">{formatCurrency(t.price_per_unit || 0)}</td>
                      <td className="py-2 px-2 text-muted-foreground">{t.notes || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Activity Timeline
          </CardTitle>
          <CardDescription>
            History of changes made to this product
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityTimeline
            logs={activityLogs}
            showEntity={false}
            compact={false}
          />
          {activityLogs.length === 10 && (
            <div className="mt-4 pt-4 border-t text-center">
              <Link
                href="/activity-log"
                className="text-sm text-primary hover:underline"
              >
                View full activity log →
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
