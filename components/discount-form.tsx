"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

export function DiscountForm({
  currentBid,
  onSubmit,
  onBack,
}: {
  currentBid: number
  onSubmit: (data: { type: string; value: number; reason?: string }) => void
  onBack: () => void
}) {
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage")
  const [discountValue, setDiscountValue] = useState(0)
  const [reason, setReason] = useState("")
  const [showReason, setShowReason] = useState(false)

  const discount = discountType === "percentage"
    ? currentBid * (discountValue / 100)
    : discountValue
  const finalTotal = currentBid - discount

  return (
    <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
      <h4 className="font-medium text-sm">
        {showReason ? "Cannot Provide Discount" : "Offer a Discount"}
      </h4>

      {showReason ? (
        <>
          <div className="space-y-2">
            <Label>Reason *</Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why you cannot offer a further discount."
              rows={3}
            />
            <p className="text-xs text-muted-foreground text-right">{reason.length}/500</p>
          </div>
          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            <p className="text-xs font-medium text-muted-foreground mb-2">Discount Summary</p>
            <div className="flex justify-between">
              <span>Latest Total</span>
              <span>${currentBid.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-destructive">
              <span>Discount</span>
              <span>$0.00 (0%)</span>
            </div>
            <div className="flex justify-between font-medium border-t pt-2 mt-2">
              <span>Final Total</span>
              <span>${currentBid.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={() => onSubmit({ type: "no_discount", value: 0, reason })} disabled={!reason.trim()}>Confirm</Button>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Discount Type</Label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Discount {discountType === "percentage" ? "%" : "($)"}</Label>
              <Input
                type="number"
                min={0}
                max={discountType === "percentage" ? 100 : currentBid}
                value={discountValue || ""}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                placeholder="0"
              />
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-sm">
            <p className="text-xs font-medium text-muted-foreground mb-2">Discount Summary</p>
            <div className="flex justify-between">
              <span>Latest Total</span>
              <span>${currentBid.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Discount</span>
              <span className={discount > 0 ? "text-emerald-600" : ""}>
                ${discount.toLocaleString()} ({discountType === "percentage" ? `${discountValue}%` : "fixed"})
              </span>
            </div>
            <div className="flex justify-between font-medium border-t pt-2 mt-2">
              <span>Final Total</span>
              <span>${finalTotal.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onBack}>Back</Button>
            <Button onClick={() => setShowReason(true)}>Cannot Provide Discount</Button>
            <Button onClick={() => onSubmit({ type: "discount", value: discount })} disabled={discountValue <= 0}>Submit Offer</Button>
          </div>
        </>
      )}
    </div>
  )
}
