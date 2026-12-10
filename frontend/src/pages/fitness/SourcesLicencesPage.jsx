import { ExternalLink, ShieldAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import assetManifest from '../../data/fitness/assetManifest.json' with { type: 'json' }

export function SourcesLicencesPage() {
  const { t } = useTranslation('fitness')

  return (
    <FitnessLayout>
      <div className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
          {t('sources.eyebrow')}
        </p>
        <h1 className="font-display text-3xl font-semibold text-clinical-white sm:text-4xl">
          {t('sources.heading')}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-sage-mist/85">
          {t('sources.intro')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {assetManifest.assets.map((asset) => (
          <article
            key={asset.id}
            className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-lime">
                  {asset.type} · {asset.source}
                </span>
                <h2 className="mt-0.5 font-display text-lg font-semibold text-clinical-white">
                  {asset.id}
                </h2>
              </div>

              {asset.licenceUrl && (
                <a
                  href={asset.licenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-lime/45 px-3 py-1 font-mono text-[11px] text-lime hover:bg-lime hover:text-forest-night"
                >
                  <span>{asset.licenceName}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <p className="text-xs text-sage-mist">
              <strong className="text-clinical-white">{t('sources.author')}:</strong> {asset.author} ·{' '}
              <strong className="text-clinical-white">{t('sources.retrieved')}:</strong> {asset.dateRetrieved}
            </p>
            <p className="text-xs leading-relaxed text-sage-mist/80">
              <strong className="text-clinical-white">{t('sources.modifications')}:</strong> {asset.modifications}
            </p>
            {asset.notes && <p className="text-xs text-turmeric/90">{asset.notes}</p>}
          </article>
        ))}
      </div>

      <div className="rounded-3xl border border-turmeric/40 bg-turmeric/10 p-5 space-y-2 text-xs text-clinical-white">
        <div className="flex items-center gap-2 font-semibold text-turmeric">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{t('sources.legalHeading')}</span>
        </div>
        <ul className="space-y-1.5 list-disc pl-5 text-sage-mist/90">
          {assetManifest.legalReviewNotes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      </div>
    </FitnessLayout>
  )
}
