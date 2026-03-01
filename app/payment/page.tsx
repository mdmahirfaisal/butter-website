"use client"

import { useState } from "react"
import Link from "next/link"
import { X, Zap, Users, SlidersHorizontal, Clock } from "lucide-react"

export default function PaymentPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly")

  const monthlyPrice = 2
  const yearlyPrice = 20
  const yearlySavings = monthlyPrice * 12 - yearlyPrice

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-card">
      {/* Header */}
      <header className="shrink-0 border-b border-border px-5 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="text-lg font-bold tracking-tight text-card-foreground sm:text-xl">
            butter
          </Link>
          <Link
            href="/"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-card-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 sm:px-6">
        <div className="w-full max-w-md">
          {/* Usage notice */}
          <div className="mb-4 rounded-lg border border-border bg-background/40 px-3 py-2 text-center">
            <p className="text-xs font-semibold text-card-foreground">
              {"You've used all 10 free size recommendations"}
            </p>
            <p className="text-[10px] text-muted-foreground">
              Upgrade to Pro for unlimited access
            </p>
          </div>

          {/* Heading */}
          <h1 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">
            Upgrade to Butter Pro
          </h1>
          <p className="mx-auto mt-1 max-w-xs text-center text-xs leading-relaxed text-muted-foreground">
            Unlimited recommendations and premium features.
          </p>

          {/* Billing toggle */}
          <div className="mt-3 flex items-center justify-center sm:mt-4">
            <div className="flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5">
              <button
                onClick={() => setBilling("monthly")}
                className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition-all ${
                  billing === "monthly"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-card-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBilling("yearly")}
                className={`rounded-full px-3.5 py-1 text-[11px] font-bold transition-all ${
                  billing === "yearly"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-card-foreground"
                }`}
              >
                Yearly
              </button>
            </div>
            {billing === "yearly" && (
              <span className="ml-2 rounded-full bg-background px-2 py-0.5 text-[10px] font-bold text-card-foreground">
                {`Save $${yearlySavings}`}
              </span>
            )}
          </div>

          {/* Pricing card */}
          <div className="mt-3 rounded-xl border-2 border-primary bg-card p-3.5 shadow-sm sm:mt-4 sm:p-4">
            {/* Price */}
            <div className="text-center">
              <div className="flex items-baseline justify-center gap-0.5">
                <span className="text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl">
                  {`$${billing === "monthly" ? monthlyPrice : yearlyPrice}`}
                </span>
                <span className="text-xs text-muted-foreground">
                  {billing === "monthly" ? "/mo" : "/yr"}
                </span>
              </div>
              {billing === "yearly" && (
                <p className="text-[10px] text-muted-foreground">
                  {`That's just $${(yearlyPrice / 12).toFixed(2)}/month`}
                </p>
              )}
            </div>

            <div className="my-2.5 h-px bg-border" />

            {/* Features */}
            <ul className="space-y-2">
              {[
                { icon: Zap, label: "Unlimited size checks", desc: "Every product, every store" },
                { icon: Users, label: "Multi-profile support", desc: "Buy for partner, kids, and more" },
                { icon: SlidersHorizontal, label: "Fit tuning", desc: "Fine-tune how tight or loose you like it" },
                { icon: Clock, label: "Brand history", desc: "Track what fits you at each brand" },
              ].map((feature) => (
                <li key={feature.label} className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-background">
                    <feature.icon className="h-3.5 w-3.5 text-card-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-card-foreground">{feature.label}</p>
                    <p className="text-[10px] leading-tight text-muted-foreground">{feature.desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <button className="mt-3.5 flex w-full items-center justify-center rounded-full bg-primary py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90">
              {`Get Pro \u2014 $${billing === "monthly" ? `${monthlyPrice}/mo` : `${yearlyPrice}/yr`}`}
            </button>
          </div>

          <p className="mt-2.5 text-center text-[10px] text-muted-foreground/60">
            Cancel anytime. Secure payment powered by Stripe.
          </p>
        </div>
      </main>
    </div>
  )
}
