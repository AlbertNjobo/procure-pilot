"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { Send, Sparkles, Bot, User, CheckCircle2, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type Draft = {
  line_items?: Array<{ description: string; quantity: number; unit_price: number; notes?: string }>
  item?: string
  quantity?: number | string
  specifications: string
  department: string
  deadline: string
  justification: string
}

function getText(message: UIMessage): string {
  return (
    message.parts
      ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join("") || ""
  )
}

function extractDraft(text: string): Draft | null {
  const match = text.match(/```requisition\s*([\s\S]*?)```/)
  if (!match) return null
  try {
    return JSON.parse(match[1].trim()) as Draft
  } catch {
    return null
  }
}

function stripDraft(text: string): string {
  return text.replace(/```requisition\s*[\s\S]*?```/g, "").trim()
}

const SUGGESTIONS = [
  { text: "I need 12 monitors for new engineering hires", icon: "🖥️" },
  { text: "We need ergonomic chairs for the operations team", icon: "🪑" },
  { text: "Requesting Adobe Creative Cloud licenses for marketing", icon: "🎨" },
  { text: "Need standing desk converters for the sales floor", icon: "🪵" },
  { text: "We require conference room video bars for hybrid meetings", icon: "📹" },
  { text: "Need industrial label printers for the warehouse", icon: "🏷️" },
]

export function AiChat() {
  const [input, setInput] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/intake-chat" }),
  })

  const busy = status === "submitted" || status === "streaming"

  const draft = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") {
        const d = extractDraft(getText(messages[i]))
        if (d) return d
      }
    }
    return null
  }, [messages])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages])

  async function submitDraft(draft: Draft) {
    const lineItems = draft.line_items || []
    const firstItem = lineItems[0]
    const totalQuantity = lineItems.reduce((sum, item) => sum + item.quantity, 0)

    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: firstItem?.description || draft.item || "",
        quantity: totalQuantity || Number(draft.quantity || 0),
        specifications: draft.specifications,
        department: draft.department,
        deadline: draft.deadline,
        justification: draft.justification,
        line_items: lineItems,
      }),
    })
    if (res.ok) {
      const request = await res.json()
      toast.success("Requisition submitted", {
        description: `${request.id} — ${lineItems.length} item(s) — waiting for manager approval.`,
      })
      setSubmitted(true)
    }
  }

  function submit(text: string) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value })
    setInput("")
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              Chat with ProcurePilot
            </CardTitle>
            <CardDescription>
              Describe what you need. I&apos;ll ask follow-ups and draft your requisition.
            </CardDescription>
          </div>
          {messages.length > 0 && !submitted && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.reload()}
              className="text-xs text-muted-foreground"
            >
              New chat
            </Button>
          )}
        </CardHeader>
        <CardContent className="flex h-[26rem] flex-col">
          <div
            ref={scrollRef}
            className="flex-1 space-y-4 overflow-y-auto pr-1"
          >
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Bot className="size-6" />
                </div>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Hi! I&apos;m ProcurePilot. What do you need to purchase?
                </p>
                <div className="flex flex-wrap justify-center gap-2 max-w-md">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s.text}
                      type="button"
                      onClick={() => submit(s.text)}
                      className="flex items-center gap-1.5 rounded-lg border bg-card px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary hover:bg-primary/5"
                    >
                      <span>{s.icon}</span>
                      <span>{s.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => {
                const text =
                  m.role === "assistant"
                    ? stripDraft(getText(m))
                    : getText(m)
                if (!text) return null
                const isUser = m.role === "user"
                const isLast = m.id === messages[messages.length - 1]?.id
                const showQuickReplies = !isUser && isLast && !busy && !submitted && messages.length > 1

                return (
                  <div key={m.id} className="space-y-2">
                    <div
                      className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-accent-foreground"
                        }`}
                      >
                        {isUser ? (
                          <User className="size-4" />
                        ) : (
                          <Bot className="size-4" />
                        )}
                      </div>
                      <div
                        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {text}
                      </div>
                    </div>
                    {showQuickReplies && (
                      <div className="flex flex-wrap gap-2 ml-11">
                        {["Yes, that's correct", "Actually, let me change that", "I need more items"].map((reply) => (
                          <button
                            key={reply}
                            type="button"
                            onClick={() => submit(reply)}
                            className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })
            )}
            {busy ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                ProcurePilot is thinking...
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              submit(input)
            }}
            className="mt-4 flex items-center gap-2 border-t pt-4"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. I need 10 laptops for the new hires..."
              disabled={busy}
            />
            <Button type="submit" size="icon" disabled={busy || !input.trim()}>
              <Send className="size-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              Drafted Requisition
              {draft ? (
                <Badge className="border-0 bg-emerald-100 text-emerald-800">
                  Ready
                </Badge>
              ) : (
                <Badge variant="secondary">In progress</Badge>
              )}
            </CardTitle>
            <CardDescription>
              {draft
                ? "Review the details captured by the agent."
                : "The agent fills this in as you chat."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {draft ? (
              <>
                <dl className="space-y-3 text-sm">
                  {draft.line_items && draft.line_items.length > 0 ? (
                    <>
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Line Items ({draft.line_items.length})
                      </dt>
                      {draft.line_items.map((item, i) => (
                        <dd key={i} className="rounded-md bg-muted/50 p-2 text-xs">
                          <p className="font-medium">{item.description}</p>
                          <p className="text-muted-foreground">
                            Qty: {item.quantity}
                            {item.unit_price > 0 && (
                              <> × ${item.unit_price.toLocaleString()} = ${(item.quantity * item.unit_price).toLocaleString()}</>
                            )}
                            {item.notes && <> — {item.notes}</>}
                          </p>
                        </dd>
                      ))}
                    </>
                  ) : (
                    <>
                      <Field label="Item" value={String(draft.item || "")} />
                      <Field label="Quantity" value={String(draft.quantity || "")} />
                    </>
                  )}
                  <Field label="Specifications" value={draft.specifications} />
                  <Field label="Department" value={draft.department} />
                  <Field label="Needed By" value={draft.deadline} />
                  <Field label="Justification" value={draft.justification} />
                </dl>
                <Button
                  className="w-full"
                  disabled={submitted}
                  onClick={() => submitDraft(draft)}
                >
                  {submitted ? (
                    <>
                      <CheckCircle2 className="size-4" />
                      Submitted
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      Submit for Approval
                    </>
                  )}
                </Button>
              </>
            ) : (
              <p className="rounded-lg border border-dashed bg-muted/40 px-4 py-8 text-center text-sm text-muted-foreground">
                No draft yet. Keep chatting and the agent will assemble your
                requisition here.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="text-pretty text-foreground">{value}</dd>
    </div>
  )
}
