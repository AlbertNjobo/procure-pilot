# ProcurePilot — Oro-Inspired Features Implementation Plan

## Overview

Six gaps identified from Oro analysis, ordered by implementation priority. Each section details files to create/modify, component structures, API routes, database changes, and acceptance criteria.

---

## Implementation Order

| # | Gap | Effort | Impact | Dependencies |
|---|-----|--------|--------|--------------|
| 1 | GAP 5 — Context-Aware Vocabulary | Low | Medium | None |
| 2 | GAP 4 — Process Transparency | Low | High | None |
| 3 | GAP 1 — Document-Initiated Intake | High | Critical | GAP 5 (vocabulary feeds document intake prompts) |
| 4 | GAP 2 — Supplier Auto-Detection + Onboarding | Medium | Critical | GAP 1 (document extraction supplies supplier data) |
| 5 | GAP 6 — RFA Auto-Detection | Medium | Medium | None |
| 6 | GAP 3 — Budget Validation | Medium | High | None |

---

## GAP 5: Context-Aware Vocabulary

**Goal**: Adapt intake language by department. Marketing sees "deliverables/campaigns", engineering sees "licenses/infrastructure", etc.

### Files to Create

#### `lib/vocabulary.ts`
```ts
// Department vocabulary map — keys are department names, values are term overrides
export const DEPARTMENT_VOCABULARY: Record<string, {
  itemLabel: string        // "items" → "deliverables" for marketing
  projectLabel: string     // "project" → "campaign" for marketing
  quantityLabel: string    // "quantity" → "volume" for marketing
  deadlineLabel: string    // "deadline" → "launch date" for marketing
  justificationLabel: string // "justification" → "campaign rationale"
  followUpPrompts: string[] // context-aware follow-up questions
}> = {
  default: {
    itemLabel: "items",
    projectLabel: "project",
    quantityLabel: "quantity",
    deadlineLabel: "deadline",
    justificationLabel: "justification",
    followUpPrompts: [],
  },
  Marketing: {
    itemLabel: "deliverables",
    projectLabel: "campaign",
    quantityLabel: "volume",
    deadlineLabel: "launch date",
    justificationLabel: "campaign rationale",
    followUpPrompts: [
      "What campaign is this for?",
      "What's the target audience?",
      "Do you have brand guidelines to follow?",
    ],
  },
  Engineering: {
    itemLabel: "licenses/infrastructure",
    projectLabel: "initiative",
    quantityLabel: "seats/instances",
    deadlineLabel: "go-live date",
    justificationLabel: "technical requirement",
    followUpPrompts: [
      "What's the deployment environment?",
      "Are there compatibility requirements?",
      "Is this a renewal or new license?",
    ],
  },
  // ... Sales, Finance, Operations, HR, IT, Facilities with similar overrides
}

export function getVocabulary(department: string) {
  return DEPARTMENT_VOCABULARY[department] || DEPARTMENT_VOCABULARY.default
}
```

### Files to Modify

#### `app/api/intake-chat/route.ts`
- Import `getVocabulary` from `@/lib/vocabulary`
- Add a new optional field `department` to the POST body: `{ messages, department? }`
- When `department` is provided, inject vocabulary into the system prompt:
  ```
  The user's department is ${department}. Use these terms:
  - Instead of "items", say "${vocab.itemLabel}"
  - Instead of "project", say "${vocab.projectLabel}"
  - Instead of "quantity", say "${vocab.quantityLabel}"
  - Instead of "deadline", say "${vocab.deadlineLabel}"
  - Instead of "justification", say "${vocab.justificationLabel}"

  Context-aware follow-ups to consider:
  ${vocab.followUpPrompts.map(p => `- ${p}`).join('\n')}
  ```
