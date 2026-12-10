import { useMemo, useState } from 'react'
import { Award, Download, Dumbbell, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FitnessLayout } from '../../components/fitness/FitnessLayout'
import { useFitness } from '../../context/FitnessContext'
import { formatHealthNumber, formatLocaleDate } from '../../i18n/localeFormatting'
import { evaluateProgressionSuggestion } from '../../utils/fitness/workoutGenerator'

export function FitnessProgressPage() {
  const { t, i18n } = useTranslation('fitness')
  const { detailedLogs, resetAllFitnessData, exportJson, globalUserProfile } = useFitness()
  const [range, setRange] = useState('4weeks') // 'week' | '4weeks' | 'all'
  const [confirmReset, setConfirmReset] = useState(false)
  const [showTableAlt, setShowTableAlt] = useState(false)
  const [mountNow] = useState(() => Date.now())

  const filteredLogs = useMemo(() => {
    if (range === 'all') return detailedLogs
    const days = range === 'week' ? 7 : 28
    const cutoff = mountNow - days * 24 * 60 * 60 * 1000
    return detailedLogs.filter((l) => new Date(l.completedAt).getTime() >= cutoff)
  }, [detailedLogs, range, mountNow])

  const maxSessionMin = Math.max(30, ...filteredLogs.map((l) => Number(l.durationMinutes || 0)))

  const totalMinutes = filteredLogs.reduce((s, l) => s + Number(l.durationMinutes || 0), 0)
  const avgCompletion =
    filteredLogs.length > 0
      ? Math.round(
          filteredLogs.reduce((s, l) => s + Number(l.completionPct || 100), 0) /
            filteredLogs.length,
        )
      : 0

  const progression = evaluateProgressionSuggestion(detailedLogs)

  // Real PRs strictly from logged weights/reps (never estimated)
  const personalRecords = useMemo(() => {
    const map = new Map()
    for (const log of detailedLogs) {
      for (const s of log.setLogs || []) {
        const wt = Number(s.weight || 0)
        if (wt <= 0) continue
        const cur = map.get(s.itemId)
        if (!cur || wt > cur.weight) {
          map.set(s.itemId, { itemId: s.itemId, weight: wt, unit: s.unit || 'kg', reps: s.reps || '—' })
        }
      }
    }
    return Array.from(map.values())
  }, [detailedLogs])

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'nutricare-fitness-data.json'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <FitnessLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-lime">
            {t('progress.eyebrow')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-clinical-white sm:text-4xl">
            {t('progress.heading')}
          </h1>
          <p className="mt-1 text-xs text-sage-mist/80">{t('progress.gentleStreakNote')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-clinical-white/20 px-4 text-xs font-semibold text-clinical-white hover:border-lime hover:text-lime"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t('progress.exportJson')}</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-chilli/40 px-4 text-xs font-semibold text-chilli hover:bg-chilli/15"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t('progress.resetProgress')}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  resetAllFitnessData()
                  setConfirmReset(false)
                }}
                className="min-h-[42px] cursor-pointer rounded-full bg-chilli px-4 text-xs font-semibold text-clinical-white"
              >
                {t('actions.confirmReset')}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[42px] cursor-pointer rounded-full border border-clinical-white/20 px-3 text-xs text-clinical-white"
              >
                {t('actions.cancel')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Time Range Switcher */}
      <div className="inline-flex rounded-2xl border border-clinical-white/15 bg-dark-surface p-1 gap-1">
        {['week', '4weeks', 'all'].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={`min-h-[38px] cursor-pointer rounded-xl px-4 font-mono text-xs font-semibold ${
              range === r ? 'bg-lime text-forest-night' : 'text-sage-mist hover:text-clinical-white'
            }`}
          >
            {t(`progress.range_${r}`)}
          </button>
        ))}
      </div>

      {progression && (
        <div className="flex items-center gap-3 rounded-2xl border border-lime/40 bg-lime/12 px-4 py-3 text-xs text-clinical-white">
          <Award className="h-5 w-5 shrink-0 text-lime" />
          <span>{t(progression.messageKey)}</span>
        </div>
      )}

      {filteredLogs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-clinical-white/20 bg-dark-surface/65 p-8 text-center space-y-3">
          <Dumbbell className="mx-auto h-8 w-8 text-lime/75" />
          <p className="font-serif text-xl font-semibold text-clinical-white">
            {t('progress.emptyTitle')}
          </p>
          <p className="text-sm text-sage-mist/80">{t('progress.emptyBody')}</p>
          <Link
            to="/fitness/trainer"
            className="inline-flex min-h-[44px] items-center rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night"
          >
            {t('home.buildPlanCta')}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 font-mono">
            <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
              <div className="text-[11px] uppercase text-sage-mist/70">{t('progress.completedSessions')}</div>
              <div className="mt-1.5 text-3xl font-bold text-lime">
                {formatHealthNumber(filteredLogs.length, { lang: i18n.language })}
              </div>
            </div>
            <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
              <div className="text-[11px] uppercase text-sage-mist/70">{t('progress.totalTime')}</div>
              <div className="mt-1.5 text-3xl font-bold text-clinical-white">
                {formatHealthNumber(totalMinutes, { lang: i18n.language })} {t('units.min')}
              </div>
            </div>
            <div className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-5">
              <div className="text-[11px] uppercase text-sage-mist/70">{t('session.completion')}</div>
              <div className="mt-1.5 text-3xl font-bold text-lime">{avgCompletion}%</div>
            </div>
          </div>

          <section className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-clinical-white">
                {t('progress.sessionHistory')}
              </h2>
              <button
                type="button"
                onClick={() => setShowTableAlt((v) => !v)}
                className="min-h-[36px] cursor-pointer rounded-full border border-clinical-white/20 px-3 font-mono text-[11px] text-lime"
              >
                {showTableAlt ? 'Chart' : 'Table'}
              </button>
            </div>

            {!showTableAlt ? (
              <div className="flex h-36 items-end gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/60 p-4">
                {filteredLogs.slice(0, 10).reverse().map((log) => {
                  const pct = Math.max(12, Math.round((Number(log.durationMinutes || 0) / maxSessionMin) * 100))
                  return (
                    <div key={log.id} className="flex flex-1 h-full flex-col items-center justify-end gap-1">
                      <div
                        className="w-full max-w-[32px] rounded-t-lg bg-lime"
                        style={{ height: `${pct}%` }}
                        title={`${log.title}: ${log.durationMinutes} min`}
                      />
                      <span className="font-mono text-[10px] text-sage-mist/75">
                        {log.durationMinutes}m
                      </span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-sage-mist">
                  <thead>
                    <tr className="border-b border-clinical-white/10 font-mono text-[10px] uppercase">
                      <th className="py-2 pr-3">{t('session.activeTitle')}</th>
                      <th className="py-2 pr-3">{t('session.duration')}</th>
                      <th className="py-2">{t('session.completion')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="border-b border-clinical-white/5">
                        <td className="py-2 pr-3 text-clinical-white">{log.title}</td>
                        <td className="py-2 pr-3 font-mono">{log.durationMinutes} {t('units.min')}</td>
                        <td className="py-2 font-mono text-lime">{log.completionPct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <ul className="space-y-2.5">
              {filteredLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-clinical-white/10 bg-forest-night/65 px-4 py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-clinical-white">{log.title}</div>
                    <div className="font-mono text-[11px] text-sage-mist/75">
                      {formatLocaleDate(log.completedAt, {
                        lang: i18n.language,
                        countryCode: globalUserProfile?.countryCode,
                      })}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-lime">
                    {log.durationMinutes} {t('units.min')} · {log.completionPct}%
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {personalRecords.length > 0 && (
            <section className="rounded-3xl border border-clinical-white/12 bg-dark-surface p-6 space-y-3">
              <h2 className="font-display text-xl font-semibold text-clinical-white">
                {t('progress.personalRecords')}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {personalRecords.map((pr) => (
                  <div key={pr.itemId} className="rounded-2xl bg-forest-night/65 px-4 py-3 text-xs">
                    <div className="font-mono text-sage-mist">{pr.itemId}</div>
                    <div className="mt-1 font-mono text-base font-bold text-lime">
                      {pr.weight} {pr.unit} ({pr.reps})
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </FitnessLayout>
  )
}
