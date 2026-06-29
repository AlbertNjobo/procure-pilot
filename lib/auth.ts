"use client"

export type Role = "admin" | "requester" | "manager" | "finance"

export function canApprove(role: Role): boolean {
  return role === "admin" || role === "manager" || role === "finance"
}

export function canRunAgent(role: Role): boolean {
  return role === "admin" || role === "manager" || role === "finance"
}

export function canCreateRequest(role: Role): boolean {
  return role === "admin" || role === "requester" || role === "manager"
}

export function canDownloadPO(role: Role): boolean {
  return role === "admin" || role === "finance" || role === "manager"
}

export function canManageSettings(role: Role): boolean {
  return role === "admin" || role === "manager" || role === "finance"
}
