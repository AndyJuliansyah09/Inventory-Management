"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import Link from "next/link"
import {
  Bell, AlertTriangle, Activity, Package,
  CheckCheck, RefreshCw, X, ArrowDownCircle, ArrowUpCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils/cn"
import { getNotifications, type NotificationItem } from "@/lib/actions/notification.actions"
import { formatRelativeTime } from "@/lib/utils/format"

const LS_KEY = "notification_read_ids"

function loadReadIds(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set()
  } catch {
    return new Set()
  }
}

function saveReadIds(ids: Set<string>) {
  try {
    // Keep only the last 200 to avoid unbounded growth
    const arr = Array.from(ids).slice(-200)
    localStorage.setItem(LS_KEY, JSON.stringify(arr))
  } catch {
    // localStorage might be full or unavailable — ignore silently
  }
}

function NotificationIcon({ item }: { item: NotificationItem }) {
  if (item.type === "low_stock") {
    return item.severity === "out_of_stock" ? (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10">
        <Package className="h-4 w-4 text-destructive" />
      </div>
    ) : (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning/10">
        <AlertTriangle className="h-4 w-4 text-warning" />
      </div>
    )
  }

  if (item.type === "stock_movement") {
    return item.movement_type === "incoming" ? (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-success/10">
        <ArrowDownCircle className="h-4 w-4 text-success" />
      </div>
    ) : (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warning/10">
        <ArrowUpCircle className="h-4 w-4 text-warning" />
      </div>
    )
  }

  // activity type
  const actionColorMap: Record<string, string> = {
    create: "bg-success/10",
    delete: "bg-destructive/10",
    stock_incoming: "bg-success/10",
    stock_outgoing: "bg-warning/10",
  }
  const actionIconColorMap: Record<string, string> = {
    create: "text-success",
    delete: "text-destructive",
    stock_incoming: "text-success",
    stock_outgoing: "text-warning",
  }

  const bg = actionColorMap[item.action] ?? "bg-primary/10"
  const iconColor = actionIconColorMap[item.action] ?? "text-primary"

  return (
    <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", bg)}>
      <Activity className={cn("h-4 w-4", iconColor)} />
    </div>
  )
}

function NotificationRow({
  item,
  isRead,
  onDismiss,
  onClose,
}: {
  item: NotificationItem
  isRead: boolean
  onDismiss: (id: string) => void
  onClose: () => void
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 px-4 py-3 border-b last:border-0 transition-colors hover:bg-muted/30 group",
        !isRead && "bg-primary/[0.03]"
      )}
    >
      <NotificationIcon item={item} />
      <Link
        href={item.href}
        className="flex-1 min-w-0"
        onClick={() => { onDismiss(item.id); onClose() }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className={cn("text-sm font-medium leading-tight", isRead && "text-muted-foreground")}>
            {item.title}
          </p>
          {!isRead && (
            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">{item.message}</p>
        <p className="text-[10px] text-muted-foreground/60 mt-0.5">
          {formatRelativeTime(item.created_at)}
        </p>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => onDismiss(item.id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="px-4 py-2 bg-muted/40 border-b">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
    </div>
  )
}

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [read, setRead] = useState<Set<string>>(new Set())
  const panelRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  // Load persisted read IDs on mount
  useEffect(() => {
    setRead(loadReadIds())
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getNotifications()
      setNotifications(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function onPointerDown(e: PointerEvent) {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const unreadCount = notifications.filter((n) => !read.has(n.id)).length

  const markAllRead = () => {
    const newRead = new Set([...read, ...notifications.map((n) => n.id)])
    setRead(newRead)
    saveReadIds(newRead)
  }

  const dismiss = (id: string) => {
    setRead((prev) => {
      const next = new Set([...prev, id])
      saveReadIds(next)
      return next
    })
  }

  const stockAlerts = notifications.filter((n) => n.type === "low_stock")
  const stockMovements = notifications.filter((n) => n.type === "stock_movement")
  const activityItems = notifications.filter((n) => n.type === "activity")

  return (
    <div className="relative">
      <Button
        ref={btnRef}
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open notifications"
        id="notification-bell-btn"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div
          ref={panelRef}
          className="absolute right-0 top-10 z-50 w-[380px] rounded-xl border bg-card shadow-2xl ring-1 ring-border/50 flex flex-col max-h-[560px]"
          id="notification-panel"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-[10px] px-1.5 h-4">
                  {unreadCount}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={load}
                title="Refresh"
              >
                <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
              </Button>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={markAllRead}
                  title="Mark all read"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setOpen(false)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Body */}
          <div className="overflow-y-auto flex-1">
            {notifications.length === 0 && !loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
                <Bell className="h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground/60">No new notifications</p>
              </div>
            ) : (
              <>
                {/* Stock Alerts */}
                {stockAlerts.length > 0 && (
                  <div>
                    <SectionHeader label={`Stock Alerts (${stockAlerts.length})`} />
                    {stockAlerts.map((item) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        isRead={read.has(item.id)}
                        onDismiss={dismiss}
                        onClose={() => setOpen(false)}
                      />
                    ))}
                  </div>
                )}

                {/* Stock Movements */}
                {stockMovements.length > 0 && (
                  <div>
                    <SectionHeader label={`Stock Movements (${stockMovements.length})`} />
                    {stockMovements.map((item) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        isRead={read.has(item.id)}
                        onDismiss={dismiss}
                        onClose={() => setOpen(false)}
                      />
                    ))}
                  </div>
                )}

                {/* Recent Activity */}
                {activityItems.length > 0 && (
                  <div>
                    <SectionHeader label={`Recent Activity (${activityItems.length})`} />
                    {activityItems.map((item) => (
                      <NotificationRow
                        key={item.id}
                        item={item}
                        isRead={read.has(item.id)}
                        onDismiss={dismiss}
                        onClose={() => setOpen(false)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t px-4 py-2.5 flex items-center justify-between">
            <Link
              href="/alerts"
              className="text-xs text-primary hover:underline font-medium"
              onClick={() => setOpen(false)}
            >
              View all alerts →
            </Link>
            <Link
              href="/activity-log"
              className="text-xs text-muted-foreground hover:text-foreground hover:underline"
              onClick={() => setOpen(false)}
            >
              Activity log →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
