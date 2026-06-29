# ProcurePilot — AI-Powered Procurement Automation

**Track**: Development (Track 3)
**Team Name**: ProcurePilot
**Lead Innovator**: Lawrence Njobo
**Date**: June 2026

---

## 1. Problem Definition & Strategic Alignment

### 1.1 The Procurement Challenge in Zimbabwe

Procurement remains one of the most operationally inefficient functions across Zimbabwean public and private sector organizations. Government ministries, parastatals, universities, and private enterprises continue to rely on manual, email-based workflows that are slow, opaque, and error-prone. A typical procurement cycle — from requisition to purchase order — can take weeks or months, involving countless back-and-forth emails, spreadsheet tracking, and manual policy compliance checks.

The core problems are well-documented:

- **Manual, paper-heavy processes**: Requisition forms are printed, physically signed, and routed between departments. A single procurement request may touch five or more individuals before reaching the finance office, with each handoff introducing delays of days.
- **Email-based vendor communication**: Requests for quotation (RFQs) are composed in email clients, sent individually to vendors, and tracked in ad-hoc spreadsheets. There is no structured response mechanism, leading to incomplete submissions and missed deadlines.
- **Lack of spend visibility**: Organizations have no real-time picture of procurement activity. Budget holders must manually compile spending reports from scattered documents, making it impossible to make informed purchasing decisions.
- **Policy compliance as an afterthought**: Procurement policies — which dictate approved vendors, spending thresholds, and required approval chains — exist in PDF documents on shared drives. Compliance is enforced manually, if at all, and violations are discovered only during audits.
- **Corruption and opacity risks**: Without automated audit trails and transparent decision-making, procurement processes are vulnerable to favoritism, bid-rigging, and unauthorized spending. Zimbabwe's Auditor General has repeatedly flagged procurement irregularities in government entities.

### 1.2 Target Users

ProcurePilot serves four primary user groups within Zimbabwean organizations:

1. **Department Requesters** — Staff who initiate procurement needs, typically non-technical users who need a simple interface to submit requests and track status.
2. **Procurement Managers** — Professionals who evaluate quotes, approve selections, and manage vendor relationships. They need structured dashboards and AI-assisted evaluation.
3. **Finance/Operations Staff** — Budget controllers who approve final purchases, generate purchase orders, and require audit-ready records.
4. **External Vendors** — Local and regional suppliers who respond to RFQs. They need a simple, accessible portal (no account creation required) to submit quotes and negotiate terms.

### 1.3 Alignment with Zimbabwe's National AI Strategy

ProcurePilot directly supports Zimbabwe's National Artificial Intelligence Strategy across multiple pillars:

- **Modernizing Government Operations**: By automating the procurement workflow, ProcurePilot reduces the administrative burden on civil servants and accelerates service delivery. The AI agent pipeline handles tasks that currently consume hours of manual labor — policy checking, vendor matching, quote evaluation, and purchase order generation.
- **Improving Transparency and Accountability**: Every AI recommendation and human decision is logged in an immutable audit trail. The system enforces approval chains, prevents unauthorized spending, and provides real-time dashboards that make procurement activity visible to stakeholders.
- **Reducing Corruption Risks**: Automated vendor matching eliminates the possibility of a procurement officer always selecting the same supplier. AI-powered quote evaluation scores bids against objective criteria, and all reasoning is logged and explainable. The system creates a transparent, auditable record that deters fraudulent behavior.
- **Creating AI-Skilled Workforce Opportunities**: ProcurePilot demonstrates practical AI application in a critical business domain, creating demand for AI-literate procurement professionals, developers, and system administrators who can maintain and extend the platform.
- **Supporting Economic Development**: Efficient procurement means organizations spend less time on administrative overhead and more time on their core mission. Faster vendor payments improve cash flow for local suppliers, and better spending decisions free up resources for service delivery.

---

## 2. Technical Design & Product Logic

### 2.1 System Architecture

