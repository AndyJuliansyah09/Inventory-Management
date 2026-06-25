"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/common/PageHeader"
import { SearchInput } from "@/components/common/SearchInput"
import { EmptyState } from "@/components/common/EmptyState"
import { ErrorState } from "@/components/common/ErrorState"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { getSuppliers, deleteSupplier } from "@/lib/actions/supplier.actions"
import type { Supplier } from "@/types/database.types"

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string; name: string }>({
    open: false, id: "", name: "",
  })
  const [deleting, setDeleting] = useState(false)

  const loadSuppliers = useCallback(async () => {
    setLoading(true)
    setError(null)
    const result = await getSuppliers()
    if (result.error) {
      setError(result.error)
    } else {
      setSuppliers(result.data || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadSuppliers()
  }, [loadSuppliers])

  const handleDelete = async () => {
    setDeleting(true)
    await deleteSupplier(deleteDialog.id)
    setDeleting(false)
    setDeleteDialog({ open: false, id: "", name: "" })
    loadSuppliers()
  }

  const filtered = suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.contact_name?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
    (s.email?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
    (s.city?.toLowerCase().includes(search.toLowerCase()) ?? false)
  )

  if (loading && suppliers.length === 0) return <PageLoader />
  if (error && suppliers.length === 0) return <ErrorState message={error} retry={loadSuppliers} />

  return (
    <div className="space-y-4">
      <PageHeader
        title="Suppliers"
        description="Manage your product suppliers"
        action={{ label: "Add Supplier", href: "/suppliers/new" }}
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search suppliers..."
      />

      {filtered.length === 0 && !loading ? (
        <EmptyState
          title="No suppliers found"
          description="Get started by adding your first supplier."
          action={
            <Button asChild>
              <Link href="/suppliers/new">Add Supplier</Link>
            </Button>
          }
        />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>City</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((supplier) => (
                <TableRow key={supplier.id}>
                  <TableCell className="font-medium">{supplier.name}</TableCell>
                  <TableCell className="text-muted-foreground">{supplier.contact_name || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {supplier.email ? (
                      <a href={`mailto:${supplier.email}`} className="hover:underline">
                        {supplier.email}
                      </a>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{supplier.phone || "—"}</TableCell>
                  <TableCell className="text-muted-foreground">{supplier.city || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/suppliers/${supplier.id}/edit`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteDialog({ open: true, id: supplier.id, name: supplier.name })}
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
      )}

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
        title="Delete Supplier"
        description={`Are you sure you want to delete "${deleteDialog.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleting}
      />
    </div>
  )
}
