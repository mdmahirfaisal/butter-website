"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import {
  Users,
  MousePointerClick,
  Eye,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Lock,
  LogOut,
  X,
  Maximize2,
  MessageSquare,
  Send,
  Bot,
  BarChart3,
  Check,
  Timer,
  ArrowRight,
  Repeat,
  Clock,
} from "lucide-react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const PASSCODE = "7541"

function PasscodeGate({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState(false)
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (code === PASSCODE) { onUnlock() } else { setError(true); setCode(""); setTimeout(() => setError(false), 1500) }
  }
  return (
    <div className="flex h-screen flex-col bg-primary px-5">
      <div className="flex items-center justify-between px-1 py-5">
        <Link href="/" className="text-xl font-bold text-primary-foreground">butter</Link>
        <div className="flex items-center gap-2">
          <Link href="/dropdown" className="rounded-full border border-primary-foreground/20 px-3.5 py-1 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/10">Dropdown</Link>
          <Link href="/demo" className="rounded-full border border-primary-foreground/20 px-3.5 py-1 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/10">Demo</Link>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center pb-20">
        <div className="w-full max-w-xs">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-foreground/10">
            <Lock className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-center text-xl font-bold text-primary-foreground">Butter Dashboard</h1>
          <p className="mt-1.5 text-center text-sm text-primary-foreground/60">Enter passcode to continue</p>
          <form onSubmit={handleSubmit} className="mt-6">
            <input type="password" inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="----" className={`w-full rounded-xl border-2 bg-primary-foreground/5 px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-primary-foreground placeholder:text-primary-foreground/20 focus:outline-none ${error ? "animate-shake border-destructive" : "border-primary-foreground/20 focus:border-primary-foreground/50"}`} autoFocus />
            <button type="submit" className="mt-4 w-full rounded-xl bg-card py-3 text-sm font-bold text-card-foreground transition-opacity hover:opacity-90">Unlock</button>
          </form>
        </div>
      </div>
    </div>
  )
}

const mauDataAll = [
  { month: "Mar '25", users: 8 }, { month: "Apr", users: 18 }, { month: "May", users: 32 }, { month: "Jun", users: 45 },
  { month: "Jul", users: 60 }, { month: "Aug", users: 85 }, { month: "Sep", users: 120 }, { month: "Oct", users: 340 },
  { month: "Nov", users: 890 }, { month: "Dec", users: 1420 }, { month: "Jan '26", users: 2870 }, { month: "Feb", users: 4210 },
]
const mauData6m = mauDataAll.slice(-6)
const mauData3m = mauDataAll.slice(-3)

const engagementDataAll = [
  { month: "Mar '25", pageViews: 20, clicks: 5 }, { month: "Apr", pageViews: 60, clicks: 18 }, { month: "May", pageViews: 110, clicks: 40 },
  { month: "Jun", pageViews: 180, clicks: 72 }, { month: "Jul", pageViews: 260, clicks: 110 }, { month: "Aug", pageViews: 320, clicks: 140 },
  { month: "Sep", pageViews: 450, clicks: 180 }, { month: "Oct", pageViews: 1200, clicks: 540 }, { month: "Nov", pageViews: 3100, clicks: 1550 },
  { month: "Dec", pageViews: 5800, clicks: 2900 }, { month: "Jan '26", pageViews: 11200, clicks: 5600 }, { month: "Feb", pageViews: 16800, clicks: 8820 },
]
const engagementData6m = engagementDataAll.slice(-6)
const engagementData3m = engagementDataAll.slice(-3)

const confidenceTiers = [
  { label: "High Confidence", range: "\u2265 80%", pct: 52, color: "hsl(var(--primary))", count: 4582, description: "All key measurements provided with strong brand data coverage." },
  { label: "Medium Confidence", range: "60\u201379%", pct: 33, color: "hsl(48, 90%, 55%)", count: 2911, description: "Some measurements missing or relying on height/weight fallback." },
  { label: "Low Confidence", range: "< 60%", pct: 15, color: "hsl(var(--muted-foreground))", count: 1322, description: "Most measurements marked \u2018No Clue\u2019 or brand not well covered yet." },
]

