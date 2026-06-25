export const APP_NAME = "InvenTrack"
export const APP_DESCRIPTION = "Inventory Management System for Computer Accessories"

export const USER_ROLES = {
  OWNER: "owner",
  STAFF: "staff",
} as const

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES]

export const STOCK_STATUS = {
  IN_STOCK: "in_stock",
  LOW_STOCK: "low_stock",
  OUT_OF_STOCK: "out_of_stock",
} as const

export type StockStatus = (typeof STOCK_STATUS)[keyof typeof STOCK_STATUS]

export const TRANSACTION_TYPES = {
  INCOMING: "incoming",
  OUTGOING: "outgoing",
} as const

export type TransactionType = (typeof TRANSACTION_TYPES)[keyof typeof TRANSACTION_TYPES]

export const PAGE_SIZE = 10
export const PAGE_SIZE_OPTIONS = [10, 20, 50]

export const OWNER_ROUTES = ["/users", "/activity-log"]

export const PRODUCT_UNITS = ["pcs", "box", "set", "pair", "unit"] as const

export const CATEGORY_COLORS = [
  "#6366f1", "#8b5cf6", "#a855f7", "#d946ef",
  "#ec4899", "#f43f5e", "#ef4444", "#f97316",
  "#eab308", "#84cc16", "#22c55e", "#14b8a6",
  "#06b6d4", "#0ea5e9", "#3b82f6", "#2563eb",
] as const
