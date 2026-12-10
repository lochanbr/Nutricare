import { Navbar } from '../components/navigation/Navbar'
import { HeroSection } from '../sections/Hero/HeroSection'

export function HomePage() {
  return (
    <div className="min-h-screen bg-paper text-forest-night">
      <Navbar />
      <main>
        <HeroSection />
      </main>
    </div>
  )
}
