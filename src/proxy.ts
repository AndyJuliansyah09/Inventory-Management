import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// Routes that do not require authentication
const PUBLIC_ROUTES = ["/login", "/register", "/about", "/portfolio", "/developer"]

// Routes that redirect logged-in users away (auth-wall pages)
const AUTH_ONLY_ROUTES = ["/login", "/register"]

// Routes that only the owner role may access
const OWNER_ROUTES = ["/users", "/activity-log"]

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // If Supabase is not configured yet, allow the login page through
  // and redirect everything else there with a helpful message.
  if (!supabaseUrl || !supabaseKey || supabaseUrl === "your_supabase_url_here") {
    if (request.nextUrl.pathname === "/login") return response
    return NextResponse.redirect(new URL("/login", request.url))
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value)
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // ── Unauthenticated: send to login ─────────────────────────────────────────
  const isPublic = PUBLIC_ROUTES.some((r) => pathname.startsWith(r))
  if (!user && !isPublic && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // ── Authenticated on auth-only page: send to dashboard ────────────────────
  if (user && AUTH_ONLY_ROUTES.some((r) => pathname.startsWith(r))) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // ── Owner-only routes: check role with a single targeted query ─────────────
  // This query runs only when the user is navigating to an owner route,
  // so it doesn't add overhead to every other page request.
  if (user && OWNER_ROUTES.some((r) => pathname.startsWith(r))) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profile?.role !== "owner") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
