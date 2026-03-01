import { Repeat, BarChart3, ShieldCheck, Smile } from "lucide-react"

const features = [
  {
    title: "No more size charts",
    description:
      "Stop squinting at confusing size guides. Butter reads them so you don't have to.",
    icon: BarChart3,
  },
  {
    title: "Brand-to-brand consistency",
    description:
      "A Medium at Nike isn't a Medium at Zara. Butter accounts for brand-specific sizing.",
    icon: Repeat,
  },
  {
    title: "Fewer returns",
    description:
      "Order the right size the first time and skip the hassle of returns and exchanges.",
    icon: Smile,
  },
  {
    title: "Your data stays private",
    description:
      "Your measurements are saved locally in your browser. Butter never sends them to a server.",
    icon: ShieldCheck,
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="bg-card px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-widest text-muted-foreground sm:text-sm">
            Why Butter
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-card-foreground sm:text-4xl md:text-5xl">
            Online sizing, smoothed out.
          </h2>
        </div>
        <div className="mt-10 grid gap-6 sm:mt-16 sm:grid-cols-2 sm:gap-10">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-background">
                <feature.icon className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-card-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
