"use client"

import { useState, useEffect } from "react"
import { X, Check, Ban, Sparkles, Loader2, Play, Download, FileText, Table2, MessageSquare, Send } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusPipeline } from "@/components/status-pipeline"
import { PipelineProgress } from "@/components/pipeline-progress"
import { DocumentViewer } from "@/components/document-viewer"
import { BidMatrix } from "@/components/bid-matrix"
import { currency } from "@/lib/format"
import { canApprove, canRunAgent, canDownloadPO } from "@/lib/auth"
import type { Role } from "@/lib/auth"
import { useAuth } from "@/components/auth-provider"
import { useViewRole } from "@/components/view-role-provider"

interface Request {
  id: string
  item: string
  quantity: number
  specifications: string
  department: string
  requested_by: string
  deadline: string
  justification: string
  line_items: string
  status: string
  estimated_total: number
  quotes: Quote[]
}

interface LineItem {
  description: string
  quantity: number
  unit_price: number
  notes?: string
}

interface Quote {
  id: string
  vendor_id: string
  vendor_name: string
  unit_price: number
  delivery_days: number
  warranty: string
  notes: string
  score: number
  recommended: number
}

export function ApprovalsClient() {
  const [requests, setRequests] = useState<Request[]>([])
  const [selected, setSelected] = useState<Request | null>(null)
  const [loading, setLoading] = useState(true)
  const [orchestrating, setOrchestrating] = useState(false)
  const { profile } = useAuth()
  const { role: effectiveRole } = useViewRole()
  const role = effectiveRole

  useEffect(() => {
    if (!profile) return
    const statusFilter = effectiveRole === "finance" ? "Evaluated" : "Pending Approval"
    fetch(`/api/requests?status=${encodeURIComponent(statusFilter)}`)
      .then((r) => r.json())
      .then(async (pending: Request[]) => {
        const withQuotes = await Promise.all(
          pending.map(async (req) => {
            const res = await fetch(`/api/requests/${req.id}`)
            return res.json()
          })
        )
        setRequests(withQuotes)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [profile, effectiveRole])

  async function approve(id: string) {
    const res = await fetch(`/api/requests/${id}/approve`, { method: "POST" })
    if (res.ok) {
      toast.success("Request approved", { description: id })
      // Refresh to show the pipeline
      window.location.reload()
    } else {
      const err = await res.json()
      toast.error(err.error || "Failed to approve")
    }
  }

  async function reject(id: string) {
    const res = await fetch(`/api/requests/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "Changes requested by manager" }),
    })
    if (res.ok) {
      toast.success("Changes requested", { description: id })
      setRequests((prev) => prev.filter((r) => r.id !== id))
      setSelected(null)
    }
  }

  async function financeApprove(id: string) {
    const res = await fetch(`/api/requests/${id}/finance-approve`, { method: "POST" })
    if (res.ok) {
      toast.success("Finance approved", { description: id })
      window.location.reload()
    } else {
      const err = await res.json()
      toast.error(err.error || "Failed to finance approve")
    }
  }

  async function orchestrate(id: string) {
    setOrchestrating(true)
    try {
      const res = await fetch(`/api/requests/${id}/orchestrate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start_from: "policy-check" }),
      })
      const data = await res.json()
      if (res.ok) {
        const steps = data.steps as { step: string; status: string; message: string }[]
        const lastStep = steps[steps.length - 1]
        toast.success("Pipeline complete", { description: lastStep.message })

        const updated = await fetch(`/api/requests/${id}`).then((r) => r.json())
        setSelected(updated)
        setRequests((prev) => prev.filter((r) => r.id !== id))
      } else {
        toast.error(data.error || "Pipeline failed")
      }
    } catch {
      toast.error("Pipeline failed")
    } finally {
      setOrchestrating(false)
    }
  }

  async function downloadPO(id: string) {
    try {
      const res = await fetch(`/api/requests/${id}/po-pdf`, { method: "POST" })
      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error || "Failed to generate PO")
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${id}-PO.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success("Purchase Order downloaded")
    } catch {
      toast.error("Failed to download PO")
    }
  }

  async function exportQuotes(id: string) {
    try {
      const res = await fetch(`/api/requests/${id}/export-quotes`)
      if (!res.ok) {
        toast.error("Failed to export quotes")
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${id}-quotes.csv`
      a.click()
      URL.revokeObjectURL(url)
      toast.success("Quotes exported to CSV")
    } catch {
      toast.error("Failed to export quotes")
    }
  }

  function previewPO(id: string) {
    window.open(`/api/requests/${id}/po-preview`, "_blank")
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Request ID</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Item</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center">
                  <Loader2 className="mx-auto size-4 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                  No pending requests.
                </TableCell>
              </TableRow>
            ) : (
              requests.map((r) => (
                <TableRow
                  key={r.id}
                  onClick={() => setSelected(r)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelected(r)
                    }
                  }}
                  className={cn(
                    "cursor-pointer",
                    selected?.id === r.id && "bg-accent/50"
                  )}
                >
                  <TableCell className="font-medium">{r.id}</TableCell>
                  <TableCell>{r.requested_by}</TableCell>
                  <TableCell className="max-w-[16rem] truncate">{r.item}</TableCell>
                  <TableCell>{r.department}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="status-pending border-0">
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {canRunAgent(role) && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation()
                          orchestrate(r.id)
                        }}
                        disabled={orchestrating}
                      >
                        {orchestrating ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <Play className="size-3" />
                        )}
                        Run Agent
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <DetailPanel
        request={selected}
        role={role}
        onClose={() => setSelected(null)}
        onApprove={approve}
        onReject={reject}
        onFinanceApprove={financeApprove}
        onOrchestrate={orchestrate}
        orchestrating={orchestrating}
      />
    </div>
  )
}

function DetailPanel({
  request,
  role,
  onClose,
  onApprove,
  onReject,
  onFinanceApprove,
  onOrchestrate,
  orchestrating,
}: {
  request: Request | null
  role: Role
  onClose: () => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
  onFinanceApprove: (id: string) => void
  onOrchestrate: (id: string) => void
  orchestrating: boolean
}) {
  const open = !!request

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-foreground/20 transition-opacity",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-label="Request details"
        className={cn(
          "fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col bg-card shadow-xl transition-transform duration-300 ease-out sm:max-w-lg",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {request ? (
          <>
            <div className="flex items-start justify-between border-b px-6 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">{request.id}</p>
                <h2 className="text-pretty text-lg font-semibold">{request.item}</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </Button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              <StatusPipeline status={request.status} />

              <section className="grid grid-cols-2 gap-4 text-sm">
                <Detail label="Requested By" value={request.requested_by} />
                <Detail label="Department" value={request.department} />
                <Detail label="Needed By" value={request.deadline} />
                <Detail label="Estimated Total" value={currency(request.estimated_total)} />
                <Detail label="Status" value={request.status} />
              </section>

              {(() => {
                const items: LineItem[] = (() => {
                  try { return JSON.parse(request.line_items || "[]") } catch { return [] }
                })()
                if (items.length === 0) return null
                return (
                  <div className="space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Line Items ({items.length})
                    </p>
                    <div className="rounded-lg border divide-y">
                      {items.map((item, i) => (
                        <div key={i} className="p-3 text-sm">
                          <p className="font-medium">{item.description}</p>
                          <p className="text-muted-foreground text-xs">
                            Qty: {item.quantity}
                            {item.unit_price > 0 && (
                              <> × {currency(item.unit_price)} = {currency(item.quantity * item.unit_price)}</>
                            )}
                            {item.notes && <> — {item.notes}</>}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}

              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Specifications
                </p>
                <p className="text-sm leading-relaxed">{request.specifications}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Justification
                </p>
                <p className="text-sm leading-relaxed">{request.justification}</p>
              </div>

              {request.quotes?.length ? (
                <>
                  <BidMatrix quotes={request.quotes} quantity={request.quantity} />
                  <VendorComparison quotes={request.quotes} />
                </>
              ) : (
                <div className="rounded-lg border border-dashed bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">
                  No vendor quotes yet. Run the agent pipeline to match vendors and collect quotes.
                </div>
              )}

              <VendorUploads requestId={request.id} />

              <DocumentViewer requestId={request.id} />

              {["Pending Approval", "Approved", "Policy Check", "Vendor Match", "RFQ Sent"].includes(request.status) && (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Agent Pipeline
                  </p>
                  <PipelineProgress
                    requestId={request.id}
                    onComplete={() => {
                      window.location.reload()
                    }}
                  />
                </div>
              )}

              {["Evaluated", "Finance Approved"].includes(request.status) && (
                <ApprovalChat requestId={request.id} />
              )}

              {/* Quick action suggestions */}
              {request.status === "Pending Approval" && canRunAgent(role) && (
                <div className="rounded-lg border border-dashed bg-muted/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Quick actions</p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => onApprove(request.id)}>
                      <Check className="size-3 mr-1" />
                      Approve & start
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onOrchestrate(request.id)}>
                      <Sparkles className="size-3 mr-1" />
                      Run agent only
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 border-t px-6 py-4">
              {request.status === "Evaluated" && role === "finance" ? (
                <Button
                  className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() => onFinanceApprove(request.id)}
                >
                  <Check className="size-4" />
                  Finance Approve
                </Button>
              ) : ["Evaluated", "Finance Approved", "PO Issued"].includes(request.status) ? (
                canDownloadPO(role) ? (
                  <>
                    <Button
                      className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                      onClick={() => downloadPO(request.id)}
                    >
                      <Download className="size-4" />
                      Download PO
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => previewPO(request.id)}
                    >
                      Preview PO
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => exportQuotes(request.id)}
                    >
                      <Table2 className="size-4" />
                      CSV
                    </Button>
                  </>
                ) : (
                  <p className="w-full text-center text-sm text-muted-foreground py-2">
                    PO ready — waiting for finance to download
                  </p>
                )
              ) : canApprove(role) ? (
                <>
                  <Button
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => onApprove(request.id)}
                  >
                    <Check className="size-4" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={() => onReject(request.id)}
                  >
                    <Ban className="size-4" />
                    Request Changes
                  </Button>
                  {canRunAgent(role) && (
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => onOrchestrate(request.id)}
                      disabled={orchestrating}
                    >
                      {orchestrating ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Sparkles className="size-4" />
                      )}
                      Run Agent
                    </Button>
                  )}
                </>
              ) : (
                <p className="w-full text-center text-sm text-muted-foreground py-2">
                  Only managers can approve requests
                </p>
              )}
            </div>
          </>
        ) : null}
      </aside>
    </>
  )
}

function VendorComparison({ quotes }: { quotes: Quote[] }) {
  const recommended = quotes.find((q) => q.recommended === 1)

  return (
    <div className="space-y-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Vendor Comparison
      </p>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Vendor</TableHead>
              <TableHead className="text-right">Unit</TableHead>
              <TableHead className="text-right">Days</TableHead>
              <TableHead>Warranty</TableHead>
              <TableHead className="text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotes.map((q) => (
              <TableRow
                key={q.id}
                className={cn(q.recommended === 1 && "bg-emerald-50")}
              >
                <TableCell className="font-medium">{q.vendor_name}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {currency(q.unit_price)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {q.delivery_days}
                </TableCell>
                <TableCell>{q.warranty}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {q.score > 0 ? q.score : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {recommended && (
        <div className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-primary">Agent Recommendation</p>
            <p className="text-sm leading-relaxed text-foreground">
              {recommended.vendor_name} — best overall score ({recommended.score}/100)
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="font-medium">{value}</p>
    </div>
  )
}

function ApprovalChat({ requestId }: { requestId: string }) {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userMsg = { role: "user", content: input }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch(`/api/requests/${requestId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      })
      const data = await res.json()
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.text || "I couldn't process that question." },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I encountered an error." },
      ])
    }
    setLoading(false)
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1">
        <MessageSquare className="size-3" />
        Ask the Agent
      </p>
      <div className="rounded-lg border bg-muted/30 p-3 space-y-3 max-h-60 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-2">
            Ask about vendor selection, pricing, policies, or anything else.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`text-xs ${m.role === "user" ? "text-right" : ""}`}>
            <span className={cn(
              "inline-block max-w-[85%] rounded-lg px-2.5 py-1.5",
              m.role === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-background text-foreground"
            )}>
              {m.content}
            </span>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-muted-foreground">
            <Loader2 className="size-3 animate-spin inline mr-1" />
            Thinking...
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="e.g. Why TechSupply over others?"
          className="flex-1 rounded-lg border bg-background px-3 py-1.5 text-xs"
          disabled={loading}
        />
        <Button size="sm" onClick={sendMessage} disabled={loading || !input.trim()}>
          <Send className="size-3" />
        </Button>
      </div>
    </div>
  )
}

function VendorUploads({ requestId }: { requestId: string }) {
  const [uploads, setUploads] = useState<Array<{
    id: number
    vendor_id: string
    file_name: string
    file_type: string
    file_size: number
    notes: string
    created_at: string
  }>>([])
  const [loading, setLoading] = useState(true)

  useState(() => {
    fetch(`/api/requests/${requestId}/uploads`)
      .then((r) => r.json())
      .then((data) => {
        setUploads(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  })

  if (loading || uploads.length === 0) return null

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Vendor Uploads ({uploads.length})
      </p>
      <div className="rounded-lg border divide-y">
        {uploads.map((upload) => (
          <div key={upload.id} className="flex items-center gap-3 p-3">
            <div className="flex size-8 items-center justify-center rounded bg-muted text-muted-foreground">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{upload.file_name}</p>
              <p className="text-xs text-muted-foreground">
                {upload.file_type} &middot; {(upload.file_size / 1024).toFixed(1)} KB
                {upload.notes && <> &middot; {upload.notes}</>}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
