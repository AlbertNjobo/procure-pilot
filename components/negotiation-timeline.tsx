"use client"

import { CheckCircle2, Circle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

const STAGES = ["Invitation", "Initiated", "Ongoing", "Best Price Offered", "Concluded"]

export function NegotiationTimeline({ status }: { status: string }) {
  const currentIdx = STAGES.indexOf(status)

  return (
    <div className="space-y-3">
      {STAGES.map((stage, i) => {
        const isComplete = i < currentIdx
        const isCurrent = i === currentIdx
        return (
          <div key={stage} className="flex items-center gap-3">
            {isComplete ? (
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
            ) : isCurrent ? (
              <Clock className="size-4 text-primary animate-pulse shrink-0" />
            ) : (
              <Circle className="size-4 text-muted-foreground/40 shrink-0" />
            )}
            <span className={cn(
              "text-xs",
              isComplete && "text-emerald-600 font-medium",
              isCurrent && "text-primary font-medium",
              !isComplete && !isCurrent && "text-muted-foreground/40"
            )}>
              {stage}
            </span>
          </div>
        )
      })}
    </div>
  )
}
