"use client"

import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PageHeaderProps {
  title: string
  description?: string
  action?: {
    label: string
    href?: string
    onClick?: () => void
  }
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground">{description}</p>
        )}
      </div>
      {action && (
        <Button onClick={action.onClick} asChild={!!action.href}>
          {action.href ? (
            <a href={action.href}>
              <Plus className="mr-2 h-4 w-4" />
              {action.label}
            </a>
          ) : (
            <>
              <Plus className="mr-2 h-4 w-4" />
              {action.label}
            </>
          )}
        </Button>
      )}
    </div>
  )
}
