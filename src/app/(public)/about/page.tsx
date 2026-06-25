"use client"

import { Server, Database, Code2, Cpu, Target, BookOpen, TrendingUp, FileBarChart } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useLocale } from "@/context/LocaleContext"

export default function AboutPage() {
  const { t } = useLocale()

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 max-w-5xl animate-in fade-in duration-500">
      <div className="text-center mb-20">
        <Badge variant="outline" className="mb-4 text-sm px-3 py-1">{t("about.badge")}</Badge>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-5">
          {t("about.title")}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          {t("about.desc")}
        </p>
      </div>

      <div className="space-y-20">

        {/* Problem Statement */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-xl">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.problem.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.problem.subtitle")}</p>
            </div>
          </div>
          <div className="prose prose-lg dark:prose-invert max-w-none text-muted-foreground space-y-4">
            <p>{t("about.problem.p1")}</p>
            <p>{t("about.problem.p2")}</p>
          </div>
        </section>

        {/* Business Challenges */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-xl">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.challenges.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.challenges.subtitle")}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: t("about.challenges.1.title"), desc: t("about.challenges.1.desc") },
              { title: t("about.challenges.2.title"), desc: t("about.challenges.2.desc") },
              { title: t("about.challenges.3.title"), desc: t("about.challenges.3.desc") },
              { title: t("about.challenges.4.title"), desc: t("about.challenges.4.desc") },
              { title: t("about.challenges.5.title"), desc: t("about.challenges.5.desc") },
              { title: t("about.challenges.6.title"), desc: t("about.challenges.6.desc") },
            ].map((item, i) => (
              <div key={i} className="bg-card border rounded-xl p-5 hover:shadow-sm transition-shadow">
                <h3 className="font-semibold text-base mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Project Goals */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.goals.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.goals.subtitle")}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              { num: "01", title: t("about.goals.1.title"), desc: t("about.goals.1.desc") },
              { num: "02", title: t("about.goals.2.title"), desc: t("about.goals.2.desc") },
              { num: "03", title: t("about.goals.3.title"), desc: t("about.goals.3.desc") },
              { num: "04", title: t("about.goals.4.title"), desc: t("about.goals.4.desc") },
            ].map((g) => (
              <div key={g.num} className="flex gap-4 p-5 bg-card border rounded-xl hover:shadow-sm transition-shadow">
                <span className="text-4xl font-black text-primary/20 leading-none shrink-0">{g.num}</span>
                <div>
                  <h3 className="font-bold mb-1">{g.title}</h3>
                  <p className="text-muted-foreground text-sm">{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Solution Overview */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
              <Code2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.solution.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.solution.subtitle")}</p>
            </div>
          </div>
          <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
            {t("about.solution.desc")}
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: t("about.solution.1.title"), desc: t("about.solution.1.desc") },
              { label: t("about.solution.2.title"), desc: t("about.solution.2.desc") },
              { label: t("about.solution.3.title"), desc: t("about.solution.3.desc") },
            ].map((s, i) => (
              <div key={i} className="bg-primary/5 border border-primary/20 rounded-xl p-5">
                <h4 className="font-bold text-primary mb-2">{s.label}</h4>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Architecture */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-xl">
              <Server className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.architecture.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.architecture.subtitle")}</p>
            </div>
          </div>

          {/* Tech stack grid */}
          <div className="bg-muted/30 border rounded-2xl p-8 mb-8">
            <h3 className="text-lg font-bold mb-6 text-center">{t("landing.tech.badge")}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                { name: "Next.js 16", sub: "App Router + RSC" },
                { name: "Supabase", sub: "PostgreSQL + Auth" },
                { name: "Tailwind v4", sub: "Styling + Dark Mode" },
                { name: "Recharts", sub: "Data Visualization" },
                { name: "React Hook Form", sub: "Form Management" },
                { name: "Zod", sub: "Schema Validation" },
                { name: "jsPDF + XLSX", sub: "Report Export" },
                { name: "jsBarcode", sub: "Barcode Generation" },
              ].map((t, i) => (
                <div key={i} className="bg-background rounded-xl p-4 border hover:border-primary/30 transition-colors">
                  <div className="font-bold text-sm text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.sub}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex gap-4 p-5 bg-card border rounded-xl">
              <Database className="h-8 w-8 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg mb-1">{t("about.architecture.db.title")}</h4>
                <p className="text-muted-foreground">{t("about.architecture.db.desc")}</p>
              </div>
            </div>
            <div className="flex gap-4 p-5 bg-card border rounded-xl">
              <Code2 className="h-8 w-8 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-lg mb-1">{t("about.architecture.fe.title")}</h4>
                <p className="text-muted-foreground">{t("about.architecture.fe.desc")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Analytics Capabilities */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-violet-100 dark:bg-violet-900/30 text-violet-600 rounded-xl">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.analytics.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.analytics.subtitle")}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              "KPI Cards: Total produk, nilai inventaris, stok masuk/keluar, item low stock",
              "Area Chart: Tren pergerakan stok harian dalam rentang waktu terfilter",
              "Line Chart: Pertumbuhan inventaris kumulatif over time",
              "Bar Chart: Top 10 produk terlaris berdasarkan kuantitas keluar",
              "Bar Chart: Analisis stok rendah — current vs minimum stock side-by-side",
              "Pie Chart: Distribusi kategori produk berdasarkan jumlah item",
              "Tabel Top Selling: Produk dengan revenue dan kuantitas tertinggi",
              "Tabel Most/Least Active: Produk berdasarkan frekuensi transaksi",
              "Dynamic Date Filter: Today, 7D, 30D, Monthly, Yearly, Custom Range",
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="h-1.5 w-1.5 rounded-full bg-primary shrink-0 mt-2" />
                <span className="text-sm text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Reporting Capabilities */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <div className="p-2.5 bg-teal-100 dark:bg-teal-900/30 text-teal-600 rounded-xl">
              <FileBarChart className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{t("about.reporting.title")}</h2>
              <p className="text-sm text-muted-foreground">{t("about.reporting.subtitle")}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: t("Inventory Report"), desc: "Status stok, nilai, dan harga semua produk aktif" },
              { title: t("Incoming Stock Report"), desc: "Riwayat penerimaan barang dengan detail supplier dan biaya" },
              { title: t("Outgoing Stock Report"), desc: "Riwayat penjualan dan distribusi barang" },
              { title: t("Supplier Report"), desc: "Performa pemasok: total item dipasok dan total spend" },
              { title: t("Transaction Report"), desc: "Unified ledger seluruh pergerakan stok (IN + OUT)" },
              { title: t("Low Stock Report"), desc: "Item di bawah minimum stock dengan estimasi biaya restock dan urgency badge" },
            ].map((r, i) => (
              <div key={i} className="bg-card border rounded-xl p-5 hover:border-primary/30 transition-colors">
                <h4 className="font-bold text-sm mb-1">{r.title}</h4>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
                <div className="flex gap-1.5 mt-3">
                  <Badge variant="outline" className="text-[10px]">Excel</Badge>
                  <Badge variant="outline" className="text-[10px]">PDF</Badge>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Future Roadmap */}
        <section>
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <h2 className="text-2xl font-bold">{t("about.roadmap.title")}</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {[
              { label: "Multi-Warehouse", desc: "Dukungan banyak lokasi gudang dengan transfer antar gudang", planned: true },
              { label: "RBAC Granular", desc: "Izin berbasis peran yang lebih detail dan fleksibel", planned: true },
              { label: "AI Reordering", desc: "Prediksi kebutuhan stok berbasis machine learning", planned: true },
              { label: "Push Notification", desc: "Notifikasi push untuk alert stok rendah kritis", planned: true },
              { label: "Laporan Otomatis", desc: "Ekspor laporan yang sudah selesai diimplementasikan", planned: false },
              { label: "Barcode Generation", desc: "Pembuatan barcode sudah selesai diimplementasikan", planned: false },
            ].map((item, i) => (
              <div key={i} className={`flex items-center gap-3 p-4 rounded-xl border ${item.planned ? "bg-card" : "bg-muted/30 opacity-60"}`}>
                <div className={`h-2 w-2 rounded-full shrink-0 ${item.planned ? "bg-primary" : "bg-muted-foreground"}`} />
                <div>
                  <span className={`font-medium text-sm ${!item.planned ? "line-through" : ""}`}>{item.label}</span>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                {!item.planned && <Badge variant="secondary" className="ml-auto text-[10px]">Done</Badge>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
