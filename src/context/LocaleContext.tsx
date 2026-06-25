"use client"

import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { translations, type Locale } from "@/lib/i18n/translations"

interface LocaleContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string) => string
}

const LocaleContext = createContext<LocaleContextType>({
  locale: "id",
  setLocale: () => {},
  t: (key) => key,
})

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("id")

  useEffect(() => {
    const stored = localStorage.getItem("inventrack-locale") as Locale | null
    if (stored && (stored === "id" || stored === "en")) {
      setLocaleState(stored)
    }
  }, [])

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem("inventrack-locale", newLocale)
  }, [])

  const t = useCallback(
    (key: string): string => {
      return translations[locale]?.[key] ?? key
    },
    [locale]
  )

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export const useLocale = () => useContext(LocaleContext)
