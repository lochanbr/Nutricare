import { useState } from 'react'
import { ShieldAlert, Stethoscope } from 'lucide-react'
import { COMMON_HEALTH_CONDITIONS } from '../../data/infoCentreData'

export function CommonConditionsSection() {
  const [selectedId, setSelectedId] = useState(COMMON_HEALTH_CONDITIONS[0].id)

  const active =
    COMMON_HEALTH_CONDITIONS.find((c) => c.id === selectedId) ||
    COMMON_HEALTH_CONDITIONS[0]

  return (
    <section
      id="common-conditions"
      aria-labelledby="ic-conditions-heading"
      className="scroll-mt-16 border-t border-clinical-white/10 bg-forest-night py-14 text-clinical-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-lime">
            Understanding Common Health Conditions
          </p>
          <h2
            id="ic-conditions-heading"
            className="mt-2 font-display text-3xl font-medium tracking-tight text-clinical-white sm:text-4xl"
          >
            Clear, non-alarming context on everyday conditions.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-clinical-white/75">
            Learn the basics, general risk factors, and when to talk with a doctor. Lifestyle habits support everyday wellbeing alongside—never instead of—medical evaluation and care.
          </p>
        </div>

        {/* 6 Condition Pills */}
        <div
          role="tablist"
          aria-label="Common health conditions"
          className="flex flex-wrap gap-2"
        >
          {COMMON_HEALTH_CONDITIONS.map((cond) => {
            const isSelected = cond.id === active.id
            return (
              <button
                key={cond.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(cond.id)}
                className={`nc-focus-ring-dark min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-lime bg-lime text-forest-night font-semibold'
                    : 'border-clinical-white/15 bg-dark-surface text-clinical-white/82 hover:border-lime/50'
                }`}
              >
                {cond.name}
              </button>
            )
          })}
        </div>

        {/* Active Condition Editorial Card */}
        <article className="rounded-3xl border border-clinical-white/14 bg-dark-surface/80 p-5 sm:p-8 space-y-6">
          <div className="border-b border-clinical-white/10 pb-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-lime">
              {active.tagline}
            </span>
            <h3 className="mt-1 font-display text-2xl font-medium text-clinical-white sm:text-3xl">
              {active.name}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-clinical-white/84 sm:text-base">
              {active.basicExplanation}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/65 p-4 space-y-2">
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-turmeric">
                Commonly Reported Signs
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed text-clinical-white/80">
                {active.reportedSigns.map((sign) => (
                  <li key={sign}>• {sign}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-clinical-white/10 bg-forest-night/65 p-4 space-y-2">
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                General Risk Factors
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed text-clinical-white/80">
                {active.riskFactors.map((factor) => (
                  <li key={factor}>• {factor}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-clinical-white/12 bg-leaf/20 p-4 space-y-1.5">
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-lime">
                Prevention &amp; Healthy-Lifestyle Context
              </h4>
              <p className="text-xs leading-relaxed text-clinical-white/84">
                {active.preventionLifestyle}
              </p>
            </div>

            <div className="rounded-2xl border border-turmeric/35 bg-turmeric/10 p-4 space-y-1.5">
              <h4 className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-turmeric">
                <Stethoscope className="h-3.5 w-3.5" />
                <span>When to Seek Medical Advice</span>
              </h4>
              <p className="text-xs leading-relaxed text-clinical-white/86">
                {active.whenToSeekAdvice}
              </p>
            </div>
          </div>
        </article>

        {/* Visible Medical Disclaimer */}
        <div className="rounded-3xl border border-clinical-white/14 bg-night/70 p-5 sm:p-6 flex items-start gap-3 text-xs leading-relaxed text-clinical-white/75">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-turmeric" />
          <div className="space-y-1">
            <p className="font-semibold text-clinical-white">
              Educational Disclaimer &amp; Source Attribution
            </p>
            <p>
              All articles, myth-vs-fact cards, nutrient guides, and condition summaries in the NutriCare Information Centre are for general health education only. Content draws on public resources from WHO, ICMR-NIN, FSSAI, and NIH, has not been individually reviewed by a clinician, and does not diagnose, treat, or replace medical care from a qualified healthcare professional.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
