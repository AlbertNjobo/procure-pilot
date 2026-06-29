"use client"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface Quote {
  vendor_name: string
  unit_price: number
  delivery_days: number
  warranty: string
  score: number
  recommended: number
}

function findBest(quotes: Quote[], field: keyof Quote, mode: "min" | "max" = "min"): string {
  const values = quotes.map((q) => Number(q[field]) || 0)
  const best = mode === "min" ? Math.min(...values) : Math.max(...values)
  const winner = quotes.find((q) => Number(q[field]) === best)
  return winner?.vendor_name || ""
}

export function BidMatrix({ quotes, quantity }: { quotes: Quote[]; quantity: number }) {
  if (quotes.length === 0) return null

  const parameters = [
    {
      label: "Unit Price",
      values: quotes.map((q) => `$${q.unit_price.toLocaleString()}`),
      best: findBest(quotes, "unit_price", "min"),
    },
    {
      label: "Line Total",
      values: quotes.map((q) => `$${(q.unit_price * quantity).toLocaleString()}`),
      best: findBest(quotes, "unit_price", "min"),
    },
    {
      label: "Lead Time",
      values: quotes.map((q) => `${q.delivery_days} days`),
      best: findBest(quotes, "delivery_days", "min"),
    },
    {
      label: "Warranty",
      values: quotes.map((q) => q.warranty),
      best: "",
    },
    {
      label: "Grand Total",
      values: quotes.map((q) => `$${(q.unit_price * quantity).toLocaleString()}`),
      best: findBest(quotes, "unit_price", "min"),
    },
  ]

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Bid Matrix Comparison
      </p>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="p-3 text-left font-medium text-muted-foreground w-32">Parameter</th>
              {quotes.map((q) => (
                <th key={q.vendor_name} className="p-3 text-left font-medium">
                  <div className="flex items-center gap-2">
                    {q.vendor_name}
                    {q.recommended === 1 && (
                      <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px]">Best</Badge>
                    )}
                  </div>
                </th>
              ))}
              <th className="p-3 text-left font-medium text-muted-foreground">Best</th>
            </tr>
          </thead>
          <tbody>
            {parameters.map((param, i) => (
              <tr key={param.label} className={cn("border-t", i % 2 === 0 && "bg-muted/20")}>
                <td className="p-3 font-medium">{param.label}</td>
                {param.values.map((val, j) => {
                  const isBest = param.best && quotes[j]?.vendor_name === param.best
                  return (
                    <td key={j} className={cn("p-3", isBest && "font-semibold text-emerald-600")}>
                      {val}
                    </td>
                  )
                })}
                <td className="p-3 text-muted-foreground">
                  {param.best || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
