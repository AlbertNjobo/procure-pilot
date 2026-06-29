"use client"

import { CheckCircle2, Circle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const STEPS = [
  { key: "intake", label: "Intake" },
  { key: "approval", label: "Approval" },
  { key: "policy", label: "Policy" },
  { key: "vendors", label: "Vendors" },
  { key: "rfq", label: "RFQ" },
  { key: "quotes", label: "Quotes" },
  { key: "evaluate", label: "Evaluate" },
  { key: "po", label: "PO" },
]

const STATUS_TO_STEP: Record<string, number> = {
  Draft: 0,
  "Pending Approval": 1,
  Approved: 2,
  "Policy Check": 3,
  "Vendor Match": 4,
  "RFQ Sent": 5,
  "Quotes In": 6,
  Evaluated: 7,
  "Finance Approved": 8,
  "PO Issued": 8,
  "Changes Requested": -1,
}

export function StatusPipeline({ status }: { status: string }) {
  const currentStep = STATUS_TO_STEP[status] ?? -1

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-2">
      {STEPS.map((step, i) => {
        const isComplete = currentStep > i || (currentStep >= 8 && i < 8)
        const isCurrent =
          (currentStep === i) ||
          (currentStep === 1 && i === 1 && status === "Pending Approval") ||
          (currentStep >= 8 && i === 7)
        const isFailed = currentStep === -1

        return (
          <div key={step.key} className="flex items-center gap-1">
            <div className="flex items-center gap-1.5">
              {isComplete ? (
                <CheckCircle2 className="size-4 text-emerald-600" />
              ) : isCurrent ? (
                <Loader2 className="size-4 animate-spin text-primary" />
              ) : (
                <Circle className="size-4 text-muted-foreground/40" />
              )}
              <span
                className={cn(
                  "whitespace-nowrap text-xs font-medium",
                  isComplete && "text-emerald-600",
                  isCurrent && "text-primary",
                  !isComplete && !isCurrent && "text-muted-foreground/50",
                  isFailed && i === 1 && "text-destructive"
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "w-4 h-px",
                  isComplete ? "bg-emerald-300" : "bg-muted-foreground/20"
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
