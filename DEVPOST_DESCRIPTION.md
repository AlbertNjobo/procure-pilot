# ProcurePilot — Devpost Submission Description

## Track: Track 4: Autopilot Agent

## Tagline
AI-powered procurement automation that turns weeks of email chains into minutes of intelligent workflow.

## Description

ProcurePilot is an AI-powered procurement platform that automates the full purchase-to-order lifecycle. It replaces fragmented email/spreadsheet workflows with a single, intelligent tool that handles everything from requisition intake to purchase order generation.

### What It Does

ProcurePilot automates 7 key procurement tasks using specialized AI agents:

1. **AI-Powered Intake** — Users describe needs in natural language; AI collects requirements and drafts structured requisitions
2. **Policy Compliance Checking** — RAG-based semantic search over procurement policy documents to verify compliance
3. **Automated Vendor Matching** — AI selects the top 3 vendors by category fit, rating, and capacity
4. **RFQ Generation** — Automatically generates and sends Request for Quote emails to matched vendors
5. **Quote Evaluation** — AI scores vendor quotes on price, delivery, warranty, and reliability
6. **Vendor Negotiation** — AI agent negotiates pricing with vendors via conversational chat
7. **Purchase Order Generation** — AI creates PO data and generates professional PDF documents

### How It Works (Autopilot Agent Pattern)

The platform implements an **autopilot agent architecture** where 7 specialized AI agents work together through a sequential pipeline:

```
Intake → Manager Approval → [Policy Check → Vendor Match → RFQ → Quote Eval → Finance Review → PO]
```

**Human-in-the-loop checkpoints**:
- Manager must approve before pipeline starts
- Finance must approve before PO is generated
- Vendor can negotiate before final agreement

**AI models used** (all from Qwen Cloud via Alibaba DashScope):
- `qwen-plus`: General reasoning for policy checks, vendor matching
- `qwen-max`: Complex evaluation and scoring
- `qwen3.6-plus`: Vision AI for document parsing (PDFs, images)

### Why AI is Necessary

| Task | Why rules/SQL aren't enough |
|------|---------------------------|
| Policy compliance | Policies are unstructured text documents — needs semantic understanding, not keyword matching |
| Vendor matching | Considers multiple contextual factors (rating, history, capacity) — not just category filtering |
| Quote evaluation | Balances competing factors with nuanced reasoning — not a simple weighted formula |
| Negotiation | Adapts to vendor responses dynamically — not scripted if/then logic |
| Document parsing | Handles varied PDF layouts — not template-based extraction |

### Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS 4, shadcn/ui
- **AI**: Qwen models via Vercel AI SDK (`@ai-sdk/openai-compatible`)
- **Database**: Supabase (PostgreSQL + pgvector for RAG embeddings)
- **Email**: Resend (transactional RFQ and notification emails)
- **PDF**: @react-pdf/renderer (purchase order generation)
- **Auth**: Supabase Auth with role-based access (4 roles)

### Key Features

- **Conversational AI intake** — Chat-based requisition drafting
- **Role-based access** — Admin, Manager, Finance, Requester views
- **Interactive pipeline** — Real-time progress with vendor selection
- **Bid comparison matrix** — Side-by-side vendor scoring
- **Vendor negotiation portal** — Token-authenticated external access
- **AI negotiation agent** — "Robert Brown" negotiates pricing
- **Spend analytics** — Department spending charts and status distribution
- **Notification system** — Real-time alerts for pipeline events
- **Document management** — RFQs and POs stored and viewable

### Architecture

See `ARCHITECTURE.md` for the full system architecture diagram.

### Alibaba Cloud Integration

ProcurePilot uses Alibaba Cloud DashScope API for all AI capabilities:
- API endpoint: `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`
- Models: qwen-plus, qwen-max, qwen3.6-plus
- Integration via `@ai-sdk/openai-compatible` package

### Installation & Setup

```bash
# Clone the repository
git clone https://github.com/[username]/procure-pilot.git
cd procure-pilot

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Add your Supabase, Qwen, and Resend API keys

# Set up database
# Run supabase/schema.sql in Supabase SQL Editor

# Seed demo users
pnpm seed

# Start development server
pnpm dev
```

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@procurepilot.com | demo1234 |
| Manager | manager@procurepilot.com | demo1234 |
| Finance | finance@procurepilot.com | demo1234 |
| Requester | requester@procurepilot.com | demo1234 |

### What Makes This Special

1. **Real AI pipeline** — Not a chatbot wrapper; 7 specialized agents work together
2. **Human-in-the-loop** — AI recommends, humans decide at critical points
3. **Full workflow** — From natural language intake to PDF purchase orders
4. **Vendor ecosystem** — External vendors can submit quotes via token-authenticated portal
5. **Negotiation AI** — Autonomous agent that negotiates pricing with personality
6. **RAG-powered compliance** — Semantic search over policy documents, not keyword matching

### Future Plans

- Integration with real vendor APIs (email-based RFQ responses)
- Multi-currency support for international procurement
- ERP integration (SAP, Oracle)
- Mobile app for on-the-go approvals
- Advanced analytics with predictive spend forecasting
