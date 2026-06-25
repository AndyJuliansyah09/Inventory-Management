import { Loader2 } from "lucide-react"

export function LoadingSpinner({ className }: { className?: string }) {
  return <Loader2 className={`animate-spin text-primary ${className || "h-6 w-6"}`} />
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4 animate-in fade-in duration-500">
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
        <LoadingSpinner className="h-10 w-10 relative z-10" />
      </div>
      <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading data...</p>
    </div>
  )
}
