"use client"

import { useState, useEffect } from "react"
import { X, ArrowRight, CheckCircle2, Sparkles, Users, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const steps = [
  {
    icon: Sparkles,
    title: "AI-Powered Intake",
    description: "Describe what you need in plain English. The AI agent interviews you to capture all details — item, specs, quantity, deadline, and justification.",
    tip: "Try the AI chat on the New Request page for a hands-free experience.",
  },
  {
    icon: CheckCircle2,
    title: "Smart Approvals",
    description: "Managers review requests with full context. One click approves and triggers the agent pipeline — policy check, vendor matching, RFQ distribution.",
    tip: "Switch to Manager role in the sidebar to see the approvals workflow.",
  },
  {
    icon: Users,
    title: "Vendor Portal",
    description: "Vendors receive branded RFQ emails with secure links. They submit quotes through a dedicated portal — no account needed.",
    tip: "The portal accepts PDF invoices and quote documents.",
  },
  {
    icon: FileText,
    title: "AI Evaluation",
    description: "The agent scores vendor quotes on price, delivery, warranty, and reliability. Finance receives a detailed comparison with recommendations.",
    tip: "Switch to Finance role to see the evaluation results and download the PO.",
  },
]

export function OnboardingGuide() {
  const [show, setShow] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const dismissed = localStorage.getItem("procurepilot-onboarding-done")
    if (!dismissed) {
      setShow(true)
    }
  }, [])

  function dismiss() {
    localStorage.setItem("procurepilot-onboarding-done", "true")
    setShow(false)
  }

  if (!show) return null

  const current = steps[step]
  const Icon = current.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 p-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Step {step + 1} of {steps.length}</p>
                <h3 className="font-semibold">{current.title}</h3>
              </div>
            </div>
            <button onClick={dismiss} className="text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {current.description}
          </p>

          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Tip:</strong> {current.tip}
            </p>
          </div>

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`size-2 rounded-full transition-colors ${
                  i === step ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          <div className="flex gap-3">
            <Button variant="ghost" className="flex-1" onClick={dismiss}>
              Skip tour
            </Button>
            <Button className="flex-1" onClick={() => {
              if (step < steps.length - 1) {
                setStep(step + 1)
              } else {
                dismiss()
              }
            }}>
              {step < steps.length - 1 ? (
                <>
                  Next
                  <ArrowRight className="size-4" />
                </>
              ) : (
                "Get started"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
