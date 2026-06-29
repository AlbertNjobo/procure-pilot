#!/usr/bin/env python3
"""Generate AI4I Development Track proposal PDF from markdown content."""

import re
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch, mm
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak,
    Table, TableStyle, KeepTogether
)
from reportlab.lib.colors import HexColor, black, grey
from reportlab.lib import colors

# ── Configuration ──────────────────────────────────────────────────────
OUTPUT_PATH = "output/pdf/PP-001_AI4I_Proposal_Development.pdf"
FONT_NAME = "Helvetica"  # Arial equivalent in reportlab
FONT_SIZE = 11
LINE_SPACING = 1.15
MARGIN = 1 * inch
PAGE_WIDTH, PAGE_HEIGHT = A4

# ── Styles ─────────────────────────────────────────────────────────────
styles = getSampleStyleSheet()

style_body = ParagraphStyle(
    "ProposalBody",
    parent=styles["Normal"],
    fontName=FONT_NAME,
    fontSize=FONT_SIZE,
    leading=FONT_SIZE * LINE_SPACING,
    alignment=TA_JUSTIFY,
    spaceAfter=6,
    spaceBefore=0,
)

style_h1 = ParagraphStyle(
    "ProposalH1",
    parent=style_body,
    fontName=f"{FONT_NAME}-Bold",
    fontSize=16,
    leading=20,
    spaceBefore=18,
    spaceAfter=10,
    textColor=HexColor("#1a1a2e"),
)

style_h2 = ParagraphStyle(
    "ProposalH2",
    parent=style_body,
    fontName=f"{FONT_NAME}-Bold",
    fontSize=13,
    leading=17,
    spaceBefore=14,
    spaceAfter=8,
    textColor=HexColor("#1a1a2e"),
)

style_h3 = ParagraphStyle(
    "ProposalH3",
    parent=style_body,
    fontName=f"{FONT_NAME}-Bold",
    fontSize=11,
    leading=14,
    spaceBefore=10,
    spaceAfter=6,
    textColor=HexColor("#333333"),
)

style_bullet = ParagraphStyle(
    "ProposalBullet",
    parent=style_body,
    leftIndent=20,
    bulletIndent=8,
    spaceBefore=2,
    spaceAfter=2,
)

style_table_header = ParagraphStyle(
    "TableHeader",
    parent=style_body,
    fontName=f"{FONT_NAME}-Bold",
    fontSize=9,
    leading=12,
    textColor=colors.white,
)

style_table_cell = ParagraphStyle(
    "TableCell",
    parent=style_body,
    fontSize=9,
    leading=12,
    spaceAfter=0,
)

style_cover_title = ParagraphStyle(
    "CoverTitle",
    parent=style_body,
    fontName=f"{FONT_NAME}-Bold",
    fontSize=24,
    leading=30,
    alignment=TA_CENTER,
    spaceAfter=12,
    textColor=HexColor("#1a1a2e"),
)

style_cover_sub = ParagraphStyle(
    "CoverSub",
    parent=style_body,
    fontSize=14,
    leading=18,
    alignment=TA_CENTER,
    spaceAfter=6,
    textColor=HexColor("#444444"),
)

style_cover_detail = ParagraphStyle(
    "CoverDetail",
    parent=style_body,
    fontSize=12,
    leading=16,
    alignment=TA_CENTER,
    spaceAfter=4,
    textColor=HexColor("#555555"),
)


# ── Helpers ────────────────────────────────────────────────────────────
def make_table(headers, rows, col_widths=None):
    """Create a styled table."""
    data = [[Paragraph(h, style_table_header) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c), style_table_cell) for c in row])

    if col_widths is None:
        avail = PAGE_WIDTH - 2 * MARGIN
        col_widths = [avail / len(headers)] * len(headers)

    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), f"{FONT_NAME}-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("ALIGN", (0, 0), (-1, -1), "LEFT"),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def bullet(text):
    return Paragraph(f"<bullet>&bull;</bullet> {text}", style_bullet)


def bold(text):
    return f"<b>{text}</b>"


