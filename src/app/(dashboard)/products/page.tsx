"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Pencil, Trash2, ChevronLeft, ChevronRight, Barcode, ScanLine } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { EmptyState } from "@/components/common/EmptyState"
import { ErrorState } from "@/components/common/ErrorState"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { getProducts, deleteProduct } from "@/lib/actions/product.actions"
import { getCategories } from "@/lib/actions/category.actions"
import { formatCurrency } from "@/lib/utils/format"
import { PAGE_SIZE } from "@/lib/utils/constants"
import type { ProductWithStatus, Category } from "@/types/database.types"

// ─── Sub-components ───────────────────────────────────────────────────────────

const STOCK_BADGE_CONFIG: Record<
  ProductWithStatus["stock_status"],
  { label: string; variant: "success" | "warning" | "destructive" }
> = {
  in_stock: { label: "In Stock", variant: "success" },
  low_stock: { label: "Low Stock", variant: "warning" },
  out_of_stock: { label: "Out of Stock", variant: "destructive" },
}

function StockBadge({ status }: { status: ProductWithStatus["stock_status"] }) {
  const { label, variant } = STOCK_BADGE_CONFIG[status]
  return <Badge variant={variant}>{label}</Badge>
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface DeleteDialog {
  open: boolean
  id: string
  name: string
}

const CLOSED_DIALOG: DeleteDialog = { open: false, id: "", name: "" }

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithStatus[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialog>(CLOSED_DIALOG)
  const [deleting, setDeleting] = useState(false)

  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  // Load category list once on mount
  useEffect(() => {
    getCategories().then((result) => {
      if (result.data) setCategories(result.data)
    })
  }, [])

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1)
  }, [search, categoryFilter])

  // Fetch products whenever filters or page change
  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await getProducts({
      search: search || undefined,
      category: categoryFilter !== "all" ? categoryFilter : undefined,
      page,
      limit: PAGE_SIZE,
    })

    if (result.error) {
      setError(result.error)
    } else {
      setProducts(result.data ?? [])
      setTotalCount(result.count ?? 0)
    }

    setLoading(false)
  }, [search, categoryFilter, page])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const handleDelete = async () => {
    setDeleting(true)
    await deleteProduct(deleteDialog.id)
    setDeleting(false)
    setDeleteDialog(CLOSED_DIALOG)
    loadProducts()
  }

  // ── Render states ──────────────────────────────────────────────────────────
  if (loading && products.length === 0) return <PageLoader />
  if (error && products.length === 0) return <ErrorState message={error} retry={loadProducts} />

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="outline" asChild>
          <Link href="/products/barcode-search" className="gap-2">
            <ScanLine className="h-4 w-4" />
            Scan Barcode
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Products"
        description="Manage your product inventory"
        action={{ label: "Add Product", href: "/products/new" }}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name or SKU..."
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Empty state */}
      {products.length === 0 && !loading ? (
        <EmptyState
          title="No products found"
          description="Get started by adding your first product."
          action={
            <Button asChild>
              <Link href="/products/new">Add Product</Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Product table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-mono text-sm">{product.sku}</TableCell>
                    <TableCell>
                      <Link href={`/products/${product.id}`} className="font-medium hover:underline">
                        {product.name}
                      </Link>
                    </TableCell>
                    <TableCell>{product.category_name ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      {product.current_stock} {product.unit}
                    </TableCell>
                    <TableCell>
                      <StockBadge status={product.stock_status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(product.selling_price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild title="View Barcode">
                          <Link href={`/products/${product.id}/barcode`}>
                            <Barcode className="h-4 w-4 text-muted-foreground" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" asChild title="Edit Product">
                          <Link href={`/products/${product.id}/edit`}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete Product"
                          onClick={() =>
                            setDeleteDialog({ open: true, id: product.id, name: product.name })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalCount)} of{" "}
                {totalCount}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteDialog.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleting}
      />
    </div>
  )
}
