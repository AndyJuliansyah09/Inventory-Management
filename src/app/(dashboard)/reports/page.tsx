"use client"

import Link from "next/link"
import { BarChart3, Package, ArrowDownCircle, ArrowUpCircle, Truck, Receipt, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/common/PageHeader"

const reports = [
  {
    title: "Inventory Report",
    description: "View current inventory status, stock levels, and valuation across all products.",
    href: "/reports/inventory",
    icon: Package,
    color: "text-blue-600",
  },
  {
    title: "Incoming Stock Report",
    description: "Track all incoming stock transactions with supplier details and costs.",
    href: "/reports/incoming",
    icon: ArrowDownCircle,
    color: "text-green-600",
  },
  {
    title: "Outgoing Stock Report",
    description: "Monitor all outgoing stock transactions, sales, and distribution records.",
    href: "/reports/outgoing",
    icon: ArrowUpCircle,
    color: "text-red-600",
  },
  {
    title: "Supplier Report",
    description: "View aggregate supplier performance, total items supplied, and spend.",
    href: "/reports/supplier",
    icon: Truck,
    color: "text-purple-600",
  },
  {
    title: "Transaction Report",
    description: "A complete unified ledger of all stock movements (incoming and outgoing).",
    href: "/reports/transaction",
    icon: Receipt,
    color: "text-amber-600",
  },
  {
    title: "Low Stock Report",
    description: "Detailed analysis of items currently at or below minimum stock levels.",
    href: "/reports/low-stock",
    icon: AlertTriangle,
    color: "text-rose-600",
  },
]

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        description="Generate and export reports for inventory, stock movements, and more."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((report) => (
          <Link key={report.href} href={report.href}>
            <Card className="h-full transition-colors hover:border-primary hover:shadow-md cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg bg-muted p-2 ${report.color}`}>
                    <report.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">{report.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
