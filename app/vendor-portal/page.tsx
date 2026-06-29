"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import {
  Compass,
  Package,
  Hash,
  FileText,
  CalendarClock,
  Loader2,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

function VendorPortalContent() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")

  if (!token) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
        <div className="w-full max-w-xl space-y-6 text-center">
          <div className="flex items-center justify-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Compass className="size-5" />
            </div>
            <span className="text-lg font-semibold">ProcurePilot</span>
          </div>
          <Card>
            <CardContent className="py-8">
              <AlertCircle className="mx-auto size-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No access token provided. Please use the link from your RFQ email.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    )
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-xl space-y-6">
        <div className="flex items-center justify-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Compass className="size-5" />
          </div>
          <span className="text-lg font-semibold">ProcurePilot</span>
        </div>
        <VendorQuotePortal token={token} />
      </div>
    </main>
  )
}

function VendorQuotePortal({ token }: { token: string }) {
  const [vendorInfo, setVendorInfo] = useState<{
    request_id: string
    vendor_id: string
    vendor_name: string
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)

  useState(() => {
    fetch(`/api/vendor-portal/validate?token=${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error)
        } else {
          setVendorInfo(data)
        }
        setLoading(false)
      })
      .catch(() => {
        setError("Failed to validate token")
        setLoading(false)
      })
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!vendorInfo) return
    setUploading(true)

    const form = e.currentTarget
    const data = new FormData(form)

    // Upload files
    for (const file of files) {
      const fileData = new FormData()
      fileData.append("file", file)
      fileData.append("request_id", vendorInfo.request_id)
      fileData.append("vendor_id", vendorInfo.vendor_id)
      fileData.append("notes", data.get("notes") as string || "")

      await fetch("/api/vendor-portal/upload", {
        method: "POST",
        body: fileData,
      })
    }

    // Submit quote
    await fetch(`/api/requests/${vendorInfo.request_id}/quotes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendor_id: vendorInfo.vendor_id,
        unit_price: Number(data.get("unitPrice")),
        delivery_days: Number(data.get("delivery")),
        warranty: data.get("warranty"),
        notes: data.get("notes"),
      }),
    })

    setSubmitted(true)
    setUploading(false)
    toast.success("Quote submitted successfully")
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <AlertCircle className="mx-auto size-12 text-destructive mb-4" />
          <p className="text-destructive font-medium">{error}</p>
          <p className="text-sm text-muted-foreground mt-2">
            This link may have expired or already been used.
          </p>
        </CardContent>
      </Card>
    )
  }

  if (submitted) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <CheckCircle2 className="mx-auto size-12 text-emerald-600 mb-4" />
          <h3 className="text-lg font-semibold">Quote Submitted</h3>
          <p className="text-muted-foreground mt-2">
            Thank you, {vendorInfo?.vendor_name}. Your quote for {vendorInfo?.request_id} has been received.
            <br />ProcurePilot will evaluate all quotes and notify you if you are selected.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-pretty">RFQ Response Portal</CardTitle>
              <CardDescription>
                Welcome, <strong>{vendorInfo?.vendor_name}</strong>. Submit your quote below.
              </CardDescription>
            </div>
            <Badge variant="secondary">{vendorInfo?.request_id}</Badge>
          </div>
        </CardHeader>
        <CardContent>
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
              <Label>Upload Invoice / Quote (optional)</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xlsx,.xls,.csv"
                  onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  className="flex-1"
                />
              </div>
              {files.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {files.map((file, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      <FileText className="size-3 mr-1" />
                      {file.name}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder="Bulk discounts, lead-time caveats, certifications..."
              />
            </div>

            <Button type="submit" className="w-full" disabled={uploading}>
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              Submit Quote
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        Powered by ProcurePilot &middot; Quotes are confidential and evaluated
        by our AI procurement agent.
      </p>
    </>
  )
}

export default function VendorPortalPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </main>
      }
    >
      <VendorPortalContent />
    </Suspense>
  )
}
