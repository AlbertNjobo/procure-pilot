import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Calendar, User, Building2, Clock, CheckCircle2, Sparkles, Mail, FileText } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { getRequest, getQuotesByRequest, parseLineItems, getApprovalsByRequest } from "@/lib/db"
import { currency } from "@/lib/format"
import { StatusPipeline } from "@/components/status-pipeline"

export const dynamic = "force-dynamic"

const statusStyles: Record<string, string> = {
  Draft: "status-draft",
  "Pending Approval": "status-pending",
  Approved: "status-approved",
  "Policy Check": "status-approved",
  "Vendor Match": "status-rfq",
  "RFQ Sent": "status-rfq",
  "Quotes In": "status-quotes",
  Evaluated: "status-quotes",
  "Finance Approved": "status-approved",
  "PO Issued": "status-approved",
  "Changes Requested": "status-changes",
}

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const request = await getRequest(id)
  if (!request) notFound()

  const quotes = await getQuotesByRequest(id)
  const lineItems = parseLineItems(request.line_items)
  const approvals = await getApprovalsByRequest(id)

  const actionIcons: Record<string, typeof CheckCircle2> = {
    approved: CheckCircle2,
    policy_approved: CheckCircle2,
    vendors_matched: Sparkles,
    rfq_sent: Mail,
    quotes_evaluated: Sparkles,
    po_generated: FileText,
  }

  const actionLabels: Record<string, string> = {
    approved: "Request Approved",
    changes_requested: "Changes Requested",
    policy_approved: "Policy Check Passed",
    policy_violation: "Policy Violation",
    vendors_matched: "Vendors Matched",
    rfq_sent: "RFQ Sent to Vendors",
    quotes_evaluated: "Quotes Evaluated",
    po_generated: "Purchase Order Generated",
    finance_approved: "Finance Approved",
    po_issued: "PO Issued",
  }

  return (
    <>
      <PageHeader
        title={request.item}
        description={`${request.id} — ${request.department}`}
        action={
          <Link href="/my-requests" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            <ArrowLeft className="size-4" />
            Back to Requests
          </Link>
        }
      />

      <div className="space-y-6 p-6 sm:p-8">
        {/* Status Pipeline */}
        <Card>
          <CardContent className="py-4">
            <StatusPipeline status={request.status} />
          </CardContent>
        </Card>

        {/* Request Info */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Requested By</p>
                    <p className="font-medium">{request.requested_by}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Department</p>
                    <p className="font-medium">{request.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Needed By</p>
                    <p className="font-medium">{request.deadline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground text-xs">Status</p>
                    <Badge variant="secondary" className={`${statusStyles[request.status] || "status-draft"} border-0`}>
                      {request.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Justification</p>
                <p className="text-sm leading-relaxed">{request.justification}</p>
              </div>

              {request.specifications && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Specifications</p>
                  <p className="text-sm leading-relaxed">{request.specifications}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Line Items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                Line Items ({lineItems.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lineItems.length > 0 ? (
                lineItems.map((item, i) => (
                  <div key={i} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between">
                      <p className="font-medium text-sm">{item.description}</p>
                      {item.unit_price > 0 && (
                        <p className="text-sm font-medium tabular-nums">
                          {currency(item.quantity * item.unit_price)}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Qty: {item.quantity}
                      {item.unit_price > 0 && <> × {currency(item.unit_price)}</>}
                      {item.notes && <> — {item.notes}</>}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-sm text-muted-foreground">
                  {request.item} × {request.quantity}
                </div>
              )}

              {request.estimated_total > 0 && (
                <div className="border-t pt-3 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Estimated Total</span>
                  <span className="text-lg font-semibold tabular-nums">
                    {currency(request.estimated_total)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Vendor Quotes */}
        {quotes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Vendor Quotes ({quotes.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 font-medium">Vendor</th>
                      <th className="pb-2 font-medium text-right">Unit Price</th>
                      <th className="pb-2 font-medium text-right">Delivery</th>
                      <th className="pb-2 font-medium">Warranty</th>
                      <th className="pb-2 font-medium text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quotes.map((q) => (
                      <tr key={q.id} className="border-b last:border-0">
                        <td className="py-3 font-medium">
                          {q.vendor_name}
                          {q.recommended === 1 && (
                            <Badge className="ml-2 bg-emerald-100 text-emerald-700 border-0 text-xs">
                              Recommended
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 text-right tabular-nums">{currency(q.unit_price)}</td>
                        <td className="py-3 text-right tabular-nums">{q.delivery_days} days</td>
                        <td className="py-3">{q.warranty}</td>
                        <td className="py-3 text-right font-semibold tabular-nums">
                          {q.score > 0 ? q.score : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Audit Trail */}
        {approvals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative space-y-4">
                <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border" />
                {approvals.map((a) => {
                  const Icon = actionIcons[a.action] || CheckCircle2
                  return (
                    <div key={a.id} className="relative flex gap-4">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted z-10">
                        <Icon className="size-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1 pt-1">
                        <p className="text-sm font-medium">
                          {actionLabels[a.action] || a.action}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.actor} &middot; {a.created_at}
                        </p>
                        {a.note && (
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            {a.note}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  )
}
