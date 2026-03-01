"use client"

import { useState, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { Star, Heart, ShoppingBag, Truck, RotateCcw, ArrowLeft, Check, X, AlertTriangle, RefreshCw, Pencil, ChevronRight } from "lucide-react"

// =============================================================================
// CONSTANTS & DATA
// =============================================================================

/** Available size options for the product. */
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const

/**
 * SIZE_CHART: The store's size chart data (in inches).
 * BACKEND TODO: Replace this with data fetched from the retailer's product page
 * or scraped/parsed size chart. Each row maps a size label to body measurement ranges.
 */
const SIZE_CHART = [
  { size: "XS", chest: "32-34", shoulders: "15-16", waist: "26-28", hips: "33-35", length: "27" },
  { size: "S",  chest: "35-37", shoulders: "16-17", waist: "29-31", hips: "36-38", length: "28" },
  { size: "M",  chest: "38-40", shoulders: "17-18", waist: "32-34", hips: "39-41", length: "29" },
  { size: "L",  chest: "41-43", shoulders: "18-19", waist: "35-37", hips: "42-44", length: "30" },
  { size: "XL", chest: "44-46", shoulders: "19-20", waist: "38-40", hips: "45-47", length: "31" },
  { size: "XXL",chest: "47-49", shoulders: "20-21", waist: "41-43", hips: "48-50", length: "32" },
]

/**
 * USER_MEASUREMENTS: The user's saved body measurements (in inches).
 * BACKEND TODO: Fetch from your database using the logged-in user's profile.
 * These are entered during onboarding and stored per-user.
 */
const USER_MEASUREMENTS = { chest: 38, shoulders: 18, waist: 32, hips: 38 }

/**
 * Checks if a numeric value falls within a "lo-hi" range string.
 * Used to highlight matching cells in the size chart.
 */
function inRange(value: number, rangeStr: string): boolean {
  const [lo, hi] = rangeStr.split("-").map(Number)
  return value >= lo && value <= hi
}

/**
 * ANALYZE_STEPS: The animated steps shown in the side panel while "analyzing."
 * Each step has a label (shown to user) and duration (ms) for the fake delay.
 * BACKEND TODO: Replace these simulated delays with real API calls:
 *   1. Fetch/parse the store's size chart
 *   2. Retrieve user measurements from DB
 *   3. Run comparison algorithm
 *   4. Return best-fit result + confidence score
 */
const ANALYZE_STEPS = [
  { label: "Reading size chart", duration: 1400 },
  { label: "Mapping to your measurements", duration: 1800 },
  { label: "Comparing chest, shoulders, length", duration: 1600 },
  { label: "Calculating best fit", duration: 1200 },
] as const

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function DemoPage() {
  // -- Product page state --
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [liked, setLiked] = useState(false)
  const [showSizeGuide, setShowSizeGuide] = useState(false)

  // -- Butter side panel state --
  const [panelOpen, setPanelOpen] = useState(false)      // Is the slide-out panel visible?
  const [analyzing, setAnalyzing] = useState(false)       // Is the analyzing animation running?
  const [analyzeStep, setAnalyzeStep] = useState(0)       // Current step index (0-3)
  const [completedSteps, setCompletedSteps] = useState<number[]>([]) // Which steps are done
  const [resultReady, setResultReady] = useState(false)   // Has the analysis finished?
  const [errorMode, setErrorMode] = useState(false)       // Is the error screen visible?

  /**
   * Opens the Butter side panel. If analysis has already completed,
   * just toggles the panel. Otherwise, starts the analyzing flow.
   * BACKEND TODO: This is where you'd trigger the real API call to your
   * size recommendation engine instead of the simulated steps.
   */
  const openPanel = useCallback(() => {
    if (resultReady) {
      setPanelOpen((prev) => !prev)
      return
    }
    setPanelOpen(true)
    setAnalyzing(true)
    setAnalyzeStep(0)
    setCompletedSteps([])
  }, [resultReady])

  /**
   * Drives the step-by-step analyzing animation.
   * Each step waits its `duration` then marks as complete, then moves to next.
   * When all steps are done, sets resultReady=true and auto-selects "M".
   * BACKEND TODO: Replace this entire useEffect with your async API call.
   * On success, set resultReady=true and setSelectedSize() to the recommended size.
   */
  useEffect(() => {
    if (!analyzing) return
    if (analyzeStep >= ANALYZE_STEPS.length) {
      // All steps complete - show the result
      const t = setTimeout(() => {
        setAnalyzing(false)
        setResultReady(true)
        setSelectedSize("M") // BACKEND TODO: Use the size returned from your API
      }, 600)
      return () => clearTimeout(t)
    }
    // Simulate current step processing
    const t = setTimeout(() => {
      setCompletedSteps((prev) => [...prev, analyzeStep])
      setTimeout(() => setAnalyzeStep((s) => s + 1), 300)
    }, ANALYZE_STEPS[analyzeStep].duration)
    return () => clearTimeout(t)
  }, [analyzing, analyzeStep])

  return (
    <div className="relative min-h-screen bg-white">

      {/* ================================================================= */}
      {/* BUTTER SIDE TAB                                                    */}
      {/* A small tab pinned to the right edge of the viewport (like Honey). */}
      {/* Clicking it opens the Butter recommendation panel.                 */}
      {/* This lives OUTSIDE the host page's DOM - no injection needed.      */}
      {/* ================================================================= */}
      {!panelOpen && (
        <button
          onClick={openPanel}
          className="fixed right-0 top-[30%] z-50 rounded-l-xl bg-[hsl(0,0%,7%)] px-2 py-4 shadow-lg transition-all hover:px-3 hover:shadow-[0_0_16px_4px_hsl(51,100%,50%,0.35)]"
          aria-label="Open Butter fit checker"
        >
          <Image src="/images/butter-logo.png" alt="Butter" width={28} height={28} className="rounded-md" />
        </button>
      )}

      {/* ================================================================= */}
      {/* BUTTER SIDE PANEL                                                  */}
      {/* Slides in from the right. Contains:                                */}
      {/*   1. Analyzing animation (while processing)                        */}
      {/*   2. Size recommendation result (after analysis)                   */}
      {/*   3. Size chart match list                                         */}
      {/*   4. User measurements summary                                     */}
      {/* ================================================================= */}

      {/* Backdrop overlay - click to close */}
      {panelOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px] transition-opacity"
          onClick={() => setPanelOpen(false)}
        />
      )}

      {/* Slide-out panel container */}
      <div
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          panelOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* -------------------------------------------------------------- */}
        {/* Panel Header                                                   */}
        {/* Analyzing state: centered "Finding Your Best Fit", no logo     */}
        {/* Results state: logo left-aligned + "Butter Recommendation"     */}
        {/* -------------------------------------------------------------- */}
        <div className="relative flex items-center justify-center border-b border-gray-100 px-5 py-4">
          {!analyzing && (
            <Image src="/images/butter-logo.png" alt="Butter" width={24} height={24} className="absolute left-5 rounded-md" />
          )}
          <span className="text-sm font-bold text-gray-900">
            {errorMode ? "Oops" : analyzing ? "Finding Your Best Fit" : "Butter Recommendation"}
          </span>
          <div className="absolute right-4 flex items-center gap-1.5">
            {/* Error log button - shows backend error details for debugging */}
            <button
              onClick={() => setErrorMode(!errorMode)}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                errorMode
                  ? "bg-red-100 text-red-600"
                  : "text-gray-400 hover:bg-red-50 hover:text-red-500"
              }`}
              aria-label="View error details"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => { setPanelOpen(false); setErrorMode(false) }}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* Panel Body: Scrollable content area                             */}
        {/* -------------------------------------------------------------- */}
        <div className="flex-1 overflow-y-auto px-5 py-5">

          {/* ============================================================ */}
          {/* ERROR STATE (user-facing)                                      */}
          {/*                                                                */}
          {/* FILE: app/demo/page.tsx (this file)                            */}
          {/* ASSETS: lucide-react icons (AlertTriangle, RefreshCw, etc.)    */}
          {/*                                                                */}
          {/* HOW TO HOOK UP:                                                */}
          {/* 1. In the extension's content.ts, when the API call to the     */}
          {/*    recommendation engine fails or returns an error, send a     */}
          {/*    message to the side panel:                                   */}
          {/*      chrome.runtime.sendMessage({ action: "showError",         */}
          {/*        errorType: "SIZE_CHART_UNAVAILABLE" | "MAPPING_FAILED"  */}
          {/*        | "TIMEOUT" | "UNKNOWN" })                              */}
          {/* 2. In the side panel (panel.tsx), listen for that message and  */}
          {/*    set errorMode = true. The UI below will render.             */}
          {/* 3. "Try Again" resets state and re-runs the analyzing steps.    */}
          {/*    In the extension, re-trigger the analysis pipeline.         */}
          {/* 4. "Close" closes the panel -- in the extension, call         */}
          {/*    window.close() or chrome.sidePanel.close().                 */}
          {/* 5. "Check measurements" opens the popup.tsx -- in the         */}
          {/*    extension, call chrome.action.openPopup() or send a         */}
          {/*    message to background.ts to open the popup.                 */}
          {/* 6. "Contact Support" opens mailto:support@shopwithbutter.com   */}
          {/*    in a new tab via <a target="_blank">.                       */}
          {/* ============================================================ */}
          {errorMode && (
            <div className="flex h-full flex-col items-center justify-center">
              {/* Error icon */}
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                <AlertTriangle className="h-7 w-7 text-red-400" />
              </div>

              <h3 className="mt-4 text-center text-lg font-bold text-gray-900">
                {"Something didn't work"}
              </h3>
              <p className="mt-1.5 text-center text-[13px] leading-relaxed text-gray-500">
                {"We couldn't find your size for this item. This can happen when a store's size chart isn't available yet."}
              </p>

              {/* ----------------------------------------------------------
                 SUGGESTION CARDS
                 Each card is a recovery action the user can take.
                 "Check measurements" is clickable and opens a mock popup.
                 ---------------------------------------------------------- */}
              <div className="mt-4 w-full space-y-2">
                {/* Suggestion 1: Try again (static hint) */}
                <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(51,100%,50%)]">
                    <RefreshCw className="h-2.5 w-2.5 text-[hsl(0,0%,7%)]" />
                  </div>
                  <p className="text-xs text-gray-600"><span className="font-semibold text-gray-900">Try again</span> &mdash; reload and click Butter to retry</p>
                </div>

                {/* Suggestion 2: Check measurements (visual hover only)
                    EXTENSION HOOK: Wire this up to open the extension popup.tsx
                    where the user's measurements are stored. In the real extension:
                      chrome.action.openPopup()
                    or: chrome.runtime.sendMessage({ action: "openPopup" })
                    For now, this is a hover-only affordance -- no onClick. */}
                <div className="group flex w-full cursor-pointer items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5 transition-colors hover:bg-[hsl(51,100%,50%)]">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(51,100%,50%)] transition-colors group-hover:bg-[hsl(0,0%,7%)]">
                    <Pencil className="h-2.5 w-2.5 text-[hsl(0,0%,7%)] transition-colors group-hover:text-white" />
                  </div>
                  <p className="flex-1 text-xs text-gray-600 transition-colors group-hover:font-bold group-hover:text-[hsl(0,0%,7%)]"><span className="font-semibold text-gray-900 group-hover:text-[hsl(0,0%,7%)]">Check measurements</span> &mdash; update your Butter profile</p>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-400 transition-colors group-hover:text-[hsl(0,0%,7%)]" />
                </div>

                {/* Suggestion 3: Use store size guide (static hint) */}
                <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(51,100%,50%)]">
                    <ShoppingBag className="h-2.5 w-2.5 text-[hsl(0,0%,7%)]" />
                  </div>
                  <p className="text-xs text-gray-600"><span className="font-semibold text-gray-900">Store size guide</span> &mdash; {"use the store's own chart"}</p>
                </div>
              </div>

              {/* ----------------------------------------------------------
                 ACTION BUTTONS
                 "Try Again" - re-runs the "Finding Your Best Fit" analyzing steps
                 "Close"     - closes the extension panel entirely
                 ---------------------------------------------------------- */}
              <div className="mt-4 w-full space-y-2">
                {/* EXTENSION HOOK: Replace with your analysis re-trigger function,
                    e.g. chrome.runtime.sendMessage({ action: "retryAnalysis" }).
                    This resets state and restarts the "Finding Your Best Fit" pipeline. */}
                <button
                  onClick={() => { setErrorMode(false); setResultReady(false); setAnalyzeStep(0); setCompletedSteps([]); setAnalyzing(true) }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[hsl(51,100%,50%)] py-2.5 text-sm font-bold text-[hsl(0,0%,7%)] transition-opacity hover:opacity-90"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Try Again
                </button>
                {/* EXTENSION HOOK: Replace with window.close() or chrome.sidePanel.close() */}
                <button
                  onClick={() => { setPanelOpen(false); setErrorMode(false); setAnalyzing(false); setResultReady(false) }}
                  className="w-full rounded-xl border border-gray-200 py-2.5 text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50"
                >
                  Close
                </button>
              </div>

              {/* Support link - opens email in new tab */}
              <p className="mt-3 text-center text-[11px] text-gray-400">
                {"Still not working? "}
                <a href="mailto:support@shopwithbutter.com" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-600 underline underline-offset-2">Contact Support</a>
              </p>
            </div>
          )}



          {/* ============================================================ */}
          {/* ANALYZING STATE                                               */}
          {/* Shown while the recommendation engine is "processing."        */}
          {/* Displays a pulsing logo, step-by-step checklist, and a        */}
          {/* progress bar. Each step animates in sequence.                  */}
          {/* BACKEND TODO: Show real progress from your API here.           */}
          {/* ============================================================ */}
          {analyzing && !errorMode && (
            <div className="flex flex-col items-center pt-8">
              {/* Pulsing Butter logo */}
              <div className="animate-pulse">
                <Image src="/images/butter-logo.png" alt="Butter" width={56} height={56} className="rounded-2xl shadow-lg shadow-[hsl(51,100%,50%)]/30" />
              </div>

              {/* Step-by-step checklist */}
              <div className="mt-8 w-full space-y-3">
                {ANALYZE_STEPS.map((step, i) => {
                  const isDone = completedSteps.includes(i)
                  const isActive = analyzeStep === i && !isDone
                  const isPending = analyzeStep < i

                  return (
                    <div key={i} className={`flex items-center gap-3 transition-opacity duration-300 ${isPending ? "opacity-30" : "opacity-100"}`}>
                      {/* Step status circle: filled yellow = done, ring = active, gray = pending */}
                      <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isDone
                          ? "bg-[hsl(51,100%,50%)]"
                          : isActive
                            ? "border-2 border-[hsl(51,100%,50%)]"
                            : "border border-gray-200"
                      }`}>
                        {isDone && <Check className="h-3 w-3 text-[hsl(0,0%,7%)]" />}
                        {isActive && <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-[hsl(51,100%,50%)]" />}
                      </div>
                      {/* Step label text */}
                      <span className={`text-sm font-semibold transition-colors duration-300 ${
                        isDone ? "text-[hsl(45,90%,40%)]" : isActive ? "text-gray-900" : "text-gray-400"
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Overall progress bar */}
              <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[hsl(51,100%,50%)] transition-all duration-500 ease-out"
                  style={{ width: `${((completedSteps.length) / ANALYZE_STEPS.length) * 100}%` }}
                />
              </div>

              <p className="mt-2 text-[10px] text-gray-400">
                {analyzeStep < ANALYZE_STEPS.length ? "Analyzing..." : "Done!"}
              </p>
            </div>
          )}

          {/* ============================================================ */}
          {/* RESULT STATE                                                  */}
          {/* Shown after analysis completes. Contains:                     */}
          {/*   - Recommendation card (size + fit match %)                  */}
          {/*   - Size chart match list (clickable to select a size)        */}
          {/*   - User measurements summary                                 */}
          {/* BACKEND TODO: Populate these with real data from your API:    */}
          {/*   - Recommended size (currently hardcoded "M")                */}
          {/*   - Fit match percentage (currently hardcoded 87%)            */}
          {/*   - Measurements from user profile                            */}
          {/* ============================================================ */}
          {resultReady && !analyzing && !errorMode && (
            <div>
              {/* -------------------------------------------------------- */}
              {/* Recommendation Card                                       */}
              {/* Shows the recommended size, fit percentage bar,            */}
              {/* and community insight line.                                */}
              {/* -------------------------------------------------------- */}
              <div className="rounded-xl border-2 border-[hsl(51,100%,50%)] bg-[hsl(51,100%,96%)] p-4">
                {/* Size badge + description */}
                <div className="flex items-center gap-3">
                  {/* BACKEND TODO: Replace "M" with the recommended size from API */}
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[hsl(51,100%,50%)] text-xl font-black text-[hsl(0,0%,7%)]">
                    M
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">Medium is your best fit</p>
                    {/* BACKEND TODO: Show the actual measurements that drove the recommendation */}
                    <p className="text-xs text-gray-500">{'Based on your chest (38") and shoulders (18")'}</p>
                  </div>
                </div>

                {/* Fit match percentage bar */}
                {/* BACKEND TODO: Replace 87% with the confidence score from your API */}
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-700">87% Fit Match</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div className="h-full rounded-full bg-[hsl(51,100%,50%)]" style={{ width: "87%" }} />
                  </div>
                </div>

                {/* Community insight line */}
                {/* BACKEND TODO: Pull from aggregated community data / reviews */}
                <p className="mt-3 whitespace-nowrap text-[11px] text-gray-500">
                  Most customers with similar measurements <span className="font-semibold text-gray-700 underline underline-offset-2">kept Medium.</span>
                </p>
              </div>

              {/* -------------------------------------------------------- */}
              {/* Size Chart Match List                                      */}
              {/* Shows every size from the store's chart. Highlights the    */}
              {/* recommended one and any that partially match the user.     */}
              {/* Clicking a size selects it on the product page.            */}
              {/* BACKEND TODO: Use SIZE_CHART data fetched from the store.  */}
              {/* -------------------------------------------------------- */}
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Size Chart Match</h4>
                <div className="mt-2 space-y-1.5">
                  {SIZE_CHART.map((row) => {
                    const isRecommended = row.size === "M" // BACKEND TODO: Compare against API best-fit result
                    const isRelaxedFit = row.size === "L"  // BACKEND TODO: One size up from best fit for looser preference
                    const chestMatch = inRange(USER_MEASUREMENTS.chest, row.chest)
                    const shoulderMatch = inRange(USER_MEASUREMENTS.shoulders, row.shoulders)
                    const anyMatch = chestMatch || shoulderMatch

                    return (
                      <button
                        key={row.size}
                        onClick={() => { setSelectedSize(row.size); setPanelOpen(false) }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-all ${
                          isRecommended
                            ? "border-2 border-[hsl(51,100%,50%)] bg-[hsl(51,100%,50%)]/10"
                            : isRelaxedFit
                              ? "border-2 border-[hsl(51,30%,75%)] bg-[hsl(51,30%,95%)]"
                              : anyMatch
                                ? "border border-gray-200 bg-gray-50"
                                : "border border-transparent hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`text-sm font-bold ${isRecommended || isRelaxedFit ? "text-[hsl(0,0%,7%)]" : "text-gray-600"}`}>{row.size}</span>
                          {isRecommended && (
                            <span className="rounded-full bg-[hsl(51,100%,50%)] px-1.5 py-0.5 text-[8px] font-black text-[hsl(0,0%,7%)]">BEST FIT</span>
                          )}
                          {isRelaxedFit && (
                            <span className="rounded-full bg-[hsl(51,30%,80%)] px-1.5 py-0.5 text-[8px] font-black text-[hsl(0,0%,30%)]">RELAXED FIT</span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-400">{row.chest}{'"'} chest</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* -------------------------------------------------------- */}
              {/* User Measurements Summary                                  */}
              {/* Displays the user's saved body measurements.               */}
              {/* Includes a "Not quite right?" link to update them.         */}
              {/* BACKEND TODO: Fetch from user profile in your database.    */}
              {/* The "Not quite right?" link should navigate to the          */}
              {/* measurements edit screen / trigger re-onboarding flow.     */}
              {/* -------------------------------------------------------- */}
              <div className="mt-5 rounded-lg bg-gray-50 p-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Your Measurements</h4>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {Object.entries(USER_MEASUREMENTS).map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-[11px] capitalize text-gray-500">{key}</span>
                      <span className="text-[11px] font-bold text-gray-800">{val}{'"'}</span>
                    </div>
                  ))}
                </div>
                {/* BACKEND TODO: Link this to your measurement update flow */}
                <p className="mt-2.5 text-[10px] text-gray-400">
                  Not quite right?{" "}
                  <button className="font-semibold text-gray-600 underline underline-offset-2 transition-colors hover:text-gray-900">
                    Update measurements
                  </button>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* -------------------------------------------------------------- */}
        {/* Panel Footer: CTA to select the recommended size               */}
        {/* Clicking selects "M" on the product page and closes the panel. */}
        {/* BACKEND TODO: Use the recommended size from your API response.  */}
        {/* -------------------------------------------------------------- */}
        {resultReady && !analyzing && !errorMode && (
          <div className="border-t border-gray-100 px-5 py-4">
            <button
              onClick={() => { setSelectedSize("M"); setPanelOpen(false) }}
              className="w-full rounded-full bg-[hsl(51,100%,50%)] py-3 text-sm font-bold text-[hsl(0,0%,7%)] transition-opacity hover:opacity-90"
            >
              Select Medium
            </button>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* SIZE GUIDE MODAL                                                   */}
      {/* Full size chart with highlighted cells based on user measurements. */}
      {/* Opened from the "Size Guide" link on the product page.             */}
      {/* ================================================================= */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowSizeGuide(false)}>
          <div
            className="mx-4 w-full max-w-2xl rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">&#x1F9C8;</span>
                <h2 className="text-base font-bold text-gray-900">Size Guide</h2>
              </div>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close size guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              Cells highlighted in yellow show where your measurements fall. Your best match is <span className="font-bold text-[hsl(0,0%,7%)]">M</span>.
            </p>

            {/* Size chart table with highlighted matching cells */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="pb-2 pr-3 text-xs font-medium text-gray-400">Size</th>
                    <th className="pb-2 px-2 text-xs font-medium text-gray-400">{"Chest (in)"}</th>
                    <th className="pb-2 px-2 text-xs font-medium text-gray-400">{"Shoulders (in)"}</th>
                    <th className="pb-2 px-2 text-xs font-medium text-gray-400">{"Waist (in)"}</th>
                    <th className="pb-2 px-2 text-xs font-medium text-gray-400">{"Hips (in)"}</th>
                    <th className="pb-2 pl-2 text-xs font-medium text-gray-400">{"Length (in)"}</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((row) => {
                    const isRecommended = row.size === "M"
                    const chestMatch = inRange(USER_MEASUREMENTS.chest, row.chest)
                    const shoulderMatch = inRange(USER_MEASUREMENTS.shoulders, row.shoulders)
                    const waistMatch = inRange(USER_MEASUREMENTS.waist, row.waist)
                    const hipsMatch = inRange(USER_MEASUREMENTS.hips, row.hips)

                    // Highlight style for cells where user's measurement falls in range
                    const cellCls = (match: boolean) =>
                      match
                        ? "rounded-full bg-[hsl(51,100%,50%)]/25 px-2.5 py-1 font-semibold text-[hsl(0,0%,7%)] inline-block"
                        : ""

                    return (
                      <tr
                        key={row.size}
                        className={`border-b border-gray-100 ${isRecommended ? "bg-[hsl(51,100%,50%)]/5" : ""}`}
                      >
                        <td className="py-2.5 pr-3">
                          <span className={`text-sm font-bold ${isRecommended ? "text-[hsl(0,0%,7%)]" : "text-gray-700"}`}>
                            {row.size}
                            {isRecommended && (
                              <span className="ml-1.5 inline-flex items-center rounded-full bg-[hsl(51,100%,50%)] px-1.5 py-0.5 text-[8px] font-black text-[hsl(0,0%,7%)]">BEST</span>
                            )}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-sm text-gray-600">
                          <span className={cellCls(chestMatch)}>{row.chest}</span>
                        </td>
                        <td className="py-2.5 px-2 text-sm text-gray-600">
                          <span className={cellCls(shoulderMatch)}>{row.shoulders}</span>
                        </td>
                        <td className="py-2.5 px-2 text-sm text-gray-600">
                          <span className={cellCls(waistMatch)}>{row.waist}</span>
                        </td>
                        <td className="py-2.5 px-2 text-sm text-gray-600">
                          <span className={cellCls(hipsMatch)}>{row.hips}</span>
                        </td>
                        <td className="py-2.5 pl-2 text-sm text-gray-600">{row.length}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer note showing which user measurements were used */}
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-[hsl(51,100%,50%)]/10 px-3 py-2">
              <span className="text-sm leading-none">&#x1F9C8;</span>
              <p className="text-[11px] text-gray-600">
                Highlighted cells are based on your saved measurements: Chest {USER_MEASUREMENTS.chest}&quot;, Shoulders {USER_MEASUREMENTS.shoulders}&quot;, Waist {USER_MEASUREMENTS.waist}&quot;, Hips {USER_MEASUREMENTS.hips}&quot;
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* FAKE STORE PAGE                                                    */}
      {/* Everything below simulates a real retailer's product page.         */}
      {/* This is purely for demo purposes - in production, Butter lives     */}
      {/* as a browser extension overlay on top of any store.                */}
      {/* ================================================================= */}

      {/* Store navigation bar */}
      <header className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="flex items-center gap-1.5 text-xs text-gray-400 transition-colors hover:text-gray-600">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          </div>
          <span className="text-sm font-bold tracking-wide text-gray-900">ACME APPAREL</span>
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-4.5 w-4.5 text-gray-500" />
          </div>
        </div>
      </header>

      {/* Demo mode banner - explains this is a simulation */}
      <div className="bg-[hsl(51,100%,50%)] px-4 py-2 text-center">
        <p className="text-xs font-bold text-[hsl(0,0%,7%)]">
          This is a demo product page showing how the Butter extension appears on any store
        </p>
      </div>

      {/* ================================================================= */}
      {/* PRODUCT LAYOUT                                                     */}
      {/* Two-column grid: product image on left, details on right.          */}
      {/* The size pills reflect the Butter recommendation when available.   */}
      {/* ================================================================= */}
      <main className="mx-auto max-w-6xl px-4 py-6 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Product image with wishlist button */}
          <div className="relative overflow-hidden rounded-2xl bg-gray-50">
            <Image
              src="/images/demo-tshirt.jpg"
              alt="Essential Crew Neck T-Shirt in Black"
              width={800}
              height={900}
              className="h-auto w-full object-cover"
              priority
            />
            <button
              onClick={() => setLiked(!liked)}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:scale-110"
            >
              <Heart className={`h-5 w-5 ${liked ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
            </button>
          </div>

          {/* Product details column */}
          <div className="flex flex-col">
            {/* Breadcrumb */}
            <p className="text-xs text-gray-400">{"Men > Tops > T-Shirts"}</p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Essential Crew Neck T-Shirt
            </h1>

            {/* Star rating */}
            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`h-3.5 w-3.5 ${s <= 4 ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                ))}
              </div>
              <span className="text-xs text-gray-500">4.0 (2,847 reviews)</span>
            </div>

            {/* Price with discount */}
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-gray-900">$29.99</span>
              <span className="text-sm text-gray-400 line-through">$39.99</span>
              <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-xs font-bold text-red-600">-25%</span>
            </div>

            {/* Color selector */}
            <div className="mt-6">
              <p className="text-sm font-medium text-gray-900">Color: <span className="font-normal text-gray-500">Black</span></p>
              <div className="mt-2 flex items-center gap-2">
                {[
                  { color: "bg-gray-900", active: true },
                  { color: "bg-white border border-gray-300", active: false },
                  { color: "bg-gray-400", active: false },
                  { color: "bg-blue-900", active: false },
                ].map((c, i) => (
                  <button key={i} className={`h-8 w-8 rounded-full ${c.color} ${c.active ? "ring-2 ring-gray-900 ring-offset-2" : ""}`} />
                ))}
              </div>
            </div>

            {/* ---------------------------------------------------------- */}
            {/* Size Selector                                               */}
            {/* Size pills that reflect Butter's recommendation.            */}
            {/* When resultReady=true, the recommended size gets a yellow   */}
            {/* highlight and a checkmark badge. No Butter UI is injected   */}
            {/* into the DOM here - the recommendation lives in the panel.  */}
            {/* ---------------------------------------------------------- */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-900">Size</p>
                <button onClick={() => setShowSizeGuide(true)} className="text-xs text-gray-400 underline underline-offset-2 transition-colors hover:text-gray-600">Size Guide</button>
              </div>

              <div className="mt-3 grid grid-cols-6 gap-2">
                {SIZES.map((s) => {
                  const recommended = s === "M" && resultReady // BACKEND TODO: Compare to API result
                  return (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`relative rounded-lg border-2 py-2.5 text-center text-sm font-medium transition-all ${
                        selectedSize === s
                          ? "border-gray-900 bg-gray-900 text-white"
                          : recommended
                            ? "border-[hsl(51,100%,50%)] bg-[hsl(51,100%,50%)]/10 text-gray-900"
                            : "border-gray-200 text-gray-700 hover:border-gray-400"
                      }`}
                    >
                      {s}
                      {/* Checkmark badge on recommended size */}
                      {recommended && selectedSize !== s && (
                        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(51,100%,50%)] text-[8px] font-black text-[hsl(0,0%,7%)]">
                          &#x2713;
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Add to cart CTA */}
            <button className="mt-6 w-full rounded-full bg-gray-900 py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
              Add to Cart
            </button>

            {/* Shipping & returns info */}
            <div className="mt-6 space-y-3 border-t border-gray-100 pt-6">
              <div className="flex items-center gap-3">
                <Truck className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-500">Free shipping on orders over $50</span>
              </div>
              <div className="flex items-center gap-3">
                <RotateCcw className="h-4 w-4 text-gray-400" />
                <span className="text-xs text-gray-500">Free 30-day returns</span>
              </div>
            </div>

            {/* Product description */}
            <div className="mt-6 border-t border-gray-100 pt-6">
              <h3 className="text-sm font-medium text-gray-900">Product Details</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Our Essential Crew Neck T-Shirt is crafted from 100% organic cotton with a relaxed, comfortable fit. 
                Features a reinforced collar, double-stitched hems, and a soft-washed finish for that broken-in feel from day one.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
