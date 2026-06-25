"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Barcode, Search, ArrowLeft, ScanLine, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { getProductBySku } from "@/lib/actions/product.actions"
import { formatCurrency } from "@/lib/utils/format"
import type { ProductWithStatus } from "@/types/database.types"

export default function BarcodeSearchPage() {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [result, setResult] = useState<ProductWithStatus | null | undefined>(undefined) // undefined=not searched, null=not found
  const [loading, setLoading] = useState(false)
  const [lastQuery, setLastQuery] = useState("")

  // Auto-focus the input on mount — ready for USB barcode scanner
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSearch(sku = query) {
    if (!sku.trim()) return
    setLoading(true)
    setLastQuery(sku.trim())
    const res = await getProductBySku(sku.trim())
    setResult(res.data ?? null)
    setLoading(false)

    // If found, navigate directly to the product page
    if (res.data) {
      router.push(`/products/${res.data.id}`)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSearch()
    }
  }

  const stockStatusConfig = {
    in_stock: { label: "In Stock", variant: "success" as const },
    low_stock: { label: "Low Stock", variant: "warning" as const },
    out_of_stock: { label: "Out of Stock", variant: "destructive" as const },
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" asChild className="gap-2">
          <Link href="/products">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ScanLine className="h-6 w-6 text-primary" />
            Barcode Search
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Scan a barcode or type an SKU to find a product instantly
          </p>
        </div>
      </div>

      {/* Search Card */}
      <Card className="border-2 border-dashed border-primary/30 bg-primary/[0.02]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Barcode className="h-4 w-4 text-primary" />
            Scan or Type SKU
          </CardTitle>
          <CardDescription>
            Focus this field and scan with a USB barcode scanner — it submits automatically on Enter.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              id="barcode-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. SKU-ABC12345 or scan barcode…"
              className="font-mono text-lg h-12 flex-1"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
            />
            <Button
              id="barcode-search-btn"
              onClick={() => handleSearch()}
              disabled={loading || !query.trim()}
              className="h-12 px-6 gap-2"
            >
              <Search className="h-4 w-4" />
              {loading ? "Searching…" : "Search"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press <kbd className="px-1.5 py-0.5 rounded border bg-muted font-mono text-[10px]">Enter</kbd> to search immediately
          </p>
        </CardContent>
      </Card>

      {/* Result */}
      {result === null && (
        <Card className="border-destructive/30">
          <CardContent className="flex flex-col items-center justify-center py-10 gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Package className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <p className="font-semibold">Product not found</p>
              <p className="text-sm text-muted-foreground mt-1">
                No product with SKU <span className="font-mono font-semibold">&ldquo;{lastQuery}&rdquo;</span> exists.
              </p>
            </div>
            <Button variant="outline" onClick={() => { setQuery(""); setResult(undefined); inputRef.current?.focus() }}>
              Try again
            </Button>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card className="border-success/40 bg-success/[0.02]">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Product Found</CardTitle>
              <Badge variant={stockStatusConfig[result.stock_status].variant}>
                {stockStatusConfig[result.stock_status].label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Name</p>
                <p className="font-semibold">{result.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">SKU</p>
                <p className="font-mono font-semibold">{result.sku}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Category</p>
                <p className="font-medium">{result.category_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Current Stock</p>
                <p className="font-medium">{result.current_stock} {result.unit}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Selling Price</p>
                <p className="font-semibold">{formatCurrency(result.selling_price)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Supplier</p>
                <p className="font-medium">{result.supplier_name || "—"}</p>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button asChild className="flex-1">
                <Link href={`/products/${result.id}`}>View Product</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/products/${result.id}/barcode`}>View Barcode</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {result === undefined && (
        <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
          <p className="text-sm font-medium">How to use</p>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• <strong>USB barcode scanner:</strong> Point at a barcode and scan — the SKU auto-fills and submits</li>
            <li>• <strong>Manual:</strong> Type the SKU and press Enter or click Search</li>
            <li>• <strong>Auto-redirect:</strong> If a product is found, you&apos;ll be taken to its detail page</li>
          </ul>
        </div>
      )}
    </div>
  )
}
