import { Footer } from "@/components/footer"
import { LandingHero } from "@/components/landing-hero"
import { Navbar } from "@/components/navbar"

export default function HomePage() {
  return  <>
      <Navbar />
      <main>
        <LandingHero />
      </main>
      <Footer />
    </>
}
