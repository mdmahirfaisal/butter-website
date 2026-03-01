"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import confetti from "canvas-confetti"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Slider } from "@/components/ui/slider"
import {
  Ruler,
  User,
  Shirt,
  ArrowRight,
  Check,
  Info,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
} from "lucide-react"

// ── Types ────────────────────────────────────────

type Gender = "female" | "male" | null
type FitPreference = "Slim" | "Regular" | "Relaxed"
type UnitSystem = "imperial" | "metric"

interface BrandDef {
  id: string
  name: string
  gender: "both" | "male" | "female"
  categories: string[]
}

interface BrandSizeEntry {
  brandId: string
  sizes: Record<string, string> // category -> size
  noClue: Record<string, boolean> // category -> no clue
}

interface OnboardingData {
  basics: {
    gender: Gender
    unitSystem: UnitSystem
  }
  bodyMetrics: {
    heightFt: number
    heightIn: number
    weight: number
    heightAdjusted: boolean
    weightAdjusted: boolean
  }
  measurements: {
    tops: {
      chestOrBust: number
      shoulders: number
      armLength: number
      neckCircumference: number
    }
    bottoms: {
      waist: number
      inseam: number
      hips: number
      thigh: number
    }
    special: {
      bandSize: number
      cupSize: string
      lingerieBandSize: number
      lingerieCupSize: string
      dressLength: number
      naturalWaist: number
      suitChest: number
      suitJacketLength: number
      shortsInseam: number
      shortsWaist: number
      underwearWaist: number
    }
  }
  preferences: {
    topsFit: FitPreference
    pantsFit: FitPreference
    selectedBrands: BrandSizeEntry[]
    butterAiOptIn: boolean
  }
  idkFields?: Record<string, boolean>
}

type IdkFields = Record<string, boolean>

// ── Brand Data ──────────────────────────────────────────────────────────────

const CATEGORY_IDK_KEYS: Record<string, string[]> = {
  Tops: ["chestOrBust", "shoulders", "armLength"],
  Pants: ["waist", "inseam", "hips", "thigh"],
  Dresses: ["naturalWaist", "dressLength", "hips"],
  Bras: ["bandSize", "cupSize"],
  Lingerie: ["lingerieBandSize", "lingerieCupSize"],
  Suits: ["suitChest", "jacketLength", "suitNeck"],
  Shorts: ["shortsWaist", "shortsInseam"],
  Underwear: ["underwearWaist", "hips"],
}

function getMeasurementValue(key: string, m: OnboardingData["measurements"]) {
  if (key === "suitNeck" || key === "neck") key = "neckCircumference";
  if (key in m.tops) return (m.tops as any)[key];
  if (key in m.bottoms) return (m.bottoms as any)[key];
  if (key in m.special) return (m.special as any)[key];
  return undefined;
}

const ALL_BRANDS: BrandDef[] = [
  // ── Male brands ──
  { id: "gymshark-m", name: "Gymshark", gender: "male", categories: ["Tops", "Pants"] },
  { id: "nike", name: "Nike", gender: "male", categories: ["Tops", "Pants"] },
  { id: "adidas", name: "Adidas", gender: "male", categories: ["Tops", "Pants"] },
  { id: "patagonia", name: "Patagonia", gender: "male", categories: ["Tops", "Pants"] },
  { id: "north-face", name: "The North Face", gender: "male", categories: ["Tops", "Pants"] },
  { id: "off-white", name: "Off-White", gender: "male", categories: ["Tops", "Pants"] },
  { id: "pacsun-m", name: "PacSun", gender: "male", categories: ["Tops", "Pants"] },
  { id: "abercrombie-m", name: "Abercrombie", gender: "male", categories: ["Tops", "Pants"] },
  { id: "american-eagle-m", name: "American Eagle", gender: "male", categories: ["Tops", "Pants"] },
  { id: "hm-m", name: "H&M", gender: "male", categories: ["Tops", "Pants"] },
  { id: "zara-m", name: "Zara", gender: "male", categories: ["Tops", "Pants"] },
  { id: "uniqlo-m", name: "Uniqlo", gender: "male", categories: ["Tops", "Pants"] },
  { id: "gap-m", name: "Gap", gender: "male", categories: ["Tops", "Pants"] },
  { id: "ralph-lauren", name: "Ralph Lauren", gender: "male", categories: ["Tops", "Pants"] },
  { id: "lululemon-m", name: "Lululemon", gender: "male", categories: ["Tops", "Pants"] },
  { id: "under-armour", name: "Under Armour", gender: "male", categories: ["Tops", "Pants"] },
  { id: "levis", name: "Levi's", gender: "male", categories: ["Tops", "Pants"] },
  { id: "carhartt", name: "Carhartt", gender: "male", categories: ["Tops", "Pants"] },
  { id: "supreme", name: "Supreme", gender: "male", categories: ["Tops", "Pants"] },
  { id: "jcrew-m", name: "J.Crew", gender: "male", categories: ["Tops", "Pants"] },

  // ── Female brands ──
  { id: "zara", name: "Zara", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "alo", name: "Alo", gender: "female", categories: ["Tops", "Pants"] },
  { id: "hm", name: "H&M", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "anthropologie", name: "Anthropologie", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "lululemon", name: "Lululemon", gender: "female", categories: ["Tops", "Pants"] },
  { id: "aritzia", name: "Aritzia", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "skims", name: "Skims", gender: "female", categories: ["Tops", "Dresses", "Bras", "Lingerie"] },
  { id: "gymshark", name: "Gymshark", gender: "female", categories: ["Tops", "Pants"] },
  { id: "freepeople", name: "Free People", gender: "female", categories: ["Tops", "Pants", "Dresses", "Bras"] },
  { id: "american-eagle", name: "American Eagle", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "uniqlo", name: "Uniqlo", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "abercrombie", name: "Abercrombie", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "urban-outfitters", name: "Urban Outfitters", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "forever21", name: "Forever 21", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "victorias-secret", name: "Victoria's Secret", gender: "female", categories: ["Bras", "Lingerie"] },
  { id: "pacsun", name: "PACSUN", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "hollister", name: "Hollister", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "aerie", name: "Aerie", gender: "female", categories: ["Tops", "Pants", "Bras", "Lingerie"] },
  { id: "old-navy", name: "Old Navy", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
  { id: "express", name: "Express", gender: "female", categories: ["Tops", "Pants", "Dresses"] },
]

// ── Size Options ────────────────────────────────────────────────────────────

const SIZE_OPTIONS: Record<string, { label: string; hint: string; hintMale?: string; sizes: string[]; info: string }> = {
  Tops: { label: "Tops", hint: "t-shirts, sweaters, blouses", hintMale: "t-shirts, hoodies, jackets", sizes: ["XXS", "XS", "S", "M", "L", "XL", "XXL"], info: "T-shirts, blouses, sweaters, button-downs, and casual shirts." },
  Pants: { label: "Pants", hint: "jeans, trousers, leggings", hintMale: "jeans, chinos, joggers", sizes: ["23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "34", "36", "38", "40"], info: "Jeans, trousers, chinos, joggers, leggings, and sweatpants." },
  Dresses: { label: "Dresses", hint: "dresses, skirts, jumpsuits", sizes: ["00", "0", "2", "4", "6", "8", "10", "12", "14", "16"], info: "Dresses, jumpsuits, rompers, and skirts." },
  Bras: { label: "Bras", hint: "bras, sports bras, bralettes", sizes: ["30A", "30B", "30C", "32A", "32B", "32C", "32D", "32DD", "34A", "34B", "34C", "34D", "34DD", "36B", "36C", "36D", "36DD", "38C", "38D"], info: "Bras, sports bras, and bralettes." },
  Swimwear: { label: "Swimwear", hint: "bikinis, one-pieces, trunks", sizes: ["XXS", "XS", "S", "M", "L", "XL"], info: "Bikinis, one-pieces, swim trunks, and cover-ups." },
  Lingerie: { label: "Lingerie", hint: "underwear, bodysuits, sleepwear", sizes: ["XXS", "XS", "S", "M", "L", "XL"], info: "Underwear, panties, bodysuits, and sleepwear." },
}

// ── Info tooltip content ────────────────────────────────────────────────────

const MEASUREMENT_INFO: Record<string, { title: string; tip: string }> = {
  Height: { title: "Height", tip: "Stand barefoot against a wall. Place a flat object on top of your head and mark the wall. Measure from the floor to the mark." },
  Weight: { title: "Weight", tip: "Weigh yourself in the morning before eating, wearing minimal clothing, for the most accurate result." },
  Chest: { title: "Chest", tip: "Wrap a tape measure around the fullest part of your chest, under your arms. Keep the tape level and snug but not tight." },
  Bust: { title: "Bust", tip: "Wrap a tape measure around the fullest part of your bust. Keep the tape level across your back and snug but not tight." },
  Shoulders: { title: "Shoulders", tip: "Measure from the edge of one shoulder to the other across the back, where your arm meets your torso." },
  Neck: { title: "Neck", tip: "Wrap a tape measure around the base of your neck, where a shirt collar would sit. You should be able to fit one finger between the tape and your neck." },
  "Arm Length": { title: "Arm Length", tip: "Bend your elbow slightly. Measure from the center back of your neck, over your shoulder, down to your wrist bone." },
  Waist: { title: "Waist", tip: "Measure around your natural waistline, which is the narrowest part of your torso, usually just above your belly button." },
  Inseam: { title: "Inseam", tip: "Measure from the crotch seam of a well-fitting pair of pants straight down to the bottom of the leg hem." },
  Hips: { title: "Hips", tip: "Stand with feet together. Measure around the fullest part of your hips and buttocks, keeping the tape level." },
  Thigh: { title: "Thigh", tip: "Measure around the fullest part of your upper thigh, right below the crotch. Keep the tape snug but not tight." },
  "Band Size": { title: "Band Size", tip: "Wrap a tape measure snugly around your ribcage, directly under your bust. The tape should be level all the way around." },
  "Cup Size": { title: "Cup Size", tip: "The cup is determined by the difference between your bust and band measurement. If unsure, try your most comfortable bra size." },
  "Natural Waist": { title: "Natural Waist", tip: "This is the narrowest part of your waist, usually about 1 inch above your belly button. Bend sideways to find the natural crease." },
  "Dress Length": { title: "Dress Length", tip: "Measure from the highest point of your shoulder (near your neck) straight down to where you want the hem to fall." },
  "Suit Chest": { title: "Suit Chest", tip: "Measure around the fullest part of your chest with arms relaxed at your sides. This determines your jacket size number." },
  "Jacket Length": { title: "Jacket Length", tip: "Measure from the base of the back of your neck (where the collar sits) down to where you want the jacket to end, typically mid-palm." },
  "Shorts Waist": { title: "Waist", tip: "Measure around your natural waistline where you typically wear your shorts." },
  "Shorts Inseam": { title: "Inseam", tip: "Measure from the crotch seam to the bottom of the shorts leg. Common lengths: 5\" (short), 7\" (mid), 9\" (long)." },
  "Underwear Waist": { title: "Waist", tip: "Measure around your waist where the waistband of your underwear typically sits." },
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function inToCm(inches: number): number { return Math.round(inches * 2.54 * 10) / 10 }
function lbToKg(lb: number): number { return Math.round(lb * 0.4536 * 10) / 10 }
function feetInchesToCm(ft: number, inches: number): number { return Math.round((ft * 12 + inches) * 2.54 * 10) / 10 }

// ── Step definitions ────────────────────────────────────────────────────────

function getSteps(gender: Gender, wantsDetails: boolean) {
  // Flow: intro -> gender -> body-metrics -> brands -> brand-sizing -> fit-preference -> detail-gate -> [measurements] -> summary -> complete
  const base = ["intro", "gender", "body-metrics", "brands", "brand-sizing", "fit-preference", "detail-gate"] as const

  if (!wantsDetails) {
    return [...base, "summary", "complete"] as string[]
  }

  const measurements = [
    "tops-measurements",
    "pants-measurements",
  ] as const

  const femaleSteps = ["bra-measurements", "dresses-measurements"] as const
  const maleSteps = ["suits-measurements", "shorts-measurements"] as const

  const ending = [
    "underwear-measurements",
    "summary", "complete",
  ] as const

  const g = gender?.toLowerCase()
  if (g === "female") return [...base, ...measurements, ...femaleSteps, ...ending] as string[]
  if (g === "male") return [...base, ...measurements, ...maleSteps, ...ending] as string[]
  return [...base, ...measurements, ...ending] as string[]
}

function getNavSections(gender: Gender, wantsDetails: boolean) {
  const sections = [
    { label: "You", steps: ["gender", "body-metrics"] },
    { label: "Brands", steps: ["brands", "brand-sizing"] },
    { label: "Fit", steps: ["fit-preference"] },
  ]

  const g = gender?.toLowerCase()
  if (wantsDetails) {
    sections.push(
      { label: "Tops", steps: ["tops-measurements"] },
      { label: "Pants", steps: ["pants-measurements"] },
    )
    if (g === "female") {
      sections.push(
        { label: "Bras", steps: ["bra-measurements"] },
        { label: "Dresses", steps: ["dresses-measurements"] },
      )
    } else if (g === "male") {
      sections.push(
        { label: "Suits", steps: ["suits-measurements"] },
        { label: "Shorts", steps: ["shorts-measurements"] },
      )
    }
    sections.push({ label: "Underwear", steps: ["underwear-measurements"] })
  }

  sections.push({ label: "Review", steps: ["summary"] })
  return sections
}

function stepIdkFields(step: string, gender: Gender): string[] {
  const g = gender?.toLowerCase()
  switch (step) {
    case "body-metrics": return ["_height", "_weight"]
    case "tops-measurements":
      return g === "male" ? ["chestOrBust", "shoulders", "neck", "armLength"] : ["chestOrBust", "shoulders", "armLength"]
    case "pants-measurements": return ["waist", "inseam", "hips", "thigh"]
    case "bra-measurements": return ["bandSize", "cupSize"]
    case "dresses-measurements": return ["naturalWaist", "dressLength", "dressHips"]
    case "suits-measurements": return ["suitChest", "jacketLength", "suitNeck"]
    case "shorts-measurements": return ["shortsWaist", "shortsInseam"]
    case "underwear-measurements": return g === "female" ? ["underwearWaist", "underwearHips"] : ["underwearWaist"]
    default: return []
  }
}

// ── SVG Icons ───────────────────────────────────────────────────────────────

function PantsIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 2h16v6l-3 14h-3l-2-10-2 10H7L4 8V2z" /></svg>
}
function BraIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 10c0-3 3-6 6-6s4 2 4 2 1-2 4-2 6 3 6 6" /><path d="M2 10c0 3 3 5 6 5s4-2 4-2 1 2 4 2 6-2 6-5" /><path d="M2 10H1" /><path d="M22 10h1" /><path d="M6 15v4" /><path d="M18 15v4" /></svg>
}
function DressIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8 2h8l-1 6h2l-5 14h-4L5 8h2L8 2z" /></svg>
}
function SuitIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 2l-2 8v12h4v-6h8v6h4V10L18 2H6z" /><path d="M12 2v10" /><path d="M10 6l2 4 2-4" /></svg>
}
function ShortsIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 2h16v6l-2 8h-5l-1-6-1 6H6L4 8V2z" /></svg>
}
function UnderwearIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M4 4h16v4c0 4-2 8-4 10h-2l-2-6-2 6H8c-2-2-4-6-4-10V4z" /></svg>
}