type TimeRange = "3m" | "6m" | "all"

function StatCard({ label, value, subtitle, chartType }: { label: string; value: string; subtitle?: string; chartType?: "growth" | "engagement" }) {
  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<TimeRange>("6m")
  const growthData = range === "all" ? mauDataAll : range === "3m" ? mauData3m : mauData6m
  const engData = range === "all" ? engagementDataAll : range === "3m" ? engagementData3m : engagementData6m
  return (
    <>
      <button onClick={() => chartType && setOpen(true)} className={`rounded-xl border border-border bg-card p-3.5 text-left transition-all ${chartType ? "cursor-pointer hover:border-primary/40 hover:shadow-sm" : "cursor-default"}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          {chartType && <div className="flex h-5 w-5 items-center justify-center rounded-full border border-border"><Maximize2 className="h-2.5 w-2.5 text-muted-foreground" /></div>}
        </div>
        <p className="mt-1 text-2xl font-bold text-card-foreground">{value}</p>
        {subtitle && <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">{subtitle}</p>}
      </button>
      {open && chartType && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-bold text-card-foreground">{label}</p><p className="text-3xl font-bold text-card-foreground">{value}</p></div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5 rounded-lg border border-border p-0.5">
                  {(["3m", "6m", "all"] as TimeRange[]).map((r) => (
                    <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition-colors ${range === r ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-card-foreground"}`}>{r === "all" ? "All" : r.toUpperCase()}</button>
                  ))}
                </div>
                <button onClick={() => setOpen(false)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-secondary"><X className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "growth" ? (
                  <BarChart data={growthData} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }} />
                    <Bar dataKey="users" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="MAU" />
                  </BarChart>
                ) : (
                  <LineChart data={engData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "11px" }} formatter={(value: number, name: string) => [value.toLocaleString(), name === "pageViews" ? "Page Views" : "Butter Clicks"]} />
                    <Line type="monotone" dataKey="pageViews" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} name="pageViews" />
                    <Line type="monotone" dataKey="clicks" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="clicks" />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </>
  )
}

const mockResponses: Record<string, string> = {
  "default": "I can help you understand your Butter data. Try asking about top brands, user growth, confidence scores, or engagement metrics.",
  "top brand": "Nike is your top brand with 3,240 views and 1,780 clicks (54.9% click rate). Zara is second at 51.9%.",
  "confidence": "Your average confidence score is 82%. 52% high (80%+), 33% medium (60-79%), 15% low (<60%).",
  "growth": "You're growing fast -- 4,210 MAU this month, up 46.7%. Total installs hit 11,020. WAU is 2,640.",
  "engagement": "8,820 total Butter clicks this month, up 57.5%. Clicks per active user is 2.1, repeat usage 34.2%.",
  "user": "Power users: Priya K. (95% confidence, 22 clicks), Carlos G. (88%, 17 clicks), Sarah M. (91%, 14 clicks).",
  "problem": "2 users have critically low confidence (<50%): Mike T. and Ryan K. Both missing most body measurements.",
}

function getAiResponse(input: string): string {
  const lower = input.toLowerCase()
  if (lower.includes("brand") || lower.includes("nike") || lower.includes("zara")) return mockResponses["top brand"]
  if (lower.includes("confidence") || lower.includes("score")) return mockResponses["confidence"]
  if (lower.includes("growth") || lower.includes("install") || lower.includes("mau")) return mockResponses["growth"]
  if (lower.includes("engagement") || lower.includes("click") || lower.includes("usage")) return mockResponses["engagement"]
  if (lower.includes("user") || lower.includes("power") || lower.includes("who")) return mockResponses["user"]
  if (lower.includes("problem") || lower.includes("issue") || lower.includes("low") || lower.includes("attention")) return mockResponses["problem"]
  return mockResponses["default"]
}

