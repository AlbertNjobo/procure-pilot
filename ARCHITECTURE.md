# ProcurePilot — System Architecture

## Overview

ProcurePilot is an AI-powered procurement platform that automates the full purchase-to-order lifecycle. It uses a multi-agent architecture where 7 specialized AI agents work together through a pipeline, with human-in-the-loop approval gates at critical decision points.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 16)                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │ Dashboard │ │  Intake  │ │Approvals │ │Analytics │ │ Vendor   │  │
│  │          │ │  (Chat)  │ │ (Queue)  │ │ (Charts) │ │ Portal   │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│                                                                      │
│  React 19 + shadcn/ui + Tailwind CSS 4 + Geist Fonts               │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ REST API
┌──────────────────────────────▼──────────────────────────────────────┐
│                      API LAYER (21+ endpoints)                       │
│  /api/requests/*  /api/intake-chat  /api/vendor-negotiate/*         │
│  /api/notifications  /api/vendor-portal/*  /api/vendors             │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                    AI AGENT PIPELINE (7 agents)                      │
│                                                                      │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐            │
│  │ Policy  │──▶│ Vendor  │──▶│   RFQ   │──▶│ Quote   │            │
│  │  Check  │   │  Match  │   │  Send   │   │Simulate │            │
│  └─────────┘   └─────────┘   └─────────┘   └─────────┘            │
│                                                       │              │
│  ┌─────────┐   ┌─────────┐   ┌─────────┐            │              │
│  │   PO    │◀──│  Negot- │◀──│ Evaluate│◀───────────┘              │
│  │   Gen   │   │  iate   │   │ (Score) │                            │
│  └─────────┘   └─────────┘   └─────────┘                            │
│                                                                      │
│  Human-in-the-loop: Manager Approval → Finance Approval              │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                     EXTERNAL SERVICES                                │
│                                                                      │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  │
│  │   Qwen Cloud     │  │    Supabase      │  │     Resend       │  │
│  │   (AI Models)    │  │  (PostgreSQL +   │  │  (Email Service) │  │
│  │                  │  │   pgvector +     │  │                  │  │
│  │  qwen-plus       │  │   Auth + RLS)    │  │  RFQ emails      │  │
│  │  qwen-max        │  │                  │  │  Finance review  │  │
│  │  qwen3.6-plus    │  │  12 tables       │  │  Notifications   │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Intake Flow
```
User (Chat or Form) → API /api/requests → Supabase (requests table)
                                          → Notification created
```

### 2. AI Pipeline Flow (triggered after Manager Approval)
```
Manager clicks Approve
  → Policy Check (RAG: pgvector similarity search on policy_documents)
  → Vendor Match (AI selects top 3 from vendors table)
  → RFQ Send (Resend emails to vendors with portal links)
  → Quote Simulation (AI generates realistic quotes for demo)
  → Quote Evaluation (AI scores on price/delivery/warranty/reliability)
  → Finance Review (email with comparison table + recommendation)
```

### 3. Vendor Portal Flow
```
Vendor receives email → Clicks portal link (token-authenticated)
  → Views RFQ details → Submits quote (form or PDF upload)
  → AI parses uploaded documents (Qwen Vision)
  → Quote stored in Supabase (quotes table)
```

### 4. Negotiation Flow
```
Finance approves → Negotiation portal opens
  → AI Agent "Robert Brown" negotiates via chat
  → Vendor responds → AI counter-offers or accepts
  → Discount form (percentage/fixed)
  → Final agreement → PO generated
```

## Key Technical Decisions

### Why AI is justified (not just rules/SQL)

| Task | Rule-based approach | AI approach | Why AI wins |
|------|-------------------|-------------|-------------|
| Policy compliance | Keyword matching | Semantic RAG search | Policies are unstructured text; needs understanding, not matching |
| Vendor matching | Category filter | Contextual AI selection | Considers rating, history, capacity, not just category |
| Quote evaluation | Weighted sum formula | Multi-criteria reasoning | Balances competing factors with nuance |
| Negotiation | Scripted responses | Conversational AI | Adapts to vendor responses, knows when to stop |
| Document parsing | OCR + templates | Vision AI | Handles varied PDF layouts without templates |

### Agent JSON Parsing
Zod structured output does NOT work with `@ai-sdk/openai-compatible`. All agents use regex extraction:
```typescript
const match = text.match(/\{[\s\S]*\}/)
const result = JSON.parse(match[0])
```

### Database Design
- **pgvector** for RAG embeddings (policy document similarity search)
- **RLS policies** for row-level security
- **JSON columns** for flexible data (line_items, negotiation history)
- **Token-based auth** for vendor portal (no login required)

### Role-Based Access Control
4 roles with different views and permissions:
- **Admin**: Full access, role switcher, analytics
- **Manager**: Approve/reject requests, view pipeline
- **Finance**: Evaluate quotes, approve POs
- **Requester**: Submit requests, track status

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 16, React 19, Tailwind CSS 4 | UI framework |
| UI Components | shadcn/ui (base-nova) | Design system |
| AI Models | Qwen-plus, Qwen-max, Qwen3.6-plus | Reasoning, evaluation, vision |
| AI SDK | Vercel AI SDK 6.0 | Model integration |
| Database | Supabase (PostgreSQL + pgvector) | Storage, auth, RAG |
| Email | Resend | Transactional email |
| PDF | @react-pdf/renderer | Purchase order generation |
| Validation | Zod | Input/output schemas |
| Language | TypeScript 5.7 | Type safety |

## Deployment

- **Frontend + API**: Vercel (serverless functions)
- **Database**: Supabase Cloud (PostgreSQL + pgvector)
- **AI**: Alibaba Cloud DashScope (Qwen models)
- **Email**: Resend (transactional)
- **No Docker required** — all services are cloud-managed