// ── Component ────────────────────────────���─���────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter()
  const [stepIndex, setStepIndex] = useState(0)
  const [showIdkReminder, setShowIdkReminder] = useState(false)
  const [pendingNext, setPendingNext] = useState(false)
  const [wantsDetails, setWantsDetails] = useState(false)

  // Detail-gate inline expansion state
  const [expandedGateGroup, setExpandedGateGroup] = useState<string | null>(null)
  const [completedGateGroups, setCompletedGateGroups] = useState<Set<string>>(new Set())
  const [gateGroupSnapshots, setGateGroupSnapshots] = useState<Record<string, string>>({})
  const [visualGuideCategory, setVisualGuideCategory] = useState<string | null>(null)

  // Brand selection state
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>([])
  const [brandSizingIndex, setBrandSizingIndex] = useState(0)
  const [brandSizes, setBrandSizes] = useState<Record<string, Record<string, string>>>({})
  const [brandNoClue, setBrandNoClue] = useState<Record<string, Record<string, boolean>>>({})

  const [data, setData] = useState<OnboardingData>({
    basics: {
      gender: null,
      unitSystem: "imperial",
    },
    bodyMetrics: {
      heightFt: 5,
      heightIn: 8,
      weight: 160,
      heightAdjusted: false,
      weightAdjusted: false,
    },
    measurements: {
      tops: {
        chestOrBust: 38,
        shoulders: 18,
        armLength: 25,
        neckCircumference: 15,
      },
      bottoms: {
        waist: 32,
        inseam: 30,
        hips: 38,
        thigh: 22,
      },
      special: {
        bandSize: 34,
        cupSize: "C",
        lingerieBandSize: 34,
        lingerieCupSize: "C",
        dressLength: 38,
        naturalWaist: 28,
        suitChest: 40,
        suitJacketLength: 30,
        shortsInseam: 7,
        shortsWaist: 32,
        underwearWaist: 32,
      },
    },
    preferences: {
      topsFit: "Regular",
      pantsFit: "Regular",
      selectedBrands: [],
      butterAiOptIn: false,
    },
  })

  const [idkFields, setIdkFields] = useState<IdkFields>({})
  const [adjustedFields, setAdjustedFields] = useState<Record<string, boolean>>({})
  const markAdjusted = useCallback((field: string) => {
    setAdjustedFields((prev) => ({ ...prev, [field]: true }))
  }, [])
  const toggleIdk = useCallback((field: string) => {
    setIdkFields((prev) => ({ ...prev, [field]: !prev[field] }))
  }, [])

  const steps = useMemo(() => getSteps(data.basics.gender, wantsDetails), [data.basics.gender, wantsDetails])
  const navSections = useMemo(() => getNavSections(data.basics.gender, wantsDetails), [data.basics.gender, wantsDetails])
  const currentStep = steps[stepIndex] || "intro"
  const progress = Math.round((stepIndex / (steps.length - 1)) * 100)
  const isIntroOrComplete = currentStep === "intro" || currentStep === "complete"
  const isMetric = data.basics.unitSystem === "metric"

  // Fire black & yellow confetti when the user hits the complete screen
  useEffect(() => {
    if (currentStep !== "complete") return
    const brandColors = ["#1a1a1a", "#FFD700", "#FFC800", "#333333"]
    const end = Date.now() + 2500
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: brandColors })
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: brandColors })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [currentStep])

  const [allFieldsSkipped, setAllFieldsSkipped] = useState(false)
  const [returnToSummary, setReturnToSummary] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    async function loadExistingData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setIsAuthenticated(false)
        return
      }

      setIsAuthenticated(true)

      if (user?.user_metadata?.profile) {
        const p = user.user_metadata.profile
        const gender = (p.basics?.gender || p.gender || null)
        const unitSystem = (p.basics?.unitSystem || p.unitSystem || "imperial")

        setData((prev) => ({
          ...prev,
          basics: {
            ...prev.basics,
            gender: gender as Gender,
            unitSystem: unitSystem as UnitSystem,
          },
          bodyMetrics: {
            ...prev.bodyMetrics,
            ...p.bodyMetrics,
            heightAdjusted: !!p.isProfileCompleted,
            weightAdjusted: !!p.isProfileCompleted
          },
          measurements: {
            tops: { ...prev.measurements?.tops, ...(p.measurements?.tops || {}) },
            bottoms: { ...prev.measurements?.bottoms, ...(p.measurements?.bottoms || {}) },
            special: { ...prev.measurements?.special, ...(p.measurements?.special || {}) },
          },
          preferences: { ...prev.preferences, ...p.preferences },
        }))

        // Restore selected brands
        const savedBrands = p.preferences?.selectedBrands || []
        setSelectedBrandIds(savedBrands.map((b: any) => b.brandId))

        const bSizes: any = {}
        const bNoClue: any = {}
        savedBrands.forEach((b: any) => {
          bSizes[b.brandId] = b.sizes || {}
          bNoClue[b.brandId] = b.noClue || {}
        })
        setBrandSizes(bSizes)
        setBrandNoClue(bNoClue)

        // Restore measurement fields and compute what's been completed
        const loadedIdk = p.idkFields || {}
        setIdkFields(loadedIdk)

        const m = p.measurements || {}
        const top = m.tops || {}
        const bot = m.bottoms || {}
        const spec = m.special || {}

        // Derived adjusted fields from non-zero values PLUS the idkFields
        const newlyAdjusted: Record<string, boolean> = {
          chestOrBust: !!top.chestOrBust && top.chestOrBust !== 38 || !!loadedIdk["chestOrBust"],
          shoulders: !!top.shoulders && top.shoulders !== 18 || !!loadedIdk["shoulders"],
          armLength: !!top.armLength && top.armLength !== 25 || !!loadedIdk["armLength"],
          neck: !!top.neckCircumference && top.neckCircumference !== 15 || !!loadedIdk["neck"],
          suitNeck: !!top.neckCircumference && top.neckCircumference !== 15 || !!loadedIdk["suitNeck"],

          waist: !!bot.waist && bot.waist !== 32 || !!loadedIdk["waist"],
          inseam: !!bot.inseam && bot.inseam !== 30 || !!loadedIdk["inseam"],
          hips: !!bot.hips && bot.hips !== 38 || !!loadedIdk["hips"],
          thigh: !!bot.thigh && bot.thigh !== 22 || !!loadedIdk["thigh"],

          bandSize: !!spec.bandSize && spec.bandSize !== 34 || !!loadedIdk["bandSize"],
          cupSize: !!spec.cupSize && spec.cupSize !== "C" || !!loadedIdk["cupSize"],
          lingerieBandSize: !!spec.lingerieBandSize && spec.lingerieBandSize !== 34 || !!loadedIdk["lingerieBandSize"],
          lingerieCupSize: !!spec.lingerieCupSize && spec.lingerieCupSize !== "C" || !!loadedIdk["lingerieCupSize"],
          dressLength: !!spec.dressLength && spec.dressLength !== 38 || !!loadedIdk["dressLength"],
          naturalWaist: !!spec.naturalWaist && spec.naturalWaist !== 28 || !!loadedIdk["naturalWaist"],
          dressHips: !!bot.hips && bot.hips !== 38 || !!loadedIdk["dressHips"], // Dress uses bottom.hips

          suitChest: !!spec.suitChest && spec.suitChest !== 40 || !!loadedIdk["suitChest"],
          jacketLength: !!spec.suitJacketLength && spec.suitJacketLength !== 30 || !!loadedIdk["jacketLength"],
          shortsInseam: !!spec.shortsInseam && spec.shortsInseam !== 7 || !!loadedIdk["shortsInseam"],
          shortsWaist: !!spec.shortsWaist && spec.shortsWaist !== 32 || !!loadedIdk["shortsWaist"],

          underwearWaist: !!spec.underwearWaist && spec.underwearWaist !== 32 || !!loadedIdk["underwearWaist"],
          underwearHips: !!bot.hips && bot.hips !== 38 || !!loadedIdk["underwearHips"],
        }
        setAdjustedFields(newlyAdjusted)

        // Automatically mark gate groups as completed if they are fully adjusted
        // based on the same category mapping as `detail-gate` logic
        const completed = new Set<string>()
        const initialSnapshots: Record<string, string> = {}

        Object.entries(CATEGORY_IDK_KEYS).forEach(([cat, keys]) => {
          // newlyAdjusted uses 'dressHips' instead of 'hips', so we map it for the check
          const checkKeys = keys.map(k => k === "hips" && cat === "Dresses" ? "dressHips" : k)
          if (checkKeys.every(k => newlyAdjusted[k])) {
            completed.add(cat)
            const vals: Record<string, any> = {}
            keys.forEach(k => {
              vals[k] = loadedIdk[k] ? "idk" : getMeasurementValue(k, m)
            })
            initialSnapshots[cat] = JSON.stringify(vals)
          }
        })
        setCompletedGateGroups(completed)
        setGateGroupSnapshots(initialSnapshots)

        if (p.isProfileCompleted) {
          const loadedSteps = getSteps(gender as Gender, false)
          setStepIndex(loadedSteps.length - 1)
        }
      }
    }
    loadExistingData()
  }, [supabase])

  /**
   * Listen for profile-updated events from the extension (via sessionSync.ts)
   * so that if the user edits their size in the extension popup while this
   * page is open, the website UI refreshes immediately without a reload.
   */
  useEffect(() => {
    const handleExtensionUpdate = async () => {
      console.log('ButterWeb: Extension notified us of a profile update. Re-fetching...');
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error || !user?.user_metadata?.profile) return

      const p = user.user_metadata.profile
      setData((prev) => ({
        ...prev,
        // Update basics, bodyMetrics, measurements, and preferences from the fresh profile
        basics: { ...prev.basics, ...(p.basics || {}) },
        bodyMetrics: { ...prev.bodyMetrics, ...(p.bodyMetrics || {}) },
        measurements: {
          tops: { ...prev.measurements?.tops, ...(p.measurements?.tops || {}) },
          bottoms: { ...prev.measurements?.bottoms, ...(p.measurements?.bottoms || {}) },
          special: { ...prev.measurements?.special, ...(p.measurements?.special || {}) },
        },
        preferences: { ...prev.preferences, ...(p.preferences || {}) },
      }))

      if (p.idkFields) setIdkFields(p.idkFields)
    }

    window.addEventListener('butter:profile-updated', handleExtensionUpdate)
    return () => window.removeEventListener('butter:profile-updated', handleExtensionUpdate)
  }, [supabase])

  const goToSummary = useCallback(() => {
    const idx = steps.indexOf("summary")
    if (idx >= 0) { setStepIndex(idx); setReturnToSummary(false); setExpandedGateGroup(null) }
  }, [steps])

  const cleanProfileData = (raw: OnboardingData) => {
    const cleaned = JSON.parse(JSON.stringify(raw))
    const m = cleaned.measurements
    const idk = idkFields || {}
    const adj = adjustedFields || {}

    // We only delete if it's NOT adjusted AND NOT in idkFields AND NOT already set to a non-default value.
    // However, the user wants "everything to show" and "not hidden",
    // and they reported data not perfectly updated.
    // Let's simplify: only delete if it's truly "empty" or "unset".
    // But for metadata consistency, we keep what's there if it was ever touched.

    // Clean tops
    if (m.tops) {
      if (!adj["chestOrBust"] && !idk["chestOrBust"] && m.tops.chestOrBust === 38) delete m.tops.chestOrBust
      if (!adj["shoulders"] && !idk["shoulders"] && m.tops.shoulders === 18) delete m.tops.shoulders
      if (!adj["armLength"] && !idk["armLength"] && m.tops.armLength === 25) delete m.tops.armLength
      if (!adj["neck"] && !adj["suitNeck"] && !idk["neck"] && !idk["suitNeck"] && m.tops.neckCircumference === 15) delete m.tops.neckCircumference
    }
    // Clean bottoms
    if (m.bottoms) {
      if (!adj["waist"] && !idk["waist"] && m.bottoms.waist === 32) delete m.bottoms.waist
      if (!adj["inseam"] && !idk["inseam"] && m.bottoms.inseam === 30) delete m.bottoms.inseam
      if (!adj["hips"] && !idk["hips"] && m.bottoms.hips === 38) delete m.bottoms.hips
      if (!adj["thigh"] && !idk["thigh"] && m.bottoms.thigh === 22) delete m.bottoms.thigh
    }
    // Clean special
    if (m.special) {
      if (!adj["bandSize"] && !idk["bandSize"] && m.special.bandSize === 34) delete m.special.bandSize
      if (!adj["cupSize"] && !idk["cupSize"] && m.special.cupSize === "C") delete m.special.cupSize
      if (!adj["lingerieBandSize"] && !idk["lingerieBandSize"] && m.special.lingerieBandSize === 34) delete m.special.lingerieBandSize
      if (!adj["lingerieCupSize"] && !idk["lingerieCupSize"] && m.special.lingerieCupSize === "C") delete m.special.lingerieCupSize
      if (!adj["dressLength"] && !idk["dressLength"] && m.special.dressLength === 38) delete m.special.dressLength
      if (!adj["naturalWaist"] && !idk["naturalWaist"] && m.special.naturalWaist === 28) delete m.special.naturalWaist
      if (!adj["suitChest"] && !idk["suitChest"] && m.special.suitChest === 40) delete m.special.suitChest
      if (!adj["suitJacketLength"] && !idk["suitJacketLength"] && m.special.suitJacketLength === 30) delete m.special.suitJacketLength
      if (!adj["shortsInseam"] && !idk["shortsInseam"] && m.special.shortsInseam === 7) delete m.special.shortsInseam
      if (!adj["shortsWaist"] && !idk["shortsWaist"] && m.special.shortsWaist === 32) delete m.special.shortsWaist
      if (!adj["underwearWaist"] && !idk["underwearWaist"] && m.special.underwearWaist === 32) delete m.special.underwearWaist
    }

    return cleaned
  }

  const saveProfile = async () => {
    setIsSaving(true)
    try {
      // Prepare metadata according to requested structure
      const cleanedData = cleanProfileData(data)
      const profileData = {
        ...cleanedData,
        idkFields,
        isProfileCompleted: true,
        updated_at: new Date().toISOString()
      }

      const { data: { user }, error } = await supabase.auth.updateUser({
        data: { profile: profileData }
      })

      if (error) throw error

      console.log('Profile saved to auth metadata successfully')

      // Notify the extension with the updated user data.
      window.postMessage({
        type: "BUTTER_PROFILE_UPDATED",
        user: user
      }, "*")

      if (stepIndex < steps.length - 1) setStepIndex(stepIndex + 1)
    } catch (err) {
      console.error('Error saving profile:', err)
      window.location.reload()
    } finally {
      setIsSaving(false)
    }
  }

  // Filtered brands for current gender
  const filteredBrands = useMemo(() =>
    ALL_BRANDS.filter((b) => b.gender === "both" || b.gender === data.basics.gender),
    [data.basics.gender]
  )

  const doNext = useCallback(() => {
    if (!isAuthenticated) {
      router.push("/welcome")
      return
    }
    if (returnToSummary) { goToSummary(); return }
    if (currentStep === "summary") {
      saveProfile()
      return
    }
    if (stepIndex < steps.length - 1) setStepIndex(stepIndex + 1)
  }, [stepIndex, steps.length, returnToSummary, goToSummary, currentStep, saveProfile, isAuthenticated, router])

  function next() {
    // Body metrics: require slider adjustment
    if (currentStep === "body-metrics") {
      const heightOk = data.bodyMetrics.heightAdjusted
      const weightOk = data.bodyMetrics.weightAdjusted
      if (!heightOk || !weightOk) return // button is disabled
      doNext()
      return
    }

    // Brand sizing sub-navigation
    if (currentStep === "brand-sizing") {
      // First 3 brands require at least one size per category (unless No Clue)
      const isRequired = brandSizingIndex < 3
      if (isRequired) {
        const currentBrandId = selectedBrandIds[brandSizingIndex]
        const brand = ALL_BRANDS.find((b) => b.id === currentBrandId)
        if (brand) {
          const sizes = brandSizes[currentBrandId] || {}
          const noClue = brandNoClue[currentBrandId] || {}
          const allCovered = brand.categories.every((cat) => sizes[cat] || noClue[cat])
          if (!allCovered) return // button disabled
        }
      }

      if (brandSizingIndex < selectedBrandIds.length - 1) {
        setBrandSizingIndex(brandSizingIndex + 1)
        return
      }
      // Finalize brand sizes into data
      const entries: BrandSizeEntry[] = selectedBrandIds.map((id) => ({
        brandId: id,
        sizes: brandSizes[id] || {},
        noClue: brandNoClue[id] || {},
      }))
      setData((prev) => ({ ...prev, preferences: { ...prev.preferences, selectedBrands: entries } }))
      doNext()
      return
    }

    // Detail gate choice
    if (currentStep === "detail-gate") {
      return
    }

    const fields = stepIdkFields(currentStep, data.basics.gender)
    if (fields.length === 0) { doNext(); return }
    const skippedCount = fields.filter((f) => idkFields[f]).length
    if (skippedCount === 0) { doNext(); return }
    setAllFieldsSkipped(skippedCount === fields.length)
    setShowIdkReminder(true)
    setPendingNext(true)
  }

  function confirmNext() {
    setShowIdkReminder(false)
    setPendingNext(false)
    setAllFieldsSkipped(false)
    doNext()
  }

  function back() {
    if (returnToSummary) { goToSummary(); return }
    if (currentStep === "brand-sizing" && brandSizingIndex > 0) {
      setBrandSizingIndex(brandSizingIndex - 1)
      return
    }
    if (stepIndex > 0) setStepIndex(stepIndex - 1)
  }

  function canProceed(): boolean {
    if (currentStep === "gender") return data.basics.gender !== null
    if (currentStep === "body-metrics") {
      if (returnToSummary) return true
      return !!(data.bodyMetrics.heightAdjusted && data.bodyMetrics.weightAdjusted)
    }
    if (currentStep === "brands") return selectedBrandIds.length === 3
    if (currentStep === "brand-sizing") {
      const isRequired = brandSizingIndex < 3
      if (!isRequired) return true // can skip
      const currentBrandId = selectedBrandIds[brandSizingIndex]
      const brand = ALL_BRANDS.find((b) => b.id === currentBrandId)
      if (!brand) return true
      const sizes = brandSizes[currentBrandId] || {}
      const noClue = brandNoClue[currentBrandId] || {}
      return brand.categories.every((cat) => sizes[cat] || noClue[cat])
    }
    if (currentStep === "detail-gate") return true
    // Optional measurement steps: require each slider adjusted or No Clue
    const fields = stepIdkFields(currentStep, data.basics.gender)
    if (fields.length > 0) {
      return fields.every((f) => adjustedFields[f] || idkFields[f])
    }
    return true
  }

  function navSectionState(section: { label: string; steps: string[] }) {
    const firstIdx = steps.indexOf(section.steps[0])
    const lastIdx = steps.indexOf(section.steps[section.steps.length - 1])
    if (firstIdx === -1) return "upcoming"
    if (stepIndex > lastIdx) return "done"
    if (stepIndex >= firstIdx && stepIndex <= lastIdx) return "active"
    return "upcoming"
  }

  // Display helpers
  function displayLength(inches: number): string {
    return isMetric ? `${inToCm(inches)} cm` : `${Math.round(inches)} in`
  }
  function displayWeight(lb: number): string {
    return isMetric ? `${lbToKg(lb)} kg` : `${Math.round(lb)} lb`
  }
  function displayHeight(): string {
    return isMetric ? `${feetInchesToCm(data.bodyMetrics.heightFt, data.bodyMetrics.heightIn)} cm` : `${data.bodyMetrics.heightFt}ft ${data.bodyMetrics.heightIn}in`
  }

  const unitToggle = (
    <div className="mb-3 flex items-center justify-center">
      <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
        <button onClick={() => setData((prev) => ({ ...prev, basics: { ...prev.basics, unitSystem: "imperial" } }))}
          className={`rounded-full px-3.5 py-1 text-xs font-bold transition-all ${!isMetric ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-card-foreground"}`}>
          {"ft / in / lb"}
        </button>
        <button onClick={() => setData((prev) => ({ ...prev, basics: { ...prev.basics, unitSystem: "metric" } }))}
          className={`rounded-full px-3.5 py-1 text-xs font-bold transition-all ${isMetric ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-card-foreground"}`}>
          {"cm / kg"}
        </button>
      </div>
    </div>
  )

  // Toggle brand selection — capped at exactly 3
  function toggleBrand(brandId: string) {
    setSelectedBrandIds((prev) => {
      if (prev.includes(brandId)) return prev.filter((id) => id !== brandId)
      if (prev.length >= 3) return prev // already at max
      return [...prev, brandId]
    })
  }

  // Set size for a brand/category
  function setBrandSize(brandId: string, category: string, size: string) {
    // Clear no clue if selecting a size
    setBrandNoClue((prev) => ({
      ...prev,
      [brandId]: { ...(prev[brandId] || {}), [category]: false },
    }))
    setBrandSizes((prev) => ({
      ...prev,
      [brandId]: { ...(prev[brandId] || {}), [category]: size },
    }))
  }

  function toggleBrandNoClue(brandId: string, category: string) {
    setBrandNoClue((prev) => {
      const current = prev[brandId]?.[category] || false
      return { ...prev, [brandId]: { ...(prev[brandId] || {}), [category]: !current } }
    })
    // Clear size if toggling no clue on
    if (!(brandNoClue[brandId]?.[category])) {
      setBrandSizes((prev) => ({
        ...prev,
        [brandId]: { ...(prev[brandId] || {}), [category]: "" },
      }))
    }
  }

  // ── Render step content ──────────────────────────────────────────────────

  function renderStep() {
    switch (currentStep) {
      case "intro":
        return (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary sm:h-24 sm:w-24">
              <Ruler className="h-9 w-9 text-primary-foreground sm:h-10 sm:w-10" />
            </div>
            <h1 className="text-balance text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl">
              Find your perfect fit
            </h1>
            <p className="mx-auto mt-4 max-w-md text-center text-sm leading-7 text-muted-foreground sm:text-base">
              Enter your sizes <span className="font-bold text-card-foreground">once</span>. Get the right fit across <span className="font-bold text-card-foreground">every brand</span>, every time.
            </p>

          </div>
        )

      case "gender":
        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              {"What's your fit?"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              This helps us show you the right brands and size charts.
            </p>
            <div className="mt-8 flex gap-4">
              {(["female", "male"] as const).map((g) => (
                <button key={g} onClick={() => {
                  if (data.basics.gender && data.basics.gender !== g) {
                    // Gender changed: Reset profile data
                    setData((prev) => ({
                      ...prev,
                      basics: { ...prev.basics, gender: g },
                      bodyMetrics: {
                        heightFt: 5,
                        heightIn: 8,
                        weight: 160,
                        heightAdjusted: false,
                        weightAdjusted: false,
                      },
                      measurements: {
                        tops: { chestOrBust: 38, shoulders: 18, armLength: 25, neckCircumference: 15 },
                        bottoms: { waist: 32, inseam: 30, hips: 38, thigh: 22 },
                        special: { bandSize: 34, cupSize: "C", lingerieBandSize: 34, lingerieCupSize: "C", dressLength: 38, naturalWaist: 28, suitChest: 40, suitJacketLength: 30, shortsInseam: 7, shortsWaist: 32, underwearWaist: 32 },
                      },
                      preferences: {
                        topsFit: "Regular",
                        pantsFit: "Regular",
                        selectedBrands: [],
                        butterAiOptIn: false,
                      }
                    }))
                    setSelectedBrandIds([])
                    setBrandSizes({})
                    setBrandNoClue({})
                    setIdkFields({})
                    setAdjustedFields({})
                    setCompletedGateGroups(new Set())
                    setGateGroupSnapshots({})
                  } else {
                    setData(prev => ({ ...prev, basics: { ...prev.basics, gender: g } }))
                  }
                }}
                  className={`flex flex-1 flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all sm:p-8 ${data.basics.gender?.toLowerCase() === g.toLowerCase() ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}>
                  <div className={`flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16 ${data.basics.gender?.toLowerCase() === g.toLowerCase() ? "bg-primary" : "bg-muted"}`}>
                    {g === "female" ? (
                      <svg viewBox="0 0 24 24" fill="none" className={`h-6 w-6 sm:h-7 sm:w-7 ${data.basics.gender?.toLowerCase() === g.toLowerCase() ? "text-primary-foreground" : "text-muted-foreground"}`}>
                        <circle cx="12" cy="5" r="3" fill="currentColor" />
                        <path d="M12 9c-2.5 0-4 1.5-4.5 3l-0.5 2h3l-1 8h6l-1-8h3l-0.5-2c-0.5-1.5-2-3-4.5-3z" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" className={`h-6 w-6 sm:h-7 sm:w-7 ${data.basics.gender?.toLowerCase() === g.toLowerCase() ? "text-primary-foreground" : "text-muted-foreground"}`}>
                        <circle cx="12" cy="5" r="3" fill="currentColor" />
                        <path d="M12 9c-3 0-5 1.2-5 2.5V14h3v8h4v-8h3v-2.5C17 10.2 15 9 12 9z" fill="currentColor" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm font-bold capitalize text-card-foreground sm:text-base">{g}</span>
                </button>
              ))}
            </div>
          </div>
        )

      // ── BODY METRICS (after gender, before brands) ──────────────────────
      case "body-metrics":
        return (
          <div>
            <h2 className="text-center text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">About You</h2>
            <p className="mt-1 text-center text-sm text-muted-foreground">Adjust the sliders to match your height and weight.</p>
            {unitToggle}
            <div className="space-y-1">
              {/* Height */}
              <div className="py-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
                    Height
                    {!data.bodyMetrics.heightAdjusted && !returnToSummary && <span className="text-[9px] font-medium text-primary/60">Adjust to continue</span>}
                  </span>
                  <span className={`font-mono text-sm font-bold ${data.bodyMetrics.heightAdjusted || returnToSummary ? "text-card-foreground" : "text-muted-foreground/50"}`}>{displayHeight()}</span>
                </div>
                <div className="mt-2">
                  {data.basics.unitSystem === "imperial" ? (
                    <div className="flex gap-4">
                      <div className="flex-1"><Slider value={[data.bodyMetrics.heightFt]} min={4} max={7} step={1} onValueChange={(v) => setData((prev) => ({ ...prev, bodyMetrics: { ...prev.bodyMetrics, heightFt: v[0], heightAdjusted: true } }))} /><p className="mt-0.5 text-center text-[10px] text-muted-foreground">feet</p></div>
                      <div className="flex-1"><Slider value={[data.bodyMetrics.heightIn]} min={0} max={11} step={1} onValueChange={(v) => setData((prev) => ({ ...prev, bodyMetrics: { ...prev.bodyMetrics, heightIn: v[0], heightAdjusted: true } }))} /><p className="mt-0.5 text-center text-[10px] text-muted-foreground">inches</p></div>
                    </div>
                  ) : (
                    <Slider value={[data.bodyMetrics.heightFt * 12 + data.bodyMetrics.heightIn]} min={48} max={84} step={1} onValueChange={(v) => { const total = v[0]; setData((prev) => ({ ...prev, bodyMetrics: { ...prev.bodyMetrics, heightFt: Math.floor(total / 12), heightIn: total % 12, heightAdjusted: true } })) }} />
                  )}
                </div>
              </div>
              {/* Weight */}
              <div className="py-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
                    Weight
                    {!data.bodyMetrics.weightAdjusted && !returnToSummary && <span className="text-[9px] font-medium text-primary/60">Adjust to continue</span>}
                  </span>
                  <span className={`font-mono text-sm font-bold ${data.bodyMetrics.weightAdjusted || returnToSummary ? "text-card-foreground" : "text-muted-foreground/50"}`}>{displayWeight(data.bodyMetrics.weight)}</span>
                </div>
                <div className="mt-2">
                  <Slider value={[data.bodyMetrics.weight]} min={80} max={350} step={1} onValueChange={(v) => setData((prev) => ({ ...prev, bodyMetrics: { ...prev.bodyMetrics, weight: v[0], weightAdjusted: true } }))} />
                </div>
              </div>
            </div>
          </div>
        )

      // ── BRANDS GRID ────────────────────────────────────────────────────
      case "brands":
        return (
          <div>
            <h2 className="text-center text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              Brands you shop
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Select 3 brands you buy from regularly.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {filteredBrands.map((brand) => {
                const selected = selectedBrandIds.includes(brand.id)
                return (
                  <button
                    key={brand.id}
                    onClick={() => toggleBrand(brand.id)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border-2 px-1.5 py-3.5 transition-all ${selected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                      }`}
                  >
                    {selected && (
                      <div className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                        <Check className="h-2.5 w-2.5 text-primary-foreground" />
                      </div>
                    )}
                    <span className={`text-center text-[13px] font-bold leading-tight ${selected ? "text-card-foreground" : "text-muted-foreground"}`}>
                      {brand.name}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {selectedBrandIds.length < 3
                ? `Select ${3 - selectedBrandIds.length} more to continue`
                : "3 brands selected"}
            </p>
          </div>
        )

      // ── BRAND SIZING (paginated) ──────────────────────────────────────
      case "brand-sizing": {
        const currentBrandId = selectedBrandIds[brandSizingIndex]
        const brand = ALL_BRANDS.find((b) => b.id === currentBrandId)
        if (!brand) return null
        const categories = brand.categories
        const sizes = brandSizes[currentBrandId] || {}
        const noClue = brandNoClue[currentBrandId] || {}
        const isRequired = brandSizingIndex < 3
        const canSkipBrand = !isRequired

        return (
          <div>
            <div className="mb-1 flex items-center justify-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Brand {brandSizingIndex + 1} of {selectedBrandIds.length}
              </span>
            </div>
            <h2 className="text-center text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              {brand.name}
            </h2>
            <p className="mt-1.5 text-center text-sm text-muted-foreground">
              {isRequired ? `Select your sizes at ${brand.name}.` : `Optional \u2014 select sizes or skip ahead.`}
            </p>

            {/* Brand progress dots */}
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {selectedBrandIds.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all ${i === brandSizingIndex ? "w-4 bg-primary" : i < brandSizingIndex ? "w-1.5 bg-primary/50" : "w-1.5 bg-border"
                  }`} />
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {categories.map((cat) => {
                const opts = SIZE_OPTIONS[cat]
                if (!opts) return null
                const isNoClue = noClue[cat] || false
                return (
                  <div key={cat}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-baseline gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        {opts.label}
                        <span className="text-[10px] font-normal normal-case tracking-normal text-muted-foreground/60">({data.basics.gender === "male" && opts.hintMale ? opts.hintMale : opts.hint})</span>
                      </span>
                      <label className="flex cursor-pointer items-center gap-1">
                        <input type="checkbox" checked={isNoClue} onChange={() => toggleBrandNoClue(currentBrandId, cat)} className="h-3 w-3 cursor-pointer rounded border-border accent-[hsl(51,100%,50%)]" />
                        <span className="text-[10px] text-muted-foreground">No Clue</span>
                      </label>
                    </div>
                    <div className={`flex flex-wrap gap-1.5 ${isNoClue ? "pointer-events-none opacity-25" : ""}`}>
                      {opts.sizes.map((s) => (
                        <button key={s}
                          onClick={() => setBrandSize(currentBrandId, cat, sizes[cat] === s ? "" : s)}
                          className={`rounded-lg px-3 py-2 text-xs font-bold transition-all ${sizes[cat] === s
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-muted/80"
                            }`}
                        >{s}</button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            {canSkipBrand && brandSizingIndex < selectedBrandIds.length - 1 && (
              <button
                onClick={() => setBrandSizingIndex(brandSizingIndex + 1)}
                className="mt-4 flex w-full items-center justify-center text-xs font-medium text-muted-foreground underline underline-offset-2 hover:text-card-foreground"
              >
                Skip this brand
              </button>
            )}
          </div>
        )
      }

      // ── FIT PREFERENCE ────────────────────────────────────────────────
      case "fit-preference":
        return <FitPreferenceStep data={data} setData={setData} />

      // ── DETAIL GATE ─────────────────────────────────────────────────────
      // Inline expandable measurement sections. Tap a card to expand it,
      // fill in the sliders, tap "Done" to collapse with a yellow check.
      // No page navigation — everything happens right here.
      case "detail-gate": {
        const selectedBrands = selectedBrandIds.map((id) => ALL_BRANDS.find((b) => b.id === id)).filter(Boolean) as BrandDef[]
        const brandCategories = Array.from(new Set(selectedBrands.flatMap((b) => b.categories)))
        // Always include all gender-relevant categories so users can enter measurements even if their brands don't cover them
        const currentGender = (data.basics.gender || "male").toLowerCase().trim()
        const alwaysFemale = ["Tops", "Pants", "Dresses", "Bras", "Lingerie", "Underwear"]
        const alwaysMale = ["Tops", "Pants", "Suits", "Shorts", "Underwear"]
        const ensured = currentGender === "female" ? alwaysFemale : alwaysMale
        const allCategories = Array.from(new Set([...brandCategories, ...ensured]))

        // Category-to-sliders mapping. Each entry produces inline sliders
        // when expanded. BACKEND TODO: derive from real product metadata.
        const isMale = currentGender === "male"
        const categoryConfig: Record<string, { label: string; hint: string; fields: string[] }> = {
          Tops: { label: "Tops", hint: isMale ? "t-shirts, hoodies, jackets" : "t-shirts, sweaters, blouses", fields: isMale ? ["Chest", "Shoulders", "Arm Length"] : ["Chest/Bust", "Shoulders", "Arm Length"] },
          Pants: { label: "Pants & Bottoms", hint: isMale ? "jeans, chinos, joggers" : "jeans, trousers, leggings", fields: ["Waist", "Inseam", "Hips"] },
          Dresses: { label: "Dresses & Skirts", hint: "dresses, skirts, jumpsuits", fields: ["Natural Waist", "Dress Length", "Hips"] },
          Bras: { label: "Bras", hint: "bras, sports bras, bralettes", fields: ["Band Size", "Cup Size"] },
          Lingerie: { label: "Lingerie", hint: "underwear, bodysuits, sleepwear", fields: ["Band Size", "Cup Size"] },
          Suits: { label: "Suits & Blazers", hint: "blazers, suit jackets, vests", fields: ["Suit Chest", "Jacket Length", "Neck"] },
          Shorts: { label: "Shorts", hint: "casual, athletic, swim", fields: ["Waist", "Outseam"] },
          Underwear: { label: "Underwear", hint: isMale ? "boxers, briefs, trunks" : "panties, thongs, briefs", fields: isMale ? ["Waist"] : ["Waist", "Hips"] },
        }

        const measurementGroups = allCategories
          .filter((cat) => categoryConfig[cat])
          .map((cat) => ({
            category: cat,
            ...categoryConfig[cat],
            brands: selectedBrands.filter((b) => b.categories.includes(cat)).map((b) => b.name),
          }))

        // Inline slider renderer per category
        function renderGroupSliders(category: string) {
          switch (category) {
            case "Tops":
              return (
                <div className="space-y-3">
                  <MSlider label={data.basics.gender?.toLowerCase() === "female" ? "Bust" : "Chest"} value={data.measurements.tops.chestOrBust} displayValue={displayLength(data.measurements.tops.chestOrBust)} min={28} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, chestOrBust: v } } }))} infoKey={data.basics.gender?.toLowerCase() === "female" ? "Bust" : "Chest"} idkKey="chestOrBust" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["chestOrBust"]} markAdjusted={markAdjusted} />
                  <MSlider label="Shoulders" value={data.measurements.tops.shoulders} displayValue={displayLength(data.measurements.tops.shoulders)} min={14} max={24} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, shoulders: v } } }))} infoKey="Shoulders" idkKey="shoulders" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["shoulders"]} markAdjusted={markAdjusted} />
                  {/* Neck is now in Suits for males, and generally not shown for tops unless specifically needed */}
                  {/* Removed based on updated field requirements */}
                  <MSlider label="Arm Length" value={data.measurements.tops.armLength} displayValue={displayLength(data.measurements.tops.armLength)} min={20} max={38} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, armLength: v } } }))} infoKey="Arm Length" idkKey="armLength" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["armLength"]} markAdjusted={markAdjusted} />
                </div>
              )
            case "Pants":
              return (
                <div className="space-y-3">
                  <MSlider label="Waist" value={data.measurements.bottoms.waist} displayValue={displayLength(data.measurements.bottoms.waist)} min={24} max={50} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, waist: v } } }))} infoKey="Waist" idkKey="waist" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["waist"]} markAdjusted={markAdjusted} />
                  <MSlider label="Inseam" value={data.measurements.bottoms.inseam} displayValue={displayLength(data.measurements.bottoms.inseam)} min={24} max={38} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, inseam: v } } }))} infoKey="Inseam" idkKey="inseam" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["inseam"]} markAdjusted={markAdjusted} />
                  <MSlider label="Hips" value={data.measurements.bottoms.hips} displayValue={displayLength(data.measurements.bottoms.hips)} min={28} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))} infoKey="Hips" idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted} />
                  <MSlider label="Thigh" value={data.measurements.bottoms.thigh} displayValue={displayLength(data.measurements.bottoms.thigh)} min={15} max={35} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, thigh: v } } }))} infoKey="Thigh" idkKey="thigh" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["thigh"]} markAdjusted={markAdjusted} />
                </div>
              )
            case "Bras":
              return (
                <div className="space-y-3">
                  <MSlider
                    label="Band Size"
                    value={data.measurements.special.bandSize}
                    displayValue={displayLength(data.measurements.special.bandSize)}
                    min={28} max={44} step={1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, bandSize: v } } }))}
                    infoKey="Band Size"
                    idkKey="bandSize" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["bandSize"]} markAdjusted={markAdjusted}
                  />
                  <div className="py-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-card-foreground">Cup Size</span>
                      <label className="flex cursor-pointer items-center gap-1">
                        <input type="checkbox" checked={idkFields["cupSize"]} onChange={() => toggleIdk("cupSize")} className="h-3 w-3 cursor-pointer rounded border-border accent-[hsl(51,100%,50%)]" />
                        <span className="text-[10px] text-muted-foreground">Unsure</span>
                      </label>
                    </div>
                    <div className={`mt-2 flex flex-wrap gap-1.5 ${idkFields["cupSize"] ? "pointer-events-none opacity-25" : ""}`}>
                      {CUP_SIZES.map((cup) => (
                        <button
                          key={cup}
                          onClick={() => {
                            setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, cupSize: cup } } }));
                            markAdjusted("cupSize");
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${data.measurements.special.cupSize === cup ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                        >
                          {cup}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            case "Lingerie":
              return (
                <div className="space-y-3">
                  <MSlider
                    label="Band Size"
                    value={data.measurements.special.lingerieBandSize}
                    displayValue={displayLength(data.measurements.special.lingerieBandSize)}
                    min={28} max={44} step={1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, lingerieBandSize: v } } }))}
                    infoKey="Band Size"
                    idkKey="lingerieBandSize" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["lingerieBandSize"]} markAdjusted={markAdjusted}
                  />
                  <div className="py-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-card-foreground">Cup Size</span>
                      <label className="flex cursor-pointer items-center gap-1">
                        <input type="checkbox" checked={idkFields["lingerieCupSize"]} onChange={() => toggleIdk("lingerieCupSize")} className="h-3 w-3 cursor-pointer rounded border-border accent-[hsl(51,100%,50%)]" />
                        <span className="text-[10px] text-muted-foreground">Unsure</span>
                      </label>
                    </div>
                    <div className={`mt-2 flex flex-wrap gap-1.5 ${idkFields["lingerieCupSize"] ? "pointer-events-none opacity-25" : ""}`}>
                      {CUP_SIZES.map((cup) => (
                        <button
                          key={cup}
                          onClick={() => {
                            setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, lingerieCupSize: cup } } }));
                            markAdjusted("lingerieCupSize");
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${data.measurements.special.lingerieCupSize === cup ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                        >
                          {cup}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            case "Dresses":
              return (
                <div className="space-y-3">
                  <MSlider
                    label="Natural Waist"
                    value={data.measurements.special.naturalWaist}
                    displayValue={displayLength(data.measurements.special.naturalWaist)}
                    min={22} max={44} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, naturalWaist: v } } }))}
                    infoKey="Natural Waist"
                    idkKey="naturalWaist" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["naturalWaist"]} markAdjusted={markAdjusted}
                  />
                  <MSlider
                    label="Dress Length"
                    value={data.measurements.special.dressLength}
                    displayValue={displayLength(data.measurements.special.dressLength)}
                    min={28} max={52} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, dressLength: v } } }))}
                    infoKey="Dress Length"
                    idkKey="dressLength" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["dressLength"]} markAdjusted={markAdjusted}
                  />
                  <MSlider
                    label="Hips"
                    value={data.measurements.bottoms.hips}
                    displayValue={displayLength(data.measurements.bottoms.hips)}
                    min={28} max={56} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))}
                    infoKey="Hips"
                    idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted}
                  />
                </div>
              )
            case "Suits":
              return (
                <div className="space-y-3">
                  <MSlider label="Suit Chest" value={data.measurements.special.suitChest} displayValue={displayLength(data.measurements.special.suitChest)} min={34} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, suitChest: v } } }))} infoKey="Suit Chest" idkKey="suitChest" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["suitChest"]} markAdjusted={markAdjusted} />
                  <MSlider label="Jacket Length" value={data.measurements.special.suitJacketLength} displayValue={displayLength(data.measurements.special.suitJacketLength)} min={26} max={36} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, suitJacketLength: v } } }))} infoKey="Jacket Length" idkKey="jacketLength" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["jacketLength"]} markAdjusted={markAdjusted} />
                  <MSlider
                    label="Neck"
                    value={data.measurements.tops.neckCircumference}
                    displayValue={displayLength(data.measurements.tops.neckCircumference)}
                    min={13} max={20} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, neckCircumference: v } } }))}
                    infoKey="Neck"
                    idkKey="suitNeck" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["suitNeck"]} markAdjusted={markAdjusted}
                  />
                </div>
              )
            case "Shorts":
              return (
                <div className="space-y-3">
                  <MSlider
                    label="Waist"
                    value={data.measurements.special.shortsWaist}
                    displayValue={displayLength(data.measurements.special.shortsWaist)}
                    min={24} max={50} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, shortsWaist: v } } }))}
                    infoKey="Shorts Waist"
                    idkKey="shortsWaist" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["shortsWaist"]} markAdjusted={markAdjusted}
                  />
                  <MSlider
                    label="Outseam"
                    value={data.measurements.special.shortsInseam}
                    displayValue={displayLength(data.measurements.special.shortsInseam)}
                    min={3} max={12} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, shortsInseam: v } } }))}
                    infoKey="Shorts Outseam"
                    idkKey="shortsInseam" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["shortsInseam"]} markAdjusted={markAdjusted}
                  />
                </div>
              )
            case "Underwear":
              return (
                <div className="space-y-3">
                  <MSlider
                    label="Waist"
                    value={data.measurements.special.underwearWaist}
                    displayValue={displayLength(data.measurements.special.underwearWaist)}
                    min={24} max={50} step={0.1}
                    onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, underwearWaist: v } } }))}
                    infoKey="Underwear Waist"
                    idkKey="underwearWaist" idkFields={idkFields} toggleIdk={toggleIdk}
                    adjusted={adjustedFields["underwearWaist"]} markAdjusted={markAdjusted}
                  />
                  {data.basics.gender?.toLowerCase() === "female" && (
                    <MSlider
                      label="Hips"
                      value={data.measurements.bottoms.hips}
                      displayValue={displayLength(data.measurements.bottoms.hips)}
                      min={28} max={56} step={0.1}
                      onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))}
                      infoKey="Hips"
                      idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk}
                      adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted}
                    />
                  )}
                </div>
              )
            default:
              return null
          }
        }

        // Helper to get serialized string of current state
        const getGroupStateString = (category: string) => {
          const keys = CATEGORY_IDK_KEYS[category] || []
          const vals: Record<string, any> = {}
          keys.forEach(k => {
            vals[k] = idkFields[k] ? "idk" : getMeasurementValue(k, data.measurements)
          })
          return JSON.stringify(vals)
        }

        // Check if at least one field in the group was adjusted or marked No Clue
        function isGroupTouched(category: string): boolean {
          const keys = CATEGORY_IDK_KEYS[category] || []
          return keys.some((k) => adjustedFields[k] || idkFields[k])
        }

        // Check if group has changes compared to last save
        function hasUnsavedChanges(category: string): boolean {
          if (!isGroupTouched(category)) return false;
          if (!gateGroupSnapshots[category]) return true; // touched but never saved
          return gateGroupSnapshots[category] !== getGroupStateString(category)
        }

        // Check whether ALL brand sizes were "No Clue" (user gave us zero sizing data)
        const allBrandsNoClue = selectedBrandIds.every((id) => {
          const brand = ALL_BRANDS.find((b) => b.id === id)
          if (!brand) return true
          const sizes = brandSizes[id] || {}
          const nc = brandNoClue[id] || {}
          return brand.categories.every((cat) => !sizes[cat] && nc[cat])
        })

        // Mark a group as completed and collapse it
        function finishGroup(category: string) {
          setCompletedGateGroups((prev) => new Set(prev).add(category))
          setGateGroupSnapshots((prev) => ({ ...prev, [category]: getGroupStateString(category) }))
          setExpandedGateGroup(null)
        }

        return (
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              Want Even Better Accuracy?
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {"We\u2019ve estimated your fit based on the brands and sizes you entered. To improve precision, add your measurements below \u2014 or skip if you\u2019re unsure."}
            </p>

            {/* Expandable measurement groups */}
            <div className="mt-6 space-y-2 text-left">
              {/* Profile data migration for existing users */}
              {/* This useEffect block should be placed outside renderStep or at the top level of the component */}
              {/* For the purpose of this diff, it's placed here as per instruction, but typically would be higher up */}
              {/* useEffect(() => {
                if (user) {
                  const checkProfile = async () => {
                    const { data: { user: currentUser } } = await supabase.auth.getUser()
                    if (currentUser?.user_metadata?.profile) {
                      const profile = currentUser.user_metadata.profile
                      setData(prev => ({
                        ...prev,
                        basics: {
                          gender: profile.basics?.gender || profile.gender || prev.basics.gender,
                          unitSystem: profile.basics?.unitSystem || profile.unitSystem || prev.basics.unitSystem,
                        },
                        bodyMetrics: {
                          heightFt: profile.bodyMetrics?.heightFt || profile.heightFt || prev.bodyMetrics.heightFt,
                          heightIn: profile.bodyMetrics?.heightIn || profile.heightIn || prev.bodyMetrics.heightIn,
                          weight: profile.bodyMetrics?.weight || profile.weight || prev.bodyMetrics.weight,
                          heightAdjusted: profile.bodyMetrics?.heightAdjusted ?? profile.heightAdjusted ?? false,
                          weightAdjusted: profile.bodyMetrics?.weightAdjusted ?? profile.weightAdjusted ?? false,
                        }
                      }))
                    }
                  }
                  checkProfile()
                }
              }, [user]) */}
              {measurementGroups.map((group) => {
                const isExpanded = expandedGateGroup === group.category
                const isCompleted = completedGateGroups.has(group.category)

                return (
                  <div
                    key={group.category}
                    className={`overflow-hidden rounded-xl border transition-all ${isCompleted
                      ? "border-[hsl(51,100%,50%)]/40 bg-[hsl(51,100%,50%)]/5"
                      : isExpanded
                        ? "border-primary/30 bg-card"
                        : "border-border bg-muted/50"
                      }`}
                  >
                    {/* Clickable header */}
                    <button
                      onClick={() => setExpandedGateGroup(isExpanded ? null : group.category)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-2">
                        {isCompleted && (
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[hsl(51,100%,50%)]">
                            <Check className="h-3 w-3 text-[hsl(0,0%,7%)]" />
                          </div>
                        )}
                        <span className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-card-foreground">{group.label}</span>
                          <span className="text-[10px] font-normal text-muted-foreground/60">({group.hint})</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {(() => {
                          const recommendedMale = ["Tops", "Pants"]
                          const recommendedFemale = ["Tops", "Pants", "Dresses"]
                          const g = data.basics.gender?.toLowerCase()
                          const isRecommended = g === "male" ? recommendedMale.includes(group.category) : recommendedFemale.includes(group.category)
                          return isRecommended
                            ? <span className="rounded-full bg-[hsl(51,100%,50%)] px-2 py-0.5 text-[10px] font-semibold text-[hsl(0,0%,7%)]">Recommended</span>
                            : <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Optional</span>
                        })()}
                        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {/* Collapsed subtitle */}
                    {!isExpanded && !isCompleted && (
                      <p className="px-4 pb-3 text-xs text-muted-foreground">
                        Needed: {group.fields.join(", ")}
                      </p>
                    )}

                    {/* Expanded inline sliders */}
                    {isExpanded && (
                      <div className="border-t border-border/50 px-4 pb-4 pt-3">
                        {group.category !== "Bras" && group.category !== "Lingerie" && (
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setVisualGuideCategory(group.category) }}
                            className="mb-3 inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                          >
                            <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="2" width="12" height="12" rx="2" /><circle cx="6" cy="7" r="1.5" /><path d="M2 11l3-3 2 2 3-4 4 5" /></svg>
                            View Visual
                          </button>
                        )}
                        {renderGroupSliders(group.category)}
                        <button
                          onClick={() => finishGroup(group.category)}
                          disabled={!isGroupTouched(group.category)}
                          className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition-all ${isGroupTouched(group.category) ? "bg-[hsl(51,100%,50%)] text-[hsl(0,0%,7%)] hover:opacity-90" : "bg-muted text-muted-foreground cursor-not-allowed"}`}
                        >
                          {isGroupTouched(group.category) ? (
                            <><Check className="h-3.5 w-3.5" /> Save Measurements</>
                          ) : (
                            <>{"Adjust or select \u201CNo Clue\u201D"}</>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Visual guide modal */}
            {visualGuideCategory && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm" onClick={() => setVisualGuideCategory(null)}>
                <div className="mx-5 w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-card-foreground">{categoryConfig[visualGuideCategory]?.label} Measurements</h3>
                    <button onClick={() => setVisualGuideCategory(null)} className="rounded-full p-1 text-muted-foreground transition-colors hover:text-card-foreground"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 overflow-hidden rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        visualGuideCategory === "Tops" ? (data.basics.gender?.toLowerCase() === "male" ? "/images/guides/tops-male.png" : "/images/measure-tops.png")
                          : visualGuideCategory === "Pants" ? (data.basics.gender?.toLowerCase() === "male" ? "/images/guides/pants-male.png" : "/images/measure-pants.png")
                            : visualGuideCategory === "Dresses" ? "/images/measure-dresses.png"
                              : visualGuideCategory === "Suits" ? "/images/guides/suits-male.png"
                                : visualGuideCategory === "Shorts" ? "/images/guides/shorts-male.png"
                                  : "/images/measure-tops.png"
                      }
                      alt={`${categoryConfig[visualGuideCategory]?.label} measurement guide`}
                      className="h-auto w-full"
                    />
                  </div>
                  <p className="mt-3 text-center text-[11px] text-muted-foreground">Use a soft tape measure for best results.</p>
                </div>
              </div>
            )}

            {/* Continue to review */}
            <div className="mt-6">
              {allBrandsNoClue && completedGateGroups.size === 0 && (
                <p className="mb-3 text-center text-xs font-medium text-destructive">
                  {"Since you skipped all brand sizes, please add at least one measurement group to continue."}
                </p>
              )}
              <button
                onClick={() => { setWantsDetails(false); doNext() }}
                disabled={allBrandsNoClue && completedGateGroups.size === 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {completedGateGroups.size > 0 ? "Continue to Review" : "Continue with Estimated Fit"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )
      }

      // ── TOPS ──────────────────────────────────────────────────────────
      case "tops-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Tops</h2>
            {unitToggle}
            <TopVisual />
            <div className="space-y-3">
              <MSlider
                label={data.basics.gender?.toLowerCase() === "female" ? "Bust" : "Chest"}
                value={data.measurements.tops.chestOrBust}
                displayValue={displayLength(data.measurements.tops.chestOrBust)}
                min={28} max={56} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, chestOrBust: v } } }))}
                infoKey={data.basics.gender?.toLowerCase() === "female" ? "Bust" : "Chest"}
                idkKey="chestOrBust" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["chestOrBust"]} markAdjusted={markAdjusted}
              />
              <MSlider
                label="Shoulders"
                value={data.measurements.tops.shoulders}
                displayValue={displayLength(data.measurements.tops.shoulders)}
                min={14} max={24} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, shoulders: v } } }))}
                infoKey="Shoulders"
                idkKey="shoulders" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["shoulders"]} markAdjusted={markAdjusted}
              />
              {data.basics.gender?.toLowerCase() === "male" && (
                <MSlider
                  label="Neck"
                  value={data.measurements.tops.neckCircumference}
                  displayValue={displayLength(data.measurements.tops.neckCircumference)}
                  min={13} max={20} step={0.1}
                  onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, neckCircumference: v } } }))}
                  infoKey="Neck"
                  idkKey="neck" idkFields={idkFields} toggleIdk={toggleIdk}
                  adjusted={adjustedFields["neck"]} markAdjusted={markAdjusted}
                />
              )}
              <MSlider
                label="Arm Length"
                value={data.measurements.tops.armLength}
                displayValue={displayLength(data.measurements.tops.armLength)}
                min={20} max={38} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, armLength: v } } }))}
                infoKey="Arm Length"
                idkKey="armLength" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["armLength"]} markAdjusted={markAdjusted}
              />
            </div>
          </div>
        )

      // ── PANTS ─────────────────────────────────────────────────────────
      case "pants-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Pants & Bottoms</h2>
            {unitToggle}
            <PantsVisual />
            <div className="space-y-3">
              <MSlider
                label="Waist"
                value={data.measurements.bottoms.waist}
                displayValue={displayLength(data.measurements.bottoms.waist)}
                min={24} max={50} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, waist: v } } }))}
                infoKey="Waist"
                idkKey="waist" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["waist"]} markAdjusted={markAdjusted}
              />
              <MSlider
                label="Inseam"
                value={data.measurements.bottoms.inseam}
                displayValue={displayLength(data.measurements.bottoms.inseam)}
                min={24} max={38} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, inseam: v } } }))}
                infoKey="Inseam"
                idkKey="inseam" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["inseam"]} markAdjusted={markAdjusted}
              />
              <MSlider
                label="Hips"
                value={data.measurements.bottoms.hips}
                displayValue={displayLength(data.measurements.bottoms.hips)}
                min={28} max={56} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))}
                infoKey="Hips"
                idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted}
              />
              <MSlider
                label="Thigh"
                value={data.measurements.bottoms.thigh}
                displayValue={displayLength(data.measurements.bottoms.thigh)}
                min={16} max={34} step={0.1}
                onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, thigh: v } } }))}
                infoKey="Thigh"
                idkKey="thigh" idkFields={idkFields} toggleIdk={toggleIdk}
                adjusted={adjustedFields["thigh"]} markAdjusted={markAdjusted}
              />
            </div>
          </div>
        )

      // ── BRAS ──────────────────────────────────────────────────────────
      case "bra-measurements": {
        const cupUnsure = idkFields["cupSize"] || false
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Bras</h2>
            {unitToggle}
            <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center"><BraIcon className="h-12 w-12 text-card-foreground/30" /></div>
            <div className="space-y-3">
              <MSlider label="Band Size" value={data.measurements.special.bandSize} displayValue={displayLength(data.measurements.special.bandSize)} min={28} max={44} step={1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, bandSize: v } } }))} infoKey="Band Size" idkKey="bandSize" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["bandSize"]} markAdjusted={markAdjusted} />
              <div className="py-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-card-foreground">Cup Size</span>
                  <label className="flex cursor-pointer items-center gap-1">
                    <input type="checkbox" checked={cupUnsure} onChange={() => { toggleIdk("cupSize"); if (!cupUnsure) markAdjusted("cupSize") }} className="h-3 w-3 cursor-pointer rounded border-border accent-[hsl(51,100%,50%)]" />
                    <span className="text-[10px] text-muted-foreground">No Clue</span>
                  </label>
                </div>
                <div className={`mt-2 flex flex-wrap gap-1.5 ${cupUnsure ? "pointer-events-none opacity-25" : ""}`}>
                  {CUP_SIZES.map((cup) => (
                    <button key={cup} onClick={() => { setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, cupSize: cup } } })); markAdjusted("cupSize") }} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all ${data.measurements.special.cupSize === cup ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>{cup}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      }

      // ── DRESSES ─────────────────────────────────────────────────────────
      case "dresses-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Dresses & Skirts</h2>
            {unitToggle}
            <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center"><DressIcon className="h-12 w-12 text-card-foreground/30" /></div>
            <div className="space-y-3">
              <MSlider label="Natural Waist" value={data.measurements.special.naturalWaist} displayValue={displayLength(data.measurements.special.naturalWaist)} min={22} max={44} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, naturalWaist: v } } }))} infoKey="Natural Waist" idkKey="naturalWaist" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["naturalWaist"]} markAdjusted={markAdjusted} />
              <MSlider label="Dress Length" value={data.measurements.special.dressLength} displayValue={displayLength(data.measurements.special.dressLength)} min={28} max={52} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, dressLength: v } } }))} infoKey="Dress Length" idkKey="dressLength" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["dressLength"]} markAdjusted={markAdjusted} />
              <MSlider label="Hips" value={data.measurements.bottoms.hips} displayValue={displayLength(data.measurements.bottoms.hips)} min={28} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))} infoKey="Hips" idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted} />
            </div>
          </div>
        )

      // ── SUITS ─────────────────────────────────────────────────────────
      case "suits-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Suits & Blazers</h2>
            {unitToggle}
            <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center"><SuitIcon className="h-12 w-12 text-card-foreground/30" /></div>
            <div className="space-y-3">
              <MSlider label="Suit Chest" value={data.measurements.special.suitChest} displayValue={displayLength(data.measurements.special.suitChest)} min={34} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, suitChest: v } } }))} infoKey="Suit Chest" idkKey="suitChest" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["suitChest"]} markAdjusted={markAdjusted} />
              <MSlider label="Jacket Length" value={data.measurements.special.suitJacketLength} displayValue={displayLength(data.measurements.special.suitJacketLength)} min={26} max={36} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, suitJacketLength: v } } }))} infoKey="Jacket Length" idkKey="jacketLength" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["jacketLength"]} markAdjusted={markAdjusted} />
              <MSlider label="Neck" value={data.measurements.tops.neckCircumference} displayValue={displayLength(data.measurements.tops.neckCircumference)} min={13} max={20} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, tops: { ...prev.measurements.tops, neckCircumference: v } } }))} infoKey="Neck" idkKey="suitNeck" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["suitNeck"]} markAdjusted={markAdjusted} />
            </div>
          </div>
        )

      // ── SHORTS ────────────────────────────────────────────────────────
      case "shorts-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Shorts</h2>
            {unitToggle}
            <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center"><ShortsIcon className="h-12 w-12 text-card-foreground/30" /></div>
            <div className="space-y-3">
              <MSlider label="Waist" value={data.measurements.special.shortsWaist} displayValue={displayLength(data.measurements.special.shortsWaist)} min={24} max={50} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, shortsWaist: v } } }))} infoKey="Shorts Waist" idkKey="shortsWaist" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["shortsWaist"]} markAdjusted={markAdjusted} />
              <MSlider label="Inseam" value={data.measurements.special.shortsInseam} displayValue={displayLength(data.measurements.special.shortsInseam)} min={3} max={12} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, shortsInseam: v } } }))} infoKey="Shorts Inseam" idkKey="shortsInseam" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["shortsInseam"]} markAdjusted={markAdjusted} />
            </div>
          </div>
        )

      // ── UNDERWEAR ─────────────────────────────────────────────────────
      case "underwear-measurements":
        return (
          <div>
            <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">{data.basics.gender?.toLowerCase() === "female" ? "Underwear & Lingerie" : "Underwear & Boxers"}</h2>
            {unitToggle}
            <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center"><UnderwearIcon className="h-12 w-12 text-card-foreground/30" /></div>
            <div className="space-y-3">
              <MSlider label="Waist" value={data.measurements.special.underwearWaist} displayValue={displayLength(data.measurements.special.underwearWaist)} min={24} max={50} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, special: { ...prev.measurements.special, underwearWaist: v } } }))} infoKey="Underwear Waist" idkKey="underwearWaist" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["underwearWaist"]} markAdjusted={markAdjusted} />
              {data.basics.gender?.toLowerCase() === "female" && (
                <MSlider label="Hips" value={data.measurements.bottoms.hips} displayValue={displayLength(data.measurements.bottoms.hips)} min={28} max={56} step={0.1} onChange={(v) => setData(prev => ({ ...prev, measurements: { ...prev.measurements, bottoms: { ...prev.measurements.bottoms, hips: v } } }))} infoKey="Hips" idkKey="hips" idkFields={idkFields} toggleIdk={toggleIdk} adjusted={adjustedFields["hips"]} markAdjusted={markAdjusted} />
              )}
            </div>
          </div>
        )

      // ── SUMMARY ───────────────────────────────────────────────────────
      case "summary":
        return (
          <SummaryStep
            data={data}
            idkFields={idkFields}
            adjustedFields={adjustedFields}
            isMetric={isMetric}
            displayLength={displayLength}
            displayWeight={displayWeight}
            wantsDetails={wantsDetails}
            completedGateGroups={completedGateGroups}
            goToStep={(stepName: string, category?: string) => {
              const idx = steps.indexOf(stepName)
              if (idx >= 0) {
                setReturnToSummary(true)
                setStepIndex(idx)
                if (category) {
                  setExpandedGateGroup(category)
                }
              }
            }}
          />
        )

      // ── COMPLETE ──────────────────────────────────────────────────────
      case "complete":
        return (
          <div className="text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary sm:h-24 sm:w-24">
              <Check className="h-9 w-9 text-primary-foreground sm:h-10 sm:w-10" />
            </div>
            <h2 className="text-balance text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
              {"You're all set!"}
            </h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
              {"Butter now knows your fit. Head to any supported store and we'll highlight the perfect size for you."}
            </p>
          </div>
        )

      default:
        return null
    }
  }

  // ── Layout ──────────────────────────────────────────────────────────────────

  const hideBottomCTA = currentStep === "detail-gate"

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-card">
      {/* IDK Reminder Modal */}
      {showIdkReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/30 backdrop-blur-sm">
          <div className="mx-5 w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Info className="h-5 w-5 text-primary" />
            </div>
            <h3 className="text-base font-bold text-card-foreground">
              {allFieldsSkipped ? "Are you sure?" : "No worries!"}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {allFieldsSkipped
                ? "Even one or two measurements help us recommend a much more accurate size. The more you fill in, the better your fit will be."
                : "You can skip measurements you're unsure about. For the best size recommendations, we recommend filling in as many as you can. You can always update later."}
            </p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => { setShowIdkReminder(false); setPendingNext(false); setAllFieldsSkipped(false) }}
                className="flex-1 rounded-full border-2 border-primary px-4 py-2.5 text-sm font-bold text-primary transition-opacity hover:opacity-70">
                {allFieldsSkipped ? "Fill Some In" : "Go Back"}
              </button>
              <button onClick={confirmNext}
                className="flex-1 rounded-full bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90">
                Skip Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top bar */}
      {!isIntroOrComplete && currentStep !== "detail-gate" && (
        <div className="shrink-0">
          <div className="h-1 w-full bg-border">
            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <nav className="flex items-center gap-4 overflow-x-auto border-b border-border px-5 py-2.5 sm:justify-center sm:gap-8">
            {navSections.map((section) => {
              const state = navSectionState(section)
              return (
                <span key={section.label}
                  className={`shrink-0 text-xs font-semibold tracking-wide ${state === "active" ? "text-card-foreground" : state === "done" ? "text-card-foreground/50" : "text-card-foreground/30"
                    }`}
                >{section.label}</span>
              )
            })}
          </nav>
        </div>
      )}

      {/* Step content */}
      <div className={`flex flex-1 flex-col items-center overflow-y-auto px-5 sm:px-6 ${currentStep === "summary" || currentStep === "brands" ? "justify-start py-4" : "justify-center"}`}>
        <div className="w-full max-w-md">{renderStep()}</div>
      </div>

      {/* Bottom CTA */}
      {!hideBottomCTA && (
        <div className="shrink-0 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
          <div className="mx-auto flex max-w-md flex-col gap-3">
            <div className="flex gap-3">
              {stepIndex > 0 && currentStep !== "complete" && (
                <button
                  onClick={() => {
                    if (currentStep === "summary") {
                      // Redirect to welcome page without saving
                      router.push("/")
                    } else {
                      back()
                    }
                  }}
                  className="rounded-full border-2 border-primary px-5 py-3 text-sm font-bold text-primary transition-opacity hover:opacity-70"
                >
                  {currentStep === "brand-sizing" && brandSizingIndex > 0 ? (
                    <ChevronLeft className="h-4 w-4" />
                  ) : currentStep === "summary" ? (
                    "Cancel"
                  ) : (
                    "Back"
                  )}
                </button>
              )}
              {currentStep === "complete" && (
                <button onClick={() => {
                  const summaryIdx = steps.indexOf("summary")
                  if (summaryIdx >= 0) setStepIndex(summaryIdx)
                }}
                  className="rounded-full border-2 border-primary px-5 py-3 text-sm font-bold text-primary transition-opacity hover:opacity-70 whitespace-nowrap">
                  Edit Profile
                </button>
              )}
              <button
                onClick={() => {
                  if (currentStep === "complete") {
                    // Signal the extension to open Google in a new tab next to this one
                    // and then auto-open the popup on that tab.
                    window.postMessage({ type: 'BUTTER_OPEN_GOOGLE', url: 'https://www.google.com' }, "*")
                  } else {
                    next()
                  }
                }}
                disabled={!canProceed() || isSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {isSaving ? "Saving..." : currentStep === "complete" ? "Start Shopping" : currentStep === "summary" ? "Confirm & Finish" : currentStep === "brand-sizing" ? (brandSizingIndex < selectedBrandIds.length - 1 ? "Next Brand" : "Continue") : "Continue"}
                {!isSaving && currentStep !== "complete" && currentStep !== "summary" && <ArrowRight className="h-4 w-4" />}
                {!isSaving && currentStep === "summary" && <Check className="h-4 w-4" />}
              </button>
            </div>
            {currentStep === "intro" && (
              <p className="text-center text-[11px] leading-relaxed text-muted-foreground/50">
                {"Your data stays private \u2014 never sold or shared, only used to help you get the best fit."}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Summary Step ──────────────────────────────────────────────────────────

function SummaryStep({
  data, idkFields, adjustedFields, isMetric, displayLength, displayWeight, wantsDetails, completedGateGroups, goToStep,
}: {
  data: OnboardingData; idkFields: IdkFields; adjustedFields: Record<string, boolean>; isMetric: boolean
  displayLength: (v: number) => string; displayWeight: (v: number) => string
  wantsDetails: boolean; completedGateGroups: Set<string>; goToStep: (step: string, category?: string) => void
}) {
  const idk = (key: string) => idkFields[key]
  const notSet = (key: string) => !adjustedFields[key] && !idkFields[key]

  function Row({ label, value, skipped, unadjusted }: { label: string; value: string; skipped?: boolean; unadjusted?: boolean }) {
    return (
      <div className="flex items-center justify-between py-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        {skipped ? (
          <span className="text-xs italic text-muted-foreground/50">Skipped</span>
        ) : unadjusted ? (
          <span className="text-xs italic text-muted-foreground/40">Not set</span>
        ) : (
          <span className="text-xs font-semibold text-card-foreground">{value}</span>
        )}
      </div>
    )
  }

  function Section({ title, stepName, category, children }: { title: string; stepName: string; category?: string; children: React.ReactNode }) {
    return (
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="mb-1.5 flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-card-foreground/60">{title}</h4>
          <button onClick={() => goToStep(stepName, category)} className="text-[10px] font-semibold text-primary underline underline-offset-2 hover:opacity-70">Edit</button>
        </div>
        <div className="divide-y divide-border/50">{children}</div>
      </div>
    )
  }

  const displayHeightSummary = () => {
    if (data.basics.unitSystem === "imperial") {
      return `${data.bodyMetrics.heightFt}'${data.bodyMetrics.heightIn}"`
    }
    const cm = Math.round(((data.bodyMetrics.heightFt * 12) + data.bodyMetrics.heightIn) * 2.54)
    return `${cm} cm`
  }

  return (
    <div>
      <h2 className="mb-1 text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">Review Your Profile</h2>
      <p className="mb-4 text-center text-xs text-muted-foreground">Make sure everything looks right before we start finding your sizes.</p>

      <div className="space-y-2.5">
        <Section title="About You" stepName="body-metrics">
          <Row label="Gender" value={data.basics.gender?.toLowerCase() === "female" ? "Female" : data.basics.gender?.toLowerCase() === "male" ? "Male" : "Not set"} />
          <Row label="Height" value={displayHeightSummary()} skipped={idk("height")} />
          <Row label="Weight" value={displayWeight(data.bodyMetrics.weight)} skipped={idk("weight")} />
        </Section>

        {/* Brand Sizes */}
        {data.preferences.selectedBrands.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-3">
            <div className="mb-1.5 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-card-foreground/60">Your Brand Sizes</h4>
              <button onClick={() => goToStep("brand-sizing")} className="text-[10px] font-semibold text-primary underline underline-offset-2 hover:opacity-70">Edit</button>
            </div>
            <div className="space-y-2">
              {data.preferences.selectedBrands.map((entry) => {
                const brand = ALL_BRANDS.find((b) => b.id === entry.brandId)
                const hasSizes = Object.values(entry.sizes).some((s) => s)
                const hasNoClue = Object.values(entry.noClue || {}).some((v) => v)
                if (!brand) return null
                return (
                  <div key={entry.brandId} className="rounded-lg bg-muted/50 px-3 py-2">
                    <span className="text-xs font-bold text-card-foreground">{brand.name}</span>
                    {hasSizes || hasNoClue ? (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {Object.entries(entry.sizes).filter(([, s]) => s).map(([cat, size]) => (
                          <span key={cat} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                            {cat}: {size}
                          </span>
                        ))}
                        {Object.entries(entry.noClue || {}).filter(([, v]) => v).map(([cat]) => (
                          <span key={`nc-${cat}`} className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium italic text-muted-foreground">
                            {cat}: No Clue
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-0.5 text-[10px] italic text-muted-foreground/50">Skipped</p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Fit Preference */}
        <Section title="Fit Preference" stepName="fit-preference">
          <Row label="Tops" value={data.preferences.topsFit} />
          <Row label="Pants" value={data.preferences.pantsFit} />
        </Section>

        {/* Body Measurements */}
        <Section title="Tops" stepName="detail-gate" category="Tops">
          <Row label={data.basics.gender?.toLowerCase() === "female" ? "Bust" : "Chest"} value={displayLength(data.measurements.tops.chestOrBust)} skipped={idk("chestOrBust")} unadjusted={notSet("chestOrBust")} />
          <Row label="Shoulders" value={displayLength(data.measurements.tops.shoulders)} skipped={idk("shoulders")} unadjusted={notSet("shoulders")} />
          {/* Neck is now in Suits & Blazers */}
          <Row label="Arm Length" value={displayLength(data.measurements.tops.armLength)} skipped={idk("armLength")} unadjusted={notSet("armLength")} />
        </Section>

        <Section title="Pants & Bottoms" stepName="detail-gate" category="Pants">
          <Row label="Waist" value={displayLength(data.measurements.bottoms.waist)} skipped={idk("waist")} unadjusted={notSet("waist")} />
          <Row label="Inseam" value={displayLength(data.measurements.bottoms.inseam)} skipped={idk("inseam")} unadjusted={notSet("inseam")} />
          <Row label="Hips" value={displayLength(data.measurements.bottoms.hips)} skipped={idk("hips")} unadjusted={notSet("hips")} />
          <Row label="Thigh" value={displayLength(data.measurements.bottoms.thigh)} skipped={idk("thigh")} unadjusted={notSet("thigh")} />
        </Section>

        {data.basics.gender?.toLowerCase() === "female" && (
          <>
            <Section title="Bras" stepName="detail-gate" category="Bras">
              <Row label="Band Size" value={displayLength(data.measurements.special.bandSize)} skipped={idk("bandSize")} unadjusted={notSet("bandSize")} />
              <Row label="Cup Size" value={data.measurements.special.cupSize} skipped={idk("cupSize")} unadjusted={notSet("cupSize")} />
            </Section>

            <Section title="Lingerie" stepName="detail-gate" category="Lingerie">
              <Row label="Band Size" value={displayLength(data.measurements.special.lingerieBandSize)} skipped={idk("lingerieBandSize")} unadjusted={notSet("lingerieBandSize")} />
              <Row label="Cup Size" value={data.measurements.special.lingerieCupSize} skipped={idk("lingerieCupSize")} unadjusted={notSet("lingerieCupSize")} />
            </Section>

            <Section title="Dresses & Skirts" stepName="detail-gate" category="Dresses">
              <Row label="Natural Waist" value={displayLength(data.measurements.special.naturalWaist)} skipped={idk("naturalWaist")} unadjusted={notSet("naturalWaist")} />
              <Row label="Dress Length" value={displayLength(data.measurements.special.dressLength)} skipped={idk("dressLength")} unadjusted={notSet("dressLength")} />
              <Row label="Hips" value={displayLength(data.measurements.bottoms.hips)} skipped={idk("hips")} unadjusted={notSet("hips")} />
            </Section>
          </>
        )}

        {data.basics.gender?.toLowerCase() === "male" && (
          <>
            <Section title="Suits & Blazers" stepName="detail-gate" category="Suits">
              <Row label="Suit Chest" value={displayLength(data.measurements.special.suitChest)} skipped={idk("suitChest")} unadjusted={notSet("suitChest")} />
              <Row label="Jacket Length" value={displayLength(data.measurements.special.suitJacketLength)} skipped={idk("jacketLength")} unadjusted={notSet("jacketLength")} />
              <Row label="Neck" value={displayLength(data.measurements.tops.neckCircumference)} skipped={idk("suitNeck")} unadjusted={notSet("suitNeck")} />
            </Section>

            <Section title="Shorts" stepName="detail-gate" category="Shorts">
              <Row label="Waist" value={displayLength(data.measurements.special.shortsWaist)} skipped={idk("shortsWaist")} unadjusted={notSet("shortsWaist")} />
              <Row label="Outseam" value={displayLength(data.measurements.special.shortsInseam)} skipped={idk("shortsInseam")} unadjusted={notSet("shortsInseam")} />
            </Section>
          </>
        )}

        <Section title="Underwear" stepName="detail-gate" category="Underwear">
          <Row label="Waist" value={displayLength(data.measurements.special.underwearWaist)} skipped={idk("underwearWaist")} unadjusted={notSet("underwearWaist")} />
          {data.basics.gender?.toLowerCase() === "female" && <Row label="Hips" value={displayLength(data.measurements.bottoms.hips)} skipped={idk("hips")} unadjusted={notSet("hips")} />}
        </Section>

      </div>
    </div>
  )
}

// ── MSlider ────────────────────────────────────────────────────────────────────

function MSlider({
  label, value, displayValue, min, max, step, onChange, infoKey, idkKey, idkFields, toggleIdk, adjusted, markAdjusted,
}: {
  label: string; value: number; displayValue: string; min: number; max: number; step: number
  onChange: (v: number) => void; infoKey?: string; idkKey: string
  idkFields: Record<string, boolean>; toggleIdk: (field: string) => void
  adjusted?: boolean; markAdjusted?: (key: string) => void
}) {
  const isUnsure = idkFields[idkKey] || false
  const isActive = isUnsure || adjusted
  return (
    <div className="rounded-lg px-2 py-1.5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
          {label}
          {!isActive && <span className="text-[9px] font-medium text-primary/60">Adjust to continue</span>}
        </span>
        <div className="flex items-center gap-2.5">
          {!isUnsure && <span className={`font-mono text-sm font-bold ${isActive ? "text-card-foreground" : "text-muted-foreground/50"}`}>{displayValue}</span>}
          <label className="flex cursor-pointer items-center gap-1" title="I don't know this measurement">
            <input type="checkbox" checked={isUnsure} onChange={() => { toggleIdk(idkKey); if (!isUnsure && markAdjusted) markAdjusted(idkKey) }} className="h-3 w-3 cursor-pointer rounded border-border accent-[hsl(51,100%,50%)]" />
            <span className="text-[10px] text-muted-foreground">No Clue</span>
          </label>
        </div>
      </div>
      <div className={`mt-1.5 ${isUnsure ? "pointer-events-none opacity-25" : !isActive ? "opacity-35" : ""}`}>
        <Slider value={[value]} min={min} max={max} step={step} onValueChange={(v) => { onChange(v[0]); if (markAdjusted) markAdjusted(idkKey) }} />
      </div>
    </div>
  )
}

// ── Info Tooltip ───────────────────────────────────────────────────��────────

function InfoTooltip({ measureKey }: { measureKey: string }) {
  const [open, setOpen] = useState(false)
  const info = MEASUREMENT_INFO[measureKey]
  if (!info) return null
  return (
    <>
      <button onClick={(e) => { e.stopPropagation(); setOpen(true) }}
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground/40 text-muted-foreground transition-colors hover:border-card-foreground hover:text-card-foreground"
        aria-label={`Info about ${info.title}`}>
        <Info className="h-2.5 w-2.5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="mx-5 w-full max-w-xs rounded-2xl border border-border bg-card p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h4 className="text-base font-bold text-card-foreground">{info.title}</h4>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-card-foreground"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{info.tip}</p>
          </div>
        </div>
      )}
    </>
  )
}

// ── Category Info Tooltip (for brand sizing) ───────────────────────────────

function CategoryInfoTooltip({ label, info }: { label: string; info: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={(e) => { e.stopPropagation(); setOpen(true) }}
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground/40 text-muted-foreground transition-colors hover:border-card-foreground hover:text-card-foreground"
        aria-label={`Info about ${label}`}>
        <Info className="h-2.5 w-2.5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary/20 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="mx-5 w-full max-w-xs rounded-2xl border border-border bg-card p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h4 className="text-base font-bold text-card-foreground">{label}</h4>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-card-foreground"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{info}</p>
          </div>
        </div>
      )}
    </>
  )
}

// ── Sub-components ──────────────────────────────────────────────────────────

function TopVisual() {
  return (
    <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center">
      <svg viewBox="0 0 120 120" fill="none" className="h-full w-full text-card-foreground/30">
        <path d="M35 25 L25 45 L30 47 L35 35 L40 80 L80 80 L85 35 L90 47 L95 45 L85 25 L70 20 L60 25 L50 20 Z" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="38" y1="42" x2="82" y2="42" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="38" cy="42" r="2" fill="currentColor" /><circle cx="82" cy="42" r="2" fill="currentColor" />
      </svg>
    </div>
  )
}

function PantsVisual() {
  return (
    <div className="mx-auto mt-1 flex h-16 w-16 items-center justify-center">
      <svg viewBox="0 0 120 130" fill="none" className="h-full w-full text-card-foreground/30">
        <path d="M35 15 L35 55 L30 115 L50 115 L60 65 L70 115 L90 115 L85 55 L85 15 Z" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="35" y1="15" x2="85" y2="15" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="35" cy="15" r="2" fill="currentColor" /><circle cx="85" cy="15" r="2" fill="currentColor" />
        <line x1="60" y1="55" x2="60" y2="115" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
        <circle cx="60" cy="55" r="2" fill="currentColor" /><circle cx="60" cy="115" r="2" fill="currentColor" />
      </svg>
    </div>
  )
}

const CUP_SIZES = ["AA", "A", "B", "C", "D", "DD", "DDD", "E", "F", "G", "H"]

function FitPreferenceStep({ data, setData }: { data: OnboardingData; setData: React.Dispatch<React.SetStateAction<OnboardingData>> }) {
  const fits: FitPreference[] = ["Slim", "Regular", "Relaxed"]
  const fitDesc: Record<FitPreference, string> = {
    Slim: "Close to the body with a tailored, streamlined silhouette.",
    Regular: "Not too tight, not too loose. A balanced, everyday fit.",
    Relaxed: "Roomy and comfortable with extra ease through the body.",
  }
  return (
    <div>
      <h2 className="text-center text-xl font-bold tracking-tight text-card-foreground sm:text-2xl">How do you like your clothes to fit?</h2>
      <div className="mt-5 space-y-5">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Tops</p>
          <div className="flex gap-2">
            {fits.map((fit) => (
              <button key={`tops-${fit}`} onClick={() => setData(prev => ({ ...prev, preferences: { ...prev.preferences, topsFit: fit } }))}
                className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-all ${data.preferences.topsFit === fit ? "border-primary bg-primary/5 text-card-foreground" : "border-border text-muted-foreground hover:border-primary/40"}`}>{fit}</button>
            ))}
          </div>
          <p className="mt-1.5 text-center text-xs text-muted-foreground">{fitDesc[data.preferences.topsFit]}</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Pants & Bottoms</p>
          <div className="flex gap-2">
            {fits.map((fit) => (
              <button key={`pants-${fit}`} onClick={() => setData(prev => ({ ...prev, preferences: { ...prev.preferences, pantsFit: fit } }))}
                className={`flex-1 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition-all ${data.preferences.pantsFit === fit ? "border-primary bg-primary/5 text-card-foreground" : "border-border text-muted-foreground hover:border-primary/40"}`}>{fit}</button>
            ))}
          </div>
          <p className="mt-1.5 text-center text-xs text-muted-foreground">{fitDesc[data.preferences.pantsFit]}</p>
        </div>
      </div>
    </div>
  )
}
