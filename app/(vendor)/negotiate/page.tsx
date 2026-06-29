"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Send, Loader2, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NegotiationTimeline } from "@/components/negotiation-timeline"
import { DiscountForm } from "@/components/discount-form"

export default function NegotiatePageWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Loader2 className="size-6 animate-spin" /></div>}>
      <NegotiatePage />
    </Suspense>
  )
}

function NegotiatePage() {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [messages, setMessages] = useState<Array<{ sender: string; message: string; timestamp: string }>>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(true)
  const [negotiation, setNegotiation] = useState<any>(null)
  const [showDiscountForm, setShowDiscountForm] = useState(false)
  const [bidHistory, setBidHistory] = useState<Array<{ amount: number; date: string }>>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!token) { setLoading(false); return }
    fetch(`/api/vendor-negotiate?token=${token}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setLoading(false); return }
        setNegotiation(data)
        setMessages(data.messages || [])
        setBidHistory(data.bid_history || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [token])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  async function sendMessage(text: string) {
    if (!text.trim() || !negotiation) return
    const userMsg = { sender: "vendor", message: text, timestamp: new Date().toISOString() }
    setMessages((prev) => [...prev, userMsg])
    setInput("")

    try {
      const res = await fetch("/api/vendor-negotiate/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ negotiation_id: negotiation.id, message: text, token }),
      })
      const data = await res.json()
      if (data.reply) {
        setMessages((prev) => [...prev, { sender: "agent", message: data.reply, timestamp: new Date().toISOString() }])
      }
      if (data.new_bid) {
        setBidHistory((prev) => [...prev, { amount: data.new_bid, date: new Date().toISOString() }])
      }
    } catch {}
  }

  async function handleDiscountSubmit(data: { type: string; value: number; reason?: string }) {
    setShowDiscountForm(false)
    const msg = data.type === "discount"
      ? `I offer a ${data.value}% discount.`
      : `I cannot provide a further discount. Reason: ${data.reason}`
    await sendMessage(msg)
  }

  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="size-6 animate-spin" /></div>
  if (!negotiation) return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Invalid or expired link</div>

  const currentBid = bidHistory.length > 0 ? bidHistory[bidHistory.length - 1].amount : negotiation.current_bid

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="bg-sidebar text-sidebar-foreground px-6 py-4">
        <div className="flex items-center gap-2">
          <Compass className="size-5" />
          <span className="font-semibold">ProcurePilot</span>
          <Badge variant="secondary" className="ml-2">Negotiation Agent</Badge>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left sidebar - Timeline */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4 space-y-4">
              <p className="text-xs font-medium text-muted-foreground">Negotiation Progress</p>
              <NegotiationTimeline status={negotiation.status} />
              <div className="border-t pt-3 space-y-2 text-sm">
                <p className="text-xs font-medium text-muted-foreground">Bid Details</p>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Bid</span>
                  <span className="font-medium">${currentBid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Initial Bid</span>
                  <span>${negotiation.initial_bid.toLocaleString()}</span>
                </div>
                {bidHistory.length > 1 && (
                  <div className="border-t pt-2 mt-2">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Previous Bids</p>
                    {bidHistory.slice(0, -1).reverse().map((bid, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span>${bid.amount.toLocaleString()}</span>
                        <span className="text-muted-foreground">{new Date(bid.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center - Chat */}
        <div className="lg:col-span-2 flex flex-col h-[70vh]">
          <Card className="flex-1 flex flex-col">
            <CardContent className="flex-1 flex flex-col p-0">
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === "vendor" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.sender === "vendor"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}>
                      <p className="text-xs opacity-70 mb-1">{msg.sender === "vendor" ? "You" : "Robert Brown"}</p>
                      <p className="whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t p-4 space-y-3">
                {showDiscountForm ? (
                  <DiscountForm
                    currentBid={currentBid}
                    onSubmit={handleDiscountSubmit}
                    onBack={() => setShowDiscountForm(false)}
                  />
                ) : (
                  <>
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => setShowDiscountForm(true)}>
                        Offer a Discount
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={() => sendMessage("I maintain my current pricing.")}>
                        Maintain Current Pricing
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                        placeholder="Type a message..."
                      />
                      <Button onClick={() => sendMessage(input)} disabled={!input.trim()}>
                        <Send className="size-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right sidebar - Bid Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4 space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Quoted Total Price</p>
                <p className="text-lg font-semibold">${currentBid.toLocaleString()}</p>
              </div>
              <div className="border-t pt-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">Item Details</p>
                <p className="text-sm">{negotiation.vendor_name}</p>
                <p className="text-xs text-muted-foreground">Request: {negotiation.request_id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
