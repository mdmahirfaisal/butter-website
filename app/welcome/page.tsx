"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Ruler, ShoppingBag, CheckCircle, X, ExternalLink, ArrowRight, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

// ─── Google Icon (inline SVG for the sign-in button) ──────────────────────
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

// ─── How-It-Works Steps ───────────────────────────────────────────────────
const steps = [
  {
    number: "01",
    title: "Set Up Once",
    description:
      "Pick the brands you shop and select the sizes you usually wear. Takes less than 30 seconds.",
    icon: Ruler,
  },
  {
    number: "02",
    title: "Shop Like Normal",
    description:
      "Browse any clothing site. Butter quietly works in the background on every product page.",
    icon: ShoppingBag,
  },
  {
    number: "03",
    title: "See Your Perfect Size",
    description:
      "Butter highlights the best size for you automatically. No more size charts, no more guessing.",
    icon: CheckCircle,
  },
]

export default function WelcomePage() {
  const router = useRouter()
  // ─── Auth State ─────────────────────────────────────────────────────────
  // BACKEND TODO: Replace this with real Google OAuth flow.
  // In the Chrome extension, this would trigger chrome.identity.getAuthToken()
  // or redirect to your OAuth consent URL. The popup below is a placeholder
  // that simulates a successful login. Once you wire up real auth:
  //   1. handleGoogleAuth() should call your auth endpoint / SDK
  //   2. On success, store the session token (cookie, chrome.storage, etc.)
  //   3. Show the success popup or redirect to /onboarding
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        console.log(user)
        setUser(user)
      } finally {
        setIsLoading(false)
      }
    }
    getUser()
  }, [])

  const handleGoogleAuth = async () => {
    const supabase = createClient()
    const redirectTo = `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/callback`;
    console.log("Auth: Initiating login with redirectTo:", redirectTo);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    })

    if (error) {
      console.error("Error signing in with Google:", error.message)
      return
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error("Error signing out:", error.message)
    } else {
      setUser(null)
      window.postMessage({ type: "BUTTER_AUTH_LOGOUT" }, "*");
      router.refresh()
    }
  }

  const handleStartShopping = () => {
    setShowSuccessPopup(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* ================================================================ */}
      {/* Header: Shows the Butter brand name                              */}
      {/* ================================================================ */}
      <header className="shrink-0 px-5 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto max-w-5xl">
          <p className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            butter
          </p>
        </div>
      </header>

      {/* ================================================================ */}
      {/* Main Content: Heading, steps, and sign-in button                 */}
      {/* ================================================================ */}
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-8 sm:px-6">
        <div className="mx-auto w-full max-w-4xl text-center">
          {/* Heading */}
          <h1 className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-5xl">
            {"Now the fun part \u2014 using Butter"}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-foreground/60 sm:text-base md:text-lg">
            {"We'll find your perfect size on every product page, so you can shop with confidence."}
          </p>

          {/* Steps Grid */}
          <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="flex flex-col items-center rounded-2xl border border-foreground/10 bg-card p-5 sm:p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-foreground sm:h-14 sm:w-14">
                  <step.icon className="h-5 w-5 text-background sm:h-6 sm:w-6" />
                </div>
                <p className="mt-3 font-mono text-xs font-bold text-foreground/40">
                  {step.number}
                </p>
                <h3 className="mt-1 text-base font-bold text-card-foreground sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* ============================================================ */}
          {/* Sign In Button                                               */}
          {/* BACKEND TODO: Wire handleGoogleAuth() to real OAuth flow     */}
          {/* ============================================================ */}
          <div className="mx-auto mt-10 w-full max-w-md sm:mt-12">
            {isLoading ? (
              <div className="flex h-[200px] flex-col items-center justify-center rounded-2xl border border-foreground/10 bg-card p-6 shadow-md">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground font-medium">Checking session...</p>
              </div>
            ) : user ? (
              <div className="rounded-2xl border border-foreground/10 bg-card p-6 shadow-md">
                {/* ... existing user card content ... */}
                <div className="flex items-center gap-4 text-left">
                  {user.user_metadata?.avatar_url || user.user_metadata?.picture ? (
                    <div className="relative h-12 w-12 shrink-0">
                      <Image
                        src={user.user_metadata.avatar_url || user.user_metadata.picture}
                        alt={user.user_metadata?.full_name || "User avatar"}
                        fill
                        className="rounded-full object-cover border-2 border-primary/20"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 shrink-0">
                      <span className="text-lg font-bold text-primary">
                        {(user.user_metadata?.full_name || user.email || "B")[0].toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-base font-bold text-card-foreground">
                      {user.user_metadata?.full_name || "Butter User"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    onClick={() => router.push("/onboarding")}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Go to Onboarding
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => {
                      window.postMessage({ type: 'BUTTER_OPEN_GOOGLE', url: 'https://www.google.com' }, "*")
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-bold text-background transition-opacity hover:opacity-90"
                  >
                    Start Shopping
                    <ExternalLink className="h-4 w-4" />
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground px-6 py-3 text-sm font-bold text-foreground transition-opacity hover:opacity-70"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  className="flex w-full items-center justify-center gap-3 rounded-full bg-foreground px-6 py-4 text-base font-semibold text-background transition-opacity hover:opacity-90 sm:text-lg"
                >
                  <GoogleIcon className="h-5 w-5" />
                  Continue with Google
                </button>

                <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                  {"By continuing, you agree to our "}
                  <a href="#" className="underline">
                    Terms
                  </a>
                  {" and "}
                  <a href="#" className="underline">
                    Privacy Policy
                  </a>
                  .
                </p>
              </>
            )}
          </div>
        </div>
      </main>

      {/* ================================================================ */}
      {/* SUCCESS POPUP                                                    */}
      {/* Styled to resemble the Chrome extension popup (popup.ts) UX.     */}
      {/* This appears after "Continue with Google" is clicked.             */}
      {/*                                                                  */}
      {/* BACKEND TODO: Only show this after a real successful auth         */}
      {/* response. You would gate this with:                              */}
      {/*   if (authResult.success) setShowSuccessPopup(true)              */}
      {/* ================================================================ */}
      {showSuccessPopup && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={() => setShowSuccessPopup(false)}
          />

          {/* Popup card - positioned top-right to mimic extension dropdown */}
          <div className="fixed right-4 top-12 z-50 w-full max-w-[360px] animate-in slide-in-from-top-2 fade-in overflow-hidden rounded-2xl border border-[hsl(0,0%,20%)] bg-[hsl(0,0%,9%)] shadow-2xl duration-300 sm:right-8 sm:top-16">

            {/* ─── Popup Header ─── */}
            {/* Mirrors the /dropdown extension popup header style */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="text-sm font-bold text-white">butter</span>
              <button
                onClick={() => setShowSuccessPopup(false)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close popup"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* ─── Popup Body ─── */}
            <div className="p-5">
              {/* Success icon + Butter logo */}
              <div className="flex flex-col items-center">
                <div className="relative">
                  <Image
                    src="/images/butter-logo-yellow.png"
                    alt="Butter"
                    width={48}
                    height={48}
                    className="rounded-xl"
                  />
                  {/* Green checkmark badge */}
                  <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-green-500 ring-2 ring-[hsl(0,0%,9%)]">
                    <CheckCircle className="h-3 w-3 text-white" />
                  </div>
                </div>

                {/* ─── Success Message ─── */}
                {/* BACKEND TODO: Replace the placeholder name/email below */}
                {/* with the actual user data returned from Google OAuth.  */}
                {/* e.g. authResult.user.displayName, authResult.user.email */}
                <h3 className="mt-4 text-base font-bold text-white">
                  {"You're all set!"}
                </h3>
                <p className="mt-1 text-center text-xs leading-relaxed text-white/50">
                  Your account has been identified and you are now signed in. Butter will find your perfect fit on every product page.
                </p>
              </div>

              {/* ─── Signed-in user card ─── */}
              {/* BACKEND TODO: Populate with real user info from OAuth */}
              <div className="mt-4 rounded-xl bg-white/5 p-3">
                <div className="flex items-center gap-3">
                  {/* Avatar placeholder */}
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(51,100%,50%)]">
                    <span className="text-sm font-bold text-[hsl(0,0%,7%)]">B</span>
                  </div>
                  <div>
                    {/* BACKEND TODO: Replace with authResult.user.displayName */}
                    <p className="text-xs font-semibold text-white">Butter User</p>
                    {/* BACKEND TODO: Replace with authResult.user.email */}
                    <p className="text-[10px] text-white/40">user@gmail.com</p>
                  </div>
                </div>
              </div>

              {/* ─── Status indicator ─── */}
              {/* Same style as the /dropdown "Active on this page" card */}
              <div className="mt-3 rounded-xl border border-[hsl(51,100%,50%)]/20 bg-[hsl(51,100%,50%)]/5 p-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                  <span className="text-xs font-medium text-green-400">Signed in successfully</span>
                </div>
                <p className="mt-1.5 text-[11px] text-white/50">
                  You can now browse any clothing site and Butter will automatically recommend your best size.
                </p>
              </div>

              {/* ─── Start Shopping CTA ─── */}
              {/* BACKEND TODO: Change the destination URL or redirect to    */}
              {/* /onboarding if the user hasn't completed setup yet.        */}
              {/* In Chrome extension: chrome.tabs.create({ url: "..." })    */}
              <button
                onClick={handleStartShopping}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[hsl(51,100%,50%)] py-3 text-sm font-bold text-[hsl(0,0%,7%)] transition-opacity hover:opacity-90"
              >
                Start Shopping
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* ─── Popup Footer ─── */}
            <div className="border-t border-white/10 px-4 py-2.5 text-center">
              <p className="text-[10px] text-white/25">
                Butter Chrome Extension v1.0
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
