"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { X, User, Ruler, Settings, RefreshCw, Check, ArrowLeftRight, ChevronDown, ChevronUp } from "lucide-react"

// ─── Types ─────────────────────────────────────────────────────────────────

type Gender = "male" | "female"

interface BrandSizeEntry {
  brandId: string
  name: string
  sizes: Record<string, string> // category -> size
}

interface ProfileData {
  name: string
  gender: Gender
  heightFt: number
  heightIn: number
  weight: number
  topsFit: string
  pantsFit: string
  brands: BrandSizeEntry[]
  // optional body measurements (from detail-gate)
  measurements?: {
    chestOrBust?: number
    shoulders?: number
    neckCircumference?: number
    armLength?: number
    waist?: number
    inseam?: number
    hips?: number
    thigh?: number
    suitChest?: number
    suitJacketLength?: number
    shortsWaist?: number
    shortsInseam?: number
    bandSize?: number
    cupSize?: string
    naturalWaist?: number
    dressLength?: number
    underwearWaist?: number
  }
}

// ─── Size Options (mirrors onboarding) ─────────────────────────────────────

const SIZE_OPTIONS: Record<string, string[]> = {
  Tops: ["XXS", "XS", "S", "M", "L", "XL", "XXL"],
  Pants: ["23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "34", "36", "38", "40"],
  Dresses: ["00", "0", "2", "4", "6", "8", "10", "12", "14", "16"],
  Shoes: ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "11.5", "12", "13"],
  Bras: ["30A", "30B", "30C", "32A", "32B", "32C", "32D", "32DD", "34A", "34B", "34C", "34D", "34DD", "36B", "36C", "36D", "36DD", "38C", "38D"],
  Swimwear: ["XXS", "XS", "S", "M", "L", "XL"],
  Lingerie: ["XXS", "XS", "S", "M", "L", "XL"],
}

// ─── Mock Profiles ─────────────────────────────────────────────────────────

const MALE_PROFILE: ProfileData = {
  name: "Alex Rivera",
  gender: "male",
  heightFt: 5,
  heightIn: 8,
  weight: 160,
  topsFit: "Regular",
  pantsFit: "Regular",
  brands: [
    { brandId: "nike", name: "Nike", sizes: { Tops: "M", Pants: "32", Shoes: "10" } },
    { brandId: "levis", name: "Levi's", sizes: { Tops: "M", Pants: "32" } },
    { brandId: "ralph-lauren", name: "Polo Ralph Lauren", sizes: { Tops: "M", Pants: "32" } },
    { brandId: "lululemon-m", name: "Lululemon", sizes: { Tops: "M", Pants: "32" } },
    { brandId: "patagonia", name: "Patagonia", sizes: { Tops: "M", Pants: "32" } },
    { brandId: "under-armour", name: "Under Armour", sizes: { Tops: "M", Pants: "32", Shoes: "10" } },
  ],
  measurements: {
    chestOrBust: 38,
    shoulders: 18,
    neckCircumference: 15,
    armLength: 25,
    waist: 32,
    inseam: 30,
    hips: 38,
    thigh: 22,
  },
}

const FEMALE_PROFILE: ProfileData = {
  name: "Mia Chen",
  gender: "female",
  heightFt: 5,
  heightIn: 4,
  weight: 130,
  topsFit: "Fitted",
  pantsFit: "Slim",
  brands: [
    { brandId: "lululemon", name: "Lululemon", sizes: { Tops: "S", Pants: "26" } },
    { brandId: "zara", name: "Zara", sizes: { Tops: "S", Pants: "26", Dresses: "4" } },
    { brandId: "skims", name: "Skims", sizes: { Tops: "S", Dresses: "S", Bras: "32C", Lingerie: "S" } },
    { brandId: "aritzia", name: "Aritzia", sizes: { Tops: "S", Pants: "26", Dresses: "2" } },
    { brandId: "alo", name: "Alo", sizes: { Tops: "S", Pants: "S" } },
    { brandId: "freepeople", name: "Free People", sizes: { Tops: "S", Pants: "26", Dresses: "4", Bras: "32B" } },
  ],
  measurements: {
    chestOrBust: 34,
    shoulders: 15,
    waist: 27,
    inseam: 28,
    hips: 37,
    bandSize: 32,
    cupSize: "B",
    naturalWaist: 26,
    dressLength: 36,
  },
}

