// Server Component — this page is rendered on the server.
// Data is fetched before the HTML is sent to the browser,
// so the user sees real content immediately (no loading spinner on first visit).

import { subDays } from "date-fns"
import { getAnalyticsDashboardData } from "@/lib/actions/analytics.actions"
import { AnalyticsDashboardShell } from "./_components/AnalyticsDashboardShell"

export default async function DashboardPage() {
  // Fetch the default date range (last 30 days) on the server.
  // The shell component handles subsequent filter-triggered re-fetches client-side.
  const initialData = await getAnalyticsDashboardData(
    subDays(new Date(), 30).toISOString(),
    new Date().toISOString()
  )

  return <AnalyticsDashboardShell initialData={initialData} />
}
