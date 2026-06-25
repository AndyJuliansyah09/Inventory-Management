"use client"

import { useCallback, useState } from "react"
import { subDays, startOfMonth, startOfYear } from "date-fns"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLocale } from "@/context/LocaleContext"

// ─── Types ────────────────────────────────────────────────────────────────────

export type DateRange = { from: string; to: string }

interface AnalyticsFiltersProps {
  onRangeChange: (range: DateRange) => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildRange(filter: string, customStart: string, customEnd: string): DateRange {
  const now = new Date()
  const to = new Date().toISOString()

  switch (filter) {
    case "today":
      return { from: new Date(now.setHours(0, 0, 0, 0)).toISOString(), to }
    case "last7":
      return { from: subDays(now, 7).toISOString(), to }
    case "last30":
      return { from: subDays(now, 30).toISOString(), to }
    case "monthly":
      return { from: startOfMonth(now).toISOString(), to }
    case "yearly":
      return { from: startOfYear(now).toISOString(), to }
    case "custom":
      return {
        from: customStart ? new Date(customStart).toISOString() : subDays(now, 30).toISOString(),
        to: customEnd ? new Date(customEnd).toISOString() : to,
      }
    default:
      return { from: subDays(now, 30).toISOString(), to }
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AnalyticsFilters({ onRangeChange }: AnalyticsFiltersProps) {
  const { t } = useLocale()
  const [dateFilter, setDateFilter] = useState("last30")
  const [customStart, setCustomStart] = useState("")
  const [customEnd, setCustomEnd] = useState("")

  const handleFilterChange = useCallback(
    (filter: string) => {
      setDateFilter(filter)
      if (filter !== "custom") {
        onRangeChange(buildRange(filter, "", ""))
      }
    },
    [onRangeChange]
  )

  const handleApplyCustom = useCallback(() => {
    onRangeChange(buildRange("custom", customStart, customEnd))
  }, [customStart, customEnd, onRangeChange])

  return (
    <div className="flex flex-wrap items-center gap-2 bg-muted/50 p-2 rounded-lg border">
      <Select value={dateFilter} onValueChange={handleFilterChange}>
        <SelectTrigger className="w-[180px] bg-background">
          <SelectValue placeholder="Select Date Range" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today">{t("Today")}</SelectItem>
          <SelectItem value="last7">{t("Last 7 Days")}</SelectItem>
          <SelectItem value="last30">{t("Last 30 Days")}</SelectItem>
          <SelectItem value="monthly">{t("This Month")}</SelectItem>
          <SelectItem value="yearly">{t("This Year")}</SelectItem>
          <SelectItem value="custom">{t("Custom")}</SelectItem>
        </SelectContent>
      </Select>

      {dateFilter === "custom" && (
        <div className="flex items-center gap-2">
          <Input
            type="date"
            className="w-[140px] bg-background"
            value={customStart}
            onChange={(e) => setCustomStart(e.target.value)}
          />
          <span className="text-muted-foreground">to</span>
          <Input
            type="date"
            className="w-[140px] bg-background"
            value={customEnd}
            onChange={(e) => setCustomEnd(e.target.value)}
          />
          <Button size="sm" onClick={handleApplyCustom}>
            {t("Apply")}
          </Button>
        </div>
      )}
    </div>
  )
}