# ── Cover Page ─────────────────────────────────────────────────────────
def build_cover():
    elements = []
    elements.append(Spacer(1, 2 * inch))
    elements.append(Paragraph("ProcurePilot", style_cover_title))
    elements.append(Paragraph("AI-Powered Procurement Automation", style_cover_sub))
    elements.append(Spacer(1, 0.5 * inch))
    elements.append(Paragraph("Development Track (Track 3)", style_cover_detail))
    elements.append(Spacer(1, 0.3 * inch))
    elements.append(Paragraph("Team Name: ProcurePilot", style_cover_detail))
    elements.append(Paragraph("Lead Innovator: Lawrence Njobo", style_cover_detail))
    elements.append(Spacer(1, 0.3 * inch))
    elements.append(Paragraph("June 2026", style_cover_detail))
    elements.append(PageBreak())
    return elements


# ── Section 1: Problem Definition ──────────────────────────────────────
def build_section1():
    elements = []
    elements.append(Paragraph("1. Problem Definition & Strategic Alignment", style_h1))

    elements.append(Paragraph("1.1 The Procurement Challenge in Zimbabwe", style_h2))
    elements.append(Paragraph(
        "Procurement remains one of the most operationally inefficient functions across Zimbabwean "
        "public and private sector organizations. Government ministries, parastatals, universities, "
        "and private enterprises continue to rely on manual, email-based workflows that are slow, "
        "opaque, and error-prone. A typical procurement cycle -- from requisition to purchase order -- "
        "can take weeks or months, involving countless back-and-forth emails, spreadsheet tracking, "
        "and manual policy compliance checks.",
        style_body
    ))

    elements.append(Paragraph("The core problems are:", style_body))
    elements.append(bullet(f"{bold('Manual, paper-heavy processes')}: Requisition forms are printed, physically signed, and routed between departments. A single procurement request may touch five or more individuals before reaching the finance office."))
    elements.append(bullet(f"{bold('Email-based vendor communication')}: RFQs are composed in email clients, sent individually to vendors, and tracked in ad-hoc spreadsheets. There is no structured response mechanism."))
    elements.append(bullet(f"{bold('Lack of spend visibility')}: Organizations have no real-time picture of procurement activity. Budget holders must manually compile spending reports from scattered documents."))
    elements.append(bullet(f"{bold('Policy compliance as an afterthought')}: Procurement policies exist in PDF documents on shared drives. Compliance is enforced manually, if at all, and violations are discovered only during audits."))
    elements.append(bullet(f"{bold('Corruption and opacity risks')}: Without automated audit trails and transparent decision-making, procurement processes are vulnerable to favoritism, bid-rigging, and unauthorized spending."))

    elements.append(Paragraph("1.2 Target Users", style_h2))
    elements.append(Paragraph(
        "ProcurePilot serves four primary user groups within Zimbabwean organizations:",
        style_body
    ))
    elements.append(bullet(f"{bold('Department Requesters')} -- Staff who initiate procurement needs, typically non-technical users who need a simple interface to submit requests and track status."))
    elements.append(bullet(f"{bold('Procurement Managers')} -- Professionals who evaluate quotes, approve selections, and manage vendor relationships. They need structured dashboards and AI-assisted evaluation."))
    elements.append(bullet(f"{bold('Finance/Operations Staff')} -- Budget controllers who approve final purchases, generate purchase orders, and require audit-ready records."))
    elements.append(bullet(f"{bold('External Vendors')} -- Local and regional suppliers who respond to RFQs. They need a simple, accessible portal (no account creation required) to submit quotes and negotiate terms."))

    elements.append(Paragraph("1.3 Alignment with Zimbabwe's National AI Strategy", style_h2))
    elements.append(Paragraph(
        "ProcurePilot directly supports Zimbabwe's National Artificial Intelligence Strategy across "
        "multiple pillars:",
        style_body
    ))
    elements.append(bullet(f"{bold('Modernizing Government Operations')}: By automating the procurement workflow, ProcurePilot reduces the administrative burden on civil servants and accelerates service delivery."))
    elements.append(bullet(f"{bold('Improving Transparency and Accountability')}: Every AI recommendation and human decision is logged in an immutable audit trail. The system enforces approval chains and prevents unauthorized spending."))
    elements.append(bullet(f"{bold('Reducing Corruption Risks')}: Automated vendor matching eliminates the possibility of always selecting the same supplier. AI-powered quote evaluation scores bids against objective criteria with explainable reasoning."))
    elements.append(bullet(f"{bold('Creating AI-Skilled Workforce')}: ProcurePilot demonstrates practical AI application in a critical business domain, creating demand for AI-literate procurement professionals and developers."))
    elements.append(bullet(f"{bold('Supporting Economic Development')}: Efficient procurement means organizations spend less time on administrative overhead and more time on their core mission. Faster vendor payments improve cash flow for local suppliers."))

    return elements


