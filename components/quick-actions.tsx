"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface QuickAction {
  label: string
  icon?: React.ReactNode
  variant?: "default" | "outline" | "ghost"
  onClick: () => void
}

export function QuickActions({
  actions,
  className,
}: {
  actions: QuickAction[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {actions.map((action) => (
        <Button
          key={action.label}
          variant={action.variant || "outline"}
          size="sm"
          onClick={action.onClick}
          className="h-8"
        >
          {action.icon}
          {action.label}
        </Button>
      ))}
    </div>
  )
}
