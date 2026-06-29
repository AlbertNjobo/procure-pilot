"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  FilePlus2,
  ListChecks,
  CheckCircle2,
  Store,
  Compass,
  Settings,
  LogOut,
  Shield,
  BarChart3,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-provider"
import { NotificationsBell } from "@/components/notifications"
import type { Role } from "@/lib/auth"

const nav = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard, roles: ["admin", "requester", "manager", "finance"] as Role[] },
  { label: "New Request", href: "/new-request", icon: FilePlus2, roles: ["admin", "requester", "manager"] as Role[] },
  { label: "My Requests", href: "/my-requests", icon: ListChecks, roles: ["admin", "requester", "manager"] as Role[] },
  { label: "Approvals", href: "/approvals", icon: CheckCircle2, roles: ["admin", "manager", "finance"] as Role[] },
  { label: "Analytics", href: "/analytics", icon: BarChart3, roles: ["admin", "manager", "finance"] as Role[] },
  { label: "Vendors", href: "/vendors", icon: Store, roles: ["admin", "requester", "manager", "finance"] as Role[] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["admin", "manager", "finance"] as Role[] },
]

const viewModes: { value: Role; label: string; desc: string }[] = [
  { value: "requester", label: "Requester", desc: "Create and track requests" },
  { value: "manager", label: "Manager", desc: "Approve and manage pipeline" },
  { value: "finance", label: "Finance", desc: "Review and download POs" },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const role = (profile?.role || "requester") as Role
  const isAdmin = role === "admin"
  const initials = profile?.full_name?.split(" ").map((n) => n[0]).join("").slice(0, 2) || "U"

  // For admin, use localStorage view mode; for others, use their actual role
  const [viewMode, setViewMode] = useState<Role>(
    typeof window !== "undefined"
      ? (localStorage.getItem("procurepilot-view") as Role) || "requester"
      : "requester"
  )

  const activeRole = isAdmin ? viewMode : role
  const filteredNav = nav.filter((item) => item.roles.includes(activeRole))

  function switchView(mode: Role) {
    setViewMode(mode)
    localStorage.setItem("procurepilot-view", mode)
  }

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Compass className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">ProcurePilot</p>
            <p className="text-xs text-sidebar-foreground/70">AI Procurement</p>
          </div>
        </div>
        <NotificationsBell />
      </div>

      {/* Admin view switcher */}
      {isAdmin && (
        <div className="px-3 pb-2">
          <div className="rounded-lg bg-sidebar-accent/50 p-2.5">
            <div className="flex items-center gap-1.5 mb-2 text-xs text-sidebar-foreground/60">
              <Shield className="size-3" />
              Switch View
            </div>
            <div className="flex gap-1">
              {viewModes.map((m) => (
                <button
                  key={m.value}
                  onClick={() => switchView(m.value)}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                    activeRole === m.value
                      ? "bg-sidebar-primary text-white"
                      : "text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-white"
                  )}
                  title={m.desc}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {filteredNav.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border px-4 py-4 space-y-3">
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium text-white">{profile?.full_name || "User"}</p>
            <p className="truncate text-xs text-sidebar-foreground/70">
              {profile?.department} &middot; <span className="capitalize">{isAdmin ? `Admin · ${viewMode}` : role}</span>
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start text-sidebar-foreground/60 hover:text-white" onClick={signOut}>
          <LogOut className="size-4 mr-2" />
          Sign out
        </Button>
      </div>
    </aside>
  )
}
