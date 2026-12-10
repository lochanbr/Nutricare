import { useState } from 'react'
import { Globe } from 'lucide-react'
import { useGlobalUser } from '../../hooks/useGlobalUser'
import { CountrySelector } from './CountrySelector'

/**
 * Compact, non-intrusive bar showing active global country & measurement context,
 * allowing users to select or change their country from any feature page.
 */
export function GlobalContextStrip({ contextText }) {
  const { countryContext, measurementPreferences } = useGlobalUser()
  const [changingCountry, setChangingCountry] = useState(false)

  return (
    <div className="border-b border-clinical-white/10 bg-dark-surface/90 text-clinical-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-lime">
            {countryContext.isCountrySelected ? (
              <span>{countryContext.flag}</span>
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            <span>
              {countryContext.isCountrySelected
                ? countryContext.countryName
                : 'Global Edition'}
            </span>
          </span>
          <span className="text-clinical-white/40">·</span>
          <span className="font-mono text-[11px] text-clinical-white/70">
            {measurementPreferences.system === 'imperial' ? 'Imperial' : 'Metric'}
          </span>
          {contextText && (
            <>
              <span className="hidden sm:inline text-clinical-white/40">·</span>
              <span className="hidden sm:inline text-[11px] text-clinical-white/75">
                {contextText}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setChangingCountry((prev) => !prev)}
          className="nc-focus-ring-dark inline-flex min-h-[34px] items-center rounded-full border border-clinical-white/16 px-3 py-1 font-mono text-[11px] text-clinical-white/80 hover:border-lime/55 hover:text-lime cursor-pointer"
        >
          {changingCountry
            ? 'Close'
            : countryContext.isCountrySelected
              ? 'Change Country'
              : 'Set Country'}
        </button>
      </div>

      {changingCountry && (
        <div className="mx-auto max-w-md px-4 pb-3 pt-1 sm:px-6">
          <CountrySelector
            value={countryContext.countryCode}
            onChange={(code) => {
              countryContext.selectCountry(code)
              setChangingCountry(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
