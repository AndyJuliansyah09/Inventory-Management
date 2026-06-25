"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Package, Tags, Truck, ArrowDownCircle,
  ArrowUpCircle, Receipt, AlertTriangle, BarChart3, Users,
  Activity, ChevronLeft, ChevronRight, Box, ScanLine,
} from "lucide-react"
import { cn } from "@/lib/utils/cn"
import { useAuth } from "@/context/AuthContext"
import { useSidebar } from "@/context/SidebarContext"
import { useLocale } from "@/context/LocaleContext"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { APP_NAME } from "@/lib/utils/constants"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string
}

interface NavSection {
  label: string
  items: NavItem[]
  ownerOnly?: boolean
}

const navSections: NavSection[] = [
  {
    label: "Main",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Products", href: "/products", icon: Package },
      { title: "Barcode Search", href: "/products/barcode-search", icon: ScanLine },
    ],
  },
  {
    label: "Inventory",
    items: [
      { title: "Incoming Stock", href: "/stock/incoming", icon: ArrowDownCircle },
      { title: "Outgoing Stock", href: "/stock/outgoing", icon: ArrowUpCircle },
      { title: "Transactions", href: "/transactions", icon: Receipt },
    ],
  },
  {
    label: "Management",
    items: [
      { title: "Categories", href: "/categories", icon: Tags },
      { title: "Suppliers", href: "/suppliers", icon: Truck },
      { title: "Low Stock Alerts", href: "/alerts", icon: AlertTriangle },
    ],
  },
  {
    label: "Analytics",
    items: [
      { title: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  {
    label: "Admin",
    items: [
      { title: "Users", href: "/users", icon: Users },
      { title: "Activity Log", href: "/activity-log", icon: Activity },
    ],
    ownerOnly: true,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { profile } = useAuth()
  const { isCollapsed, toggleCollapse } = useSidebar()
  const { t } = useLocale()

  const isOwner = profile?.role === "owner"

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Box className="h-6 w-6 text-primary shrink-0" />
          {!isCollapsed && (
            <span className="font-bold text-lg">{APP_NAME}</span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navSections
          .filter((section) => !section.ownerOnly || isOwner)
          .map((section) => (
            <div key={section.label} className="mb-4">
              {!isCollapsed && (
                <p className="px-4 mb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t(section.label)}
                </p>
              )}
              {isCollapsed && <Separator className="mx-2 mb-2" />}
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "text-sidebar-foreground/70",
                      isCollapsed && "justify-center px-2"
                    )}
                    title={isCollapsed ? item.title : undefined}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!isCollapsed && <span>{t(item.title)}</span>}
                    {!isCollapsed && item.badge && (
                      <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapse}
          className="w-full justify-center"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="ml-2">{t("Collapse")}</span>
            </>
          )}
        </Button>
      </div>
    </aside>
  )
}
