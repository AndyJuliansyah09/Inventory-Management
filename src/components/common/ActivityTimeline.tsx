"use client"

import Link from "next/link"
import {
  PlusCircle, Edit, Trash2, Package, UserCog,
  UserCheck, UserX, ArrowDownCircle, ArrowUpCircle,
  Activity, RotateCcw, LogIn, LogOut,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils/cn"
import { formatRelativeTime, formatDateTime } from "@/lib/utils/format"

interface ActivityLogEntry {
  id: string
  action: string
  entity_type: string
  entity_id?: string | null
  entity_name?: string | null
  old_values?: Record<string, unknown> | null
  new_values?: Record<string, unknown> | null
  created_at: string
  user?: { full_name: string; email: string } | null
}

interface ActivityTimelineProps {
  logs: ActivityLogEntry[]
  showEntity?: boolean
  compact?: boolean
}

const ACTION_CONFIG: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>
    label: string
    dotColor: string
    badgeVariant: "success" | "destructive" | "warning" | "default" | "secondary"
    lineColor: string
  }
> = {
  create: {
    icon: PlusCircle,
    label: "Created",
    dotColor: "bg-success",
    badgeVariant: "success",
    lineColor: "border-success/30",
  },
  update: {
    icon: Edit,
    label: "Updated",
    dotColor: "bg-primary",
    badgeVariant: "default",
    lineColor: "border-primary/30",
  },
  delete: {
    icon: Trash2,
    label: "Deleted",
    dotColor: "bg-destructive",
    badgeVariant: "destructive",
    lineColor: "border-destructive/30",
  },
  stock_incoming: {
    icon: ArrowDownCircle,
    label: "Stock In",
    dotColor: "bg-success",
    badgeVariant: "success",
    lineColor: "border-success/30",
  },
  stock_outgoing: {
    icon: ArrowUpCircle,
    label: "Stock Out",
    dotColor: "bg-warning",
    badgeVariant: "warning",
    lineColor: "border-warning/30",
  },
  update_role: {
    icon: UserCog,
    label: "Role Changed",
    dotColor: "bg-warning",
    badgeVariant: "warning",
    lineColor: "border-warning/30",
  },
  activate_user: {
    icon: UserCheck,
    label: "Activated",
    dotColor: "bg-success",
    badgeVariant: "success",
    lineColor: "border-success/30",
  },
  deactivate_user: {
    icon: UserX,
    label: "Deactivated",
    dotColor: "bg-destructive",
    badgeVariant: "destructive",
    lineColor: "border-destructive/30",
  },
  login: {
    icon: LogIn,
    label: "Login",
    dotColor: "bg-primary",
    badgeVariant: "default",
    lineColor: "border-primary/30",
  },
  logout: {
    icon: LogOut,
    label: "Logout",
    dotColor: "bg-muted-foreground",
    badgeVariant: "secondary",
    lineColor: "border-muted",
  },
}

function getConfig(action: string) {
  return ACTION_CONFIG[action] ?? {
    icon: Activity,
    label: action.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    dotColor: "bg-muted-foreground",
    badgeVariant: "secondary" as const,
    lineColor: "border-muted",
  }
}

function DiffValues({ oldVals, newVals }: {
  oldVals?: Record<string, unknown> | null
  newVals?: Record<string, unknown> | null
}) {
  if (!oldVals && !newVals) return null
  const keys = Array.from(new Set([...Object.keys(oldVals ?? {}), ...Object.keys(newVals ?? {})]))
    .filter((k) => {
      const o = (oldVals ?? {})[k]
      const n = (newVals ?? {})[k]
      return o !== n
    })
    .slice(0, 5)

  if (keys.length === 0) return null

  return (
    <div className="mt-2 rounded-md border bg-muted/40 p-2.5 text-xs space-y-1">
      {keys.map((key) => (
        <div key={key} className="grid grid-cols-[auto_1fr_1fr] gap-x-2 items-start">
          <span className="text-muted-foreground font-medium min-w-[80px]">
            {key.replace(/_/g, " ")}
          </span>
          {oldVals && key in oldVals ? (
            <span className="text-destructive line-through truncate">
              {String((oldVals)[key] ?? "—")}
            </span>
          ) : <span />}
          {newVals && key in newVals ? (
            <span className="text-success truncate">
              {String((newVals)[key] ?? "—")}
            </span>
          ) : <span />}
        </div>
      ))}
    </div>
  )
}

export function ActivityTimeline({ logs, showEntity = true, compact = false }: ActivityTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <RotateCcw className="h-10 w-10 text-muted-foreground/30" />
        <p className="text-sm font-medium text-muted-foreground">No activity recorded yet</p>
        <p className="text-xs text-muted-foreground/60">
          Actions like creating or updating items will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-[19px] top-4 bottom-4 w-px bg-border" aria-hidden />

      <div className="space-y-0">
        {logs.map((log, idx) => {
          const config = getConfig(log.action)
          const Icon = config.icon
          const isLast = idx === logs.length - 1

          return (
            <div key={log.id} className="relative flex gap-4">
              {/* Dot + Icon */}
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center">
                <div
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border-2 border-background shadow-sm",
                    config.dotColor
                  )}
                >
                  <Icon className="h-3.5 w-3.5 text-white" />
                </div>
              </div>

              {/* Content */}
              <div
                className={cn(
                  "flex-1 pb-6 group",
                  isLast && "pb-0"
                )}
              >
                <div className={cn(
                  "rounded-lg border bg-card p-3 shadow-sm transition-shadow hover:shadow-md",
                  `border-l-2 ${config.lineColor}`
                )}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Action badge + entity */}
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Badge variant={config.badgeVariant} className="text-[10px] h-4 px-1.5">
                          {config.label}
                        </Badge>
                        {showEntity && (
                          <span className="text-xs text-muted-foreground font-medium capitalize">
                            {log.entity_type}
                          </span>
                        )}
                        {log.entity_name && (
                          <span className="text-xs font-semibold text-foreground truncate">
                            &ldquo;{log.entity_name}&rdquo;
                          </span>
                        )}
                      </div>

                      {/* User */}
                      <p className="text-sm text-muted-foreground">
                        by{" "}
                        <span className="font-medium text-foreground">
                          {log.user?.full_name ?? "System"}
                        </span>
                      </p>

                      {/* Diff values */}
                      {!compact && (
                        <DiffValues
                          oldVals={log.old_values as Record<string, unknown> | null}
                          newVals={log.new_values as Record<string, unknown> | null}
                        />
                      )}
                    </div>

                    {/* Timestamp */}
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-muted-foreground whitespace-nowrap" title={formatDateTime(log.created_at)}>
                        {formatRelativeTime(log.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
