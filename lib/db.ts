import { getSupabaseAdmin } from "./supabase"

function getDb() {
  return getSupabaseAdmin()
}

export type RequestStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "Policy Check"
  | "Vendor Match"
  | "RFQ Sent"
  | "Quotes In"
  | "Evaluated"
  | "Finance Approved"
  | "PO Issued"
  | "Changes Requested"

export interface LineItem {
  description: string
  quantity: number
  unit_price: number
  notes?: string
}

export interface Request {
  id: string
  item: string
  quantity: number
  specifications: string
  department: string
  requested_by: string
  deadline: string
  justification: string
  line_items: string
  status: RequestStatus
  estimated_total: number
  created_at: string
  updated_at: string
}

export interface Vendor {
  id: string
  name: string
  category: string
  rating: number
  fulfilled: number
  email: string
}

export interface Quote {
  id: string
  request_id: string
  vendor_id: string
  unit_price: number
  delivery_days: number
  warranty: string
  notes: string
  score: number
  recommended: number
  created_at: string
  vendor_name?: string
}

export interface PolicyDocument {
  id: number
  title: string
  content: string
  category: string
}

export function parseLineItems(lineItems: string): LineItem[] {
  try {
    return JSON.parse(lineItems || "[]")
  } catch {
    return []
  }
}

export function getLineItemsTotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
}

export async function listRequests(status?: string): Promise<Request[]> {
  const db = getDb()
  let query = db.from("requests").select("*").order("created_at", { ascending: false })
  if (status) {
    query = query.eq("status", status)
  }
  const { data } = await query
  return (data || []) as Request[]
}

export async function getRequest(id: string): Promise<Request | undefined> {
  const db = getDb()
  const { data } = await db.from("requests").select("*").eq("id", id).single()
  return (data || undefined) as Request | undefined
}

export async function createRequest(r: Omit<Request, "created_at" | "updated_at">): Promise<Request> {
  const db = getDb()
  const now = new Date().toISOString()
  const { data } = await db
    .from("requests")
    .insert({ ...r, created_at: now, updated_at: now })
    .select()
    .single()
  return data as Request
}

export async function updateRequestStatus(id: string, status: RequestStatus): Promise<void> {
  const db = getDb()
  await db.from("requests").update({ status, updated_at: new Date().toISOString() }).eq("id", id)
}

export async function updateRequestEstimatedTotal(id: string, total: number): Promise<void> {
  const db = getDb()
  await db.from("requests").update({ estimated_total: total, updated_at: new Date().toISOString() }).eq("id", id)
}

export async function getAllVendors(): Promise<Vendor[]> {
  const db = getDb()
  const { data } = await db.from("vendors").select("*").order("rating", { ascending: false })
  return (data || []) as Vendor[]
}

export async function getVendorsByCategory(category: string): Promise<Vendor[]> {
  const db = getDb()
  const { data } = await db.from("vendors").select("*").ilike("category", `%${category}%`)
  return (data || []) as Vendor[]
}

export async function getQuotesByRequest(requestId: string): Promise<Quote[]> {
  const db = getDb()
  const { data } = await db
    .from("quotes")
    .select("*, vendors(name)")
    .eq("request_id", requestId)
    .order("score", { ascending: false })
  return (data || []).map((q: any) => ({ ...q, vendor_name: q.vendors?.name })) as Quote[]
}

export async function insertQuote(q: Omit<Quote, "id" | "score" | "recommended" | "created_at" | "vendor_name">): Promise<Quote> {
  const db = getDb()
  const id = `Q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
  const { data } = await db
    .from("quotes")
    .insert({ ...q, id, score: 0, recommended: 0, created_at: new Date().toISOString() })
    .select()
    .single()
  return data as Quote
}

export async function updateQuoteScore(id: string, score: number, recommended: boolean): Promise<void> {
  const db = getDb()
  await db.from("quotes").update({ score, recommended: recommended ? 1 : 0 }).eq("id", id)
}

export async function insertApproval(a: { request_id: string; action: string; actor: string; note?: string }): Promise<void> {
  const db = getDb()
  await db.from("approvals").insert({
    request_id: a.request_id,
    action: a.action,
    actor: a.actor,
    note: a.note || null,
    created_at: new Date().toISOString(),
  })
}

export async function getApprovalsByRequest(requestId: string): Promise<Array<{
  id: number
  request_id: string
  action: string
  actor: string
  note: string
  created_at: string
}>> {
  const db = getDb()
  const { data } = await db
    .from("approvals")
    .select("*")
    .eq("request_id", requestId)
    .order("created_at", { ascending: true })
  return (data || []) as any[]
}

export async function getPolicyDocuments(): Promise<PolicyDocument[]> {
  const db = getDb()
  const { data } = await db.from("policy_documents").select("*")
  return (data || []) as PolicyDocument[]
}

export async function getNextRequestId(): Promise<string> {
  const db = getDb()
  const { data } = await db.from("requests").select("id").order("created_at", { ascending: false }).limit(1).single()
  if (!data) return "REQ-1001"
  const num = parseInt(data.id.replace("REQ-", "")) + 1
  return `REQ-${num}`
}

// Vendor tokens
export async function createVendorToken(requestId: string, vendorId: string): Promise<string> {
  const db = getDb()
  const token = `vpt_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  await db.from("vendor_tokens").insert({
    id: `${requestId}-${vendorId}`,
    request_id: requestId,
    vendor_id: vendorId,
    token,
    used: 0,
    created_at: new Date().toISOString(),
  })
  return token
}