interface ChatMessage { role: "user" | "assistant"; content: string }

function ButtaChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: "assistant", content: "Hey, I'm Butta -- your AI data assistant. Ask me anything about your Butter dashboard metrics, users, or brands." }])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages, isTyping])
  function handleSend() {
    if (!input.trim()) return
    const userMsg = input.trim()
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMsg }])
    setIsTyping(true)
    setTimeout(() => { setMessages((prev) => [...prev, { role: "assistant", content: getAiResponse(userMsg) }]); setIsTyping(false) }, 800 + Math.random() * 600)
  }
  const suggestions = ["Top performing brands?", "How is user growth?", "Any users with problems?", "Engagement this month?"]
  return (
    <div className="flex h-[500px] flex-col rounded-xl border border-border bg-card">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary"><Bot className="h-3.5 w-3.5 text-primary-foreground" /></div>
        <div><p className="text-sm font-bold text-card-foreground">Butta</p><p className="text-[10px] text-muted-foreground">AI Data Assistant</p></div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-xl px-3 py-2 text-sm leading-relaxed ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-card-foreground"}`}>{msg.content}</div>
          </div>
        ))}
        {isTyping && <div className="flex justify-start"><div className="rounded-xl bg-secondary px-3 py-2"><div className="flex items-center gap-1"><div className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "0ms" }} /><div className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "150ms" }} /><div className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: "300ms" }} /></div></div></div>}
        <div ref={endRef} />
      </div>
      {messages.length <= 2 && (
        <div className="flex flex-wrap gap-1.5 border-t border-border px-4 py-2">
          {suggestions.map((s) => (<button key={s} onClick={() => setInput(s)} className="rounded-full border border-border px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-card-foreground">{s}</button>))}
        </div>
      )}
      <div className="border-t border-border px-3 py-2.5">
        <form onSubmit={(e) => { e.preventDefault(); handleSend() }} className="flex items-center gap-2">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Butta about your data..." className="flex-1 bg-transparent text-sm text-card-foreground placeholder:text-muted-foreground/50 focus:outline-none" />
          <button type="submit" disabled={!input.trim()} className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity disabled:opacity-30"><Send className="h-3 w-3" /></button>
        </form>
      </div>
    </div>
  )
}

