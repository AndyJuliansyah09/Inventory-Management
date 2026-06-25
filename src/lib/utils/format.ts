import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from "date-fns"

// Cache Intl formatters — creating these objects is expensive.
// Reusing them across calls is a free performance win.
const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
})

const numberFormatter = new Intl.NumberFormat("en-US")

// ─── Date Formatting ──────────────────────────────────────────────────────────

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMM dd, yyyy")
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMM dd, yyyy HH:mm")
}

export function formatTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "HH:mm")
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date
  if (isToday(d)) return `Today, ${format(d, "HH:mm")}`
  if (isYesterday(d)) return `Yesterday, ${format(d, "HH:mm")}`
  return formatDistanceToNow(d, { addSuffix: true })
}

// ─── Number Formatting ────────────────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount)
}

export function formatNumber(num: number): string {
  return numberFormatter.format(num)
}

export function formatPercentage(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`
}

// ─── String Utilities ─────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}
