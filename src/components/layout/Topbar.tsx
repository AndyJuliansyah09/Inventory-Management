"use client"

import { ThemeToggle } from "./ThemeToggle"
import { UserMenu } from "./UserMenu"
import { MobileSidebar } from "./MobileSidebar"
import { NotificationCenter } from "./NotificationCenter"

export function Topbar() {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
      <MobileSidebar />
      <div className="flex-1" />
      <ThemeToggle />
      <NotificationCenter />
      <UserMenu />
    </header>
  )
}
