"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Compass, LogOut, Shield } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import type { Role } from "@/lib/auth"

const nav = [
  { label: "Dashboard", href: "/", roles: ["admin", "requester", "manager", "finance"] as Role[] },
  { label: "New", href: "/new-request", roles: ["admin", "requester", "manager"] as Role[] },
  { label: "Requests", href: "/my-requests", roles: ["admin", "requester", "manager"] as Role[] },
  { label: "Approvals", href: "/approvals", roles: ["admin", "manager", "finance"] as Role[] },
  { label: "Vendors", href: "/vendors", roles: ["admin", "requester", "manager", "finance"] as Role[] },
]

const viewModes: { value: Role; label: string }[] = [
  { value: "requester", label: "Req" },
  { value: "manager", label: "Mgr" },
  { value: "finance", label: "Fin" },
]

export function MobileNav() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const role = (profile?.role || "requester") as Role
  const isAdmin = role === "admin"

  const [viewMode, setViewMode] = useState<Role>("requester")

  useEffect(() => {
    const saved = localStorage.getItem("procurepilot-view") as Role
    if (saved) setViewMode(saved)
  }, [])

  const activeRole = isAdmin ? viewMode : role
  const filteredNav = nav.filter((item) => item.roles.includes(activeRole))

  function switchView(mode: Role) {
    setViewMode(mode)
    localStorage.setItem("procurepilot-view", mode)
  }

  return (
    <header className="sticky top-0 z-20 border-b bg-sidebar text-sidebar-foreground md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Compass className="size-4" />
          </div>
          <span className="text-sm font-semibold text-white">ProcurePilot</span>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <div className="flex items-center gap-1">
              <Shield className="size-3 text-sidebar-foreground/40" />
              {viewModes.map((m) => (
                <button
                  key={m.value}
                  onClick={() => switchView(m.value)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    activeRole === m.value
                      ? "bg-sidebar-primary text-white"
                      : "text-sidebar-foreground/50 hover:text-white"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
          <Button variant="ghost" size="icon" className="text-sidebar-foreground/60 hover:text-white" onClick={signOut}>
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2">
        {filteredNav.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-medium min-h-[44px] flex items-center",
                active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80"
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
