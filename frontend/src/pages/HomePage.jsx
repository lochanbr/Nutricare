import { Navbar } from '../components/navigation/Navbar'
import { EnergyRingSection } from '../sections/EnergyRing/EnergyRingSection'
import { HeroSection } from '../sections/Hero/HeroSection'
import { JourneyPreviewSection } from '../sections/Journey/JourneyPreviewSection'

export function HomePage() {
  return (
    <div className="min-h-screen bg-paper text-forest-night">
      <Navbar />
      <main>
        <HeroSection />
        <EnergyRingSection />
        <JourneyPreviewSection />
      </main>
    </div>
  )
}