ProcurePilot is built on a modern, serverless-first architecture optimized for reliability and cost efficiency:

```
┌─────────────────────────────────────────────────┐
│                  Frontend (Next.js 16)           │
│  React 19 · TypeScript 5.7 · Tailwind CSS 4    │
│  shadcn/ui (base-nova) · React Server Components │
├─────────────────────────────────────────────────┤
│              API Layer (21+ REST endpoints)      │
│  Next.js API Routes · Zod Validation            │
├──────────┬──────────┬───────────┬───────────────┤
│ Auth     │ AI Agents│ Email     │ PDF           │
│ Supabase │ Qwen via │ Resend    │ @react-pdf/   │
│ Auth     │ Vercel   │           │ renderer      │
│ + RLS    │ AI SDK   │           │               │
├──────────┴──────────┴───────────┴───────────────┤
│          Supabase (PostgreSQL + pgvector)        │
│  12 Tables · RLS Policies · Vector Embeddings   │
└─────────────────────────────────────────────────┘
```

The frontend uses React Server Components for fast initial loads, with client-side interactivity for real-time features like the conversational AI intake and vendor negotiation chat. The API layer enforces Zod validation on every request, ensuring type safety from client to database.

### 2.2 AI Models and Why AI Is Justified

ProcurePilot integrates three Alibaba Qwen models via the Vercel AI SDK (`@ai-sdk/openai-compatible`):

| Model | Use Case | Justification |
|-------|----------|---------------|
| **qwen-plus** | General reasoning, policy checking, vendor matching, RFQ generation, negotiation | Cost-efficient for high-volume, routine AI tasks (~$0.001 per call) |
| **qwen-max** | Complex quote evaluation, multi-criteria scoring | Higher reasoning capability for decisions requiring weighted analysis across price, delivery, warranty, and reliability |
| **qwen3.6-plus** | Document parsing (PDFs, scanned invoices, vendor uploads) | Vision capability needed to extract structured data from unstructured documents |

**Why AI, not just rules?**

Each AI agent in the pipeline handles a task that cannot be reduced to simple rules or SQL queries:

1. **Policy Check**: Procurement policies are written in natural language, with ambiguous thresholds, conditional rules, and exceptions. A rule engine would require encoding every possible policy variant. The AI agent uses RAG (Retrieval-Augmented Generation) over pgvector embeddings to semantically match a requisition against the organization's policy documents, understanding intent and context rather than keyword matching.

2. **Vendor Match**: Selecting the right vendor requires understanding the semantic relationship between a requisition's item description and a vendor's category specialization. A simple SQL LIKE query would miss "office furniture procurement" matching a vendor registered under "furnishing and interior solutions." The AI agent performs semantic matching across vendor profiles.

3. **Quote Evaluation**: Evaluating four quotes against five criteria (price, delivery time, warranty, reliability score, payment terms) requires weighted reasoning. While a scoring formula is possible, the AI agent considers nuances — a vendor with a slightly higher price but significantly better warranty terms may be the better choice for critical equipment. The AI provides explainable reasoning alongside scores.

4. **Vendor Negotiation**: This agent maintains a conversational persona (Robert Brown) and employs negotiation strategies — starting with a target price, countering vendor responses, and knowing when to accept. This requires language understanding and strategic reasoning that no rule engine can provide.

5. **Document Parsing**: Vendors submit PDFs, scanned images, and spreadsheets. Extracting quote amounts, delivery dates, and warranty terms from these varied formats requires vision AI capabilities, not just OCR.

### 2.3 Database Design

