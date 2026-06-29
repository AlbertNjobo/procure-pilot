"use client"

import { useAuth } from "@/components/auth-provider"
import type { Role } from "@/lib/auth"

export function RoleGate({
  roles,
  children,
  fallback,
}: {
  roles: Role[]
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  const { profile } = useAuth()
  const role = (profile?.role || "requester") as Role
  if (roles.includes(role)) return <>{children}</>
  return <>{fallback || null}</>
}
