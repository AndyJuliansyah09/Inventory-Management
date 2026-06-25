"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"
import { loginSchema } from "@/lib/validations/user.schema"
import { logActivity } from "./activity-log.actions"

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const parsed = loginSchema.safeParse(data)
  if (!parsed.success) {
    return { error: "Invalid email or password format" }
  }

  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  })

  if (error) {
    return { error: error.message }
  }

  // Log login event — fire and forget, don't block sign-in
  try {
    await logActivity({
      action: "login",
      entity_type: "auth",
      entity_name: data.email,
      new_values: { email: data.email },
    })
  } catch {
    // Silently fail — login should always succeed even if logging fails
  }

  revalidatePath("/dashboard")
  return { success: true }
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    full_name: formData.get("full_name") as string,
    role: formData.get("role") as string || "staff",
  }

  const { error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        full_name: data.full_name,
        role: data.role,
      },
    },
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/dashboard")
  return { success: true }
}

export async function logout() {
  const supabase = await createClient()

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await logActivity({
        action: "logout",
        entity_type: "auth",
        entity_name: user.email,
      })
    }
  } catch {
    // Silently fail
  }

  await supabase.auth.signOut()
  revalidatePath("/login")
}
