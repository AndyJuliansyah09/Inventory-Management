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
import { getSupplier, updateSupplier } from "@/lib/actions/supplier.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { toast } from "sonner"

export default function EditSupplierPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [supplier, setSupplier] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const result = await getSupplier(id) as any
      if (result.data) {
        setSupplier(result.data)
      }
      setPageLoading(false)
    }
    load()
  }, [id])

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await updateSupplier(id, formData) as any
    setLoading(false)
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Validation failed")
    } else {
      toast.success("Supplier updated successfully")
      router.push("/suppliers")
    }
  }

  if (pageLoading) return <PageLoader />

  return (
    <div>
      <div className="mb-6">
        <Link href="/suppliers" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Suppliers
        </Link>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Edit Supplier</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Supplier Name</Label>
              <Input id="name" name="name" defaultValue={supplier?.name || ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_name">Contact Person</Label>
              <Input id="contact_name" name="contact_name" defaultValue={supplier?.contact_name || ""} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={supplier?.email || ""} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" defaultValue={supplier?.phone || ""} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea id="address" name="address" defaultValue={supplier?.address || ""} rows={2} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input id="city" name="city" defaultValue={supplier?.city || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" defaultValue={supplier?.notes || ""} rows={2} />
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Supplier
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/suppliers">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
