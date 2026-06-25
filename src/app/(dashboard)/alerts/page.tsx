"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, Package } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { getProducts } from "@/lib/actions/product.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { EmptyState } from "@/components/common/EmptyState"

export default function AlertsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const result = await getProducts({ limit: 1000, status: "low_stock" }) as any
      if (result?.data) setProducts(result.data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Low Stock Alerts</h1>
        <p className="text-muted-foreground">Products that need restocking</p>
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              title="All stocked up!"
              description="No products are currently low on stock."
              icon={<Package className="h-12 w-12 text-success" />}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {products.map((p: any) => {
            const percentage = Math.round((p.current_stock / p.minimum_stock) * 100)
            const isOut = p.current_stock === 0
            return (
              <Card key={p.id} className="border-l-4 border-l-destructive">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-full bg-destructive/10 p-3">
                        <AlertTriangle className="h-6 w-6 text-destructive" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{p.name}</h3>
                        <p className="text-sm text-muted-foreground">{p.sku} · {p.category_name || "No category"}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={isOut ? "destructive" : "warning"} className="mb-2">
                        {isOut ? "Out of Stock" : "Low Stock"}
                      </Badge>
                      <div className="text-sm text-muted-foreground">
                        <span className="text-2xl font-bold text-foreground">{p.current_stock}</span>
                        <span> / {p.minimum_stock} min</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex-1 max-w-xs">
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${isOut ? "bg-destructive" : percentage < 50 ? "bg-warning" : "bg-success"}`}
                          style={{ width: `${Math.min(100, percentage)}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{percentage}% of minimum stock</p>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/products/${p.id}`}>View Product</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
