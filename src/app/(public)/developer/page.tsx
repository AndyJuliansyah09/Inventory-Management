"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLocale } from "@/context/LocaleContext"

const GITHUB_URL = "https://github.com/AndyJuliansyah09"
const GITHUB_USERNAME = "ItzAndyka"

const skills = [
  { group: "Administration", items: ["Microsoft Excel", "Microsoft Word", "Microsoft PowerPoint"] },
  { group: "AI & Development", items: ["AI & LLM Tools", "Prompt Engineering", "Python (Basic)"] },
  { group: "Design & Tools", items: ["Canva", "Figma", "VS Code", "Cursor AI"] },
]

const projects = [
  {
    name: "InvenTrack",
    description: "Sistem manajemen inventaris berbasis web dengan analitik bisnis, laporan, dan manajemen stok real-time.",
    tech: ["Next.js 16", "Supabase", "Recharts", "TypeScript"],
    href: "/",
    status: "Live",
  },
]

export default function DeveloperPage() {
  const { t } = useLocale()

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 max-w-4xl animate-in fade-in duration-500">
      {/* Header */}
      <div className="text-center mb-16">
        <Badge variant="outline" className="mb-4 text-sm px-3 py-1">{t("developer.badge")}</Badge>
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="h-28 w-28 rounded-full bg-gradient-to-br from-primary to-indigo-500 flex items-center justify-center text-white text-4xl font-black shadow-xl">
              A
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full h-6 w-6 border-2 border-background flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-white" />
            </div>
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">
          Andi Juliansyah
        </h1>
        <p className="text-lg text-muted-foreground mb-2">
          {t("developer.role")} · <span className="text-primary font-medium">@{GITHUB_USERNAME}</span>
        </p>
        <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          {t("developer.desc")}
        </p>

        <div className="flex justify-center mt-6">
          <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium">
            Typing Speed: 60 WPM
          </Badge>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Button asChild className="rounded-full px-6 gap-2">
            <Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
              </svg>
              GitHub: {GITHUB_USERNAME}
            </Link>
          </Button>
          <Button variant="outline" asChild className="rounded-full px-6">
            <Link href="https://github.com/AndyJuliansyah09" target="_blank" rel="noopener noreferrer">
              @AndyJuliansyah09
            </Link>
          </Button>
        </div>
      </div>

      {/* Skills */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-8 text-center">{t("developer.skills.title")}</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
          {skills.map((skillGroup) => (
            <div key={skillGroup.group} className="bg-card border rounded-xl p-5">
              <h3 className="font-bold text-sm text-primary uppercase tracking-wider mb-4">{skillGroup.group}</h3>
              <ul className="space-y-2">
                {skillGroup.items.map((skill) => (
                  <li key={skill} className="flex items-center gap-2 text-sm">
                    <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                    <span className="text-muted-foreground">{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-8 text-center">{t("developer.projects.title")}</h2>
        <div className="space-y-5">
          {projects.map((project) => (
            <div key={project.name} className="bg-card border rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg">{project.name}</h3>
                    <Badge variant="success" className="text-xs">{project.status}</Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">{project.description}</p>
                </div>
                <Button variant="outline" size="sm" asChild className="shrink-0">
                  <Link href={project.href}>{t("View")} -{'>'}</Link>
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section>
        <div className="bg-gradient-to-br from-primary/10 via-card to-indigo-500/10 border rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-3">{t("developer.contact.title")}</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {t("developer.contact.desc")}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Button asChild className="rounded-full px-8">
              <Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                {t("developer.contact.btn1")}
              </Link>
            </Button>
            <Button variant="outline" asChild className="rounded-full px-8">
              <Link href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer">
                @{GITHUB_USERNAME}
              </Link>
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-6">
            {t("developer.contact.footer")}
          </p>
        </div>
      </section>
    </div>
  )
}
