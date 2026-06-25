// Pure server component — no "use client" needed.
// Renders the detailed analytics data tables.

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency, formatDate } from "@/lib/utils/format"

// ─── Types ────────────────────────────────────────────────────────────────────

interface Transaction {
  id: string
  type: "incoming" | "outgoing"
  quantity: number
  transaction_date: string
  price_per_unit: number | null
  product: { name: string } | null
}

interface NamedCount {
  name: string
  txCount: number
}

interface NamedQuantity {
  name: string
  quantity: number
  revenue: number
}

interface NamedStock {
  name: string
  stock: number
  sku: string
}

export interface TablesData {
  recentTransactions: Transaction[]
  topSellingProducts: NamedQuantity[]
  mostActiveProducts: NamedCount[]
  leastActiveProducts: NamedCount[]
  highestStockProducts: NamedStock[]
  lowestStockProducts: NamedStock[]
}

// ─── Table helpers ────────────────────────────────────────────────────────────

function EmptyRow({ cols }: { cols: number }) {
  return (
    <tr>
      <td colSpan={cols} className="p-6 text-center text-muted-foreground">
        No data available
      </td>
    </tr>
  )
}

const TH = "p-3 text-left"
const THR = "p-3 text-right"
const TD = "p-3"
const TDR = "p-3 text-right"
const ROW = "border-b last:border-0 hover:bg-muted/30"

// ─── Component ────────────────────────────────────────────────────────────────

export function AnalyticsTables({ tables }: { tables: TablesData }) {
  return (
    <Card className="shadow-sm border-t-4 border-t-primary">
      <CardHeader>
        <CardTitle>Detailed Analytics</CardTitle>
        <CardDescription>Comprehensive metrics and lists</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="transactions" className="w-full">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-start mb-6 border-b pb-2 rounded-none">
            {[
              { value: "transactions", label: "Recent Transactions" },
              { value: "topselling", label: "Top Selling" },
              { value: "mostactive", label: "Most Active" },
              { value: "leastactive", label: "Least Active" },
              { value: "higheststock", label: "Highest Stock" },
              { value: "loweststock", label: "Lowest Stock" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary rounded-full"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Recent Transactions */}
          <TabsContent value="transactions" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Date</th>
                    <th className={TH}>Type</th>
                    <th className={TH}>Product</th>
                    <th className={THR}>Qty</th>
                    <th className={THR}>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.recentTransactions.length > 0 ? (
                    tables.recentTransactions.map((t) => (
                      <tr key={t.id} className={ROW}>
                        <td className={TD}>{formatDate(t.transaction_date)}</td>
                        <td className={TD}>
                          <Badge
                            variant={t.type === "incoming" ? "success" : "destructive"}
                            className="uppercase text-[10px]"
                          >
                            {t.type}
                          </Badge>
                        </td>
                        <td className={`${TD} font-medium`}>{t.product?.name ?? "—"}</td>
                        <td className={TDR}>{t.quantity}</td>
                        <td className={TDR}>
                          {formatCurrency(t.quantity * (t.price_per_unit ?? 0))}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={5} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Top Selling */}
          <TabsContent value="topselling" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Product Name</th>
                    <th className={THR}>Qty Sold</th>
                    <th className={THR}>Revenue Generated</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.topSellingProducts.length > 0 ? (
                    tables.topSellingProducts.map((p, i) => (
                      <tr key={i} className={ROW}>
                        <td className={`${TD} font-medium flex items-center gap-2`}>
                          <Badge variant="outline" className="w-6 h-6 rounded-full flex items-center justify-center p-0">
                            {i + 1}
                          </Badge>
                          {p.name}
                        </td>
                        <td className={TDR}>{p.quantity}</td>
                        <td className={`${TDR} text-emerald-600 font-medium`}>
                          {formatCurrency(p.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={3} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Most Active */}
          <TabsContent value="mostactive" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Product Name</th>
                    <th className={THR}>Transaction Count</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.mostActiveProducts.length > 0 ? (
                    tables.mostActiveProducts.map((p, i) => (
                      <tr key={i} className={ROW}>
                        <td className={`${TD} font-medium`}>{p.name}</td>
                        <td className={TDR}>
                          <Badge variant="secondary">{p.txCount} txns</Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={2} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Least Active */}
          <TabsContent value="leastactive" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Product Name</th>
                    <th className={THR}>Transaction Count</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.leastActiveProducts.length > 0 ? (
                    tables.leastActiveProducts.map((p, i) => (
                      <tr key={i} className={ROW}>
                        <td className={`${TD} font-medium`}>{p.name}</td>
                        <td className={TDR}>
                          {p.txCount === 0 ? (
                            <Badge variant="outline" className="text-muted-foreground">0 txns</Badge>
                          ) : (
                            <Badge variant="secondary">{p.txCount} txns</Badge>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={2} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Highest Stock */}
          <TabsContent value="higheststock" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Product Name</th>
                    <th className={TH}>SKU</th>
                    <th className={THR}>Current Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.highestStockProducts.length > 0 ? (
                    tables.highestStockProducts.map((p, i) => (
                      <tr key={i} className={ROW}>
                        <td className={`${TD} font-medium`}>{p.name}</td>
                        <td className={`${TD} text-muted-foreground text-xs font-mono`}>{p.sku}</td>
                        <td className={`${TDR} font-bold text-indigo-600`}>{p.stock}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={3} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Lowest Stock */}
          <TabsContent value="loweststock" className="m-0 animate-in fade-in">
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className={TH}>Product Name</th>
                    <th className={TH}>SKU</th>
                    <th className={THR}>Current Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.lowestStockProducts.length > 0 ? (
                    tables.lowestStockProducts.map((p, i) => (
                      <tr key={i} className={ROW}>
                        <td className={`${TD} font-medium`}>{p.name}</td>
                        <td className={`${TD} text-muted-foreground text-xs font-mono`}>{p.sku}</td>
                        <td className={`${TDR} font-bold text-red-600`}>{p.stock}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRow cols={3} />
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