// ─── Recent Sizes ──────────────────────────────────────────────────────────

const RECENT_SIZES_MALE = [
  { brand: "Nike", item: "Dri-FIT Tee", size: "M", confidence: 4, date: "2 hrs ago", url: "https://www.nike.com" },
  { brand: "Levi's", item: "501 Original Jeans", size: "32x30", confidence: 5, date: "Yesterday", url: "https://www.levi.com" },
  { brand: "Lululemon", item: "ABC Jogger", size: "32", confidence: 5, date: "2 days ago", url: "https://www.lululemon.com" },
  { brand: "Patagonia", item: "Better Sweater", size: "M", confidence: 4, date: "3 days ago", url: "https://www.patagonia.com" },
  { brand: "Under Armour", item: "Tech Polo", size: "M", confidence: 4, date: "3 days ago", url: "https://www.underarmour.com" },
  { brand: "Ralph Lauren", item: "Custom Fit Oxford", size: "M", confidence: 5, date: "4 days ago", url: "https://www.ralphlauren.com" },
  { brand: "The North Face", item: "Nuptse Jacket", size: "M", confidence: 4, date: "5 days ago", url: "https://www.thenorthface.com" },
  { brand: "Bonobos", item: "Stretch Chinos", size: "32", confidence: 5, date: "1 week ago", url: "https://www.bonobos.com" },
  { brand: "Carhartt", item: "Pocket Tee", size: "M", confidence: 3, date: "2 weeks ago", url: "https://www.carhartt.com" },
]

const RECENT_SIZES_FEMALE = [
  { brand: "Lululemon", item: "Align Leggings", size: "S", confidence: 5, date: "1 hr ago", url: "https://www.lululemon.com" },
  { brand: "Zara", item: "Wrap Dress", size: "4", confidence: 5, date: "3 hrs ago", url: "https://www.zara.com" },
  { brand: "H&M", item: "Linen Midi Dress", size: "4", confidence: 4, date: "Yesterday", url: "https://www.hm.com" },
  { brand: "Skims", item: "Fits Everybody Bra", size: "32C", confidence: 5, date: "Yesterday", url: "https://www.skims.com" },
  { brand: "Alo", item: "Airlift Legging", size: "S", confidence: 4, date: "2 days ago", url: "https://www.aloyoga.com" },
  { brand: "Aritzia", item: "Effortless Pant", size: "26", confidence: 5, date: "3 days ago", url: "https://www.aritzia.com" },
  { brand: "Free People", item: "Intimately Bralette", size: "S", confidence: 4, date: "4 days ago", url: "https://www.freepeople.com" },
  { brand: "Abercrombie", item: "Curve Love Jean", size: "26", confidence: 3, date: "5 days ago", url: "https://www.abercrombie.com" },
  { brand: "Gymshark", item: "Vital Seamless Top", size: "S", confidence: 4, date: "1 week ago", url: "https://www.gymshark.com" },
  ]

// ─── Body Measurement Sections ─────────────────────────────────────────────

interface MeasRow { label: string; key: string; unit: string }
interface MeasSection { title: string; genderFilter?: Gender; rows: MeasRow[] }

const BODY_SECTIONS: MeasSection[] = [
  {
    title: "Body Metrics",
    rows: [
      { label: "Height", key: "_height", unit: "" },
      { label: "Weight", key: "_weight", unit: "lb" },
    ],
  },
  {
    title: "Upper Body",
    rows: [
      { label: "Chest", key: "chestOrBust", unit: "in" },
      { label: "Shoulders", key: "shoulders", unit: "in" },
      { label: "Neck", key: "neckCircumference", unit: "in" },
      { label: "Arm Length", key: "armLength", unit: "in" },
    ],
  },
  {
    title: "Lower Body",
    rows: [
      { label: "Waist", key: "waist", unit: "in" },
      { label: "Inseam", key: "inseam", unit: "in" },
      { label: "Hips", key: "hips", unit: "in" },
      { label: "Thigh", key: "thigh", unit: "in" },
    ],
  },
  {
    title: "Bras",
    genderFilter: "female",
    rows: [
      { label: "Band Size", key: "bandSize", unit: "in" },
      { label: "Cup Size", key: "cupSize", unit: "" },
    ],
  },
  {
    title: "Dresses",
    genderFilter: "female",
    rows: [
      { label: "Natural Waist", key: "naturalWaist", unit: "in" },
      { label: "Dress Length", key: "dressLength", unit: "in" },
    ],
  },
]

