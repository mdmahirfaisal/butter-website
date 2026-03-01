import Link from "next/link"
import { Chrome } from "lucide-react"

export function CtaSection() {
  return (
    <section className="bg-background px-5 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          Stop guessing. Start fitting.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-foreground/60">
          Join thousands of shoppers who never get the wrong size. Install Butter
          today — {"it's"} free and takes seconds.
        </p>
        <div className="mt-10">
          <Link
            href="#"
            className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-foreground px-8 py-4 text-base font-semibold text-background transition-opacity hover:opacity-90 sm:w-auto"
          >
            <Chrome className="h-5 w-5" />
            Add to Chrome — {"It's Free"}
          </Link>
        </div>
      </div>
    </section>
  )
}
