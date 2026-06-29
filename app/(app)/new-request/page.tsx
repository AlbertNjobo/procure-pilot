"use client"

import { useState } from "react"
import { PenLine, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/page-header"
import { ManualForm } from "@/components/intake/manual-form"
import { AiChat } from "@/components/intake/ai-chat"

type Mode = "form" | "chat"

export default function NewRequestPage() {
  const [mode, setMode] = useState<Mode>("form")

  const options: { id: Mode; title: string; desc: string; icon: typeof PenLine }[] = [
    {
      id: "form",
      title: "Fill form manually",
      desc: "Enter requisition details yourself",
      icon: PenLine,
    },
    {
      id: "chat",
      title: "Chat with AI",
      desc: "Let the agent interview you",
      icon: Sparkles,
    },
  ]

  return (
    <>
      <PageHeader
        title="New Purchase Request"
        description="Choose how you'd like to create your requisition."
      />

      <div className="space-y-6 p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {options.map((o) => {
            const Icon = o.icon
            const active = mode === o.id
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => setMode(o.id)}
                className={cn(
                  "flex items-center gap-4 rounded-xl border bg-card p-5 text-left transition-all",
                  active
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover:border-primary/40",
                )}
              >
                <div
                  className={cn(
                    "flex size-11 items-center justify-center rounded-lg",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-accent text-accent-foreground",
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="font-medium">{o.title}</p>
                  <p className="text-sm text-muted-foreground">{o.desc}</p>
                </div>
              </button>
            )
          })}
        </div>

        {mode === "form" ? <ManualForm /> : <AiChat />}
      </div>
    </>
  )
}