# ── Section 2: Technical Design ────────────────────────────────────────
def build_section2():
    elements = []
    elements.append(Paragraph("2. Technical Design & Product Logic", style_h1))

    elements.append(Paragraph("2.1 System Architecture", style_h2))
    elements.append(Paragraph(
        "ProcurePilot is built on a modern, serverless-first architecture optimized for reliability "
        "and cost efficiency. The frontend uses React Server Components for fast initial loads, with "
        "client-side interactivity for real-time features like the conversational AI intake and vendor "
        "negotiation chat. The API layer enforces Zod validation on every request.",
        style_body
    ))

    avail = PAGE_WIDTH - 2 * MARGIN
    arch_data = [
        [Paragraph("<b>Layer</b>", style_table_header), Paragraph("<b>Technology</b>", style_table_header), Paragraph("<b>Purpose</b>", style_table_header)],
        [Paragraph("Frontend", style_table_cell), Paragraph("Next.js 16, React 19, Tailwind CSS 4, shadcn/ui", style_table_cell), Paragraph("UI framework with server components", style_table_cell)],
        [Paragraph("API Layer", style_table_cell), Paragraph("Next.js API Routes (21+ endpoints), Zod validation", style_table_cell), Paragraph("REST API with input validation", style_table_cell)],
        [Paragraph("AI Engine", style_table_cell), Paragraph("Qwen-plus, Qwen-max, Qwen3.6-plus via Vercel AI SDK", style_table_cell), Paragraph("7 specialized AI agents", style_table_cell)],
        [Paragraph("Database", style_table_cell), Paragraph("Supabase (PostgreSQL + pgvector + RLS)", style_table_cell), Paragraph("12 tables with row-level security", style_table_cell)],
        [Paragraph("Email", style_table_cell), Paragraph("Resend SDK", style_table_cell), Paragraph("RFQ and notification emails", style_table_cell)],
        [Paragraph("PDF", style_table_cell), Paragraph("@react-pdf/renderer", style_table_cell), Paragraph("Purchase order generation", style_table_cell)],
    ]
    t = Table(arch_data, colWidths=[avail * 0.15, avail * 0.45, avail * 0.40], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t)
    elements.append(Spacer(1, 8))

    elements.append(Paragraph("2.2 AI Models and Why AI Is Justified", style_h2))
    elements.append(Paragraph(
        "ProcurePilot integrates three Alibaba Qwen models via the Vercel AI SDK "
        "(@ai-sdk/openai-compatible). Each model is selected for its specific strengths:",
        style_body
    ))

    ai_data = [
        [Paragraph("<b>Model</b>", style_table_header), Paragraph("<b>Use Case</b>", style_table_header), Paragraph("<b>Justification</b>", style_table_header)],
        [Paragraph("qwen-plus", style_table_cell), Paragraph("Policy checking, vendor matching, RFQ generation, negotiation", style_table_cell), Paragraph("Cost-efficient for high-volume routine AI tasks (~$0.001/call)", style_table_cell)],
        [Paragraph("qwen-max", style_table_cell), Paragraph("Complex quote evaluation, multi-criteria scoring", style_table_cell), Paragraph("Higher reasoning for decisions requiring weighted analysis", style_table_cell)],
        [Paragraph("qwen3.6-plus", style_table_cell), Paragraph("Document parsing (PDFs, scanned invoices)", style_table_cell), Paragraph("Vision capability for structured data extraction", style_table_cell)],
    ]
    t2 = Table(ai_data, colWidths=[avail * 0.18, avail * 0.40, avail * 0.42], repeatRows=1)
    t2.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t2)
    elements.append(Spacer(1, 6))

    elements.append(Paragraph("Why AI, not just rules?", style_h3))
    elements.append(Paragraph(
        "Each AI agent handles a task that cannot be reduced to simple rules or SQL queries:",
        style_body
    ))
    elements.append(bullet(f"{bold('Policy Check')}: Procurement policies are written in natural language with ambiguous thresholds and exceptions. A rule engine would require encoding every possible variant. The AI agent uses RAG over pgvector embeddings to semantically match requisitions against policy documents."))
    elements.append(bullet(f"{bold('Vendor Match')}: Selecting the right vendor requires understanding the semantic relationship between an item description and a vendor's category. A SQL LIKE query would miss 'office furniture procurement' matching a vendor registered under 'furnishing and interior solutions.'"))
    elements.append(bullet(f"{bold('Quote Evaluation')}: Evaluating four quotes against five criteria requires weighted reasoning. A vendor with a slightly higher price but significantly better warranty may be the better choice for critical equipment."))
    elements.append(bullet(f"{bold('Vendor Negotiation')}: The agent maintains a conversational persona (Robert Brown) and employs negotiation strategies -- starting with a target price, countering responses, and knowing when to accept."))
    elements.append(bullet(f"{bold('Document Parsing')}: Vendors submit PDFs, scanned images, and spreadsheets. Extracting structured data from varied formats requires vision AI, not just OCR."))

    elements.append(Paragraph("2.3 Database Design", style_h2))
    elements.append(Paragraph(
        "The Supabase PostgreSQL database contains 12 tables with row-level security (RLS) policies. "
        "The policy_documents table uses pgvector's vector type for RAG embeddings, enabling semantic "
        "search via cosine similarity.",
        style_body
    ))

    db_data = [
        [Paragraph("<b>Table</b>", style_table_header), Paragraph("<b>Purpose</b>", style_table_header)],
        [Paragraph("requests", style_table_cell), Paragraph("Core procurement requisitions with 11 status states", style_table_cell)],
        [Paragraph("vendors", style_table_cell), Paragraph("Vendor directory with categories, ratings, contact info", style_table_cell)],
        [Paragraph("quotes", style_table_cell), Paragraph("Vendor quote submissions with AI scores", style_table_cell)],
        [Paragraph("approvals", style_table_cell), Paragraph("Audit trail of all decisions and actions", style_table_cell)],
        [Paragraph("policy_documents", style_table_cell), Paragraph("Procurement policies with pgvector embeddings for RAG", style_table_cell)],
        [Paragraph("vendor_tokens", style_table_cell), Paragraph("Time-limited tokens for vendor portal access", style_table_cell)],
        [Paragraph("negotiations", style_table_cell), Paragraph("Negotiation sessions with target prices and status", style_table_cell)],
        [Paragraph("negotiation_messages", style_table_cell), Paragraph("Chat history between AI agent and vendors", style_table_cell)],
    ]
    t3 = Table(db_data, colWidths=[avail * 0.30, avail * 0.70], repeatRows=1)
    t3.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t3)

    elements.append(Paragraph("2.4 AI Agent Pipeline", style_h2))
    elements.append(Paragraph(
        "The core innovation is a 7-agent pipeline that chains specialized AI agents sequentially, "
        "with human-in-the-loop approval gates at critical decision points:",
        style_body
    ))
    elements.append(bullet("1. <b>Policy Check</b> -- RAG-based compliance verification against procurement policies"))
    elements.append(bullet("2. <b>Vendor Match</b> -- AI selects top 3 vendors by category fit and reliability"))
    elements.append(bullet("3. <b>RFQ Send</b> -- Generates and emails RFQs to matched vendors via Resend"))
    elements.append(bullet("4. <b>Quote Simulation</b> -- AI generates realistic vendor quotes for demonstration"))
    elements.append(bullet("5. <b>Quote Evaluation</b> -- Multi-criteria scoring with explainable reasoning"))
    elements.append(bullet("6. <b>Vendor Negotiation</b> -- AI agent negotiates pricing via conversational chat"))
    elements.append(bullet("7. <b>PO Generation</b> -- AI creates purchase order data and generates PDF"))

    elements.append(Paragraph(
        "Human-in-the-loop: The pipeline only starts after a Manager clicks Approve. Finance must "
        "approve before the PO is generated. The AI provides recommendations; humans make final decisions.",
        style_body
    ))

    return elements


