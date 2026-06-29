"use client"

import { useState, useEffect } from "react"
import { CheckCircle2, Loader2, Circle, AlertCircle, ChevronDown, ChevronRight, UserCheck, Send, BarChart3, FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase-browser"
import { VendorSelection } from "@/components/vendor-selection"
import { QuickActions } from "@/components/quick-actions"
import { Button } from "@/components/ui/button"

interface PipelineStep {
  step: string
  status: "pending" | "running" | "success" | "waiting" | "error"
  message?: string
  reasoning?: string
  timestamp?: string
}

const STEP_LABELS: Record<string, string> = {
  "policy-check": "Policy Compliance Check",
  "match-vendors": "Vendor Matching",
  "vendor-select": "Vendor Selection",
  "rfq": "RFQ Distribution",
  "simulate-quotes": "Quote Collection",
  "evaluate": "Quote Evaluation",
}

export function PipelineProgress({
  requestId,
  onComplete,
}: {
  requestId: string
  onComplete?: () => void
}) {
  const [steps, setSteps] = useState<PipelineStep[]>([])
  const [expandedStep, setExpandedStep] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [showVendorSelection, setShowVendorSelection] = useState(false)
  const [matchedVendors, setMatchedVendors] = useState<any[]>([])
  const [autoStarted, setAutoStarted] = useState(false)

  // Auto-start pipeline on mount if no approvals exist yet
  useEffect(() => {
    if (autoStarted) return

    const supabase = createClient()
    supabase
      .from("approvals")
      .select("id")
      .eq("request_id", requestId)
      .then(({ data }) => {
        if (!autoStarted && (!data || data.length === 0)) {
          setAutoStarted(true)
          runPipeline()
        } else {
          setAutoStarted(true)
        }
      })
  }, [autoStarted, requestId])

  // Subscribe to real-time updates
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel(`pipeline-${requestId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "approvals", filter: `request_id=eq.${requestId}` },
        (payload) => {
          const approval = payload.new as { action: string; actor: string; note: string }
          const stepKey = Object.entries(STEP_LABELS).find(([k]) => approval.action.includes(k))?.[0]
          if (stepKey) {
            setSteps((prev) =>
              prev.map((s) =>
                s.step === stepKey
                  ? { ...s, status: "success", message: approval.note, timestamp: new Date().toLocaleTimeString() }
                  : s
              )
            )
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [requestId])

  async function runPipeline(startFrom: string = "policy-check") {
    if (running) return
    setRunning(true)

    const allSteps = ["policy-check", "match-vendors", "vendor-select", "rfq", "simulate-quotes", "evaluate"]
    const startIdx = allSteps.indexOf(startFrom)

    // Initialize steps from start point
    setSteps(allSteps.slice(startIdx).map((s) => ({ step: s, status: "pending" as const })))

    for (let i = startIdx; i < allSteps.length; i++) {
      const step = allSteps[i]

      if (step === "vendor-select") {
        // Wait for user to select vendors
        setSteps((prev) => prev.map((s) => s.step === step ? { ...s, status: "waiting" } : s))
        setShowVendorSelection(true)
        setRunning(false)
        return
      }

      setSteps((prev) => prev.map((s) => s.step === step ? { ...s, status: "running" } : s))

      try {
        const res = await fetch(`/api/requests/${requestId}/${step}`, { method: "POST", headers: { "Content-Type": "application/json" } })
        const data = await res.json()

        if (res.ok) {
          setSteps((prev) => prev.map((s) => s.step === step ? {
            ...s, status: "success",
            message: data.summary || data.recommendation_reason || `${STEP_LABELS[step]} completed`,
            reasoning: data.recommendation_reason || data.summary,
            timestamp: new Date().toLocaleTimeString(),
          } : s))

          // If vendor matching completed, capture the vendors
          if (step === "match-vendors" && data.matched_vendors) {
            setMatchedVendors(data.matched_vendors.map((v: any) => ({ ...v, selected: true })))
          }
        } else {
          setSteps((prev) => prev.map((s) => s.step === step ? { ...s, status: "error", message: data.error || "Failed" } : s))
          break
        }
      } catch {
        setSteps((prev) => prev.map((s) => s.step === step ? { ...s, status: "error", message: "Network error" } : s))
        break
      }
    }

    setRunning(false)
    onComplete?.()
  }

  async function handleVendorConfirm(selectedIds: string[]) {
    setShowVendorSelection(false)
    setSteps((prev) => prev.map((s) => s.step === "vendor-select" ? { ...s, status: "success", message: `RFQ to ${selectedIds.length} vendors`, timestamp: new Date().toLocaleTimeString() } : s))

    // Continue with remaining steps
    await runPipeline("rfq")
  }

  function handleVendorSkip() {
    setShowVendorSelection(false)
    setSteps((prev) => prev.map((s) => s.step === "vendor-select" ? { ...s, status: "success", message: "Skipped", timestamp: new Date().toLocaleTimeString() } : s))
    runPipeline("rfq")
  }

  const completed = steps.filter((s) => s.status === "success").length
  const progress = steps.length > 0 ? (completed / steps.length) * 100 : 0

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {running ? "Pipeline running..." : showVendorSelection ? "Waiting for your selection" : completed === steps.length && steps.length > 0 ? "Pipeline complete" : "Ready to start"}
          </span>
          <span className="text-muted-foreground">{completed}/{steps.length} steps</span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              running ? "bg-primary animate-pulse" : "bg-primary"
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Start button */}
      {!running && completed === 0 && !showVendorSelection && (
        <div className="space-y-3">
          <Button onClick={() => runPipeline()} className="w-full">
            <Sparkles className="size-4 mr-2" />
            Start Agent Pipeline
          </Button>
          <QuickActions
            actions={[
              { label: "Skip to vendor matching", variant: "ghost", onClick: () => runPipeline("match-vendors") },
              { label: "Skip to evaluation", variant: "ghost", onClick: () => runPipeline("evaluate") },
            ]}
          />
        </div>
      )}

      {/* Vendor Selection Modal */}
      {showVendorSelection && matchedVendors.length > 0 && (
        <VendorSelection
          vendors={matchedVendors}
          onConfirm={handleVendorConfirm}
          onSkip={handleVendorSkip}
        />
      )}

      {/* Steps */}
      <div className="space-y-2">
        {steps.map((step) => (
          <div
            key={step.step}
            className={cn(
              "rounded-lg border p-3 transition-colors",
              step.status === "running" && "border-primary/50 bg-primary/5",
              step.status === "success" && "border-emerald-200 bg-emerald-50",
              step.status === "waiting" && "border-amber-200 bg-amber-50",
              step.status === "error" && "border-red-200 bg-red-50"
            )}
          >
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => setExpandedStep(expandedStep === step.step ? null : step.step)}
            >
              {step.status === "pending" && <Circle className="size-4 text-muted-foreground shrink-0" />}
              {step.status === "running" && <Loader2 className="size-4 text-primary animate-spin shrink-0" />}
              {step.status === "success" && <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />}
              {step.status === "waiting" && <UserCheck className="size-4 text-amber-600 shrink-0" />}
              {step.status === "error" && <AlertCircle className="size-4 text-red-600 shrink-0" />}

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{STEP_LABELS[step.step] || step.step}</p>
                {step.message && (
                  <p className="text-xs text-muted-foreground truncate">{step.message}</p>
                )}
              </div>

              {step.timestamp && (
                <span className="text-xs text-muted-foreground shrink-0">
                  {step.timestamp}
                </span>
              )}

              {step.reasoning && (
                expandedStep === step.step ? (
                  <ChevronDown className="size-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronRight className="size-4 text-muted-foreground shrink-0" />
                )
              )}
            </div>

            {expandedStep === step.step && step.reasoning && (
              <div className="mt-3 pt-3 border-t text-xs text-muted-foreground leading-relaxed">
                {step.reasoning}
              </div>
            )}

            {/* Quick actions for completed steps */}
            {step.status === "success" && step.step === "match-vendors" && !showVendorSelection && (
              <div className="mt-3 pt-3 border-t">
                <QuickActions
                  actions={[
                    { label: "Re-match vendors", onClick: () => runPipeline("match-vendors") },
                    { label: "Proceed to RFQ", onClick: () => runPipeline("rfq") },
                  ]}
                />
              </div>
            )}

            {step.status === "success" && step.step === "evaluate" && (
              <div className="mt-3 pt-3 border-t">
                <QuickActions
                  actions={[
                    { label: "Re-evaluate", onClick: () => runPipeline("evaluate") },
                    { label: "Download PO", onClick: () => window.open(`/api/requests/${requestId}/po-pdf`, "_blank") },
                  ]}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function Sparkles(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" />
    </svg>
  )
}
