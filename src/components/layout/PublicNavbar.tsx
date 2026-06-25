"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Box, Menu, X } from "lucide-react"
import { useState, useEffect } from "react"
import { ThemeToggle } from "./ThemeToggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils/cn"
import { APP_NAME } from "@/lib/utils/constants"
import { useLocale } from "@/context/LocaleContext"

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
  </svg>
)

export function PublicNavbar() {
  const pathname = usePathname()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { locale, setLocale, t } = useLocale()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const navLinks = [
    { titleKey: "Features", href: "/#features" },
    { titleKey: "About", href: "/about" },
    { titleKey: "Portfolio", href: "/portfolio" },
    { titleKey: "Developer", href: "/developer" },
  ]

  return (
    <header
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 border-b",
        isScrolled
          ? "bg-background/80 backdrop-blur-md shadow-sm border-border"
          : "bg-background/0 border-transparent"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105">
              <div className="bg-primary p-1.5 rounded-lg">
                <Box className="h-5 w-5 text-primary-foreground shrink-0" />
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:block">{APP_NAME}</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.titleKey}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  pathname === link.href ? "text-primary" : "text-muted-foreground"
                )}
              >
                {t(link.titleKey)}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {/* Language Switcher */}
            <button
              onClick={() => setLocale(locale === "id" ? "en" : "id")}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border border-border bg-muted/60 hover:bg-muted transition-colors"
              aria-label="Switch language"
            >
              <span className={locale === "id" ? "text-primary" : "text-muted-foreground"}>ID</span>
              <span className="text-muted-foreground/50">/</span>
              <span className={locale === "en" ? "text-primary" : "text-muted-foreground"}>EN</span>
            </button>

            <ThemeToggle />

            <Button variant="ghost" size="sm" asChild className="hidden lg:flex">
              <Link href="https://github.com/AndyJuliansyah09" target="_blank" rel="noopener noreferrer">
                <GithubIcon />
                GitHub
              </Link>
            </Button>

            <Button asChild className="rounded-full shadow-lg hover:shadow-primary/25 transition-all">
              <Link href="/login">{t("Open App")}</Link>
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-3">
            {/* Mobile Language Switcher */}
            <button
              onClick={() => setLocale(locale === "id" ? "en" : "id")}
              className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold border border-border bg-muted/60"
              aria-label="Switch language"
            >
              <span className={locale === "id" ? "text-primary" : "text-muted-foreground"}>ID</span>
              <span className="text-muted-foreground/50">/</span>
              <span className={locale === "en" ? "text-primary" : "text-muted-foreground"}>EN</span>
            </button>
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-muted-foreground hover:text-foreground"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background border-b animate-in slide-in-from-top-2">
          <div className="space-y-1 px-4 pb-4 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.titleKey}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "block px-3 py-2 rounded-md text-base font-medium",
                  pathname === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {t(link.titleKey)}
              </Link>
            ))}
            <div className="pt-4 pb-2">
              <Button asChild className="w-full">
                <Link href="/login">{t("Open App")}</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