# ── Section 3: Deliverables & Roadmap ──────────────────────────────────
def build_section3():
    elements = []
    elements.append(Paragraph("3. Deliverables & CCE Implementation Roadmap", style_h1))

    elements.append(Paragraph("3.1 Development Timeline (10 Weeks)", style_h2))

    timeline_data = [
        [Paragraph("<b>Phase</b>", style_table_header), Paragraph("<b>Weeks</b>", style_table_header), Paragraph("<b>Deliverables</b>", style_table_header)],
        [Paragraph("Foundation", style_table_cell), Paragraph("1-2", style_table_cell), Paragraph("Supabase setup, auth, CRUD, UI framework, Zod schemas", style_table_cell)],
        [Paragraph("AI Agents", style_table_cell), Paragraph("3-4", style_table_cell), Paragraph("Qwen integration, policy check (RAG), vendor match, evaluation", style_table_cell)],
        [Paragraph("Pipeline", style_table_cell), Paragraph("5-6", style_table_cell), Paragraph("Orchestrator, RFQ email, PO PDF, approval workflow, AI intake", style_table_cell)],
        [Paragraph("Advanced", style_table_cell), Paragraph("7-8", style_table_cell), Paragraph("Negotiation portal, analytics, notifications, document management", style_table_cell)],
        [Paragraph("Polish", style_table_cell), Paragraph("9-10", style_table_cell), Paragraph("Unit tests, documentation, performance optimization, deployment", style_table_cell)],
    ]
    avail = PAGE_WIDTH - 2 * MARGIN
    t = Table(timeline_data, colWidths=[avail * 0.18, avail * 0.12, avail * 0.70], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t)
    elements.append(Spacer(1, 8))

    elements.append(Paragraph("3.2 Compute Requirements", style_h2))

    cost_data = [
        [Paragraph("<b>Resource</b>", style_table_header), Paragraph("<b>Usage</b>", style_table_header), Paragraph("<b>Cost</b>", style_table_header)],
        [Paragraph("Qwen API (qwen-plus)", style_table_cell), Paragraph("~1,000 tokens/call x 7 calls/workflow", style_table_cell), Paragraph("~$0.01/workflow", style_table_cell)],
        [Paragraph("Qwen API (qwen-max)", style_table_cell), Paragraph("Complex evaluation only", style_table_cell), Paragraph("~$0.005/call", style_table_cell)],
        [Paragraph("Supabase Free Tier", style_table_cell), Paragraph("500MB DB, 50K MAU, 1GB storage", style_table_cell), Paragraph("$0/month", style_table_cell)],
        [Paragraph("Vercel Free Tier", style_table_cell), Paragraph("100GB-hours, serverless functions", style_table_cell), Paragraph("$0/month", style_table_cell)],
        [Paragraph("Resend Free Tier", style_table_cell), Paragraph("100 emails/day", style_table_cell), Paragraph("$0/month", style_table_cell)],
    ]
    t2 = Table(cost_data, colWidths=[avail * 0.30, avail * 0.45, avail * 0.25], repeatRows=1)
    t2.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t2)
    elements.append(Paragraph(
        f"{bold('Estimated MVP cost')}: Less than $5/month for a small team (under 100 workflows/month).",
        style_body
    ))

    elements.append(Paragraph("3.3 Testing Strategy", style_h2))
    elements.append(bullet(f"{bold('Unit Tests')}: Vitest for Zod schema validation, utility functions, and agent input/output parsing (32 tests implemented)"))
    elements.append(bullet(f"{bold('Integration Tests')}: Manual verification of end-to-end workflows"))
    elements.append(bullet(f"{bold('AI Model Testing')}: Each agent tested with sample inputs; fallback handling ensures graceful degradation"))

    elements.append(Paragraph("3.4 CCE Deployment Configuration", style_h2))
    elements.append(bullet(f"{bold('Frontend + API')}: Vercel (Next.js deployment, automatic builds from Git)"))
    elements.append(bullet(f"{bold('Database')}: Supabase (PostgreSQL + pgvector, managed infrastructure)"))
    elements.append(bullet(f"{bold('Dependency Lockfile')}: pnpm-lock.yaml committed and version-controlled"))
    elements.append(bullet(f"{bold('Environment Variables')}: All API keys stored in Vercel Environment Variables"))
    elements.append(bullet(f"{bold('GitHub Repository')}: Public repository with MIT license"))

    return elements


