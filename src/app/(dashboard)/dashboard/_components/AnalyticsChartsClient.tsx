"use client"

// All Recharts imports live here — this is the only client bundle for charts.
import {
  LineChart, Line,
  BarChart, Bar,
  PieChart, Pie,
  AreaChart, Area,
  XAxis, YAxis,
  CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, Cell,
} from "recharts"

const COLORS = [
  "#6366f1", "#ec4899", "#f59e0b", "#10b981",
  "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6",
]

const TOOLTIP_STYLE = {
  borderRadius: "8px",
  border: "none",
  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
}

const EMPTY_MSG = "No data found"

function Empty({ message = EMPTY_MSG }: { message?: string }) {
  return (
    <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
      {message}
    </div>
  )
}

// ─── Chart Variants ───────────────────────────────────────────────────────────

type ChartType = "area" | "line" | "pie" | "topSelling" | "lowStock"

interface Props {
  type: ChartType
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any[]
}

export function AnalyticsChartsClient({ type, data }: Props) {
  if (!data || data.length === 0) {
    const emptyMessages: Record<ChartType, string> = {
      area: EMPTY_MSG,
      line: EMPTY_MSG,
      pie: "No category data",
      topSelling: "No sales data available",
      lowStock: "No low stock items",
    }
    return <Empty message={emptyMessages[type]} />
  }

  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888" opacity={0.2} />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={10} axisLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend iconType="circle" />
          <Area type="monotone" dataKey="incoming" name="Incoming Stock" stroke="#10b981" fillOpacity={1} fill="url(#colorIncoming)" />
          <Area type="monotone" dataKey="outgoing" name="Outgoing Stock" stroke="#ef4444" fillOpacity={1} fill="url(#colorOutgoing)" />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888" opacity={0.2} />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} tickMargin={10} axisLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Line type="monotone" dataKey="growth" name="Net Growth" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    )
  }

  if (type === "pie") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
            {data.map((_entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP_STYLE} />
          <Legend iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  if (type === "topSelling") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="#888" opacity={0.2} />
          <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "transparent" }} contentStyle={TOOLTIP_STYLE} />
          <Bar dataKey="quantity" name="Qty Sold" fill="#ec4899" radius={[0, 4, 4, 0]} barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    )
  }

  // lowStock
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888" opacity={0.2} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10 }}
          tickFormatter={(val: string) => val.substring(0, 8) + "…"}
          axisLine={false}
          tickLine={false}
        />
        <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: "12px" }} />
        <Bar dataKey="currentStock" name="Current" fill="#ef4444" radius={[4, 4, 0, 0]} />
        <Bar dataKey="minStock" name="Minimum" fill="#fcd34d" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