- Detect department early in conversation (if user mentions it or it's in user_profiles) and update the system prompt dynamically by appending to the existing `SYSTEM_PROMPT`

#### `components/intake/ai-chat.tsx`
- On mount, fetch user profile from Supabase to get department
- Pass `department` in the chat transport or as metadata with the first message
- Alternatively: detect department from conversation and re-initialize with vocabulary context

### Acceptance Criteria
- [ ] When department = "Marketing", AI uses "deliverables" instead of "items"
- [ ] When department = "Engineering", AI asks about license types / deployment
- [ ] Vocabulary map is extensible (new departments can be added to the map)
- [ ] Backward-compatible: default vocabulary used when department unknown

---

## GAP 4: Process Transparency

**Goal**: Show users upfront what steps their request will go through, estimated time, and who's involved.

### Files to Create

#### `components/intake/process-overview.tsx`
```tsx
// Displays the procurement pipeline steps BEFORE submission
// Used on the new-request page

interface ProcessStep {
  name: string
  estimatedDuration: string
  responsibleRole: string
  isAutomated: boolean
}

const PIPELINE_STEPS: ProcessStep[] = [
  { name: "Manager Approval", estimatedDuration: "1-2 business days", responsibleRole: "Department Manager", isAutomated: false },
  { name: "Policy Compliance Check", estimatedDuration: "< 1 minute", responsibleRole: "AI Agent", isAutomated: true },
  { name: "Vendor Matching", estimatedDuration: "< 1 minute", responsibleRole: "AI Agent", isAutomated: true },
  { name: "RFQ Distribution", estimatedDuration: "1 business day", responsibleRole: "Procurement Team", isAutomated: false },
  { name: "Quote Collection", estimatedDuration: "5 business days", responsibleRole: "Vendors", isAutomated: false },
  { name: "Quote Evaluation", estimatedDuration: "< 1 minute", responsibleRole: "AI Agent", isAutomated: true },
  { name: "Finance Review", estimatedDuration: "1-2 business days", responsibleRole: "Finance Team", isAutomated: false },
  { name: "PO Generation", estimatedDuration: "< 1 minute", responsibleRole: "AI Agent", isAutomated: true },
]

// Component renders:
// - Horizontal timeline of steps with icons (user vs bot)
// - "Estimated total: 7-10 business days"
// - Badge showing which steps are automated vs manual
// - Collapsible detail on hover/click showing responsible role
```

**Component structure:**
```
ProcessOverview
├── Header: "How your request flows"
├── Timeline (horizontal scroll on mobile)
│   └── StepCard[] — icon, name, duration, role badge
├── Summary: "Total estimated: 7-10 business days"
└── Footer note: "Automated steps complete in seconds"
```

### Files to Modify

#### `app/(app)/new-request/page.tsx`
- Add `ProcessOverview` component above the mode selector (form/chat)
- Show it unconditionally — it's informational context, not a gate
- Position: between `<PageHeader>` and the mode selector grid

#### `lib/db.ts` — `Request` interface
- Add optional `estimated_completion` field (date string, computed from submission time + pipeline duration)

#### `components/status-pipeline.tsx`
- Modify to show ETA per step (static values from `PIPELINE_STEPS`)
- Add "Estimated completion: [date]" badge on the pipeline view

### Acceptance Criteria
- [ ] ProcessOverview visible on new-request page before mode selection
- [ ] Shows all 8 pipeline steps with duration estimates
- [ ] Distinguishes automated vs human steps visually
- [ ] Mobile responsive (horizontal scroll or stacked layout)
- [ ] ETA shown on request detail page

---

## GAP 1: Document-Initiated Intake (CRITICAL)

**Goal**: Upload a supplier proposal PDF at intake. AI extracts data. Side-by-side view of PDF + extracted editable fields. Seed the intake with extracted data.

### Files to Create

#### `components/intake/document-upload.tsx`
```tsx
// File upload zone with drag-and-drop
// Props: onUpload(file: File), onParseComplete(data: ExtractedData)
// States: idle → uploading → parsing → complete

interface ExtractedData {
  service_description: string
  line_items: Array<{ description: string; quantity: number; unit_price: number; notes?: string }>
  supplier_name: string
  contact_email: string
  contact_phone: string
  country: string
  language: string
  estimated_total: number
  raw_text: string  // for debugging/display
}

// Component renders:
// - Drag-and-drop upload zone (or click to browse)
// - Accepted: PDF, PNG, JPG
// - Loading spinner during parse
// - On complete: calls onParseComplete with extracted data
```

**Component structure:**
```
DocumentUpload
├── DropZone (react-dropzone or native file input)
│   ├── Icon (Upload)
│   ├── "Drag & drop a supplier proposal or quote"
│   └── "PDF, PNG, JPG accepted"
├── Loading state (parsing animation)
└── Success state (checkmark + "Document parsed")
```

#### `components/intake/document-intake-viewer.tsx`
```tsx
// Side-by-side view: PDF preview (left) + extracted editable fields (right)
// Props: file: File, extractedData: ExtractedData, onDataUpdate(data), onConfirm(data)

// Left panel:
// - PDF viewer using <iframe> or <object> for PDFs
// - Image preview for images
// - File name + size header

// Right panel:
// - Editable form fields pre-filled from extraction:
//   - Supplier Name (text input)
//   - Contact Email (email input)
//   - Contact Phone (tel input)
//   - Country (select/text)
//   - Service Description (textarea)
//   - Line Items (editable table - same pattern as manual-form)
//   - Estimated Total (calculated, display only)
// - "Use this data" button → seeds the intake form/chat
// - "Start fresh" button → discards extraction
```

### Files to Modify

#### `lib/parse-document.ts`
- Add a new schema `IntakeDocumentSchema` alongside existing `ParsedQuoteSchema`:
```ts
const IntakeDocumentSchema = z.object({
  service_description: z.string(),
  line_items: z.array(z.object({
    description: z.string(),
    quantity: z.number(),
    unit_price: z.number(),
    notes: z.string().optional(),
  })),
  supplier_name: z.string(),
  contact_email: z.string().optional(),
  contact_phone: z.string().optional(),
  country: z.string().optional(),
  language: z.string().optional(),
  estimated_total: z.number().optional(),
})
```
- Add new export `parseIntakeDocument(buffer, fileName, mimeType): Promise<IntakeDocument>`
  - Uses same PDF/image extraction logic as `parseDocument`
  - Uses `IntakeDocumentSchema` with `generateText({ output: IntakeDocumentSchema })`
  - Prompt focuses on: "Extract supplier proposal data: service description, line items with deliverables/amounts, supplier contact details"

#### `app/api/intake-chat/route.ts`
- Modify POST to accept optional `documentContext` in body:
  ```ts
  { messages, department?, documentContext?: ExtractedData }
  ```
- When `documentContext` is provided, inject into system prompt:
  ```
  The user has uploaded a supplier proposal. Here's the extracted data:
  - Supplier: ${doc.supplier_name}
  - Service: ${doc.service_description}
  - Line items: ${JSON.stringify(doc.line_items)}
  - Contact: ${doc.contact_email}, ${doc.contact_phone}

  Start by confirming this data with the user. Don't ask for details already extracted.
  Example: "I've extracted the following from your proposal:
  - Supplier: TechSupply Co
  - Service: Cloud infrastructure setup
  - 3 line items totaling $42,000
  Is this correct, or would you like to edit anything?"
  ```

#### `app/(app)/new-request/page.tsx`
- Add a third mode option: "Upload document"
- Or better: add an optional upload step at the top of the page (before mode selection)
- When document is uploaded and parsed, pass extracted data to the chosen mode (form or chat)

#### `components/intake/ai-chat.tsx`
- Accept `documentContext` as optional prop
- If provided, inject first message with extracted data for user confirmation
- Use `useChat`'s `initialMessages` to pre-seed the conversation

#### `components/intake/manual-form.tsx`
- Accept `initialData?: ExtractedData` prop
- If provided, pre-fill line items and supplier info fields
- Add supplier fields section (name, email, phone, country) when document data is present

### New API Route

#### `app/api/parse-intake-document/route.ts` (new)
```ts
// POST: receives multipart form data (file upload)
// Returns: ExtractedData from parseIntakeDocument()
// Uses: Busboy or NextRequest.formData() for file handling
// Validates: file type, size (max 10MB)
```

### Acceptance Criteria
- [ ] User can upload PDF/image at intake
- [ ] AI extracts: supplier name, service description, line items, contact info
- [ ] Side-by-side view shows PDF + editable extracted fields
- [ ] User can edit extracted data before confirming
- [ ] Extracted data seeds the chat or form (pre-fills fields)
- [ ] Chat confirms extracted data with user ("I've extracted...")
- [ ] Works with existing manual-form and ai-chat flows
- [ ] Backward-compatible: intake still works without document upload

---

## GAP 2: Supplier Auto-Detection + Onboarding (CRITICAL)

**Goal**: When document extraction finds a supplier not in the system, prompt user to add them. Manage supplier lifecycle.

### Database Changes

#### `supabase/schema.sql` — extend vendors table
```sql
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS contact_name TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS country TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS language TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS website TEXT;
ALTER TABLE vendors ADD COLUMN IF NOT EXISTS registration_status TEXT DEFAULT 'approved';
-- registration_status: 'pending' | 'approved' | 'rejected'
-- existing vendors get 'approved' by default
```

**Create migration file:** `supabase/migrations/002_extend_vendors.sql`

### Files to Create

#### `components/intake/new-supplier-form.tsx`
```tsx
// Form for adding a new supplier, pre-filled from document extraction
// Props: initialData?: Partial<ExtractedData>, onSubmit(vendor), onCancel()

// Fields:
// - Company Name (required)
// - Category (required, select from existing categories)
// - Contact Name
// - Contact Email
// - Phone
// - Country
// - Language
// - Website
// - Notes (internal notes about why adding this supplier)

// On submit:
// 1. POST to /api/vendors to create vendor with status='pending'
// 2. Show success toast
// 3. Return created vendor for use in request
```

#### `app/api/vendors/route.ts` (new — extends existing GET-only route)
```ts
// GET: list all vendors (existing behavior)
// POST: create new vendor
//   - Validates with Zod
//   - Generates ID: `v${Date.now()}`
//   - Sets registration_status = 'pending'
//   - Returns created vendor

// PATCH: update vendor (for approval/rejection)
//   - Accepts: registration_status, rating, category, etc.
//   - Only managers/finance can approve
```

#### `app/(app)/vendors/page.tsx` — replace read-only with management page
```tsx
// Full vendor management page:
// - Tabs: "Approved" | "Pending" | "All"
// - Each vendor card shows:
//   - Name, category, rating, fulfilled count
//   - Contact info (email, phone, country)
//   - Registration status badge
//   - Actions: Edit, Approve (if pending), Deactivate
// - "Add Vendor" button → opens NewSupplierForm in dialog
// - Search/filter by name, category, status
```

### Files to Modify

#### `components/intake/document-intake-viewer.tsx`
- After extraction, check if `supplier_name` matches an existing vendor:
  ```ts
  // On extract complete:
  const existingVendor = await fetch(`/api/vendors?search=${supplier_name}`)
  if (!existingVendor) {
    // Show "New Supplier Detected" banner
    // Offer "Add as new supplier" button
  }
  ```

#### `components/intake/new-supplier-form.tsx`
- Pre-fill all fields from `ExtractedData`
- Show "New Supplier Detected" context card at top

#### `lib/db.ts`
- Add `createVendor(vendor)` function
- Add `updateVendor(id, updates)` function
- Add `getVendorByName(name)` for fuzzy matching
- Update `Vendor` interface to include new fields

### Acceptance Criteria
- [ ] New suppliers can be added with status='pending'
- [ ] Document extraction auto-detects if supplier exists
- [ ] New supplier form pre-fills from document extraction
- [ ] Vendors page shows pending/approved tabs
- [ ] Managers can approve/reject pending suppliers
- [ ] Existing vendors unaffected (backward compatible)
- [ ] Supplier lookup works for intake matching

---

## GAP 6: RFA Auto-Detection

**Goal**: Detect when extraordinary approval is needed based on amount thresholds. Add structured approval_type to the pipeline.

### Database Changes

#### `supabase/schema.sql`
```sql
ALTER TABLE approvals ADD COLUMN IF NOT EXISTS approval_type TEXT DEFAULT 'standard';
-- approval_type: 'standard' | 'extraordinary' | 'emergency'
```

### Files to Create

#### `lib/approval-thresholds.ts`
```ts
// Structured approval threshold configuration

interface ApprovalThreshold {
  department: string
  minAmount: number
  maxAmount: number | null  // null = unlimited
  requiredApprovers: number
  approvalType: 'standard' | 'extraordinary' | 'emergency'
  escalationNote: string
}

export const APPROVAL_THRESHOLDS: ApprovalThreshold[] = [
  // Engineering
  { department: "Engineering", minAmount: 0, maxAmount: 10000, requiredApprovers: 1, approvalType: "standard", escalationNote: "Manager approval" },
  { department: "Engineering", minAmount: 10000, maxAmount: 25000, requiredApprovers: 1, approvalType: "extraordinary", escalationNote: "VP approval required" },
  { department: "Engineering", minAmount: 25000, maxAmount: null, requiredApprovers: 2, approvalType: "extraordinary", escalationNote: "CFO + VP approval required" },

  // Marketing
  { department: "Marketing", minAmount: 0, maxAmount: 5000, requiredApprovers: 1, approvalType: "standard", escalationNote: "Manager approval" },
  { department: "Marketing", minAmount: 5000, maxAmount: 25000, requiredApprovers: 1, approvalType: "extraordinary", escalationNote: "Director approval required" },
  { department: "Marketing", minAmount: 25000, maxAmount: null, requiredApprovers: 2, approvalType: "extraordinary", escalationNote: "CFO + Director approval required" },

  // ... other departments with similar thresholds
  // Default fallback for unknown departments
  { department: "*", minAmount: 0, maxAmount: 5000, requiredApprovers: 1, approvalType: "standard", escalationNote: "Manager approval" },
  { department: "*", minAmount: 5000, maxAmount: null, requiredApprovers: 1, approvalType: "extraordinary", escalationNote: "VP approval required" },
]

export function getApprovalThreshold(department: string, amount: number): ApprovalThreshold {
  const deptThresholds = APPROVAL_THRESHOLDS.filter(t => t.department === department || t.department === "*")
  const match = deptThresholds.find(t =>
    amount >= t.minAmount && (t.maxAmount === null || amount <= t.maxAmount)
  )
  return match || deptThresholds[deptThresholds.length - 1] // fallback to highest tier
}

export function isExtraordinaryApproval(department: string, amount: number): boolean {
  return getApprovalThreshold(department, amount).approvalType === 'extraordinary'
}
```

### Files to Modify

#### `app/api/requests/[id]/policy-check/route.ts`
- After policy check succeeds, add RFA detection step:
  ```ts
  // After existing policy check logic:
  const threshold = getApprovalThreshold(request.department, result.estimated_total || request.estimated_total)
  
  if (threshold.approvalType === 'extraordinary') {
    // Update approval record with type
    await insertApproval({
      request_id: id,
      action: 'rfa_required',
      actor: 'Policy Agent',
      note: threshold.escalationNote,
      approval_type: 'extraordinary',  // new field
    })
    
    // Don't auto-advance — require additional approval step
    return NextResponse.json({
      ...result,
      rfa_required: true,
      escalation_note: threshold.escalationNote,
      required_approvers: threshold.requiredApprovers,
    })
  }
  ```

#### `lib/db.ts`
- Update `insertApproval` to accept optional `approval_type` field
- Add `getApprovalType(requestId): string` helper

#### `components/pipeline-progress.tsx`
- Add "rfa-required" step to `STEP_LABELS`:
  ```ts
  "rfa-required": "Extraordinary Approval Required",
  ```
- When this step is detected, show escalation UI:
  - Warning banner: "This request exceeds the standard approval threshold"
  - Shows required approvers count
  - Blocks pipeline until approval is received

#### `components/approvals/approvals-client.tsx`
- Show approval_type badge on each approval record
- Extraordinary approvals get a distinct visual treatment (amber/orange badge)
- Add "RFA Required" banner when extraordinary approval is pending

### Acceptance Criteria
- [ ] Policy check detects amount thresholds automatically
- [ ] Requests over threshold get "extraordinary" approval type
- [ ] Pipeline pauses for additional approval when RFA triggered
- [ ] UI shows clear warning about extraordinary approval requirement
- [ ] Standard requests (< threshold) flow unchanged
- [ ] Thresholds configurable per department
- [ ] Approval audit trail includes approval_type

---

## GAP 3: Budget Validation

**Goal**: Real-time budget check during intake. Show remaining budget. MCP-ready interface.

### Database Changes

#### `supabase/schema.sql` — extend requests table
```sql
ALTER TABLE requests ADD COLUMN IF NOT EXISTS cost_center TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS budget_account TEXT;
```

#### `supabase/migrations/003_budget_tables.sql` (new)
```sql
-- Budget data table (mock initially, real data later)
CREATE TABLE IF NOT EXISTS department_budgets (
  id BIGSERIAL PRIMARY KEY,
  department TEXT NOT NULL,
  cost_center TEXT NOT NULL,
  budget_year INTEGER NOT NULL,
  total_budget REAL NOT NULL,
  spent REAL DEFAULT 0,
  reserved REAL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(department, cost_center, budget_year)
);

-- Seed mock budget data
INSERT INTO department_budgets (department, cost_center, budget_year, total_budget, spent, reserved) VALUES
  ('Engineering', 'ENG-001', 2026, 500000, 280000, 78000),
  ('Marketing', 'MKT-001', 2026, 300000, 145000, 42000),
  ('Sales', 'SLS-001', 2026, 250000, 98000, 35000),
  ('Operations', 'OPS-001', 2026, 200000, 112000, 28000),
  ('Finance', 'FIN-001', 2026, 150000, 67000, 15000),
  ('Human Resources', 'HR-001', 2026, 180000, 89000, 22000),
  ('IT', 'IT-001', 2026, 400000, 245000, 62000),
  ('Facilities', 'FAC-001', 2026, 120000, 54000, 18000)
ON CONFLICT DO NOTHING;

-- RLS
ALTER TABLE department_budgets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read" ON department_budgets FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON department_budgets FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON department_budgets FOR UPDATE USING (true);
```

### Files to Create

#### `lib/budget.ts`
```ts
// Budget validation logic

export interface BudgetCheckResult {
  department: string
  costCenter: string
  totalBudget: number
  spent: number
  reserved: number
  available: number  // total - spent - reserved
  requestedAmount: number
  sufficient: boolean
  remainingAfterRequest: number
  warningMessage?: string  // "Engineering has $42,000 remaining this quarter"
}

export async function checkBudget(department: string, amount: number): Promise<BudgetCheckResult> {
  // Query department_budgets for the department
  // Calculate available = total_budget - spent - reserved
  // Return structured result with sufficient boolean
}

export async function getBudgetOverview(): Promise<Array<{
  department: string
  totalBudget: number
  spent: number
  available: number
  percentUsed: number
}>> {
  // Return all department budgets for analytics page
}

export async function reserveBudget(department: string, amount: number): Promise<void> {
  // Add to 'reserved' when request is submitted
}

export async function releaseBudget(department: string, amount: number): Promise<void> {
  // Release reservation when request is rejected/cancelled
}
```

### New API Routes

#### `app/api/budget/check/route.ts` (new)
```ts
// POST: { department: string, amount: number }
// Returns: BudgetCheckResult
// Used by intake chat to show real-time budget info
```

#### `app/api/budget/overview/route.ts` (new)
```ts
// GET: returns all department budgets
// Used by analytics page for budget visualization
```

### Files to Modify

#### `app/api/intake-chat/route.ts`
- Add budget check step when department is known and estimated total is calculated:
  ```ts
  // After department is determined and line items have prices:
  const budgetCheck = await fetch('/api/budget/check', {
    method: 'POST',
    body: JSON.stringify({ department, amount: estimatedTotal })
  })
  
  // Inject into system prompt:
  // "Budget context: Engineering has $42,000 remaining this quarter.
  //  This request for $12,000 would leave $30,000 available.
  //  Mention this to the user."
  ```

#### `components/intake/ai-chat.tsx`
- After draft is assembled with total, show budget availability in the draft card:
  ```
  Budget: Engineering — $42,000 available
  This request: $12,000
  Remaining after: $30,000
  ```

#### `app/api/requests/route.ts`
- On POST (create request), call `reserveBudget()` to lock in the amount
- Add `cost_center` and `budget_account` from request body

#### `components/intake/manual-form.tsx`
- Add budget display below line items total:
  ```tsx
  {department && lineItemsTotal > 0 && (
    <BudgetBadge department={department} amount={lineItemsTotal} />
  )}
  ```

#### `app/(app)/analytics/page.tsx`
- Add budget overview section:
  - Bar chart showing budget utilization per department
  - Table with: department, total, spent, reserved, available, % used
  - Color coding: green (<50%), yellow (50-80%), red (>80%)

### New Component

#### `components/budget-badge.tsx` (new)
```tsx
// Reusable budget availability indicator
// Props: department: string, amount: number
// Shows: "Engineering: $42,000 available | This: $12,000 | After: $30,000"
// Color: green (sufficient), yellow (<20% remaining), red (insufficient)
```

### Acceptance Criteria
- [ ] Budget check runs during intake when department + amount are known
- [ ] Chat shows "Engineering has $42,000 remaining this quarter"
- [ ] Manual form shows budget badge below total
- [ ] Budget reserved on request creation
- [ ] Budget released on request rejection
- [ ] Analytics page shows budget overview by department
- [ ] Mock data works out of the box
- [ ] MCP-ready: `/api/budget/check` is a clean REST endpoint

---

## Implementation Checklist (Master)

### Phase 1: Foundation (GAP 5 + GAP 4)
- [ ] Create `lib/vocabulary.ts`
- [ ] Modify `app/api/intake-chat/route.ts` for vocabulary injection
- [ ] Create `components/intake/process-overview.tsx`
- [ ] Modify `app/(app)/new-request/page.tsx` to show process overview
- [ ] Test: vocabulary changes by department
- [ ] Test: process overview displays correctly

### Phase 2: Document Intake (GAP 1 + GAP 2)
- [ ] Extend `supabase/schema.sql` with vendor fields
- [ ] Create `supabase/migrations/002_extend_vendors.sql`
- [ ] Add `IntakeDocumentSchema` to `lib/parse-document.ts`
- [ ] Create `app/api/parse-intake-document/route.ts`
- [ ] Create `components/intake/document-upload.tsx`
- [ ] Create `components/intake/document-intake-viewer.tsx`
- [ ] Modify `app/(app)/new-request/page.tsx` for upload mode
- [ ] Modify `app/api/intake-chat/route.ts` for document context
- [ ] Modify `components/intake/ai-chat.tsx` for document context
- [ ] Modify `components/intake/manual-form.tsx` for pre-fill
- [ ] Create `components/intake/new-supplier-form.tsx`
- [ ] Create `app/api/vendors/route.ts` (POST/PATCH)
- [ ] Rewrite `app/(app)/vendors/page.tsx` as management page
- [ ] Update `lib/db.ts` with vendor CRUD functions
- [ ] Test: upload PDF → extract data → seed chat
- [ ] Test: new supplier detection → add form → vendor created

### Phase 3: Compliance + Budget (GAP 6 + GAP 3)
- [ ] Create `lib/approval-thresholds.ts`
- [ ] Modify `app/api/requests/[id]/policy-check/route.ts` for RFA
- [ ] Modify `components/pipeline-progress.tsx` for RFA step
- [ ] Create `lib/budget.ts`
- [ ] Create `supabase/migrations/003_budget_tables.sql`
- [ ] Create `app/api/budget/check/route.ts`
- [ ] Create `app/api/budget/overview/route.ts`
- [ ] Create `components/budget-badge.tsx`
- [ ] Modify `app/api/intake-chat/route.ts` for budget context
- [ ] Modify `components/intake/ai-chat.tsx` for budget display
- [ ] Modify `app/api/requests/route.ts` for budget reservation
- [ ] Modify `app/(app)/analytics/page.tsx` for budget overview
- [ ] Test: RFA detection on high-value requests
- [ ] Test: budget check during intake

---

## Risk Mitigation

1. **Backward Compatibility**: All changes are additive. Existing requests without `cost_center`, `registration_status`, or `approval_type` use defaults. No breaking changes to existing API contracts.

2. **Database Migrations**: Use `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` for safe column additions. Existing rows get NULL/default values.

3. **AI Prompt Injection**: All document-extracted data is injected as structured context in system prompts, never as raw user input. This prevents prompt injection via malicious PDFs.

4. **File Upload Security**: Limit to PDF/image types, max 10MB. Use `sanitize-filename` for storage paths. Store in Supabase Storage with RLS.

5. **Budget Mock Data**: Works out of the box for demos. Production-ready interface that can connect to real ERP data via MCP later.

6. **Demo-Ready**: Each gap produces visible, demonstrable features. Prioritized for competition submissions.