The Supabase PostgreSQL database contains 12 tables, each with row-level security (RLS) policies:

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `requests` | Core procurement requests | id, requester_id, title, category, budget, status, policy_compliant |
| `vendors` | Vendor directory | id, name, category, email, reliability_score |
| `quotes` | Vendor quote submissions | id, request_id, vendor_id, price, delivery_days, warranty_months, ai_score |
| `approvals` | Approval chain tracking | id, request_id, approver_id, role, status, decision, reasoning |
| `policy_documents` | Procurement policies (with pgvector embeddings) | id, org_id, content, embedding(vector) |
| `vendor_tokens` | Vendor portal access tokens | id, vendor_id, token, expires_at |
| `vendor_uploads` | Vendor document uploads | id, vendor_id, quote_id, file_url, parsed_data |
| `notifications` | User notifications | id, user_id, type, message, read, created_at |
| `user_profiles` | User accounts and roles | id, email, role, org_id, full_name |
| `documents` | Internal document storage | id, request_id, type, file_url, name |
| `negotiations` | Negotiation sessions | id, request_id, vendor_id, target_price, current_offer, status |
| `negotiation_messages` | Chat history for negotiations | id, negotiation_id, sender, message, timestamp |

The `policy_documents` table uses pgvector's `vector` type to store embeddings generated from procurement policy documents, enabling semantic search via cosine similarity for the RAG pipeline.

### 2.4 API Layer and Integrations

The system exposes 21+ REST endpoints organized by domain:

- **Auth**: `/api/auth/*` — Supabase Auth integration, role management
- **Requests**: `/api/requests/*` — CRUD for procurement requests, status tracking
- **Vendors**: `/api/vendors/*` — Vendor directory, matching, token generation
- **Quotes**: `/api/quotes/*` — Quote submission, evaluation, comparison
- **Approvals**: `/api/approvals/*` — Approval workflow, decision recording
- **AI**: `/api/ai/*` — Policy check, vendor match, evaluation, negotiation
- **Documents**: `/api/documents/*` — Upload, retrieval, parsing
- **Notifications**: `/api/notifications/*` — User notification management
- **Analytics**: `/api/analytics/*` — Spend dashboards, reporting

**Email Integration**: Resend provides transactional email delivery for RFQ notifications, approval requests, and vendor communications. The system uses Resend's API to send HTML-formatted emails with embedded links to the vendor portal.

**PDF Generation**: `@react-pdf/renderer` generates purchase orders as professional PDF documents with line items, terms, and approval signatures, directly from React components.

---

## 3. Deliverables & CCE Implementation Roadmap

### 3.1 Development Timeline (10 Weeks)

**Phase 1 — Foundation (Weeks 1–2)**
- Supabase project setup, schema creation, RLS policies
- Authentication system (email/password, role-based access)
- Basic CRUD operations for requests, vendors, quotes
- UI framework: shadcn/ui components, layout, navigation
- Zod validation schemas for all data models

**Phase 2 — AI Agents (Weeks 3–4)**
- Qwen model integration via Vercel AI SDK
- Policy Check agent: pgvector setup, embedding generation, RAG pipeline
- Vendor Match agent: semantic matching algorithm
- Quote Evaluation agent: multi-criteria scoring with qwen-max
- Agent input/output validation and error handling

**Phase 3 — Pipeline (Weeks 5–6)**
- Orchestrator: sequential agent chaining with human-in-the-loop gates
- RFQ Generation agent: email composition and Resend integration
- PO Generation agent: PDF creation with @react-pdf/renderer
- Approval workflow: multi-role approval chains
- Conversational AI intake (chat-based requisition)

**Phase 4 — Advanced Features (Weeks 7–8)**
- Vendor Negotiation agent: token-authenticated portal, chat interface
- AI negotiation persona (Robert Brown) with strategy logic
- Spend analytics dashboard with charts
- Notification system (in-app + email)
- Document management and vendor uploads

**Phase 5 — Polish & Deploy (Weeks 9–10)**
- Unit tests with Vitest
- End-to-end manual testing
- Performance optimization
- Documentation (README, API docs)
- CCE deployment to Vercel + Supabase

### 3.2 Compute Requirements

