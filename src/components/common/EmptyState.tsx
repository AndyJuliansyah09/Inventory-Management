import { FolderOpen } from "lucide-react"

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed rounded-xl bg-muted/10 animate-in fade-in duration-500">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform hover:scale-110">
        {icon || <FolderOpen className="h-10 w-10" />}
      </div>
      <h3 className="text-xl font-bold tracking-tight mb-2">{title}</h3>
      <p className="text-base text-muted-foreground max-w-sm mb-6">{description}</p>
      {action && <div className="animate-in slide-in-from-bottom-2">{action}</div>}
    </div>
  )
}
