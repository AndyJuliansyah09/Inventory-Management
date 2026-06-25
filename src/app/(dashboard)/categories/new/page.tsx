"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/common/PageHeader"
import { createCategory } from "@/lib/actions/category.actions"

export default function NewCategoryPage() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const result = await createCategory(formData)

    if (result.error) {
      setError(typeof result.error === "string" ? result.error : "Validation failed. Please check your inputs.")
      setSubmitting(false)
      return
    }

    router.push("/categories")
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Add New Category"
        action={{ label: "Back to Categories", href: "/categories" }}
      />

      <form onSubmit={handleSubmit}>
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Category Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. Electronics"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Short description of the category..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex items-center gap-3">
                <Input
                  id="color"
                  name="color"
                  type="color"
                  defaultValue="#6366f1"
                  className="h-10 w-16 cursor-pointer p-1"
                />
                <span className="text-sm text-muted-foreground">
                  Pick a color to visually identify this category
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {error && (
          <p className="mt-4 text-sm text-destructive">{error}</p>
        )}

        <div className="mt-6 flex items-center gap-4">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Category"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/categories")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