export async function getVendorByToken(token: string): Promise<{ request_id: string; vendor_id: string; vendor_name: string; used: number } | undefined> {
  const db = getDb()
  const { data } = await db
    .from("vendor_tokens")
    .select("request_id, vendor_id, used, vendors(name)")
    .eq("token", token)
    .single()
  if (!data) return undefined
  return {
    request_id: data.request_id,
    vendor_id: data.vendor_id,
    vendor_name: (data.vendors as any)?.name || "Unknown",
    used: data.used,
  }
}

export async function markTokenUsed(token: string): Promise<void> {
  const db = getDb()
  await db.from("vendor_tokens").update({ used: 1 }).eq("token", token)
}

// Vendor uploads
export async function insertVendorUpload(upload: { request_id: string; vendor_id: string; file_name: string; file_type?: string; file_size?: number; file_path?: string; notes?: string }): Promise<void> {
  const db = getDb()
  await db.from("vendor_uploads").insert({
    request_id: upload.request_id,
    vendor_id: upload.vendor_id,
    file_name: upload.file_name,
    file_type: upload.file_type || null,
    file_size: upload.file_size || null,
    file_path: upload.file_path || null,
    notes: upload.notes || null,
    created_at: new Date().toISOString(),
  })
}

export async function getVendorUploads(requestId: string): Promise<any[]> {
  const db = getDb()
  const { data } = await db
    .from("vendor_uploads")
    .select("*")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false })
  return (data || []) as any[]
}

// Notifications
export async function getNotifications(): Promise<any[]> {
  const db = getDb()
  const { data } = await db
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(20)
  return (data || []) as any[]
}

export async function markNotificationRead(id: string): Promise<void> {
  const db = getDb()
  await db.from("notifications").update({ read: 1 }).eq("id", id)
}

// Documents
export async function insertDocument(doc: { request_id: string; type: string; title: string; content?: any; file_path?: string; file_name?: string }): Promise<void> {
  const db = getDb()
  await db.from("documents").insert({
    request_id: doc.request_id,
    type: doc.type,
    title: doc.title,
    content: doc.content ? JSON.stringify(doc.content) : null,
    file_path: doc.file_path || null,
    file_name: doc.file_name || null,
    created_at: new Date().toISOString(),
  })
}

export async function getDocumentsByRequest(requestId: string): Promise<any[]> {
  const db = getDb()
  const { data } = await db
    .from("documents")
    .select("*")
    .eq("request_id", requestId)
    .order("created_at", { ascending: false })
  return (data || []).map((d: any) => ({
    ...d,
    content: d.content ? (typeof d.content === "string" ? JSON.parse(d.content) : d.content) : null,
  }))
}

export async function getDocument(id: number): Promise<any | undefined> {
  const db = getDb()
  const { data } = await db.from("documents").select("*").eq("id", id).single()
  if (!data) return undefined
  return {
    ...data,
    content: data.content ? (typeof data.content === "string" ? JSON.parse(data.content) : data.content) : null,
  }
}

// Negotiations
export async function createNegotiation(requestId: string, vendorId: string, initialBid: number): Promise<any> {
  const db = getDb()
  const { data } = await db.from("negotiations").insert({
    request_id: requestId,
    vendor_id: vendorId,
    status: "pending",
    current_bid: initialBid,
    initial_bid: initialBid,
    round: 1,
    created_at: new Date().toISOString(),
  }).select().single()
  return data
}

export async function getNegotiation(id: number): Promise<any | undefined> {
  const db = getDb()
  const { data } = await db.from("negotiations").select("*, vendors(name)").eq("id", id).single()
  if (!data) return undefined
  return { ...data, vendor_name: (data.vendors as any)?.name }
}

export async function getNegotiationsByRequest(requestId: string): Promise<any[]> {
  const db = getDb()
  const { data } = await db.from("negotiations").select("*, vendors(name)").eq("request_id", requestId)
  return (data || []).map((n: any) => ({ ...n, vendor_name: n.vendors?.name }))
}

export async function updateNegotiationBid(id: number, bid: number, status: string): Promise<void> {
  const db = getDb()
  await db.from("negotiations").update({ current_bid: bid, status, round: db.raw("round + 1") }).eq("id", id)
}

export async function insertNegotiationMessage(negotiationId: number, sender: string, message: string): Promise<void> {
  const db = getDb()
  await db.from("negotiation_messages").insert({
    negotiation_id: negotiationId,
    sender,
    message,
    created_at: new Date().toISOString(),
  })
}

export async function getNegotiationMessages(negotiationId: number): Promise<any[]> {
  const db = getDb()
  const { data } = await db.from("negotiation_messages").select("*").eq("negotiation_id", negotiationId).order("created_at", { ascending: true })
  return (data || []) as any[]
}
