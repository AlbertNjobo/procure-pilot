# ProcurePilot — 3-Minute Demo Video Script

## Video Structure (3:00 total)

### Opening (0:00 - 0:15)
**Screen**: Dashboard with stats
**Voiceover**: "ProcurePilot is an AI-powered procurement platform that automates the full purchase-to-order lifecycle. Let me show you how it works."

### Scene 1: AI-Powered Intake (0:15 - 0:45)
**Screen**: `/new-request` page — AI Chat tab
**Actions**:
1. Type: "I need 5 Dell laptops for the engineering team, budget $8,000, needed by end of month"
2. AI responds: collects department, specifications, deadline, justification
3. AI drafts a structured requisition with line items
4. User reviews and submits

**Voiceover**: "Instead of filling out forms, users describe what they need in natural language. The AI collects all required information and drafts a structured requisition."

### Scene 2: Manager Approval (0:45 - 1:00)
**Screen**: `/approvals` page
**Actions**:
1. Switch to Manager role (sidebar role switcher)
2. See pending request in queue
3. Click to review details
4. Click "Approve" button

**Voiceover**: "Managers review and approve requests. This triggers the AI agent pipeline."

### Scene 3: AI Agent Pipeline (1:00 - 1:45)
**Screen**: `/approvals` page with pipeline progress
**Actions**:
1. Pipeline starts automatically after approval
2. Show each step completing:
   - ✅ Policy Check (AI checks against procurement policies)
   - ✅ Vendor Match (AI selects top 3 vendors)
   - ✅ RFQ Sent (emails sent to vendors)
   - ✅ Quotes Received (AI simulates vendor quotes)
   - ✅ Evaluation Complete (AI scores and recommends)
3. Show the bid comparison matrix with scores

**Voiceover**: "The AI pipeline runs 7 specialized agents: policy compliance checking using RAG, vendor matching, RFQ generation, quote evaluation, and more. Each step is transparent and auditable."

### Scene 4: Finance Review & PO (1:45 - 2:15)
**Screen**: `/approvals` page — Finance view
**Actions**:
1. Switch to Finance role
2. See evaluated request with recommendation
3. Review bid matrix (side-by-side vendor comparison)
4. Approve → PO generated automatically
5. View/download PO PDF

**Voiceover**: "Finance reviews the AI recommendation, approves the vendor, and a purchase order is automatically generated as a professional PDF."

### Scene 5: Vendor Negotiation (2:15 - 2:45)
**Screen**: `/negotiate` page
**Actions**:
1. Show negotiation timeline (5 stages)
2. Chat with AI agent "Robert Brown"
3. Vendor responds with counter-offer
4. AI negotiates pricing
5. Show discount form

**Voiceover**: "For high-value purchases, our AI negotiation agent engages vendors directly, negotiating pricing and terms while knowing when to accept the best offer."

### Closing (2:45 - 3:00)
**Screen**: Dashboard with updated stats
**Voiceover**: "ProcurePilot replaces weeks of email chains and spreadsheets with minutes of AI-powered automation. Built with Qwen models on Alibaba Cloud, it's ready for pilot deployment."

## Recording Tips

1. **Use demo data**: Run `pnpm seed` to populate with sample requests
2. **Speed up pipeline**: The AI pipeline takes ~30 seconds per step — consider speeding up in editing
3. **Show real AI**: Let the AI responses appear naturally to show it's real, not scripted
4. **Highlight key moments**: Pause briefly on the bid matrix and PO generation
5. **Clean browser**: Use a clean Chrome profile with no extensions visible
6. **Resolution**: Record at 1920x1080, export at 1080p

## Key Moments to Emphasize

- **AI Chat intake**: Shows natural language understanding
- **Pipeline automation**: 7 agents working together
- **Bid matrix**: Visual comparison with AI scoring
- **PDF generation**: Professional output
- **Negotiation**: AI agent with personality ("Robert Brown")
- **Role switching**: Different views for different users
