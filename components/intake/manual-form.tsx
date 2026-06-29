"use client"

import { useState } from "react"
import { Send, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DEPARTMENTS } from "@/lib/mock-data"

interface LineItem {
  description: string
  quantity: number
  unit_price: number
  notes: string
}

export function ManualForm() {
  const [department, setDepartment] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "", quantity: 1, unit_price: 0, notes: "" },
  ])

  function addLineItem() {
    setLineItems([...lineItems, { description: "", quantity: 1, unit_price: 0, notes: "" }])
  }

  function removeLineItem(index: number) {
    if (lineItems.length === 1) return
    setLineItems(lineItems.filter((_, i) => i !== index))
  }

  function updateLineItem(index: number, field: keyof LineItem, value: string | number) {
    const updated = [...lineItems]
    updated[index] = { ...updated[index], [field]: value }
    setLineItems(updated)
  }

  const lineItemsTotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    const validLineItems = lineItems.filter((item) => item.description.trim())
    if (validLineItems.length === 0) {
      toast.error("Add at least one line item")
      return
    }

    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: validLineItems[0].description,
        quantity: validLineItems.reduce((sum, item) => sum + item.quantity, 0),
        specifications: data.get("specifications"),
        department: data.get("department"),
        deadline: data.get("deadline"),
        justification: data.get("justification"),
        line_items: validLineItems.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          notes: item.notes,
        })),
        estimated_total: lineItemsTotal,
      }),
    })

    if (res.ok) {
      const request = await res.json()
      setSubmitted(true)
      toast.success("Requisition submitted", {
        description: `${request.id} — waiting for manager approval.`,
      })
    } else {
      toast.error("Failed to submit requisition")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requisition Details</CardTitle>
        <CardDescription>
          Add line items and provide details for your purchase request.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addLineItem}>
                <Plus className="size-3" />
                Add Item
              </Button>
            </div>

            {lineItems.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Item {index + 1}
                  </span>
                  {lineItems.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-6"
                      onClick={() => removeLineItem(index)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor={`desc-${index}`} className="text-xs">
                      Description
                    </Label>
                    <Input
                      id={`desc-${index}`}
                      value={item.description}
                      onChange={(e) => updateLineItem(index, "description", e.target.value)}
                      required
                      placeholder='e.g. Dell UltraSharp 27" 4K Monitor'
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`qty-${index}`} className="text-xs">
                      Quantity
                    </Label>
                    <Input
                      id={`qty-${index}`}
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, "quantity", Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`price-${index}`} className="text-xs">
                      Unit Price (USD)
                    </Label>
                    <Input
                      id={`price-${index}`}
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.unit_price || ""}
                      onChange={(e) => updateLineItem(index, "unit_price", Number(e.target.value))}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor={`notes-${index}`} className="text-xs">
                      Notes (optional)
                    </Label>
                    <Input
                      id={`notes-${index}`}
                      value={item.notes}
                      onChange={(e) => updateLineItem(index, "notes", e.target.value)}
                      placeholder="Model number, color, specs..."
                    />
                  </div>
                </div>
                {item.unit_price > 0 && (
                  <p className="text-xs text-muted-foreground text-right">
                    Subtotal: ${(item.quantity * item.unit_price).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </p>
                )}
              </div>
            ))}

            {lineItemsTotal > 0 && (
              <div className="text-right text-sm font-medium">
                Total: ${lineItemsTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="specifications">Additional Specifications</Label>
            <Textarea
              id="specifications"
              name="specifications"
              rows={3}
              placeholder="Technical requirements, compatibility, special instructions..."
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Select
                value={department}
                onValueChange={(v) => setDepartment(v ?? "")}
                required
              >
                <SelectTrigger id="department" className="w-full">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Urgency / Needed By</Label>
              <Input id="deadline" name="deadline" type="date" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="justification">Business Justification</Label>
            <Textarea
              id="justification"
              name="justification"
              rows={3}
              required
              placeholder="Why is this purchase needed?"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit">
              <Send className="size-4" />
              Submit for Approval
            </Button>
            {submitted ? (
              <span className="text-sm text-emerald-600">
                Submitted — pending manager approval.
              </span>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
