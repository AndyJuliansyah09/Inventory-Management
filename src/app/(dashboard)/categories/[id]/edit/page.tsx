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
import { getCategory, updateCategory } from "@/lib/actions/category.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { toast } from "sonner"

export default function EditCategoryPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [category, setCategory] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const result = await getCategory(id) as any
      if (result.data) {
        setCategory(result.data)
      }
      setPageLoading(false)
    }
    load()
  }, [id])

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const result = await updateCategory(id, formData) as any
    setLoading(false)
    if (result?.error) {
      toast.error(typeof result.error === "string" ? result.error : "Validation failed")
    } else {
      toast.success("Category updated successfully")
      router.push("/categories")
    }
  }

  if (pageLoading) return <PageLoader />

  return (
    <div>
      <div className="mb-6">
        <Link href="/categories" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Categories
        </Link>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Edit Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Category Name</Label>
              <Input id="name" name="name" defaultValue={category?.name || ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" defaultValue={category?.description || ""} rows={3} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex items-center gap-2">
                <Input id="color" name="color" type="color" defaultValue={category?.color || "#6366f1"} className="w-20 h-9 p-1" />
                <span className="text-sm text-muted-foreground">Choose a display color</span>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Category
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/categories">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