# ── Section 4: Compliance & Risk ───────────────────────────────────────
def build_section4():
    elements = []
    elements.append(Paragraph("4. Compliance & Risk Mitigation", style_h1))

    elements.append(Paragraph("4.1 Data Protection Act [Chapter 12:07] Compliance", style_h2))
    elements.append(bullet(f"{bold('Consent')}: All users explicitly agree to data processing during signup via a clear consent mechanism."))
    elements.append(bullet(f"{bold('Data Minimization')}: The system collects only data necessary for procurement operations -- no unnecessary personal information."))
    elements.append(bullet(f"{bold('Access Controls')}: Row-Level Security (RLS) policies on every table ensure users can only access data relevant to their role."))
    elements.append(bullet(f"{bold('Right to Deletion')}: Users can request data removal. The system supports soft-delete with audit logging."))
    elements.append(bullet(f"{bold('Data Residency')}: All data stored in Supabase's managed PostgreSQL instances. No data transferred outside approved jurisdictions."))

    elements.append(Paragraph("4.2 Ethical AI Safeguards", style_h2))
    elements.append(bullet(f"{bold('Human-in-the-Loop')}: AI outputs are recommendations, not automated decisions. Critical steps require human approval."))
    elements.append(bullet(f"{bold('Transparent Reasoning')}: Every AI agent logs its reasoning. Policy Check returns specific clauses; Evaluation provides score breakdowns."))
    elements.append(bullet(f"{bold('Audit Trail')}: The approvals table records every decision -- who decided, when, reasoning, and whether AI recommendations were followed."))
    elements.append(bullet(f"{bold('Bias Monitoring')}: Vendor matching considers only category fit, reliability scores, and quote terms -- not nationality or relationships."))
    elements.append(bullet(f"{bold('Fallback Handling')}: If an AI model fails, the system degrades gracefully -- flagging for manual processing rather than blocking."))

    elements.append(Paragraph("4.3 Cybersecurity Measures", style_h2))
    elements.append(bullet(f"{bold('Supabase RLS')}: Every table has Row-Level Security policies preventing unauthorized access."))
    elements.append(bullet(f"{bold('Token-Based Vendor Portal')}: External vendors access via time-limited tokens, not user accounts."))
    elements.append(bullet(f"{bold('Environment Variables')}: All API keys stored server-side, never exposed to client code."))
    elements.append(bullet(f"{bold('HTTPS Enforcement')}: All communications encrypted via TLS."))

    elements.append(Paragraph("4.4 Material Risks", style_h2))

    risk_data = [
        [Paragraph("<b>Risk</b>", style_table_header), Paragraph("<b>Mitigation</b>", style_table_header)],
        [Paragraph("Qwen API rate limits or downtime", style_table_cell), Paragraph("Fallback to manual processing; retry logic with exponential backoff", style_table_cell)],
        [Paragraph("Poor quality policy documents for RAG", style_table_cell), Paragraph("Curated policy template library; manual compliance fallback", style_table_cell)],
        [Paragraph("Low vendor adoption of portal", style_table_cell), Paragraph("Email-based quote submission as alternative; simple UI requiring no account", style_table_cell)],
        [Paragraph("Data protection compliance gaps", style_table_cell), Paragraph("Regular audits; consent mechanisms; data minimization by design", style_table_cell)],
    ]
    avail = PAGE_WIDTH - 2 * MARGIN
    t = Table(risk_data, colWidths=[avail * 0.40, avail * 0.60], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t)

    return elements


