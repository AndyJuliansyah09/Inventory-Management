"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProducts } from "@/lib/actions/product.actions"
import { getSuppliers } from "@/lib/actions/supplier.actions"
import { createIncomingStock } from "@/lib/actions/stock.actions"
import { toast } from "sonner"

export default function NewIncomingStockPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedSupplier, setSelectedSupplier] = useState("")

  useEffect(() => {
    async function load() {
      const [p, s] = await Promise.all([getProducts({ limit: 1000 }), getSuppliers()]) as any[]
      if (p?.data) setProducts(p.data || [])
      if (s?.data) setSuppliers(s.data || [])
    }
    load()
  }, [])

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await createIncomingStock(formData) as any
    setLoading(false)
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Validation failed")
      return
    }
    toast.success("Stock added successfully")
    router.push("/stock/incoming")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/stock/incoming"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Incoming Stock</h1>
          <p className="text-muted-foreground">Record stock received from a supplier</p>
        </div>
      </div>

      <form action={handleSubmit} className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Stock Information</CardTitle>
            <CardDescription>Enter details about the incoming stock</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="product_id">Product *</Label>
              <Select name="product_id" value={selectedProduct} onValueChange={setSelectedProduct} required>
                <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                <SelectContent>
                  {products.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier_id">Supplier</Label>
              <Select name="supplier_id" value={selectedSupplier} onValueChange={setSelectedSupplier}>
                <SelectTrigger><SelectValue placeholder="Select supplier (optional)" /></SelectTrigger>
                <SelectContent>
                  {suppliers.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input id="quantity" name="quantity" type="number" min="1" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_per_unit">Price per Unit</Label>
                <Input id="price_per_unit" name="price_per_unit" type="number" min="0" step="0.01" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference_no">Reference No</Label>
              <Input id="reference_no" name="reference_no" placeholder="PO-12345" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input id="notes" name="notes" placeholder="Additional notes..." />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Incoming Stock
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link href="/stock/incoming">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
