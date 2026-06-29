import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM_EMAIL = "ProcurePilot <onboarding@resend.dev>"

interface SendRFQParams {
  to: string
  vendorName: string
  requestId: string
  itemName: string
  quantity: number
  token: string
  deadline: string
}

interface SendFinanceReviewParams {
  to: string
  requestId: string
  itemName: string
  recommendedVendor: string
  score: number
  reasoning: string
  allQuotes: Array<{
    vendor_name: string
    score: number
    unit_price: number
    delivery_days?: number
    warranty?: string
    recommended: boolean
  }>
}

export async function sendRFQEmail(params: SendRFQParams) {
  const portalUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/vendor-portal?token=${params.token}`

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `[Action Required] Quote Request for ${params.itemName} — ${params.requestId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
      <body style="margin: 0; padding: 0; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 32px 24px;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 600;">📋 Request for Quote</h1>
            <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">ProcurePilot AI Procurement</p>
          </div>

          <!-- Body -->
          <div style="padding: 32px 24px;">
            <p style="margin: 0 0 16px; font-size: 16px; color: #1e293b;">Hello <strong>${params.vendorName}</strong>,</p>
            <p style="margin: 0 0 24px; color: #475569; line-height: 1.6;">
              You have been selected to submit a quote for the following purchase request.
              Please review the details below and submit your response through our secure portal.
            </p>

            <!-- Details Card -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #64748b; width: 140px;">Request ID</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #1e293b;">${params.requestId}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Item</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #1e293b;">${params.itemName}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Quantity</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #1e293b;">${params.quantity} units</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #64748b;">Response Deadline</td>
                  <td style="padding: 8px 0; font-weight: 600; color: #dc2626;">${params.deadline}</td>
                </tr>
              </table>
            </div>

            <!-- What to Include -->
            <div style="margin-bottom: 24px;">
              <h3 style="margin: 0 0 12px; font-size: 14px; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;">Please include in your quote:</h3>
              <ul style="margin: 0; padding-left: 20px; color: #475569; line-height: 1.8;">
                <li>Unit price (USD)</li>
                <li>Delivery timeline (business days)</li>
                <li>Warranty terms</li>
                <li>Any applicable bulk discounts</li>
                <li>Supporting documents (invoices, certifications)</li>
              </ul>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin: 32px 0;">
              <a href="${portalUrl}" style="display: inline-block; background: #4f46e5; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Submit Your Quote →
              </a>
            </div>

            <!-- Security Note -->
            <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 13px; color: #92400e;">
                🔒 <strong>Secure Link:</strong> This portal link is unique to your vendor account and expires in 7 days. Do not share it with others.
              </p>
            </div>

            <!-- Contact -->
            <p style="margin: 0; color: #64748b; font-size: 13px; line-height: 1.6;">
              Questions? Reply to this email or contact our procurement team at <a href="mailto:procurement@company.com" style="color: #4f46e5;">procurement@company.com</a>.
            </p>
          </div>

          <!-- Footer -->
          <div style="background: #f8fafc; padding: 16px 24px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px; text-align: center;">
              Generated by ProcurePilot AI Procurement System
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  })

  if (error) throw error
  return data
}

export async function sendFinanceReviewEmail(params: SendFinanceReviewParams) {
  const quoteRows = params.allQuotes
    .map(
      (q) => `
      <tr style="${q.recommended ? "background: #f0fdf4;" : ""}">
        <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: ${q.recommended ? "600" : "400"};">
          ${q.vendor_name} ${q.recommended ? '<span style="background: #22c55e; color: white; font-size: 10px; padding: 2px 6px; border-radius: 4px; margin-left: 8px;">RECOMMENDED</span>' : ""}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center; font-weight: ${q.recommended ? "600" : "400"};">
          ${q.score}/100
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: ${q.recommended ? "600" : "400"};">
          $${q.unit_price.toLocaleString()}
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">
          ${q.delivery_days || "—"} days
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center;">
          ${q.warranty || "—"}
        </td>
      </tr>`
    )
    .join("")

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  const { data, error } = await resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `[Action Required] Quote Evaluation Ready — ${params.requestId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
      <body style="margin: 0; padding: 0; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 32px 24px;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 600;">✅ Quote Evaluation Complete</h1>
            <p style="margin: 8px 0 0; opacity: 0.9; font-size: 14px;">${params.requestId} — ${params.itemName}</p>
          </div>

          <!-- Body -->
          <div style="padding: 32px 24px;">
            <p style="margin: 0 0 16px; font-size: 16px; color: #1e293b;">Hello Finance Team,</p>
            <p style="margin: 0 0 24px; color: #475569; line-height: 1.6;">
              The AI agent has evaluated vendor quotes for <strong>${params.itemName}</strong>.
              Below is the comparison and recommendation for your review.
            </p>

            <!-- Comparison Table -->
            <h3 style="margin: 0 0 12px; font-size: 14px; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;">Vendor Comparison</h3>
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 24px;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: #f8fafc;">
                    <th style="padding: 12px; text-align: left; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Vendor</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Score</th>
                    <th style="padding: 12px; text-align: right; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Unit Price</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Delivery</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0;">Warranty</th>
                  </tr>
                </thead>
                <tbody>${quoteRows}</tbody>
              </table>
            </div>

            <!-- Recommendation -->
            <h3 style="margin: 0 0 12px; font-size: 14px; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;">Agent Recommendation</h3>
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
              <div style="display: flex; align-items: center; margin-bottom: 12px;">
                <span style="background: #22c55e; color: white; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 4px; margin-right: 12px;">TOP PICK</span>
                <strong style="font-size: 16px; color: #166534;">${params.recommendedVendor}</strong>
                <span style="margin-left: auto; color: #166534; font-weight: 600;">${params.score}/100</span>
              </div>
              <p style="margin: 0; color: #166534; line-height: 1.6; font-size: 14px;">${params.reasoning}</p>
            </div>

            <!-- CTA -->
            <div style="text-align: center; margin: 32px 0;">
              <a href="${appUrl}/approvals" style="display: inline-block; background: #4f46e5; color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
                Review in Dashboard →
              </a>
            </div>

            <!-- Note -->
            <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 13px; color: #92400e;">
                ⏰ <strong>Decision Required:</strong> Please review and approve the recommended vendor within 2 business days to meet the procurement timeline.
              </p>
            </div>
          </div>

          <!-- Footer -->
          <div style="background: #f8fafc; padding: 16px 24px; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px; text-align: center;">
              Generated by ProcurePilot AI Procurement System
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  })

  if (error) throw error
  return data
}
