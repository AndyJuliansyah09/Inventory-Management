"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProduct, updateProduct } from "@/lib/actions/product.actions"
import { getCategories } from "@/lib/actions/category.actions"
import { getSuppliers } from "@/lib/actions/supplier.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { toast } from "sonner"

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [product, setProduct] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const [prodResult, catResult, supResult] = await Promise.all([
        getProduct(id),
        getCategories(),
        getSuppliers(),
      ]) as any[]
      if (prodResult?.data) setProduct(prodResult.data)
      if (catResult?.data) setCategories(catResult.data || [])
      if (supResult?.data) setSuppliers(supResult.data || [])
      setPageLoading(false)
    }
    load()
  }, [id])

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await updateProduct(id, formData) as any
    setLoading(false)
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Validation failed")
    } else {
      toast.success("Product updated successfully")
      router.push("/products")
    }
  }

  if (pageLoading) return <PageLoader />

  return (
    <div>
      <div className="mb-6">
        <Link href="/products" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Products
        </Link>
      </div>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Edit Product</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sku">Product Code (SKU)</Label>
                <Input id="sku" name="sku" defaultValue={product?.sku || ""} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" name="name" defaultValue={product?.name || ""} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" defaultValue={product?.description || ""} rows={2} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category_id">Category</Label>
                <Select name="category_id" defaultValue={product?.category_id || ""}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {categories.map((c: any) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier_id">Supplier</Label>
                <Select name="supplier_id" defaultValue={product?.supplier_id || ""}>
                  <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {suppliers.map((s: any) => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchase_price">Purchase Price</Label>
                <Input id="purchase_price" name="purchase_price" type="number" step="0.01" defaultValue={product?.purchase_price || 0} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="selling_price">Selling Price</Label>
                <Input id="selling_price" name="selling_price" type="number" step="0.01" defaultValue={product?.selling_price || 0} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Select name="unit" defaultValue={product?.unit || "pcs"}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pcs">pcs</SelectItem>
                    <SelectItem value="box">box</SelectItem>
                    <SelectItem value="set">set</SelectItem>
                    <SelectItem value="pair">pair</SelectItem>
                    <SelectItem value="unit">unit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minimum_stock">Minimum Stock</Label>
                <Input id="minimum_stock" name="minimum_stock" type="number" defaultValue={product?.minimum_stock || 5} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maximum_stock">Maximum Stock (optional)</Label>
                <Input id="maximum_stock" name="maximum_stock" type="number" defaultValue={product?.maximum_stock || ""} />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Product
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/products">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
