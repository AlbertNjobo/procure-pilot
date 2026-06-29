"use client"

import { useState } from "react"
import { Send, CheckCircle2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function VendorQuoteForm({ requestId }: { requestId: string }) {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-6" />
        </div>
        <h3 className="text-lg font-semibold">Quote submitted</h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          Thank you. ProcurePilot will evaluate your quote against other vendors
          and notify you if you&apos;re selected.
        </p>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    const form = e.currentTarget
    const data = new FormData(form)

    const res = await fetch(`/api/requests/${requestId}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendor_id: "v1",
        unit_price: Number(data.get("unitPrice")),
        delivery_days: Number(data.get("delivery")),
        warranty: data.get("warranty"),
        notes: data.get("notes"),
      }),
    })

    if (res.ok) {
      setSubmitted(true)
      toast.success("Quote submitted successfully")
    } else {
      toast.error("Failed to submit quote")
    }
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="unitPrice">Unit Price (USD)</Label>
          <Input
            id="unitPrice"
            name="unitPrice"
            type="number"
            min={0}
            step="0.01"
            required
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="delivery">Delivery Timeline (days)</Label>
          <Input
            id="delivery"
            name="delivery"
            type="number"
            min={1}
            required
            placeholder="e.g. 7"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="warranty">Warranty Period</Label>
        <Input
          id="warranty"
          name="warranty"
          required
          placeholder="e.g. 3 years"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Additional Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={4}
          placeholder="Bulk discounts, lead-time caveats, certifications..."
        />
      </div>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        Submit Quote
      </Button>
    </form>
  )
}