// ─── Component ─────────────────────────────────────────────────────────────

type Tab = "home" | "sizes" | "settings"

export default function DropdownPage() {
  const [showPopup, setShowPopup] = useState(true)
  const [tab, setTab] = useState<Tab>("home")
  const [isMaleProfile, setIsMaleProfile] = useState(true)
  const [profile, setProfile] = useState<ProfileData>(MALE_PROFILE)
  const [editingBrand, setEditingBrand] = useState<string | null>(null)
  const [editSizes, setEditSizes] = useState<Record<string, string>>({})
  const [showMeasurements, setShowMeasurements] = useState(false)
  const [editingMeasSection, setEditingMeasSection] = useState<string | null>(null)
  const [measDraft, setMeasDraft] = useState<Record<string, string>>({})
  const [syncing, setSyncing] = useState(false)

  const handleSync = useCallback(() => {
    if (syncing) return
    setSyncing(true)
    setTimeout(() => setSyncing(false), 1200)
  }, [syncing])

  const recentSizes = isMaleProfile ? RECENT_SIZES_MALE : RECENT_SIZES_FEMALE

  const switchProfile = useCallback(() => {
    const next = !isMaleProfile
    setIsMaleProfile(next)
    setProfile(next ? MALE_PROFILE : FEMALE_PROFILE)
    setEditingBrand(null)
    setShowMeasurements(false)
  }, [isMaleProfile])

  const startBrandEdit = useCallback((brandId: string, currentSizes: Record<string, string>) => {
    setEditingBrand(brandId)
    setEditSizes({ ...currentSizes })
  }, [])

  const saveBrandEdit = useCallback(() => {
    if (!editingBrand) return
    setProfile((prev) => ({
      ...prev,
      brands: prev.brands.map((b) =>
        b.brandId === editingBrand ? { ...b, sizes: { ...editSizes } } : b
      ),
    }))
    setEditingBrand(null)
    setEditSizes({})
  }, [editingBrand, editSizes])

  const startMeasEdit = useCallback((sectionTitle: string, rows: MeasRow[]) => {
    setEditingMeasSection(sectionTitle)
    const draft: Record<string, string> = {}
    rows.forEach((r) => {
      if (r.key === "_height") {
        draft["_heightFt"] = String(profile.heightFt)
        draft["_heightIn"] = String(profile.heightIn)
      } else if (r.key === "_weight") {
        draft["_weight"] = String(profile.weight)
      } else {
        const m = profile.measurements
        const val = m ? (m as Record<string, unknown>)[r.key] : ""
        draft[r.key] = val ? String(val) : ""
      }
    })
    setMeasDraft(draft)
  }, [profile])

  const saveMeasEdit = useCallback(() => {
    setProfile((prev) => {
      const updated = { ...prev }
      if (measDraft["_heightFt"]) updated.heightFt = Number(measDraft["_heightFt"]) || prev.heightFt
      if (measDraft["_heightIn"]) updated.heightIn = Number(measDraft["_heightIn"]) || prev.heightIn
      if (measDraft["_weight"]) updated.weight = Number(measDraft["_weight"]) || prev.weight
      const newMeas = { ...prev.measurements } as Record<string, unknown>
      Object.entries(measDraft).forEach(([k, v]) => {
        if (!k.startsWith("_") && v) {
          newMeas[k] = k === "cupSize" ? v : Number(v) || 0
        }
      })
      updated.measurements = newMeas as ProfileData["measurements"]
      return updated
    })
    setEditingMeasSection(null)
    setMeasDraft({})
  }, [measDraft])

  function getMeasValue(key: string): string {
    if (key === "_height") return `${profile.heightFt}'${profile.heightIn}"`
    if (key === "_weight") return `${profile.weight} lb`
    const m = profile.measurements
    if (!m) return "--"
    const val = (m as Record<string, unknown>)[key]
    if (val === undefined || val === null || val === 0) return "--"
    return String(val)
  }

  const visibleBodySections = BODY_SECTIONS.filter(
    (s) => !s.genderFilter || s.genderFilter === profile.gender
  )

  const hasMeasurements = profile.measurements && Object.values(profile.measurements).some((v) => v)

  return (
    <div className="relative flex min-h-screen items-start justify-end bg-gray-100 p-4 pt-8 sm:p-8 sm:pt-12">
      {/* Simulated browser chrome */}
      <div className="pointer-events-none fixed left-0 top-0 flex h-8 w-full items-center border-b border-gray-200 bg-white px-4">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
        </div>
        <div className="mx-auto flex h-5 w-64 items-center justify-center rounded bg-gray-100 text-[10px] text-gray-400">
          store.example.com/product/tee
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded bg-[hsl(51,100%,50%)] text-[8px]">
            <span className="leading-none">&#x1F9C8;</span>
          </div>
        </div>
      </div>

      {/* Back link */}
      <Link
        href="/dashboard"
        className="fixed left-4 top-12 z-10 text-xs font-medium text-gray-400 transition-colors hover:text-gray-600"
      >
        &larr; Back to Dashboard
      </Link>

      {/* Extension popup */}
      {showPopup && (
        <div className="mt-4 w-full max-w-[360px] animate-in slide-in-from-top-2 fade-in overflow-hidden rounded-2xl border border-[hsl(0,0%,20%)] bg-[hsl(0,0%,9%)] shadow-2xl duration-300">

          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="text-sm font-bold text-white">butter</span>
            <div className="flex items-center gap-1">
              <button
                onClick={switchProfile}
                className="flex h-6 items-center gap-1 rounded-full px-2 text-white/40 transition-colors hover:bg-white/10 hover:text-[hsl(51,100%,50%)]"
                aria-label="Switch profile"
                title={isMaleProfile ? "Switch to female profile" : "Switch to male profile"}
              >
                <ArrowLeftRight className="h-3 w-3" />
                <span className="text-[9px] font-medium">{isMaleProfile ? "M" : "F"}</span>
              </button>
              <button
                onClick={() => setShowPopup(false)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Tab nav */}
          <div className="flex border-b border-white/10">
            {([
              { key: "home" as Tab, icon: User, label: "Home" },
              { key: "sizes" as Tab, icon: Ruler, label: "Sizes" },
              { key: "settings" as Tab, icon: Settings, label: "Settings" },
            ]).map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => { setTab(key); setEditingBrand(null) }}
                className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[11px] font-medium transition-colors ${
                  tab === key
                    ? "border-b-2 border-[hsl(51,100%,50%)] text-[hsl(51,100%,50%)]"
                    : "text-white/40 hover:text-white/60"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="max-h-[440px] overflow-y-auto">

            {/* ── Home tab ── */}
            {tab === "home" && (
              <div className="p-4">
                {/* Profile card */}
                <div className="rounded-xl bg-white/5 p-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{profile.name}</h3>
                    <p className="mt-0.5 text-[11px] text-white/40">
                      {profile.heightFt}&apos;{profile.heightIn}&quot; &middot; {profile.weight} lb &middot; {profile.gender === "male" ? "Male" : "Female"}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <svg className="h-3 w-3 text-white/30" viewBox="0 0 24 24" fill="none"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    <span className="text-[10px] text-white/30">{isMaleProfile ? "alex.rivera@gmail.com" : "mia.chen@gmail.com"}</span>
                  </div>

                </div>

                {/* Status: Shows Active when on a product page, In-Active otherwise */}
                {isMaleProfile ? (
                  <div className="mt-3 rounded-xl border border-[hsl(51,100%,50%)]/20 bg-[hsl(51,100%,50%)]/5 p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 animate-pulse rounded-full bg-[hsl(51,100%,50%)]" />
                      <span className="text-xs font-medium text-[hsl(51,100%,50%)]">Active on this page</span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-white/50">
                      Butter detected a product page. Click the Butter icon on the side of the page to open your size recommendation.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-red-500/20 bg-red-500/5 p-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-red-500" />
                      <span className="text-xs font-medium text-red-400">In-Active on this page</span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-white/50">
                      Butter has not detected this as a product page.
                    </p>
                  </div>
                )}

                {/* Recent sizes */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-white/30">Recent</h4>
                    <button
                      onClick={handleSync}
                      disabled={syncing}
                      className="flex items-center gap-0.5 text-[10px] text-white/30 transition-colors hover:text-white/50 disabled:opacity-50"
                    >
                      <RefreshCw className={`h-2.5 w-2.5 ${syncing ? "animate-spin" : ""}`} /> {syncing ? "Syncing..." : "Sync"}
                    </button>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {recentSizes.map((r, i) => (
                      <a
                        key={i}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex cursor-pointer items-center justify-between rounded-lg bg-white/5 px-3 py-2.5 transition-colors hover:bg-[hsl(51,100%,50%)]/10 hover:ring-1 hover:ring-[hsl(51,100%,50%)]/20"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-white">{r.brand}</span>
                            <span className="text-[10px] text-white/30">{r.date}</span>
                            <svg className="h-2.5 w-2.5 text-white/0 transition-colors group-hover:text-white/40" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                          </div>
                          <p className="mt-0.5 text-[11px] text-white/40">{r.item}</p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="flex w-20 flex-col gap-0.5">
                            <span className="text-right text-[9px] font-bold text-white/40">{Math.round(r.confidence * 20)}%</span>
                            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-[hsl(51,100%,50%)] transition-all duration-500"
                                style={{ width: `${r.confidence * 20}%` }}
                              />
                            </div>
                          </div>
                          <span className="min-w-[28px] rounded bg-[hsl(51,100%,50%)]/15 px-1.5 py-0.5 text-center text-[11px] font-bold text-[hsl(51,100%,50%)]">
                            {r.size}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Sizes tab ── */}
            {tab === "sizes" && (
              <div className="p-4 space-y-3">
                {/* Brand sizes - primary */}
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-white/30">Your Brand Sizes</h4>

                {profile.brands.map((brand) => {
                  const isEditing = editingBrand === brand.brandId
                  const categories = Object.keys(brand.sizes)
                  return (
                    <div
                      key={brand.brandId}
                      className={`rounded-xl border p-3 transition-all ${
                        isEditing
                          ? "border-[hsl(51,100%,50%)]/30 bg-[hsl(51,100%,50%)]/5"
                          : "border-white/10 bg-white/[0.03] hover:border-[hsl(51,100%,50%)]/25 hover:bg-[hsl(51,100%,50%)]/[0.03]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-white">{brand.name}</h5>
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => { setEditingBrand(null); setEditSizes({}) }}
                              className="text-[10px] font-medium text-white/40 underline underline-offset-2 hover:text-white/60"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={saveBrandEdit}
                              className="flex items-center gap-0.5 rounded-full bg-[hsl(51,100%,50%)] px-2 py-0.5 text-[10px] font-bold text-[hsl(0,0%,7%)] transition-opacity hover:opacity-80"
                            >
                              <Check className="h-2.5 w-2.5" /> Save
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startBrandEdit(brand.brandId, brand.sizes)}
                            className="text-[10px] font-semibold text-white/50 underline underline-offset-2 transition-colors hover:text-[hsl(51,100%,50%)]"
                          >
                            Edit
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        /* Edit mode: size pills per category */
                        <div className="mt-2.5 space-y-2.5">
                          {categories.map((cat) => {
                            const options = SIZE_OPTIONS[cat] || []
                            return (
                              <div key={cat}>
                                <span className="text-[10px] font-medium text-white/40">{cat}</span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {options.map((s) => (
                                    <button
                                      key={s}
                                      onClick={() => setEditSizes((prev) => ({ ...prev, [cat]: prev[cat] === s ? "" : s }))}
                                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition-all ${
                                        editSizes[cat] === s
                                          ? "bg-[hsl(51,100%,50%)] text-[hsl(0,0%,7%)] ring-2 ring-[hsl(51,100%,50%)]/30"
                                          : "bg-white/10 text-white/50 hover:bg-white/15"
                                      }`}
                                    >
                                      {s}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        /* View mode: compact size chips */
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {categories.map((cat) => (
                            <span
                              key={cat}
                              className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60"
                            >
                              <span className="text-white/30">{cat}:</span>{" "}
                              <span className="font-bold text-white">{brand.sizes[cat]}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Fit preference */}
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-white/30">Fit Preference</h5>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
                      <span className="text-white/30">Tops:</span>{" "}
                      <span className="font-bold text-white">{profile.topsFit}</span>
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
                      <span className="text-white/30">Pants:</span>{" "}
                      <span className="font-bold text-white">{profile.pantsFit}</span>
                    </span>
                  </div>
                </div>

                {/* Body measurements (secondary/collapsible) */}
                {hasMeasurements && (
                  <div>
                    <button
                      onClick={() => setShowMeasurements(!showMeasurements)}
                      className="flex w-full items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-[11px] font-medium text-white/40 transition-colors hover:bg-white/10 hover:text-white/60"
                    >
                      <span>Body Measurements</span>
                      {showMeasurements ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                    </button>
                    {showMeasurements && (
                      <div className="mt-2 space-y-2.5">
                        {visibleBodySections.map((section) => {
                          const isEditing = editingMeasSection === section.title
                          return (
                            <div
                              key={section.title}
                              className={`rounded-xl border p-3 transition-all ${
                                isEditing
                                  ? "border-[hsl(51,100%,50%)]/30 bg-[hsl(51,100%,50%)]/5"
                                  : "border-white/10 bg-white/[0.03] hover:border-[hsl(51,100%,50%)]/25 hover:bg-[hsl(51,100%,50%)]/[0.03]"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <h5 className="text-[10px] font-bold uppercase tracking-wider text-white/30">{section.title}</h5>
                                {isEditing ? (
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={() => { setEditingMeasSection(null); setMeasDraft({}) }}
                                      className="text-[10px] font-medium text-white/40 underline underline-offset-2 hover:text-white/60"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      onClick={saveMeasEdit}
                                      className="flex items-center gap-0.5 rounded-full bg-[hsl(51,100%,50%)] px-2 py-0.5 text-[10px] font-bold text-[hsl(0,0%,7%)] transition-opacity hover:opacity-80"
                                    >
                                      <Check className="h-2.5 w-2.5" /> Save
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => startMeasEdit(section.title, section.rows)}
                                    className="text-[10px] font-semibold text-white/50 underline underline-offset-2 transition-colors hover:text-[hsl(51,100%,50%)]"
                                  >
                                    Edit
                                  </button>
                                )}
                              </div>
                              <div className="mt-1.5 divide-y divide-white/5">
                                {section.rows.map((row) => {
                                  if (isEditing) {
                                    if (row.key === "_height") {
                                      return (
                                        <div key={row.key} className="flex items-center justify-between py-1.5">
                                          <span className="text-[11px] text-white/50">{row.label}</span>
                                          <div className="flex items-center gap-1">
                                            <input
                                              type="number"
                                              value={measDraft["_heightFt"] || ""}
                                              onChange={(e) => setMeasDraft((p) => ({ ...p, _heightFt: e.target.value }))}
                                              className="w-10 rounded bg-white/10 px-1.5 py-0.5 text-right text-[11px] font-bold text-white outline-none focus:ring-1 focus:ring-[hsl(51,100%,50%)]"
                                            />
                                            <span className="text-[10px] text-white/30">ft</span>
                                            <input
                                              type="number"
                                              value={measDraft["_heightIn"] || ""}
                                              onChange={(e) => setMeasDraft((p) => ({ ...p, _heightIn: e.target.value }))}
                                              className="w-10 rounded bg-white/10 px-1.5 py-0.5 text-right text-[11px] font-bold text-white outline-none focus:ring-1 focus:ring-[hsl(51,100%,50%)]"
                                            />
                                            <span className="text-[10px] text-white/30">in</span>
                                          </div>
                                        </div>
                                      )
                                    }
                                    if (row.key === "cupSize") {
                                      return (
                                        <div key={row.key} className="flex items-center justify-between py-1.5">
                                          <span className="text-[11px] text-white/50">{row.label}</span>
                                          <div className="flex gap-1">
                                            {["A", "B", "C", "D", "DD"].map((cup) => (
                                              <button
                                                key={cup}
                                                onClick={() => setMeasDraft((p) => ({ ...p, cupSize: cup }))}
                                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition-all ${
                                                  measDraft.cupSize === cup
                                                    ? "bg-[hsl(51,100%,50%)] text-[hsl(0,0%,7%)]"
                                                    : "bg-white/10 text-white/50 hover:bg-white/15"
                                                }`}
                                              >
                                                {cup}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                      )
                                    }
                                    return (
                                      <div key={row.key} className="flex items-center justify-between py-1.5">
                                        <span className="text-[11px] text-white/50">{row.label}</span>
                                        <div className="flex items-center gap-1">
                                          <input
                                            type="number"
                                            value={measDraft[row.key] || ""}
                                            onChange={(e) => setMeasDraft((p) => ({ ...p, [row.key]: e.target.value }))}
                                            className="w-14 rounded bg-white/10 px-1.5 py-0.5 text-right text-[11px] font-bold text-white outline-none focus:ring-1 focus:ring-[hsl(51,100%,50%)]"
                                          />
                                          {row.unit && <span className="text-[10px] text-white/30">{row.unit}</span>}
                                        </div>
                                      </div>
                                    )
                                  }
                                  const val = getMeasValue(row.key)
                                  return (
                                    <div key={row.key} className="flex items-center justify-between py-1.5">
                                      <span className="text-[11px] text-white/50">{row.label}</span>
                                      <span className={`text-[11px] font-bold ${val === "--" ? "text-white/20" : "text-white"}`}>
                                        {val}{val !== "--" && row.unit ? ` ${row.unit}` : ""}
                                      </span>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Settings tab ── */}
            {tab === "settings" && (
              <div className="space-y-3 p-4">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-white/30">Preferences</h4>

                {[
                  { label: "Auto-detect product pages", on: true },
                  { label: "Show size badge on buttons", on: true },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2.5">
                    <span className="text-xs text-white/60">{s.label}</span>
                    <div
                      className={`h-5 w-9 rounded-full p-0.5 transition-colors ${
                        s.on ? "bg-[hsl(51,100%,50%)]" : "bg-white/15"
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          s.on ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </div>
                ))}

                <div className="mt-2 rounded-xl bg-white/5 p-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-white/30">Account</h4>
                  <div className="mt-2 space-y-1.5 text-xs text-white/50">
                    <div className="flex justify-between">
                      <span>Signed in as</span>
                      <span className="text-white/60">{isMaleProfile ? "alex.rivera@gmail.com" : "mia.chen@gmail.com"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Version</span>
                      <span className="font-mono text-white/40">v1.0</span>
                    </div>
                  </div>
                </div>

                <a
                  href="mailto:peacemakerbak@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/5 py-2.5 text-[11px] font-medium text-white/40 transition-colors hover:bg-[hsl(51,100%,50%)]/10 hover:text-[hsl(51,100%,50%)]"
                >
                  <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  Contact Customer Support
                </a>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-white/10 px-4 py-2">
            <p className="text-center text-[9px] text-white/20">Butter v1.0</p>
          </div>
        </div>
      )}

      {/* Reopen button */}
      {!showPopup && (
        <button
          onClick={() => setShowPopup(true)}
          className="mt-4 flex items-center gap-2 rounded-full bg-[hsl(0,0%,9%)] px-4 py-2 text-xs font-bold text-[hsl(51,100%,50%)] shadow-lg transition-transform hover:scale-105"
        >
          <span className="text-sm leading-none">&#x1F9C8;</span>
          Open Butter
        </button>
      )}
    </div>
  )
}