function DashboardContent({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<"dashboard" | "butta">("dashboard")
  return (
    <div className="min-h-screen bg-secondary">
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-lg font-bold text-card-foreground">butter</Link>
            <div className="ml-3 flex items-center gap-0.5 rounded-lg border border-border p-0.5">
              <button onClick={() => setActiveTab("dashboard")} className={`rounded-md px-3 py-1 text-xs font-bold transition-colors ${activeTab === "dashboard" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-card-foreground"}`}>Dashboard</button>
              <button onClick={() => setActiveTab("butta")} className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition-colors ${activeTab === "butta" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-card-foreground"}`}><MessageSquare className="h-3 w-3" />Butta</button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 sm:flex">
              <span className="text-[10px] font-medium text-muted-foreground">Last Updated</span>
              <span className="text-xs font-semibold text-card-foreground">Feb 13, 2026</span>
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <button onClick={onLogout} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive hover:text-destructive">
              <LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {activeTab === "butta" && (<main className="mx-auto max-w-3xl px-5 py-6 sm:px-6"><ButtaChat /></main>)}

      {activeTab === "dashboard" && (
      <main className="mx-auto max-w-7xl px-5 py-6 sm:px-6">
        {/* North Star */}
        <div className="mb-6 rounded-2xl bg-primary/5 border border-primary/10 px-5 py-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">North Star Metric</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{"Butter Click Rate \u2014 % of product page views where users click Butter"}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-card-foreground">52.5%</span>
              <span className="flex items-center gap-0.5 text-xs font-medium text-emerald-600"><ArrowUpRight className="h-3 w-3" /> 2.8%</span>
            </div>
          </div>
          <div className="mt-3 h-1 w-full rounded-full bg-border"><div className="h-full rounded-full bg-primary" style={{ width: "52.5%" }} /></div>
        </div>

        {/* Growth */}
        <div className="mb-1 flex items-center gap-2"><Users className="h-3.5 w-3.5 text-muted-foreground" /><span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Growth</span></div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <StatCard label="Total Installs" value="11,020" chartType="growth" />
          <StatCard label="MAU" value="4,210" chartType="growth" />
          <StatCard label="WAU" value="2,640" chartType="growth" />
        </div>

        {/* Engagement */}
        <div className="mt-5 mb-1 flex items-center gap-2"><MousePointerClick className="h-3.5 w-3.5 text-muted-foreground" /><span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Engagement</span></div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <StatCard label="Total Butter Clicks" value="8,820" chartType="engagement" />
          <StatCard label="Clicks / Active User" value="2.1" />
          <StatCard label="Repeat Usage Rate" value="34.2%" subtitle="% of users who use Butter 3+ times" />
        </div>

        {/* Size Confidence */}
        <div className="mt-6">
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-sm font-bold text-card-foreground">Size Confidence</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">How confident Butter is in each recommendation</p>
            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-4">
              <div className="rounded-lg bg-primary/5 p-3 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Average Confidence</p>
                <p className="mt-0.5 text-3xl font-bold text-primary">82%</p>
                <p className="text-[10px] text-muted-foreground">across all recommendations</p>
              </div>
              {confidenceTiers.map((tier) => (
                <div key={tier.label} className="flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><div className="h-2.5 w-2.5 rounded-full" style={{ background: tier.color }} /><span className="text-xs font-semibold text-card-foreground">{tier.label}</span><span className="text-[10px] text-muted-foreground">({tier.range})</span></div>
                    <div className="flex items-center gap-2"><span className="font-mono text-sm font-bold text-card-foreground">{tier.pct}%</span><span className="text-[10px] text-muted-foreground">({tier.count.toLocaleString()})</span></div>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-border"><div className="h-full rounded-full transition-all" style={{ width: `${tier.pct}%`, background: tier.color }} /></div>
                  <p className="mt-1 text-[10px] leading-snug text-muted-foreground">{tier.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* B2B Analytics */}
        <div className="mt-8 mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-muted-foreground" /><span className="text-sm font-bold text-card-foreground">B2B Product-Page Analytics</span></div>

        {/* User Behavior */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><Timer className="h-3.5 w-3.5 text-blue-600" /><h3 className="text-xs font-bold text-card-foreground">User Behavior on Product Page</h3></div>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Avg Product Page Time", value: "4m 12s", sub: "Aggregate across all users" },
              { label: "Avg Time: Rec to Action", value: "14.2s", sub: "From recommendation to action" },
              { label: "Decision Speed Multiplier", value: "3.9x", sub: "Faster with Butter vs without" },
            ].map((c) => (
              <div key={c.label} className="rounded-xl border border-border bg-card p-3">
                <span className="text-[10px] font-medium text-muted-foreground">{c.label}</span>
                <p className="mt-1 text-xl font-bold text-card-foreground">{c.value}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Extension Interaction */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><MousePointerClick className="h-3.5 w-3.5 text-emerald-600" /><h3 className="text-xs font-bold text-card-foreground">Extension Interaction</h3></div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              { icon: <MousePointerClick className="h-3.5 w-3.5 text-emerald-600" />, bg: "bg-emerald-50", label: "Butter Click Rate", value: "52.4%", sub: "Of product page visitors clicked Butter" },
              { icon: <Check className="h-3.5 w-3.5 text-blue-600" />, bg: "bg-blue-50", label: "Rec Follow Rate", value: "78.1%", sub: "Selected the exact size Butter recommended" },
              { icon: <Eye className="h-3.5 w-3.5 text-amber-600" />, bg: "bg-amber-50", label: "Avg Match Score", value: "81.6%", sub: "Average confidence/match score shown" },
            ].map((c) => (
              <div key={c.label} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2"><div className={`flex h-7 w-7 items-center justify-center rounded-lg ${c.bg}`}>{c.icon}</div><span className="text-[10px] font-medium text-muted-foreground">{c.label}</span></div>
                <p className="mt-2 text-2xl font-bold text-card-foreground">{c.value}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{c.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Post-Recommendation */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><ArrowRight className="h-3.5 w-3.5 text-amber-600" /><h3 className="text-xs font-bold text-card-foreground">Post-Recommendation Behavior</h3></div>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="text-xs font-bold text-card-foreground">Added to Cart after Recommendation</p>
              <div className="mt-3 flex items-center gap-4"><div className="flex-1"><div className="h-3 w-full rounded-full bg-border"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: "58.4%" }} /></div></div><span className="text-2xl font-bold text-emerald-600">58.4%</span></div>
              <p className="mt-1.5 text-[10px] text-muted-foreground">Of users who saw a Butter rec added the item to cart</p>
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-bold text-card-foreground">Time: Rec to Add-to-Cart</p>
                <p className="mt-2 text-3xl font-bold text-emerald-600">12s</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">Median time from seeing recommendation to adding to cart</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs font-bold text-card-foreground">Recommended vs Selected Size</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">How often users pick the exact size Butter suggested</p>
                <div className="mt-2 flex items-center gap-3"><div className="flex-1"><div className="h-2.5 w-full rounded-full bg-border"><div className="h-full rounded-full bg-emerald-500" style={{ width: "78.1%" }} /></div></div><span className="text-sm font-bold text-emerald-600">78.1%</span><span className="text-[10px] text-muted-foreground">exact match</span></div>
                <div className="mt-1.5 flex items-center gap-3"><div className="flex-1"><div className="h-2.5 w-full rounded-full bg-border"><div className="h-full rounded-full bg-amber-500" style={{ width: "14.8%" }} /></div></div><span className="text-sm font-bold text-amber-600">14.8%</span><span className="text-[10px] text-muted-foreground">changed size</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><TrendingUp className="h-3.5 w-3.5 text-blue-600" /><h3 className="text-xs font-bold text-card-foreground">Conversion Funnel</h3></div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-bold text-card-foreground">Butter-Influenced vs Non-Influenced</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Clear comparison of conversion paths</p>
            <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">With Butter</p>
                <div className="mt-2 space-y-1.5">
                  {[{ step: "View Product", pct: "100%", w: "100%" }, { step: "Open Butter", pct: "52.4%", w: "52.4%" }, { step: "Add to Cart", pct: "38.2%", w: "38.2%" }].map((s) => (
                    <div key={s.step}><div className="flex items-center justify-between mb-0.5"><span className="text-[11px] text-card-foreground">{s.step}</span><span className="text-[11px] font-bold text-emerald-600">{s.pct}</span></div><div className="h-1.5 w-full rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: s.w }} /></div></div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-1"><TrendingUp className="h-3 w-3 text-emerald-600" /><span className="text-[10px] font-bold text-emerald-700">72.9% of Butter openers add to cart</span></div>
              </div>
              <div className="rounded-lg border border-border bg-secondary/50 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Without Butter</p>
                <div className="mt-2 space-y-1.5">
                  {[{ step: "View Product", pct: "100%", w: "100%" }, { step: "No Butter Interaction", pct: "47.6%", w: "47.6%" }, { step: "Add to Cart", pct: "27.4%", w: "27.4%" }].map((s) => (
                    <div key={s.step}><div className="flex items-center justify-between mb-0.5"><span className="text-[11px] text-card-foreground">{s.step}</span><span className="text-[11px] font-bold text-muted-foreground">{s.pct}</span></div><div className="h-1.5 w-full rounded-full bg-border"><div className="h-full rounded-full bg-muted-foreground/40 transition-all" style={{ width: s.w }} /></div></div>
                  ))}
                </div>
                <div className="mt-2 flex items-center gap-1.5 rounded-md bg-border px-2 py-1"><TrendingDown className="h-3 w-3 text-muted-foreground" /><span className="text-[10px] font-bold text-muted-foreground">57.6% of non-Butter visitors add to cart</span></div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-6 rounded-lg bg-secondary px-4 py-2.5">
              <div className="text-center"><p className="text-xl font-bold text-card-foreground">+39.4%</p><p className="text-[10px] text-muted-foreground">ATC Lift</p></div>
              <div className="h-7 w-px bg-border" />
              <div className="text-center"><p className="text-xl font-bold text-card-foreground">3.9x</p><p className="text-[10px] text-muted-foreground">Faster Decision</p></div>
              <div className="h-7 w-px bg-border" />
              <div className="text-center"><p className="text-xl font-bold text-card-foreground">-62%</p><p className="text-[10px] text-muted-foreground">Fewer Drop-offs</p></div>
            </div>
          </div>
        </div>

        {/* Per-Brand Metrics */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><BarChart3 className="h-3.5 w-3.5 text-blue-600" /><h3 className="text-xs font-bold text-card-foreground">Per-Brand Metrics</h3></div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mt-0.5 text-[10px] text-muted-foreground">Products viewed, Butter interaction rate, ATC rate, rec follow rate, and avg decision time per brand</p>
            <div className="mt-3 max-h-[340px] overflow-y-auto overflow-x-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-card z-10">
                  <tr className="border-b border-border">
                    <th className="pb-2 pt-1 text-[10px] font-medium text-muted-foreground">Brand</th>
                    <th className="pb-2 pt-1 text-center text-[10px] font-medium text-muted-foreground">Views</th>
                    <th className="pb-2 pt-1 text-center text-[10px] font-medium text-muted-foreground">Click Rate</th>
                    <th className="pb-2 pt-1 text-center text-[10px] font-medium text-muted-foreground">ATC</th>
                    <th className="pb-2 pt-1 text-center text-[10px] font-medium text-muted-foreground">ATC w/ Butter</th>
                    <th className="pb-2 pt-1 text-center text-[10px] font-medium text-muted-foreground">Follow Rate</th>
                    <th className="pb-2 pt-1 text-right text-[10px] font-medium text-muted-foreground">Lift</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { brand: "Nike", views: "3,240", clickRate: "54.9%", atcRate: "27.1%", atcButter: "38.2%", followRate: "81.2%", lift: "+41%" },
                    { brand: "Zara", views: "2,810", clickRate: "51.9%", atcRate: "23.5%", atcButter: "35.6%", followRate: "76.4%", lift: "+51%" },
                    { brand: "H&M", views: "2,100", clickRate: "50.0%", atcRate: "24.8%", atcButter: "32.1%", followRate: "73.8%", lift: "+29%" },
                    { brand: "Uniqlo", views: "1,890", clickRate: "54.0%", atcRate: "26.2%", atcButter: "39.4%", followRate: "82.1%", lift: "+50%" },
                    { brand: "ASOS", views: "1,650", clickRate: "51.5%", atcRate: "22.0%", atcButter: "33.8%", followRate: "74.2%", lift: "+54%" },
                    { brand: "Levi's", views: "1,200", clickRate: "56.7%", atcRate: "28.4%", atcButter: "40.1%", followRate: "85.3%", lift: "+41%" },
                    { brand: "Adidas", views: "1,140", clickRate: "53.2%", atcRate: "25.6%", atcButter: "36.8%", followRate: "79.6%", lift: "+44%" },
                    { brand: "Gap", views: "980", clickRate: "48.7%", atcRate: "23.8%", atcButter: "30.4%", followRate: "71.3%", lift: "+28%" },
                    { brand: "Mango", views: "860", clickRate: "50.8%", atcRate: "24.1%", atcButter: "34.2%", followRate: "77.1%", lift: "+42%" },
                    { brand: "COS", views: "740", clickRate: "52.1%", atcRate: "25.2%", atcButter: "37.1%", followRate: "80.4%", lift: "+47%" },
                    { brand: "Everlane", views: "620", clickRate: "55.3%", atcRate: "27.8%", atcButter: "39.9%", followRate: "83.8%", lift: "+44%" },
                    { brand: "Massimo Dutti", views: "510", clickRate: "49.4%", atcRate: "22.6%", atcButter: "31.6%", followRate: "75.0%", lift: "+40%" },
                  ].map((row) => (
                    <tr key={row.brand} className="border-b border-border/50 last:border-0">
                      <td className="py-2 text-xs font-medium text-card-foreground">{row.brand}</td>
                      <td className="py-2 text-center font-mono text-[10px] text-muted-foreground">{row.views}</td>
                      <td className="py-2 text-center font-mono text-[10px] text-muted-foreground">{row.clickRate}</td>
                      <td className="py-2 text-center font-mono text-[10px] text-muted-foreground">{row.atcRate}</td>
                      <td className="py-2 text-center"><span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600">{row.atcButter}</span></td>
                      <td className="py-2 text-center"><span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-600">{row.followRate}</span></td>
                      <td className="py-2 text-right"><span className="text-[10px] font-bold text-emerald-600">{row.lift}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Timing Metrics — Butter vs Non-Butter */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3"><Clock className="h-3.5 w-3.5 text-emerald-600" /><h3 className="text-xs font-bold text-card-foreground">Timing Metrics</h3></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Avg Time on Product Page */}
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Avg Time on Product Page</span>
              <p className="mt-0.5 text-[10px] text-muted-foreground/70">product_view → page_exit</p>
              <div className="mt-3 flex items-end gap-3">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Butter</span>
                  <p className="text-2xl font-bold text-card-foreground">48s</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Non-Butter</span>
                  <p className="text-2xl font-bold text-muted-foreground/60">1m 22s</p>
                </div>
              </div>
              <p className="mt-2 text-[10px] font-semibold text-emerald-600">-41% less time with Butter</p>
            </div>

            {/* Avg Decision Time */}
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Avg Decision Time</span>
              <p className="mt-0.5 text-[10px] text-muted-foreground/70">product_view → add_to_cart</p>
              <div className="mt-3 flex items-end gap-3">
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Butter</span>
                  <p className="text-2xl font-bold text-card-foreground">34s</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Non-Butter</span>
                  <p className="text-2xl font-bold text-muted-foreground/60">1m 08s</p>
                </div>
              </div>
              <p className="mt-2 text-[10px] font-semibold text-emerald-600">-50% faster to Add to Cart</p>
            </div>

            {/* Avg Rec → Action Time */}
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">{'Avg Rec → Action Time'}</span>
              <p className="mt-0.5 text-[10px] text-muted-foreground/70">size_recommended → add_to_cart</p>
              <div className="mt-3">
                <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600">Butter Users</span>
                <p className="text-2xl font-bold text-card-foreground">12s</p>
              </div>
              <p className="mt-2 text-[10px] font-semibold text-emerald-600">Quick action after recommendation</p>
            </div>
          </div>
        </div>

        <div className="h-6" />
      </main>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const [unlocked, setUnlocked] = useState(false)
  if (!unlocked) return <PasscodeGate onUnlock={() => setUnlocked(true)} />
  return <DashboardContent onLogout={() => setUnlocked(false)} />
}
