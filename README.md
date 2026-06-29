# ProcurePilot

An AI-powered procurement platform that streamlines the full lifecycle: intake requests, finance approvals, vendor quote management, and spend tracking. Built for the AI4I competition.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **AI**: Qwen models via Vercel AI SDK (`ai` + `@ai-sdk/openai-compatible`)
- **Database**: Supabase (PostgreSQL + Auth)
- **Email**: Resend
- **UI**: Tailwind CSS 4, shadcn/ui, Lucide icons, Sonner toasts
- **PDF**: `@react-pdf/renderer` for PO generation

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
QWEN_API_KEY=your-qwen-api-key
RESEND_API_KEY=your-resend-key
```

### 3. Database

Run the Supabase migrations in `supabase/migrations/` or use the Supabase dashboard to set up tables. Seed data is available in `scripts/`.

### 4. Run locally

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

```
app/
├── (app)/              # Main app routes (dashboard, requests, settings)
├── (auth)/             # Login/register
├── (vendor)/           # Vendor portal
├── api/                # API routes
│   ├── intake-chat/    # AI intake chatbot
│   ├── requests/       # Request CRUD + orchestration
│   ├── vendors/        # Vendor management
│   ├── vendor-negotiate/ # Vendor negotiation
│   ├── vendor-portal/  # Vendor portal endpoints
│   └── notifications/  # Notification system
components/             # Shared UI components
lib/                    # Core logic
├── auth.ts             # Role-based access control
├── schemas.ts          # Zod schemas for AI responses
├── format.ts           # Currency formatting
├── utils.ts            # cn() utility
├── supabase.ts         # Supabase client
├── email.ts            # Resend email helpers
├── qwen.ts             # Qwen AI integration
├── embeddings.ts       # Vector embeddings
└── parse-document.ts   # PDF/document parsing
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/intake-chat` | AI-powered intake chatbot |
| GET | `/api/requests` | List procurement requests |
| POST | `/api/requests` | Create new request |
| GET | `/api/requests/[id]` | Get request details |
| POST | `/api/requests/[id]/approve` | Approve request |
| POST | `/api/requests/[id]/reject` | Reject request |
| POST | `/api/requests/[id]/finance-approve` | Finance approval |
| POST | `/api/requests/[id]/orchestrate` | Run full AI pipeline |
| POST | `/api/requests/[id]/policy-check` | AI policy compliance check |
| POST | `/api/requests/[id]/match-vendors` | AI vendor matching |
| POST | `/api/requests/[id]/simulate-quotes` | AI quote simulation |
| POST | `/api/requests/[id]/evaluate` | AI quote evaluation |
| POST | `/api/requests/[id]/rfq` | Generate RFQ |
| POST | `/api/requests/[id]/po` | Generate purchase order |
| POST | `/api/requests/[id]/po-pdf` | Export PO as PDF |
| POST | `/api/requests/[id]/chat` | AI chat on request |
| GET | `/api/requests/[id]/documents` | Get request documents |
| POST | `/api/requests/[id]/uploads` | Upload documents |
| POST | `/api/requests/[id]/export-quotes` | Export quotes to spreadsheet |
| GET | `/api/vendors` | List vendors |
| POST | `/api/vendor-negotiate` | Start vendor negotiation |
| POST | `/api/vendor-negotiate/respond` | Respond to negotiation |
| POST | `/api/vendor-portal/upload` | Vendor uploads quote |
| GET | `/api/vendor-portal/download` | Download RFQ |
| POST | `/api/vendor-portal/validate` | Validate vendor access |
| GET | `/api/notifications` | List notifications |
| POST | `/api/notifications/[id]/read` | Mark notification read |

## Roles

- **admin** — Full access to all features
- **manager** — Approve requests, run AI agents, manage settings
- **finance** — Finance approval, PO download, run AI agents
- **requester** — Create requests, track status

## Testing

```bash
pnpm test          # Run all tests
pnpm test:watch    # Run tests in watch mode
```

## License

MIT
