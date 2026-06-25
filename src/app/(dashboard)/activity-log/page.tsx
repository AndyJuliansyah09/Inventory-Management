"use client"

import { useEffect, useState, useCallback } from "react"
import { Activity, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getActivityLogs } from "@/lib/actions/activity-log.actions"
import { PageLoader } from "@/components/common/LoadingSpinner"
import { ActivityTimeline } from "@/components/common/ActivityTimeline"
import { ChevronLeft, ChevronRight } from "lucide-react"

const LIMIT = 20

export default function ActivityLogPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionFilter, setActionFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    const result = await getActivityLogs({
      page,
      limit: LIMIT,
      action: actionFilter === "all" ? undefined : actionFilter,
    }) as any
    if (result?.data) {
      setLogs(result.data || [])
      setTotal(result.count || 0)
    }
    setLoading(false)
  }, [page, actionFilter])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => { setPage(1) }, [actionFilter])

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Activity Log</h1>
          <p className="text-muted-foreground mt-1">Audit trail of all system activities</p>
        </div>
        {total > 0 && (
          <Badge variant="secondary" className="gap-1.5">
            <Clock className="h-3 w-3" />
            {total} events
          </Badge>
        )}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Timeline
              </CardTitle>
              <CardDescription className="mt-1">
                A chronological trail of all actions performed in the system
              </CardDescription>
            </div>
            <Select
              value={actionFilter}
              onValueChange={(v) => { setActionFilter(v); setPage(1) }}
            >
              <SelectTrigger className="w-48" id="activity-log-filter">
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="stock_incoming">Stock Incoming</SelectItem>
                <SelectItem value="stock_outgoing">Stock Outgoing</SelectItem>
                <SelectItem value="update_role">Role Change</SelectItem>
                <SelectItem value="activate_user">Activate User</SelectItem>
                <SelectItem value="deactivate_user">Deactivate User</SelectItem>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="logout">Logout</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <PageLoader />
          ) : (
            <>
              <ActivityTimeline logs={logs} showEntity />

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-6 border-t mt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {page} of {totalPages} &nbsp;·&nbsp; {total} total events
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
