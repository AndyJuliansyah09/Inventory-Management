"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Box, Loader2, ArrowLeft, Users, ShieldCheck } from "lucide-react"
import { login } from "@/lib/actions/auth.actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/utils/constants"
import { Separator } from "@/components/ui/separator"
import { useLocale } from "@/context/LocaleContext"

export default function LoginPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState<"owner" | "staff" | null>(null)

  const DEMO_ACCOUNTS = {
    owner: { email: "demo.owner@inventrack.app", password: "demo1234", label: "Demo Owner", icon: ShieldCheck, desc: t("login.demo.owner") },
    staff: { email: "demo.staff@inventrack.app", password: "demo1234", label: "Demo Staff", icon: Users, desc: t("login.demo.staff") },
  }

  async function handleSubmit(formData: FormData) {
    setError("")
    setIsLoading(true)
    const result = await login(formData)
    setIsLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      router.push("/dashboard")
    }
  }

  async function handleDemoLogin(type: "owner" | "staff") {
    setError("")
    setDemoLoading(type)
    const account = DEMO_ACCOUNTS[type]
    const fd = new FormData()
    fd.append("email", account.email)
    fd.append("password", account.password)
    const result = await login(fd)
    setDemoLoading(null)
    if (result.error) {
      setError(`Demo login failed: ${result.error}`)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-indigo-500/5 p-4">
      {/* Back to home */}
      <div className="w-full max-w-md mb-4">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
          <ArrowLeft className="h-4 w-4" />
          {t("login.back")}
        </Link>
      </div>

      <Card className="w-full max-w-md shadow-2xl border-border/60">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-3">
            <div className="bg-primary p-3 rounded-xl">
              <Box className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">{APP_NAME}</CardTitle>
          <CardDescription>{t("login.desc")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Demo Access Section */}
          <div className="rounded-xl bg-muted/50 border border-dashed p-4 space-y-3">
            <div className="text-center">
              <p className="text-sm font-semibold text-foreground mb-0.5">{t("login.demo.title")}</p>
              <p className="text-xs text-muted-foreground">{t("login.demo.desc")}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(DEMO_ACCOUNTS) as [keyof typeof DEMO_ACCOUNTS, typeof DEMO_ACCOUNTS["owner"]][]).map(([type, acc]) => (
                <button
                  key={type}
                  onClick={() => handleDemoLogin(type)}
                  disabled={isLoading || demoLoading !== null}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-lg border bg-background hover:bg-primary/5 hover:border-primary/40 transition-all group disabled:opacity-50"
                >
                  {demoLoading === type ? (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  ) : (
                    <acc.icon className="h-5 w-5 text-primary group-hover:scale-110 transition-transform" />
                  )}
                  <span className="text-xs font-semibold">{acc.label}</span>
                  <span className="text-[10px] text-muted-foreground text-center leading-tight">{acc.desc}</span>
                </button>
              ))}
            </div>
            <div className="text-center text-[10px] text-muted-foreground/60 font-mono">
              demo.owner@inventrack.app · demo1234
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">{t("login.or")}</span>
            <Separator className="flex-1" />
          </div>

          {/* Standard Login Form */}
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">{t("Email")}</Label>
              <Input id="email" name="email" type="email" placeholder="email@example.com" required autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t("Password")}</Label>
              <Input id="password" name="password" type="password" placeholder="••••••••" required autoComplete="current-password" />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading || demoLoading !== null}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("login.submit")}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            {t("login.footer")}{" "}
            <Link href="/developer" className="text-primary hover:underline font-medium">
              Andy Juliansyah
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
