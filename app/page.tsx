import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { StoresSection } from "@/components/stores-section"
import { HowItWorks } from "@/components/how-it-works"
import { FeaturesSection } from "@/components/features-section"
import { CtaSection } from "@/components/cta-section"
import { Footer } from "@/components/footer"

export default function Page() {
  return (
    <main>
      <Navbar />
      <Hero />
      <StoresSection />
      <HowItWorks />
      <FeaturesSection />
      <CtaSection />
      <Footer />
    </main>
  )
}
