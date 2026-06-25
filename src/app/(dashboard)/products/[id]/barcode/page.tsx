"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Printer, Package, Barcode, Download, FileImage, FileCode2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { BarcodeDisplay, type BarcodeDisplayRef } from "@/components/common/BarcodeDisplay"
import { getProduct } from "@/lib/actions/product.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { formatCurrency } from "@/lib/utils/format"
import type { ProductWithStatus } from "@/types/database.types"

export default function BarcodePage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  const [product, setProduct] = useState<ProductWithStatus | null>(null)
  const [loading, setLoading] = useState(true)

  // Ref to the main preview barcode for download
  const barcodeRef = useRef<BarcodeDisplayRef>(null)

  useEffect(() => {
    async function load() {
      const result = await getProduct(id)
      if (result.data) setProduct(result.data)
      setLoading(false)
    }
    load()
  }, [id])

  const handlePrint = () => window.print()
  const handleDownloadPng = () => barcodeRef.current?.downloadPng(product?.sku ?? "barcode")
  const handleDownloadSvg = () => barcodeRef.current?.downloadSvg(product?.sku ?? "barcode")

  if (loading) return <PageLoader />
  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Package className="h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-lg font-semibold">Product not found</h2>
      </div>
    )
  }

  return (
    <>
      {/* Screen layout */}
      <div className="space-y-6 print:hidden">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.push(`/products/${id}`)}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Product
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleDownloadSvg} className="gap-2" id="download-svg-btn">
              <FileCode2 className="h-4 w-4" />
              Download SVG
            </Button>
            <Button variant="outline" onClick={handleDownloadPng} className="gap-2" id="download-png-btn">
              <FileImage className="h-4 w-4" />
              Download PNG
            </Button>
            <Button onClick={handlePrint} className="gap-2" id="print-barcode-btn">
              <Printer className="h-4 w-4" />
              Print Label
            </Button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Product Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Product Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Name</p>
                  <p className="font-semibold mt-0.5">{product.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">SKU</p>
                  <p className="font-mono font-semibold mt-0.5">{product.sku}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Category</p>
                  <p className="font-medium mt-0.5">{product.category_name || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Unit</p>
                  <p className="font-medium mt-0.5">{product.unit}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Selling Price</p>
                  <p className="font-semibold mt-0.5">{formatCurrency(product.selling_price)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Stock</p>
                  <Badge
                    variant={
                      product.stock_status === "out_of_stock"
                        ? "destructive"
                        : product.stock_status === "low_stock"
                        ? "warning"
                        : "success"
                    }
                    className="mt-0.5"
                  >
                    {product.current_stock} {product.unit}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Barcode Preview Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Barcode className="h-5 w-5 text-primary" />
                Barcode Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 gap-2">
                <BarcodeDisplay ref={barcodeRef} value={product.sku} width={2} height={80} displayValue />
              </div>
              <p className="text-xs text-muted-foreground text-center mt-3">
                Format: CODE128 · Value: <span className="font-mono font-semibold text-foreground">{product.sku}</span>
              </p>
              <div className="flex gap-2 mt-4 justify-center">
                <Button size="sm" variant="outline" onClick={handleDownloadSvg} className="gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  SVG
                </Button>
                <Button size="sm" variant="outline" onClick={handleDownloadPng} className="gap-1.5">
                  <Download className="h-3.5 w-3.5" />
                  PNG
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Label Sizes Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Label Sizes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "Small (40×20mm)", width: 1.5, height: 40 },
                { label: "Medium (60×30mm)", width: 2, height: 60 },
                { label: "Large (80×40mm)", width: 2.5, height: 80 },
              ].map((size) => (
                <div
                  key={size.label}
                  className="flex flex-col items-center gap-3 rounded-lg border bg-card p-4"
                >
                  <p className="text-xs font-medium text-muted-foreground">{size.label}</p>
                  <BarcodeDisplay
                    value={product.sku}
                    width={size.width}
                    height={size.height}
                    displayValue
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Print Layout */}
      <div className="hidden print:block">
        <div className="flex flex-wrap gap-4 p-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col items-center border border-gray-300 rounded p-3 w-[200px]"
              style={{ pageBreakInside: "avoid" }}
            >
              <p className="text-xs font-bold text-center mb-1 leading-tight">{product.name}</p>
              <BarcodeDisplay value={product.sku} width={1.5} height={50} displayValue />
              <Separator className="my-1" />
              <div className="flex justify-between w-full px-1">
                <span className="text-[10px] text-gray-600">{product.category_name || ""}</span>
                <span className="text-[10px] font-semibold">{formatCurrency(product.selling_price)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media print {
          body > * { display: none !important; }
          .print\\:block { display: block !important; }
        }
      `}</style>
    </>
  )
}
