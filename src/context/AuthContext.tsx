"use client"

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import type { Profile } from "@/types/database.types"

interface AuthContextType {
  user: User | null
  profile: Profile | null
  isLoading: boolean
  isConfigured: boolean
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isLoading: true,
  isConfigured: false,
  signOut: async () => {},
  refreshProfile: async () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const supabase = useMemo(() => {
    try {
      return createClient()
    } catch {
      return null
    }
  }, [])

  const isConfigured = supabase !== null

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabase) return
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()
    setProfile(data)
  }, [supabase])

  const refreshProfile = useCallback(async () => {
    if (user && supabase) {
      await loadProfile(user.id)
    }
  }, [user, loadProfile, supabase])

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        await loadProfile(user.id)
      }
      setIsLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await loadProfile(session.user.id)
        } else {
          setProfile(null)
        }
        setIsLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase, loadProfile])

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    setProfile(null)
  }

  if (!isConfigured && !isLoading) {
    return (
      <AuthContext.Provider value={{ user, profile, isLoading, isConfigured, signOut, refreshProfile }}>
        <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
          <div className="max-w-md rounded-xl border bg-card p-8 text-center shadow">
            <h1 className="mb-2 text-xl font-bold">Setup Required</h1>
            <p className="mb-4 text-sm text-muted-foreground">
              Supabase is not configured yet. To get started:
            </p>
            <ol className="mb-4 space-y-2 text-left text-sm">
              <li>1. Create a project at <a href="https://supabase.com" target="_blank" className="text-primary underline">supabase.com</a></li>
              <li>2. Copy your project URL and anon key</li>
              <li>3. Update <code className="rounded bg-muted px-1">.env.local</code> with your credentials</li>
              <li>4. Run the SQL migration in <code className="rounded bg-muted px-1">supabase/migrations/</code></li>
              <li>5. Restart the dev server</li>
            </ol>
          </div>
        </div>
      </AuthContext.Provider>
    )
  }

  return (
    <AuthContext.Provider value={{ user, profile, isLoading, isConfigured, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
