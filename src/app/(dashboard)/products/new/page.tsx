"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/common/PageHeader"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { createProduct } from "@/lib/actions/product.actions"
import { generateSku } from "@/lib/utils/sku"
import { getCategories } from "@/lib/actions/category.actions"
import { getSuppliers } from "@/lib/actions/supplier.actions"
import type { Category, Supplier } from "@/types/database.types"

const UNITS = ["pcs", "box", "set", "pair", "unit"]

export default function NewProductPage() {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sku, setSku] = useState("")

  useEffect(() => {
    async function loadOptions() {
      const [catResult, supResult] = await Promise.all([getCategories(), getSuppliers()])
      if (catResult.data) setCategories(catResult.data)
      if (supResult.data) setSuppliers(supResult.data)
      setLoading(false)
    }
    loadOptions()
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await createProduct(formData)

    if (result.error) {
      setError(typeof result.error === "string" ? result.error : "Validation failed. Please check your inputs.")
      setSubmitting(false)
      return
    }

    router.push("/products")
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6">
      <PageHeader title="Add New Product" action={{ label: "Back to Products", href: "/products" }} />

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Information */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <div className="flex gap-2">
                  <Input
                    id="sku"
                    name="sku"
                    placeholder="e.g. PRD-001"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0 gap-1.5"
                    onClick={() => setSku(generateSku())}
                    title="Auto-generate SKU"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Generate
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input id="name" name="name" placeholder="e.g. Widget Pro" required />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Product description..." rows={3} />
              </div>
            </CardContent>
          </Card>

          {/* Classification */}
          <Card>
            <CardHeader>
              <CardTitle>Classification</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="category_id">Category</Label>
                <Select name="category_id">
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier_id">Supplier</Label>
                <Select name="supplier_id">
                  <SelectTrigger>
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((sup) => (
                      <SelectItem key={sup.id} value={sup.id}>
                        {sup.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Select name="unit" defaultValue="pcs">
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Stock & Pricing */}
          <Card>
            <CardHeader>
              <CardTitle>Stock & Pricing</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="purchase_price">Purchase Price *</Label>
                <Input id="purchase_price" name="purchase_price" type="number" min="0" step="0.01" placeholder="0.00" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="selling_price">Selling Price *</Label>
                <Input id="selling_price" name="selling_price" type="number" min="0" step="0.01" placeholder="0.00" required />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="current_stock">Current Stock *</Label>
                <Input id="current_stock" name="current_stock" type="number" min="0" step="1" placeholder="0" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minimum_stock">Minimum Stock *</Label>
                <Input id="minimum_stock" name="minimum_stock" type="number" min="0" step="1" placeholder="5" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maximum_stock">Maximum Stock</Label>
                <Input id="maximum_stock" name="maximum_stock" type="number" min="0" step="1" placeholder="Optional" />
              </div>
            </CardContent>
          </Card>
        </div>

        {error && (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        )}

        <div className="mt-6 flex items-center gap-4">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Product"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/products")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
