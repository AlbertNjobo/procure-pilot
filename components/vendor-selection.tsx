"use client"

import { useState } from "react"
import { CheckCircle2, Circle, ArrowRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Vendor {
  id: string
  name: string
  category: string
  reason: string
  selected: boolean
}

export function VendorSelection({
  vendors,
  onConfirm,
  onSkip,
}: {
  vendors: Vendor[]
  onConfirm: (selectedIds: string[]) => void
  onSkip: () => void
}) {
  const [selected, setSelected] = useState<string[]>(
    vendors.filter((v) => v.selected !== false).map((v) => v.id)
  )
  const [loading, setLoading] = useState(false)

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function handleConfirm() {
    setLoading(true)
    await onConfirm(selected)
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">Agent matched these vendors</p>
          <p className="text-xs text-muted-foreground">
            Select which vendors to send the RFQ to. Click to toggle.
          </p>
        </div>
        <Badge variant="outline">{selected.length} selected</Badge>
      </div>

      <div className="space-y-2">
        {vendors.map((vendor) => {
          const isSelected = selected.includes(vendor.id)
          return (
            <button
              key={vendor.id}
              type="button"
              onClick={() => toggle(vendor.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              {isSelected ? (
                <CheckCircle2 className="size-5 text-primary shrink-0" />
              ) : (
                <Circle className="size-5 text-muted-foreground shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{vendor.name}</p>
                <p className="text-xs text-muted-foreground truncate">{vendor.reason}</p>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {vendor.category}
              </Badge>
            </button>
          )
        })}
      </div>

      <div className="flex gap-2">
        <Button onClick={handleConfirm} disabled={selected.length === 0 || loading} className="flex-1">
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              Confirm & Send RFQ
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
        <Button variant="ghost" onClick={onSkip} disabled={loading}>
          Skip
        </Button>
      </div>
    </div>
  )
}