# ── Section 5: Sustainability ──────────────────────────────────────────
def build_section5():
    elements = []
    elements.append(Paragraph("5. Sustainability & Future Adoption", style_h1))

    elements.append(Paragraph("5.1 Cost Projections", style_h2))

    sustain_data = [
        [Paragraph("<b>Service</b>", style_table_header), Paragraph("<b>Tier</b>", style_table_header), Paragraph("<b>Monthly Cost</b>", style_table_header), Paragraph("<b>Limits</b>", style_table_header)],
        [Paragraph("Supabase", style_table_cell), Paragraph("Free", style_table_cell), Paragraph("$0", style_table_cell), Paragraph("500MB DB, 50K MAU", style_table_cell)],
        [Paragraph("Vercel", style_table_cell), Paragraph("Free", style_table_cell), Paragraph("$0", style_table_cell), Paragraph("100GB-hours", style_table_cell)],
        [Paragraph("Qwen API", style_table_cell), Paragraph("Pay-as-you-go", style_table_cell), Paragraph("~$5", style_table_cell), Paragraph("~1,000 workflows", style_table_cell)],
        [Paragraph("Resend", style_table_cell), Paragraph("Free", style_table_cell), Paragraph("$0", style_table_cell), Paragraph("100 emails/day", style_table_cell)],
    ]
    avail = PAGE_WIDTH - 2 * MARGIN
    t = Table(sustain_data, colWidths=[avail * 0.22, avail * 0.20, avail * 0.20, avail * 0.38], repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), HexColor("#1a1a2e")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, HexColor("#f5f5f5")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    elements.append(t)
    elements.append(Paragraph(
        f"{bold('Total MVP cost')}: Less than $5/month. At scale (1,000+ workflows/month), "
        "estimated $50-200/month for mid-size organizations.",
        style_body
    ))

    elements.append(Paragraph("5.2 Business Model", style_h2))
    elements.append(Paragraph(
        f"{bold('Open Source Core (MIT License)')}: The core platform is released under MIT license, "
        "enabling community contributions, university adoption, and government deployment without vendor lock-in.",
        style_body
    ))
    elements.append(Paragraph("Revenue streams:", style_body))
    elements.append(bullet(f"{bold('Managed Hosting')}: Enterprise plans ($99-499/month) for hosted and maintained deployment"))
    elements.append(bullet(f"{bold('Marketplace')}: Procurement templates, policy documents, and integration connectors"))
    elements.append(bullet(f"{bold('Consulting')}: Custom deployment, ERP integration, and workflow customization"))
    elements.append(bullet(f"{bold('Training')}: Workshops for procurement teams on AI-assisted practices"))

    elements.append(Paragraph("5.3 Scaling Pathway", style_h2))
    elements.append(bullet(f"{bold('Phase 1 -- Zimbabwe Pilot (Months 1-6)')}: Deploy at 3-5 organizations (universities, SMEs, government). Gather feedback, refine AI agents, build case studies."))
    elements.append(bullet(f"{bold('Phase 2 -- SADC Expansion (Months 6-18)')}: Extend to South Africa, Zambia, Botswana. Add multi-currency support. Localize for regional procurement regulations."))
    elements.append(bullet(f"{bold('Phase 3 -- Pan-African Growth (Months 18-36)')}: Additional African languages, continental trade integration, government procurement modernization partnerships."))

    elements.append(Paragraph("5.4 Route to Continued Use", style_h2))
    elements.append(bullet(f"{bold('Free Tier')}: Small organizations (under 50 workflows/month) use ProcurePilot at no cost."))
    elements.append(bullet(f"{bold('Enterprise Value')}: Large organizations benefit from custom workflows, priority support, and ERP integration."))
    elements.append(bullet(f"{bold('Government Partnerships')}: Zimbabwe's procurement modernization initiatives create a natural adoption pathway."))
    elements.append(bullet(f"{bold('Community Ecosystem')}: Open source model creates a community contributing plugins, templates, and best practices."))

    elements.append(Spacer(1, 20))
    elements.append(Paragraph(
        "<i>ProcurePilot -- Making procurement transparent, efficient, and intelligent for Zimbabwe and beyond.</i>",
        ParagraphStyle("Footer", parent=style_body, alignment=TA_CENTER, textColor=HexColor("#666666"))
    ))

    return elements


# ── Build PDF ──────────────────────────────────────────────────────────
def main():
    import os
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

    doc = SimpleDocTemplate(
        OUTPUT_PATH,
        pagesize=A4,
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=MARGIN,
        bottomMargin=MARGIN,
    )

    elements = []
    elements.extend(build_cover())
    elements.extend(build_section1())
    elements.extend(build_section2())
    elements.extend(build_section3())
    elements.extend(build_section4())
    elements.extend(build_section5())

    doc.build(elements)
    print(f"PDF generated: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