| Resource | Usage | Cost |
|----------|-------|------|
| Qwen API (qwen-plus) | ~1,000 tokens per call × 7 calls per workflow | ~$0.01 per workflow |
| Qwen API (qwen-max) | Used for complex evaluation only | ~$0.005 per call |
| Qwen API (qwen3.6-plus) | Document parsing, ~2 calls per workflow | ~$0.003 per call |
| Supabase Free Tier | 500MB database, 50K monthly active users, 1GB file storage | $0/month |
| Vercel Free Tier | 100GB-hours compute, serverless functions | $0/month |
| Resend Free Tier | 100 emails per day | $0/month |

**Estimated MVP cost**: Less than $5/month for a small team (under 100 workflows/month).

### 3.3 Testing Strategy

- **Unit Tests**: Vitest for Zod schema validation, utility functions, and agent input/output parsing
- **Integration Tests**: Manual verification of end-to-end workflows (request → policy check → vendor match → RFQ → quote evaluation → approval → PO)
- **AI Model Testing**: Each agent is tested with sample inputs and expected outputs. Fallback handling ensures graceful degradation when AI services are unavailable.

### 3.4 CCE Deployment Configuration

- **Frontend + API**: Vercel (Next.js deployment, automatic builds from Git)
- **Database**: Supabase (PostgreSQL + pgvector, managed infrastructure)
- **Dependency Lockfile**: `pnpm-lock.yaml` is committed and version-controlled
- **Environment Variables**: All API keys and secrets stored in Vercel Environment Variables (never exposed to client-side code)
- **GitHub Repository**: ProcurePilot/procure-pilot with CI/CD via GitHub Actions

---

## 4. Compliance & Risk Mitigation

### 4.1 Data Protection Act [Chapter 12:07] Compliance

ProcurePilot implements the following measures to comply with Zimbabwe's Data Protection Act:

- **Consent**: All users explicitly agree to data processing during signup via a clear consent mechanism. The signup flow includes a checkbox and link to the data processing policy.
- **Data Minimization**: The system collects only data necessary for procurement operations — no unnecessary personal information. Vendor data is limited to contact details and category information.
- **Access Controls**: Row-Level Security (RLS) policies on every table ensure users can only access data relevant to their role and organization. Admins see all data; requesters see only their own requests; managers see requests in their department.
- **Right to Deletion**: Users can request data removal. The system supports soft-delete with audit logging, ensuring compliance while maintaining procurement records required by law.
- **Data Residency**: All data is stored in Supabase's managed PostgreSQL instances. No data is transferred outside approved jurisdictions.

### 4.2 Ethical AI Safeguards

- **Human-in-the-Loop**: AI outputs are recommendations, not automated decisions. Critical steps require human approval: managers approve vendor selections, finance staff approve purchase orders. The AI never executes purchases autonomously.
- **Transparent Reasoning**: Every AI agent logs its reasoning. The Policy Check agent returns the specific policy clauses that triggered a compliance flag. The Quote Evaluation agent provides a score breakdown with weights. The Negotiation agent logs every message and decision rationale.
- **Audit Trail**: The `approvals` table records every decision — who decided, when, what reasoning was provided, and whether it followed AI recommendations or overrode them. This creates a complete audit trail for regulatory compliance.
- **Bias Monitoring**: Vendor matching and quote evaluation algorithms are designed to be objective. The system does not consider vendor nationality, ownership structure, or personal relationships — only category fit, reliability scores, and quote terms.
- **Fallback Handling**: If an AI model fails or returns an unparseable response, the system degrades gracefully — flagging the item for manual processing rather than blocking the workflow.

### 4.3 Model Testing and Validation

- **Input Validation**: All agent inputs are validated via Zod schemas before being sent to AI models. Invalid data is rejected at the API layer.
- **Output Parsing**: AI responses are parsed using regex extraction and JSON schema validation. Structured outputs ensure downstream systems receive expected data formats.
- **Fallback Chains**: Each agent has a fallback path — if the AI model times out or returns an error, the system retries once, then escalates to manual processing with a notification to the administrator.
- **Rate Limiting**: API endpoints implement rate limiting to prevent abuse and manage Qwen API costs.

