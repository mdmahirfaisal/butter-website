import { Ruler, ShoppingBag, CheckCircle } from "lucide-react"

const steps = [
  {
    number: "01",
    title: "Set Up Once",
    description:
      "Pick the brands you shop and select the sizes you usually wear. Saved securely in your browser.",
    icon: Ruler,
  },
  {
    number: "02",
    title: "Shop Normally",
    description:
      'Visit any clothing product page and Butter appears near the size options with a simple "Show Me My Size" button.',
    icon: ShoppingBag,
  },
  {
    number: "03",
    title: "Purchase with Confidence",
    description:
      "Butter compares your measurements to the brand's size chart and highlights your recommended size instantly.",
    icon: CheckCircle,
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-background px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-foreground/60 sm:text-sm">
            How It Works
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Three steps. Perfect fit.
          </h2>
        </div>
        <div className="mt-12 grid gap-10 sm:mt-20 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-foreground">
                <step.icon className="h-7 w-7 text-background" />
              </div>
              <p className="mt-6 font-mono text-sm font-bold text-foreground/50">
                {step.number}
              </p>
              <h3 className="mt-2 text-xl font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-foreground/60">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
