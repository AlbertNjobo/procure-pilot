"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "@/components/auth-provider"
import type { Role } from "@/lib/auth"

interface ViewRoleContextValue {
  role: Role
  viewMode: Role
  isAdmin: boolean
  setViewMode: (role: Role) => void
}

const ViewRoleContext = createContext<ViewRoleContextValue | null>(null)

const STORAGE_KEY = "procurepilot-view"

function isValidRole(value: string | null): value is Role {
  return value === "admin" || value === "requester" || value === "manager" || value === "finance"
}

export function ViewRoleProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth()
  const realRole: Role = isValidRole(profile?.role ?? null) ? profile.role : "requester"
  const isAdmin = realRole === "admin"

  const [viewMode, setViewModeState] = useState<Role>("requester")

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (isValidRole(stored)) {
      setViewModeState(stored)
    }
  }, [])

  const effectiveRole = isAdmin ? viewMode : realRole

  const setViewMode = (role: Role) => {
    setViewModeState(role)
    localStorage.setItem(STORAGE_KEY, role)
  }

  return (
    <ViewRoleContext.Provider
      value={{
        role: effectiveRole,
        viewMode,
        isAdmin,
        setViewMode,
      }}
    >
      {children}
    </ViewRoleContext.Provider>
  )
}

export function useViewRole() {
  const context = useContext(ViewRoleContext)
  if (!context) {
    throw new Error("useViewRole must be used within a ViewRoleProvider")
  }
  return context
}
