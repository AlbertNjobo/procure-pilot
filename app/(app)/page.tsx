import Link from "next/link"
import {
  FilePlus2,
  Clock,
  CheckCircle2,
  Wallet,
  ArrowUpRight,
  TrendingUp,
  BarChart3,
  Activity,
} from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { listRequests } from "@/lib/db"
import { currency } from "@/lib/format"
import { RoleGate } from "@/components/role-gate"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const requests = await listRequests()
  const pending = requests.filter((r) => r.status === "Pending Approval").length
  const inProcurement = requests.filter((r) =>
    ["Approved", "Policy Check", "Vendor Match", "RFQ Sent", "Quotes In", "Evaluated"].includes(r.status)
  ).length
  const completed = requests.filter((r) =>
    ["Finance Approved", "PO Issued"].includes(r.status)
  ).length
  const spend = requests.reduce((sum, r) => sum + r.estimated_total, 0)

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

  // Spend by department
  const spendByDept = requests.reduce((acc, r) => {
    acc[r.department] = (acc[r.department] || 0) + r.estimated_total
    return acc
  }, {} as Record<string, number>)
  const maxDeptSpend = Math.max(...Object.values(spendByDept), 1)

  // Status breakdown
  const statusCounts = requests.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const stats = [
    {
      label: "Total Requests",
      value: requests.length,
      icon: FilePlus2,
      tint: "bg-indigo-100 text-indigo-700",
    },
    {
      label: "Pending Approval",
      value: pending,
      icon: Clock,
      tint: "bg-amber-100 text-amber-700",
    },
    {
      label: "In Procurement",
      value: inProcurement,
      icon: TrendingUp,
      tint: "bg-sky-100 text-sky-700",
    },
    {
      label: "Completed",
      value: completed,
      icon: CheckCircle2,
      tint: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Estimated Spend",
      value: currency(spend),
      icon: Wallet,
      tint: "bg-violet-100 text-violet-700",
    },
  ]

  const barColors = [
    "bg-indigo-500",
    "bg-sky-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-violet-500",
    "bg-cyan-500",
    "bg-orange-500",
  ]

  const statusColors: Record<string, string> = {
    "Pending Approval": "bg-amber-500",
    Approved: "bg-emerald-500",
    "Policy Check": "bg-emerald-400",
    "Vendor Match": "bg-sky-500",
    "RFQ Sent": "bg-sky-400",
    "Quotes In": "bg-indigo-500",
    Evaluated: "bg-indigo-400",
    "Finance Approved": "bg-emerald-600",
    "PO Issued": "bg-emerald-700",
    "Changes Requested": "bg-rose-500",
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of procurement activity across your organization."
        action={
          <RoleGate roles={["requester", "manager"]}>
            <Link href="/new-request" className={buttonVariants()}>
              <FilePlus2 className="size-4" />
              New Request
            </Link>
          </RoleGate>
        }
      />

      <div className="space-y-6 p-6 sm:p-8">
        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {stats.map((s) => {
            const Icon = s.icon
            return (
              <Card key={s.label}>
                <CardContent className="flex items-center justify-between gap-3 py-4">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                    <p className="text-xl font-semibold tracking-tight">
                      {s.value}
                    </p>
                  </div>
                  <div className={`flex size-9 items-center justify-center rounded-lg shrink-0 ${s.tint}`}>
                    <Icon className="size-4" />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Spend by Department */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="size-4" />
                Spend by Department
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(spendByDept)
                .sort(([, a], [, b]) => b - a)
                .map(([dept, total], i) => (
                  <div key={dept} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{dept}</span>
                      <span className="font-medium tabular-nums">{currency(total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${barColors[i % barColors.length]}`}
                        style={{ width: `${(total / maxDeptSpend) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(spendByDept).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No spend data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Status Breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="size-4" />
                Status Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(statusCounts).length > 0 ? (
                <div className="space-y-2">
                  {Object.entries(statusCounts)
                    .sort(([, a], [, b]) => b - a)
                    .map(([status, count]) => (
                      <div key={status} className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full shrink-0 ${statusColors[status] || "bg-gray-400"}`} />
                        <span className="text-sm text-muted-foreground flex-1">{status}</span>
                        <span className="text-sm font-medium tabular-nums">{count}</span>
                        <span className="text-xs text-muted-foreground tabular-nums w-10 text-right">
                          {Math.round((count / requests.length) * 100)}%
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No requests yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <FilePlus2 className="size-4" />
              Recent Requests
            </CardTitle>
            <Link
              href="/my-requests"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              View all
              <ArrowUpRight className="size-4" />
            </Link>
          </CardHeader>
          <CardContent className="divide-y">
            {requests.slice(0, 5).map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{r.item}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.id} &middot; {r.department} &middot; {r.requested_by}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium tabular-nums">
                    {currency(r.estimated_total)}
                  </span>
                  <Badge
                    variant="secondary"
                    className={`${statusStyles[r.status] || "status-draft"} border-0`}
                  >
                    {r.status}
                  </Badge>
                </div>
              </div>
            ))}
            {requests.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No requests yet. Create your first purchase request.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
