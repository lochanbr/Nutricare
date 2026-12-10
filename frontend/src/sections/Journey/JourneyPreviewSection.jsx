import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TOOLS_GROUPS } from '../../data/navigation'
import { useHealthJourney } from '../../hooks/useHealthJourney'
import { FadeUp } from '../../components/animations/MotionPrimitives'
import { Logo } from '../../components/common/Logo'

export function JourneyPreviewSection() {
  const { t } = useHealthJourney()
  const { t: ti18n } = useTranslation(['home', 'common'])

  return (
    <section
      id="journey"
      data-surface="light"
      className="bg-sage-mist/65 text-forest-night scroll-mt-16 py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp inView>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-leaf">
                {t.handoff.journeyEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-night sm:text-4xl">
                {t.handoff.journeyTitle}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-forest-night/78">
                {t.handoff.journeyBody}
              </p>
            </div>
            <span className="inline-flex w-fit rounded-full border border-forest-night/15 bg-clinical-white/80 px-3.5 py-1.5 font-mono text-[11px] text-leaf">
              {t.handoff.phaseStatus}
            </span>
          </div>
        </FadeUp>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS_GROUPS.map((stage, index) => (
            <FadeUp key={stage.id} inView delay={index * 0.06}>
              <article className="flex h-full flex-col justify-between rounded-2xl border border-forest-night/12 bg-clinical-white/85 p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-leaf">
                      {stage.stage}
                    </span>
                    <span className="rounded-full bg-paper px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-forest-night/65">
                      {t.nav.upcomingBadge}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium text-forest-night">
                    {ti18n(`home:tools.groups.${stage.id}.title`, { defaultValue: stage.title })}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest-night/74">
                    {ti18n(`home:tools.groups.${stage.id}.summary`, { defaultValue: stage.summary })}
                  </p>
                </div>

                <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-forest-night/10 pt-3">
                  {stage.items.map((item) => (
                    <li key={item.id}>
                      {item.route ? (
                        <Link
                          to={item.route}
                          className="nc-focus-ring inline-flex min-h-[34px] items-center rounded-full border border-leaf/35 bg-mint/70 px-3 py-1 font-mono text-[11px] font-medium text-leaf hover:bg-leaf hover:text-clinical-white transition-colors"
                        >
                          {item.name} →
                        </Link>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-forest-night/10 bg-paper px-2.5 py-1 font-mono text-[11px] text-forest-night/75">
                          {item.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            </FadeUp>
          ))}
        </div>

        {/* Clean minimal Phase 1 footer */}
        <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-forest-night/12 pt-8 text-xs text-forest-night/65 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="font-mono text-[11px] text-forest-night/55">
              Phase 1 · Foundation & Annotated Plate
            </span>
          </div>
          <p className="font-mono text-[11px]">
            Thali photo:{' '}
            <a
              href="https://commons.wikimedia.org/wiki/File:Indian_veg_thali.jpg"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-forest-night/30 underline-offset-2 hover:text-leaf"
            >
              Wind Hashira (CC BY-SA 4.0)
            </a>
          </p>
        </footer>
      </div>
    </section>
  )
}
