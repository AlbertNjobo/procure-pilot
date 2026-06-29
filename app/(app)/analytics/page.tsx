import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { listRequests, getAllVendors } from "@/lib/db"
import { currency } from "@/lib/format"
import { BarChart3, TrendingUp, Clock, CheckCircle2, Package } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function AnalyticsPage() {
  const requests = await listRequests()
  const vendors = await getAllVendors()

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

  // Vendor performance
  const vendorStats = vendors.map((v) => ({
    ...v,
    requests: requests.filter((r) => r.requested_by.includes(v.name) || r.department === v.category).length,
  }))

  // Time metrics
  const completedRequests = requests.filter((r) => ["PO Issued", "Finance Approved"].includes(r.status))
  const avgEstimated = completedRequests.length > 0
    ? completedRequests.reduce((sum, r) => sum + r.estimated_total, 0) / completedRequests.length
    : 0

  const totalSpend = requests.reduce((sum, r) => sum + r.estimated_total, 0)
  const pendingCount = requests.filter((r) => r.status === "Pending Approval").length
  const completedCount = completedRequests.length

  const barColors = ["bg-indigo-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-violet-500"]

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Procurement insights and performance metrics."
      />

      <div className="space-y-6 p-6 sm:p-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">Total Requests</p>
              <p className="text-2xl font-semibold">{requests.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">Total Spend</p>
              <p className="text-2xl font-semibold">{currency(totalSpend)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-2xl font-semibold text-amber-600">{pendingCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-muted-foreground">Completed</p>
              <p className="text-2xl font-semibold text-emerald-600">{completedCount}</p>
            </CardContent>
          </Card>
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
                        className={`h-full rounded-full ${barColors[i % barColors.length]}`}
                        style={{ width: `${(total / maxDeptSpend) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              {Object.keys(spendByDept).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Status Distribution */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="size-4" />
                Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {Object.entries(statusCounts)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{status}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${(count / requests.length) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium tabular-nums w-8 text-right">{count}</span>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>

        {/* Vendor Directory */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="size-4" />
              Vendor Directory ({vendors.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vendors.map((v) => (
                <div key={v.id} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="flex size-8 items-center justify-center rounded bg-muted text-muted-foreground text-xs font-medium">
                    {v.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{v.name}</p>
                    <p className="text-xs text-muted-foreground">{v.category} · {v.rating}★ · {v.fulfilled} orders</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