### 4.4 Cybersecurity Measures

- **Supabase RLS**: Every database table has Row-Level Security policies that prevent unauthorized data access, even if application code has vulnerabilities.
- **Token-Based Vendor Portal**: External vendors access the system via time-limited tokens, not user accounts. Tokens expire after 7 days and are single-use for quote submission.
- **Environment Variables**: All API keys (Qwen, Resend, Supabase service role key) are stored in Vercel Environment Variables and never exposed to client-side JavaScript.
- **No Secrets in Client Code**: The application follows the principle of least privilege — client-side code only accesses public configuration. All sensitive operations happen server-side.
- **HTTPS Enforcement**: All communications are encrypted via TLS. Supabase enforces HTTPS for all API connections.

---

## 5. Sustainability & Future Adoption

### 5.1 Cost Projections

The MVP is designed to operate within free-tier limits for extended periods:

| Service | Tier | Monthly Cost | Limits |
|---------|------|-------------|--------|
| Supabase | Free | $0 | 500MB DB, 50K MAU, 1GB storage |
| Vercel | Free | $0 | 100GB-hours, 100K invocations |
| Qwen API | Pay-as-you-go | ~$5 | ~1,000 workflows/month |
| Resend | Free | $0 | 100 emails/day |
| **Total** | | **< $5/month** | Suitable for pilot deployment |

At scale (1,000+ workflows/month), costs would increase proportionally but remain manageable — estimated $50–200/month for mid-size organizations.

### 5.2 Business Model

**Open Source Core (MIT License)**
The core ProcurePilot platform — including all AI agents, database schemas, and UI components — will be released under the MIT license. This enables:
- Community contributions and rapid iteration
- Adoption by Zimbabwean universities for research and teaching
- Government agencies to deploy without vendor lock-in

**Revenue Streams**
1. **Managed Hosting**: Enterprise plans for organizations that want ProcurePilot hosted and maintained ($99–499/month depending on organization size and workflow volume)
2. **Marketplace**: Procurement templates, policy document templates, and integration connectors (accounting systems, ERP platforms)
3. **Consulting & Customization**: Custom deployment, integration with existing systems, and workflow customization for large organizations
4. **Training Programs**: Workshops for procurement teams on AI-assisted procurement practices

### 5.3 Scaling Pathway

**Phase 1 — Zimbabwe Pilot (Months 1–6)**
- Deploy at 3–5 Zimbabwean organizations (universities, SMEs, government departments)
- Gather feedback, refine AI agents, optimize costs
- Build case studies and testimonials

**Phase 2 — SADC Expansion (Months 6–18)**
- Extend to South Africa, Zambia, Botswana, and Namibia
- Add multi-currency support (ZAR, ZMW, BWP, NAD)
- Localize for different procurement regulations
- Partner with regional business chambers

**Phase 3 — Pan-African Growth (Months 18–36)**
- Support for additional African languages (Swahili, Amharic, Yoruba)
- Integration with continental trade platforms
- Government procurement modernization partnerships
- Partnerships with African Development Bank and regional economic communities

### 5.4 Route to Continued Use

- **Free Tier Accessibility**: Small organizations (under 50 workflows/month) can use ProcurePilot at no cost, ensuring the platform is accessible to startups, NGOs, and small government units.
- **Enterprise Value Proposition**: Large organizations benefit from custom workflows, priority support, and integration with existing ERP systems (SAP, Oracle, local solutions).
- **Government Partnerships**: Zimbabwe's government procurement modernization initiatives create a natural adoption pathway. ProcurePilot can be positioned as a compliance tool that meets the Data Protection Act and Auditor General requirements.
- **Community Ecosystem**: The open source model creates a community of developers and users who contribute plugins, templates, and best practices, ensuring the platform evolves beyond any single organization's investment.

---

*ProcurePilot — Making procurement transparent, efficient, and intelligent for Zimbabwe and beyond.*
