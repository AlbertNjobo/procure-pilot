"use client"

import Link from "next/link"
import { useState } from "react"
import { FilePlus2, Search, X } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { currency } from "@/lib/format"

interface Request {
  id: string
  item: string
  department: string
  status: string
  estimated_total: number
  created_at: string
}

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

const departments = ["Engineering", "Marketing", "Sales", "Finance", "Operations", "Human Resources", "IT", "Facilities"]
const statuses = ["Pending Approval", "Approved", "Policy Check", "Vendor Match", "RFQ Sent", "Quotes In", "Evaluated", "Finance Approved", "PO Issued", "Changes Requested"]

export default function MyRequestsPage() {
  const [requests, setRequests] = useState<Request[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [deptFilter, setDeptFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  useState(() => {
    fetch("/api/requests")
      .then((r) => r.json())
      .then((data) => {
        setRequests(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  })

  const filtered = requests.filter((r) => {
    const matchesSearch = search === "" ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.item.toLowerCase().includes(search.toLowerCase())
    const matchesDept = deptFilter === "all" || r.department === deptFilter
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    return matchesSearch && matchesDept && matchesStatus
  })

  const hasFilters = search || deptFilter !== "all" || statusFilter !== "all"

  return (
    <>
      <PageHeader
        title="My Requests"
        description="Track the status of every requisition you've submitted."
        action={
          <Link href="/new-request" className={buttonVariants()}>
            <FilePlus2 className="size-4" />
            New Request
          </Link>
        }
      />

      <div className="p-6 sm:p-8 space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID or item..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {statuses.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters && (
            <button
              onClick={() => { setSearch(""); setDeptFilter("all"); setStatusFilter("all") }}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="size-3" />
              Clear filters
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table className="min-w-[640px]">
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Request ID</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                    {hasFilters ? "No requests match your filters." : "No requests yet. Create your first purchase request."}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">
                      <Link href={`/my-requests/${r.id}`} className="block">{r.id}</Link>
                    </TableCell>
                    <TableCell className="max-w-[18rem] truncate">
                      <Link href={`/my-requests/${r.id}`} className="block">{r.item}</Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/my-requests/${r.id}`} className="block">{r.department}</Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <Link href={`/my-requests/${r.id}`} className="block">{r.created_at}</Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <Link href={`/my-requests/${r.id}`} className="block">{currency(r.estimated_total)}</Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/my-requests/${r.id}`} className="block">
                        <Badge variant="secondary" className={`${statusStyles[r.status] || "status-draft"} border-0`}>
                          {r.status}
                        </Badge>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  )
}
