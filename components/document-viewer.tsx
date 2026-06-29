"use client"

import { useState, useEffect } from "react"
import { FileText, Mail, Download, Eye, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface Document {
  id: number
  type: string
  title: string
  content: any
  file_name: string | null
  created_at: string
}

export function DocumentViewer({ requestId }: { requestId: string }) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)

  useEffect(() => {
    fetch(`/api/requests/${requestId}/documents`)
      .then((r) => r.json())
      .then((data) => {
        setDocuments(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [requestId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (documents.length === 0) return null

  const typeIcons: Record<string, typeof FileText> = {
    rfq: Mail,
    po: FileText,
  }

  const typeLabels: Record<string, string> = {
    rfq: "Request for Quote",
    po: "Purchase Order",
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Documents ({documents.length})
      </p>
      <div className="space-y-2">
        {documents.map((doc) => {
          const Icon = typeIcons[doc.type] || FileText
          return (
            <div
              key={doc.id}
              className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
              onClick={() => setSelectedDoc(selectedDoc?.id === doc.id ? null : doc)}
            >
              <div className="flex size-8 items-center justify-center rounded bg-primary/10 text-primary">
                <Icon className="size-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{doc.title}</p>
                <p className="text-xs text-muted-foreground">
                  {typeLabels[doc.type] || doc.type} &middot; {new Date(doc.created_at).toLocaleDateString()}
                </p>
              </div>
              <Button variant="ghost" size="sm">
                <Eye className="size-4" />
              </Button>
            </div>
          )
        })}
      </div>

      {/* Document Preview */}
      {selectedDoc && (
        <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">{selectedDoc.title}</h4>
            <Button variant="ghost" size="sm" onClick={() => setSelectedDoc(null)}>
              Close
            </Button>
          </div>

          {selectedDoc.type === "rfq" && selectedDoc.content && (
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Subject</p>
                <p>{selectedDoc.content.subject || "No subject"}</p>
              </div>
              {selectedDoc.content.body && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Body</p>
                  <p className="whitespace-pre-wrap text-muted-foreground">{selectedDoc.content.body}</p>
                </div>
              )}
              {selectedDoc.content.vendors_notified && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Vendors Notified</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedDoc.content.vendors_notified.map((v: string, i: number) => (
                      <Badge key={i} variant="secondary" className="text-xs">{v}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {selectedDoc.type === "po" && selectedDoc.content && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">PO Number</p>
                  <p className="font-medium">{selectedDoc.content.po_number}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Vendor</p>
                  <p>{selectedDoc.content.vendor_name}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Total</p>
                  <p className="font-medium">${selectedDoc.content.total?.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Delivery</p>
                  <p>{selectedDoc.content.delivery_date}</p>
                </div>
              </div>
              {selectedDoc.content.items && selectedDoc.content.items.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1">Items</p>
                  <div className="rounded border divide-y">
                    {selectedDoc.content.items.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between p-2 text-xs">
                        <span>{item.description}</span>
                        <span className="font-medium">{item.quantity} × ${item.unit_price} = ${item.total}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <Button
                size="sm"
                className="w-full"
                onClick={() => window.open(`/api/requests/${requestId}/po-pdf`, "_blank")}
              >
                <Download className="size-4 mr-2" />
                Download PDF
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
