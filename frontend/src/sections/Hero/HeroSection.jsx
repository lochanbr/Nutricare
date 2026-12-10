import { ArrowDownRight, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { GOAL_OPTIONS } from '../../data/translations'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { FadeUp } from '../../components/animations/MotionPrimitives'
import { RevealText } from '../../components/animations/RevealText'
import { Button } from '../../components/common/Button'
import { GoalChip } from '../../components/common/GoalChip'
import { AnnotatedPlate } from './AnnotatedPlate'

export function HeroSection() {
  const { t, selectedGoal, toggleGoal } = useHealthJourney()
  const navigate = useNavigate()

  return (
    <section
      id="hero"
      data-surface="light"
      className="nc-paper-surface relative overflow-x-clip border-b border-forest-night/10 pt-6 pb-20 sm:pt-10 lg:pt-14 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Right on desktop, first on mobile: The Annotated Plate */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <AnnotatedPlate />
          </div>

          {/* Left on desktop, second on mobile: Editorial Headline & Actions */}
          <div className="order-2 lg:order-1 lg:col-span-6">
            <FadeUp delay={0.02} y={8}>
              <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-leaf">
                {t.hero.eyebrow}
              </p>
            </FadeUp>

            <RevealText
              prefixText={t.hero.headlinePrefix}
              madeText={t.hero.headlineMade}
              highlightText={t.hero.headlineHighlight}
              className="mt-4 font-display text-[2.5rem] leading-[1.06] font-semibold tracking-[-0.025em] text-forest-night sm:text-[3.25rem] lg:text-[3.85rem] xl:text-[4.2rem]"
            />

            <FadeUp delay={0.2} y={10}>
              <p className="mt-6 max-w-xl font-sans text-base leading-[1.68] text-forest-night/80 sm:text-lg">
                {t.hero.body}
              </p>
            </FadeUp>

            {/* Temporary Goal Chips (stored in session React state only) */}
            <FadeUp delay={0.28} y={10}>
              <div className="mt-7">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-forest-night/60">
                  {t.hero.goalPrompt}
                </p>
                <div
                  role="group"
                  aria-label={t.hero.goalPrompt}
                  className="flex flex-wrap gap-2.5"
                >
                  {GOAL_OPTIONS.map((goal) => (
                    <GoalChip
                      key={goal.id}
                      label={t.hero.goals[goal.key]}
                      selected={selectedGoal === goal.id}
                      onClick={() => toggleGoal(goal.id)}
                    />
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Primary & Secondary CTAs */}
            <FadeUp delay={0.34} y={10}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/journey')}
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                    window.dispatchEvent(new CustomEvent('nutricare:open-tools'))
                  }}
                >
                  <Sparkles className="h-4 w-4 text-leaf" />
                  <span>{t.hero.secondaryCta}</span>
                </Button>
              </div>
            </FadeUp>

            {/* Trust / Zero-friction line */}
            <FadeUp delay={0.4} y={8}>
              <p className="mt-5 font-mono text-xs tracking-[0.04em] text-forest-night/65">
                {t.hero.trustLine}
              </p>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  )
}
