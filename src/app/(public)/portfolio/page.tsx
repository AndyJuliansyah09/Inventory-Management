"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/context/LocaleContext"

const GITHUB_URL = "https://github.com/AndyJuliansyah09"

export default function PortfolioPage() {
  const { t } = useLocale()

  const highlights = [
    {
      title: "Dashboard Analitik Bisnis",
      tag: "Business Intelligence",
      description: "Dashboard utama yang menampilkan KPI real-time, 5 jenis chart interaktif (Area, Line, Bar, Pie), dan tabel analitik yang dapat difilter berdasarkan rentang tanggal dinamis. Data diagregasi server-side melalui Server Actions.",
      features: ["5 Recharts interaktif", "8 KPI cards", "Dynamic date filter", "Server-side aggregation"],
      color: "from-blue-500/10 to-indigo-500/10",
      mockContent: (
        <div className="flex-1 p-4 flex flex-col gap-3 overflow-hidden">
          <div className="grid grid-cols-4 gap-2">
            {["248", "Rp 124M", "12", "1.8K"].map((v, i) => (
              <div key={i} className="bg-card border rounded-lg p-2 text-center">
                <div className="text-xs font-bold">{v}</div>
                <div className="h-1.5 w-full bg-muted rounded mt-1" />
              </div>
            ))}
          </div>
          <div className="flex-1 grid grid-cols-3 gap-2">
            <div className="col-span-2 bg-card border rounded-lg p-2 flex items-end gap-1">
              {[55, 40, 80, 65, 90, 48, 72].map((h, i) => (
                <div key={i} className="flex-1 bg-primary/50 rounded-t-sm" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="bg-card border rounded-lg p-2 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-8 border-primary/20 border-t-primary" />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Manajemen Produk & Katalog",
      tag: "Product Management",
      description: "Katalog produk lengkap dengan tabel padat namun mudah dibaca. Mendukung barcode generation (SVG/PNG), pencarian SKU, filter kategori, pagination server-side, dan indikator status stok visual.",
      features: ["Barcode generation", "Pagination server-side", "Filter multi-kriteria", "Status visual badges"],
      color: "from-emerald-500/10 to-teal-500/10",
      mockContent: (
        <div className="flex-1 p-4 flex flex-col gap-3 overflow-hidden">
          <div className="flex gap-2">
            <div className="flex-1 h-7 bg-muted rounded" />
            <div className="h-7 w-24 bg-muted rounded" />
            <div className="h-7 w-20 bg-primary/20 rounded" />
          </div>
          <div className="flex-1 bg-card border rounded-lg overflow-hidden">
            <div className="h-8 bg-muted/50 border-b grid grid-cols-5 items-center px-3 gap-2">
              {["SKU", "Nama", "Stok", "Harga", "Status"].map(h => (
                <div key={h} className="h-2 bg-muted-foreground/30 rounded" />
              ))}
            </div>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-9 border-b grid grid-cols-5 items-center px-3 gap-2 last:border-0">
                {[20, 40, 16, 24, 12].map((w, j) => (
                  <div key={j} className={`h-2 bg-foreground/${j === 4 ? "0" : "10"} rounded`} style={{ width: `${w * 2}px` }}>
                    {j === 4 && <div className="h-4 w-14 bg-emerald-500/20 rounded-full" />}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Sistem Laporan & Export",
      tag: "Reporting",
      description: "6 jenis laporan bisnis yang komprehensif, masing-masing dengan filter tanggal, ringkasan statistik, dan kemampuan export ke Excel (.xlsx) dan PDF. Semua laporan menggunakan library export yang sama untuk konsistensi.",
      features: ["6 jenis laporan", "Export Excel & PDF", "Filter tanggal", "Summary statistics"],
      color: "from-orange-500/10 to-amber-500/10",
      mockContent: (
        <div className="flex-1 p-4 flex flex-col gap-3 overflow-hidden">
          <div className="grid grid-cols-2 gap-2">
            {[["Laporan Inventaris", "bg-blue-500/10"], ["Laporan Pemasok", "bg-purple-500/10"], ["Ledger Transaksi", "bg-amber-500/10"], ["Stok Rendah", "bg-rose-500/10"]].map(([l, c], i) => (
              <div key={i} className={`${c} border rounded-lg p-3 flex items-center justify-between`}>
                <div className="h-2.5 w-24 bg-foreground/20 rounded" />
                <div className="flex gap-1">
                  <div className="h-4 w-6 bg-emerald-500/30 rounded text-[8px] flex items-center justify-center font-bold text-emerald-700">XLS</div>
                  <div className="h-4 w-6 bg-red-500/30 rounded text-[8px] flex items-center justify-center font-bold text-red-700">PDF</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Barcode & Scanner Integration",
      tag: "Hardware Integration",
      description: "Setiap produk memiliki barcode SVG/PNG yang dapat dicetak. Aplikasi mendukung input USB barcode scanner secara langsung pada form entry stok, mempercepat proses operasional gudang secara signifikan.",
      features: ["SVG & PNG output", "USB scanner support", "jsBarcode library", "Print-ready format"],
      color: "from-violet-500/10 to-purple-500/10",
      mockContent: (
        <div className="flex-1 p-4 flex items-center justify-center">
          <div className="bg-white border rounded-xl p-6 text-center shadow-sm">
            <div className="flex gap-0.5 justify-center mb-3 h-14 items-end">
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 2, 1].map((w, i) => (
                <div key={i} className="bg-black h-full" style={{ width: `${w * 3}px` }} />
              ))}
            </div>
            <div className="text-[10px] font-mono text-gray-600">MS-LOG-G502</div>
            <div className="text-[9px] text-gray-400 mt-1">Logitech G502 Hero</div>
          </div>
        </div>
      ),
    },
  ]

  const devProcess = [
    { step: "01", title: "Schema & Database Design", desc: "Merancang normalized schema dengan PostgreSQL, RLS policies, dan atomic transaction functions sebelum menyentuh frontend." },
    { step: "02", title: "Authentication & Authorization", desc: "Implementasi Supabase Auth + middleware Next.js untuk route protection dan role-based access control." },
    { step: "03", title: "Core CRUD Modules", desc: "Membangun modul Products, Categories, Suppliers dengan form validation Zod dan Server Actions." },
    { step: "04", title: "Stock Transaction System", desc: "Sistem transaksi stok dengan atomic updates via PostgreSQL RPC untuk mencegah race condition." },
    { step: "05", title: "Analytics & Reports", desc: "BI Dashboard dengan Recharts dan 6 jenis laporan dengan export Excel/PDF." },
    { step: "06", title: "Portfolio Presentation", desc: "Landing page, About, Portfolio, dan Developer pages sebagai showcase publik." },
  ]

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 animate-in fade-in duration-500">
      {/* Header */}
      <div className="text-center mb-16 max-w-4xl mx-auto">
        <Badge variant="outline" className="mb-4 text-sm px-3 py-1">{t("portfolio.badge")}</Badge>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-5">
          {t("portfolio.title")}
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          {t("portfolio.desc")}
        </p>
        <div className="flex justify-center gap-4 mt-8">
          <Button asChild className="rounded-full px-6">
            <Link href="/login">{t("portfolio.btn.demo")}</Link>
          </Button>
          <Button variant="outline" asChild className="rounded-full px-6">
            <Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer">{t("portfolio.btn.source")}</Link>
          </Button>
        </div>
      </div>

      {/* Feature Highlights */}
      <section className="mb-24 space-y-20">
        {highlights.map((item, idx) => (
          <div key={idx} className={`flex flex-col ${idx % 2 !== 0 ? "md:flex-row-reverse" : "md:flex-row"} items-center gap-8 md:gap-12`}>
            {/* Mock Window */}
            <div className="w-full md:w-1/2">
              <div className={`aspect-[4/3] bg-gradient-to-br ${item.color} border rounded-2xl overflow-hidden shadow-xl group hover:shadow-2xl transition-shadow`}>
                <div className="h-8 bg-muted/60 border-b flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="mx-auto h-4 w-1/3 bg-background rounded border text-[9px] text-muted-foreground flex items-center justify-center">
                    inventrack.app
                  </div>
                </div>
                <div className="flex flex-col" style={{ height: "calc(100% - 32px)" }}>
                  {item.mockContent}
                </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 space-y-5">
              <div>
                <Badge className="mb-3">{item.tag}</Badge>
                <h2 className="text-3xl font-bold mb-3">{item.title}</h2>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {item.features.map((f) => (
                  <div key={f} className="flex items-center gap-2 text-sm bg-muted/60 border rounded-full px-3 py-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Development Process */}
      <section className="mb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">{t("portfolio.process.title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("portfolio.process.desc")}
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {devProcess.map((p, i) => (
            <div key={i} className="bg-card border rounded-xl p-5 hover:shadow-md hover:-translate-y-1 transition-all duration-300">
              <div className="text-4xl font-black text-primary/20 mb-3 leading-none">{p.step}</div>
              <h3 className="font-bold text-base mb-2">{p.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Challenges Solved */}
      <section className="mb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">{t("portfolio.challenges.title")}</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            {
              challenge: "Race Condition pada Transaksi Stok",
              solution: "Implementasi PostgreSQL row-level lock di dalam fungsi atomik process_stock_transaction(). Stock deduction tidak pernah dihitung client-side.",
            },
            {
              challenge: "Deprecated Lucide Icons",
              solution: "Beberapa icon (Github, Twitter, Linkedin) tidak tersedia di versi yang terinstall. Diselesaikan dengan inline SVG yang equivalent.",
            },
            {
              challenge: "Public Routes vs Auth Routes",
              solution: "Middleware Next.js direfactor untuk memisahkan auth-only routes dari public portfolio routes, memungkinkan pengunjung mengakses landing page tanpa login.",
            },
            {
              challenge: "TypeScript Strict Typing pada Server Actions",
              solution: "Semua Server Actions menggunakan return type eksplisit. Argument types divalidasi dengan Zod sebelum database query.",
            },
          ].map((item, i) => (
            <div key={i} className="bg-card border rounded-xl p-6">
              <div className="flex items-start gap-3 mb-3">
                <div className="h-6 w-6 rounded-full bg-rose-500/10 text-rose-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">!</div>
                <h3 className="font-bold text-sm text-rose-600">{item.challenge}</h3>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">✓</div>
                <p className="text-sm text-muted-foreground">{item.solution}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Future Roadmap */}
      <section className="mb-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">{t("portfolio.roadmap.title")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { title: "Multi-Warehouse", desc: "Transfer stok antar gudang dengan tracking lokasi" },
            { title: "AI Reordering", desc: "Prediksi kebutuhan stok berbasis ML" },
            { title: "RBAC Granular", desc: "Izin berbasis peran yang lebih detail" },
            { title: "Push Notifications", desc: "Alert real-time untuk stok kritis" },
          ].map((r, i) => (
            <div key={i} className="bg-card border border-dashed rounded-xl p-5 text-center hover:border-primary/30 transition-colors">
              <h3 className="font-bold text-sm mb-2">{r.title}</h3>
              <p className="text-xs text-muted-foreground">{r.desc}</p>
              <Badge variant="outline" className="mt-3 text-[10px]">Planned</Badge>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="text-center bg-gradient-to-br from-primary/10 via-card to-indigo-500/10 border rounded-2xl p-10">
        <h2 className="text-2xl font-bold mb-3">{t("portfolio.cta.title")}</h2>
        <p className="text-muted-foreground mb-6">{t("portfolio.cta.desc")}</p>
        <div className="flex justify-center gap-4 flex-wrap">
          <Button asChild className="rounded-full px-8">
            <Link href="/login">{t("portfolio.cta.demo")}</Link>
          </Button>
          <Button variant="outline" asChild className="rounded-full px-8">
            <Link href={GITHUB_URL} target="_blank">{t("portfolio.cta.github")}</Link>
          </Button>
          <Button variant="ghost" asChild className="rounded-full px-8">
            <Link href="/developer">{t("portfolio.cta.dev")}</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
