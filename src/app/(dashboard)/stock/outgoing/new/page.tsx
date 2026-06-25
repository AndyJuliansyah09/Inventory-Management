"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { getProducts } from "@/lib/actions/product.actions"
import { createOutgoingStock } from "@/lib/actions/stock.actions"
import { toast } from "sonner"

export default function NewOutgoingStockPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [quantity, setQuantity] = useState("")
  const [stockError, setStockError] = useState("")

  useEffect(() => {
    async function load() {
      const result = await getProducts({ limit: 1000 }) as any
      if (result?.data) setProducts(result.data || [])
    }
    load()
  }, [])

  const currentProduct = products.find((p: any) => p.id === selectedProduct)
  const currentStock = currentProduct?.current_stock || 0

  useEffect(() => {
    if (currentProduct && quantity) {
      const qty = parseInt(quantity)
      if (qty > currentStock) {
        setStockError(`Insufficient stock. Only ${currentStock} available.`)
      } else {
        setStockError("")
      }
    } else {
      setStockError("")
    }
  }, [selectedProduct, quantity, currentStock, currentProduct])

  async function handleSubmit(formData: FormData) {
    if (stockError) {
      toast.error(stockError)
      return
    }
    setLoading(true)
    const result = await createOutgoingStock(formData) as any
    setLoading(false)
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Validation failed")
      return
    }
    toast.success("Outgoing stock recorded successfully")
    router.push("/stock/outgoing")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/stock/outgoing"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Outgoing Stock</h1>
          <p className="text-muted-foreground">Record stock shipped or sold</p>
        </div>
      </div>

      <form action={handleSubmit} className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Stock Information</CardTitle>
            <CardDescription>Enter details about the outgoing stock</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product_id">Product *</Label>
              <Select name="product_id" value={selectedProduct} onValueChange={setSelectedProduct} required>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {products.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Stock: {p.current_stock}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentProduct && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Available stock:</span>
                  <Badge variant={currentStock <= currentProduct.minimum_stock ? "destructive" : "success"}>
                    {currentStock}
                  </Badge>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
                {stockError && (
                  <div className="flex items-center gap-1 text-sm text-destructive">
                    <AlertTriangle className="h-3 w-3" />
                    {stockError}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_per_unit">Price per Unit</Label>
                <Input id="price_per_unit" name="price_per_unit" type="number" min="0" step="0.01" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference_no">Reference No</Label>
              <Input id="reference_no" name="reference_no" placeholder="SO-12345" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" name="notes" placeholder="Additional notes..." />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading || !!stockError}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Outgoing Stock
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/stock/outgoing">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
