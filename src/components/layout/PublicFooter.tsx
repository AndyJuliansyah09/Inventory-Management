"use client"

import Link from "next/link"
import { Box } from "lucide-react"
import { APP_NAME } from "@/lib/utils/constants"
import { useLocale } from "@/context/LocaleContext"

const GITHUB_URL = "https://github.com/AndyJuliansyah09"
const GITHUB_USERNAME = "ItzAndyka"

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
)

export function PublicFooter() {
  const { t } = useLocale()

  return (
    <footer className="bg-muted/40 border-t pt-14 pb-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="bg-primary p-1.5 rounded-lg">
                <Box className="h-5 w-5 text-primary-foreground shrink-0" />
              </div>
              <span className="font-bold text-xl tracking-tight">{APP_NAME}</span>
            </Link>
            <p className="text-muted-foreground max-w-sm mb-5 text-sm leading-relaxed">
              {t("footer.desc")}
            </p>
            <div className="flex items-center gap-4 text-muted-foreground">
              <Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors flex items-center gap-1.5 text-sm">
                <GithubIcon />
                <span>{GITHUB_USERNAME}</span>
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">{t("footer.project")}</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors">{t("Dashboard")}</Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">{t("About")}</Link></li>
              <li><Link href="/portfolio" className="text-muted-foreground hover:text-primary transition-colors">{t("Portfolio")}</Link></li>
              <li><Link href="/developer" className="text-muted-foreground hover:text-primary transition-colors">{t("Developer")}</Link></li>
              <li><Link href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">Source Code</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground text-sm uppercase tracking-wider">{t("footer.app")}</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/login" className="text-muted-foreground hover:text-primary transition-colors">Login Demo</Link></li>
              <li><Link href="/dashboard" className="text-muted-foreground hover:text-primary transition-colors">{t("Dashboard")}</Link></li>
              <li><Link href="/reports" className="text-muted-foreground hover:text-primary transition-colors">{t("Reports")}</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {APP_NAME} — {t("footer.rights")}{" "}
            <Link href="/developer" className="text-primary hover:underline">Andy Juliansyah</Link>
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{t("footer.built")}</span>
            <span className="font-medium text-foreground">Next.js 16 + Supabase</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
