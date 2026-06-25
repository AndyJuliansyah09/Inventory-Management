"use client"

import Link from "next/link"
import { ArrowRight, BarChart3, Box, Layers, ShieldCheck, Zap, Package, FileText, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLocale } from "@/context/LocaleContext"

const GITHUB_URL = "https://github.com/AndyJuliansyah09"

const techStack = [
  { name: "Next.js 16", category: "Framework", color: "bg-black text-white dark:bg-white dark:text-black" },
  { name: "React 19", category: "UI Library", color: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400" },
  { name: "TypeScript", category: "Language", color: "bg-blue-500/10 text-blue-700 dark:text-blue-400" },
  { name: "Supabase", category: "Backend & Auth", color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  { name: "PostgreSQL", category: "Database", color: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400" },
  { name: "Tailwind CSS v4", category: "Styling", color: "bg-sky-500/10 text-sky-700 dark:text-sky-400" },
  { name: "Recharts", category: "Data Viz", color: "bg-orange-500/10 text-orange-700 dark:text-orange-400" },
  { name: "Zod", category: "Validation", color: "bg-purple-500/10 text-purple-700 dark:text-purple-400" },
  { name: "Shadcn UI", category: "Components", color: "bg-rose-500/10 text-rose-700 dark:text-rose-400" },
  { name: "Radix UI", category: "Primitives", color: "bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  { name: "React Hook Form", category: "Forms", color: "bg-pink-500/10 text-pink-700 dark:text-pink-400" },
  { name: "jsPDF + XLSX", category: "Exports", color: "bg-teal-500/10 text-teal-700 dark:text-teal-400" },
]

export default function LandingPage() {
  const { t } = useLocale()

  const features = [
    {
      icon: Zap,
      title: t("landing.features.1.title"),
      description: t("landing.features.1.desc"),
      color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    },
    {
      icon: BarChart3,
      title: t("landing.features.2.title"),
      description: t("landing.features.2.desc"),
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      icon: ShieldCheck,
      title: t("landing.features.3.title"),
      description: t("landing.features.3.desc"),
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      icon: Box,
      title: t("landing.features.4.title"),
      description: t("landing.features.4.desc"),
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    },
    {
      icon: FileText,
      title: t("landing.features.5.title"),
      description: t("landing.features.5.desc"),
      color: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
    {
      icon: Layers,
      title: t("landing.features.6.title"),
      description: t("landing.features.6.desc"),
      color: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
  ]

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section className="relative pt-32 pb-20 md:pt-52 md:pb-36 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/8 via-background to-background -z-10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-primary/15 blur-[140px] rounded-full pointer-events-none -z-10" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 border border-primary/20 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            {t("landing.badge")}
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            {t("landing.hero.title1")}
            <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-500 to-purple-500">
              {t("landing.hero.title2")}
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            {t("landing.hero.desc")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            <Button size="lg" asChild className="rounded-full px-8 h-12 text-base shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 transition-all">
              <Link href="/login">
                {t("landing.hero.demoBtn")} <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full px-8 h-12 text-base hover:bg-muted/60 transition-all">
              <Link href="/portfolio">
                {t("landing.hero.portfolioBtn")}
              </Link>
            </Button>
            <Button size="lg" variant="ghost" asChild className="rounded-full px-8 h-12 text-base">
              <Link href="https://github.com/AndyJuliansyah09" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                </svg>
                GitHub
              </Link>
            </Button>
          </div>

          {/* Demo badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8 animate-in fade-in duration-700 delay-500">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/60 border rounded-full text-sm">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span>{t("landing.demo.badge")} <code className="font-mono text-primary">demo.owner@inventrack.app</code></span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/60 border rounded-full text-sm">
              <span className="font-mono text-muted-foreground">{t("landing.demo.password")} <code className="text-foreground">demo1234</code></span>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section className="py-8 md:py-12 relative">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-5xl rounded-2xl border bg-card/60 backdrop-blur-sm shadow-2xl p-1.5 sm:p-3 overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="rounded-xl overflow-hidden border bg-background shadow-inner">
              {/* Window chrome */}
              <div className="h-9 bg-muted/70 border-b flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <div className="mx-auto flex items-center gap-1.5 h-5 px-4 bg-background rounded border text-[10px] text-muted-foreground">
                  🔒 inventrack.app/dashboard
                </div>
              </div>

              <div className="flex h-[360px] md:h-[520px] bg-background">
                {/* Sidebar mock */}
                <div className="w-44 border-r hidden md:flex flex-col p-3 gap-3">
                  <div className="h-5 w-28 bg-primary/20 rounded-md mb-3" />
                  {[t("Dashboard"), t("Products"), t("Incoming Stock"), t("Outgoing Stock"), t("Reports")].map((item, i) => (
                    <div key={i} className={`flex gap-2 items-center px-2 py-1.5 rounded-md ${i === 0 ? "bg-primary/10" : ""}`}>
                      <div className={`h-3 w-3 rounded ${i === 0 ? "bg-primary" : "bg-muted-foreground/30"}`} />
                      <div className={`h-3 rounded ${i === 0 ? "bg-primary/40 w-16" : "bg-muted w-20"}`} />
                    </div>
                  ))}
                </div>

                {/* Main content mock */}
                <div className="flex-1 p-5 flex flex-col gap-4 overflow-hidden">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="h-5 w-40 bg-foreground/70 rounded mb-1.5" />
                      <div className="h-3 w-56 bg-muted-foreground/30 rounded" />
                    </div>
                    <div className="flex gap-2">
                      <div className="h-7 w-24 bg-muted rounded-full" />
                      <div className="h-7 w-28 bg-primary/30 rounded-full" />
                    </div>
                  </div>

                  {/* KPI cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { label: t("Total Products"), val: "248", color: "bg-blue-500/10" },
                      { label: t("Inventory Value"), val: "Rp 124M", color: "bg-emerald-500/10" },
                      { label: t("Low Stock Items"), val: "12", color: "bg-orange-500/10" },
                      { label: t("Transactions"), val: "1.847", color: "bg-purple-500/10" },
                    ].map((c, i) => (
                      <div key={i} className={`${c.color} border rounded-lg p-3 flex flex-col gap-2`}>
                        <div className="h-2.5 w-16 bg-current opacity-30 rounded" />
                        <div className="h-4 w-20 bg-foreground/70 rounded" />
                      </div>
                    ))}
                  </div>

                  {/* Charts row */}
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <div className="col-span-2 bg-card border rounded-xl p-3 flex flex-col gap-2">
                      <div className="h-3 w-32 bg-muted rounded" />
                      <div className="flex-1 flex items-end gap-1.5 pt-2">
                        {[55, 40, 80, 65, 90, 48, 72, 88, 60, 95].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col gap-0.5 items-center">
                            <div className="w-full bg-primary/60 rounded-t-sm" style={{ height: `${h}%` }} />
                            <div className="w-full bg-blue-400/40 rounded-t-sm" style={{ height: `${h * 0.6}%` }} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-card border rounded-xl p-3 flex flex-col items-center justify-center gap-3">
                      <div className="h-3 w-20 bg-muted rounded" />
                      <div className="w-20 h-20 rounded-full border-[10px] border-primary/20" style={{ borderTopColor: "var(--color-primary)", borderRightColor: "#818cf8" }} />
                      <div className="space-y-1.5 w-full">
                        {[["Mouse", "40%"], ["Keyboard", "28%"]].map(([l, v]) => (
                          <div key={l} className="flex justify-between">
                            <div className="h-2.5 w-14 bg-muted rounded" />
                            <div className="h-2.5 w-8 bg-muted-foreground/30 rounded" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4 text-sm px-3 py-1">{t("landing.features.badge")}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("landing.features.title")}</h2>
            <p className="text-muted-foreground text-lg">
              {t("landing.features.desc")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="bg-card border rounded-2xl p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                <div className={`h-12 w-12 rounded-xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-16 md:py-24 bg-muted/30 border-y">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-sm px-3 py-1">{t("landing.tech.badge")}</Badge>
            <h2 className="text-3xl font-bold mb-4">{t("landing.tech.title")}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t("landing.tech.desc")}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
            {techStack.map((tech) => (
              <div key={tech.name} className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex flex-col items-center gap-0.5 border ${tech.color} border-current/20 hover:scale-105 transition-transform cursor-default`}>
                <span>{tech.name}</span>
                <span className="text-xs font-normal opacity-70">{tech.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-purple-500/5 -z-10" />
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-primary/10 blur-[100px] rounded-full -z-10" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            {t("landing.cta.title1")}<br/>{t("landing.cta.title2")}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            {t("landing.cta.desc")}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <Button size="lg" asChild className="rounded-full h-12 px-10 text-base shadow-xl hover:scale-105 transition-all">
              <Link href="/login">{t("landing.cta.btn1")} <ArrowRight className="ml-2 h-5 w-5" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-full h-12 px-10 text-base">
              <Link href="/about">{t("landing.cta.btn2")}</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("landing.cta.github")}{" "}
            <Link href={GITHUB_URL} target="_blank" className="text-primary hover:underline font-medium">
              GitHub → ItzAndyka / AndyJuliansyah09
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
