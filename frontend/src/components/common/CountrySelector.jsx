import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react'
import { WORLD_COUNTRIES, getCountryByCode } from '../../data/countriesData'

export function CountrySelector({
  value,
  onChange,
  required = false,
  error = null,
  darkSurface = true,
  id = 'global-country-selector',
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef(null)
  const searchInputRef = useRef(null)

  const selectedCountry = useMemo(() => getCountryByCode(value), [value])

  const filteredCountries = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return WORLD_COUNTRIES
    return WORLD_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
    )
  }, [search])

  useEffect(() => {
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  useEffect(() => {
    if (open) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40)
    }
  }, [open])

  const triggerClass = darkSurface
    ? `nc-focus-ring-dark min-h-[50px] w-full rounded-2xl border bg-dark-surface px-4 py-3 text-left text-sm text-clinical-white transition-colors ${
        error
          ? 'border-chilli/80'
          : open
            ? 'border-lime/75'
            : 'border-clinical-white/15 hover:border-clinical-white/30'
      }`
    : `nc-focus-ring min-h-[48px] w-full rounded-2xl border bg-paper/70 px-4 py-2.5 text-left text-sm text-forest-night transition-colors ${
        error
          ? 'border-chilli'
          : open
            ? 'border-leaf'
            : 'border-forest-night/16 hover:border-leaf/50'
      }`

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-required={required}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center justify-between gap-3 cursor-pointer ${triggerClass}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selectedCountry ? (
            <>
              <span className="text-lg leading-none" aria-hidden="true">
                {selectedCountry.flag}
              </span>
              <span className="truncate font-medium">
                {selectedCountry.name}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                  darkSurface
                    ? 'bg-clinical-white/10 text-lime'
                    : 'bg-mint text-leaf'
                }`}
              >
                {selectedCountry.currencyCode}
              </span>
            </>
          ) : (
            <>
              <Globe
                className={`h-4 w-4 shrink-0 ${
                  darkSurface ? 'text-clinical-white/50' : 'text-forest-night/50'
                }`}
              />
              <span
                className={
                  darkSurface ? 'text-clinical-white/45' : 'text-forest-night/50'
                }
              >
                Select your country
              </span>
            </>
          )}
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border shadow-lg ${
            darkSurface
              ? 'border-clinical-white/18 bg-forest-night text-clinical-white'
              : 'border-forest-night/16 bg-clinical-white text-forest-night'
          }`}
        >
          {/* Search Bar */}
          <div
            className={`relative border-b p-2.5 ${
              darkSurface ? 'border-clinical-white/10' : 'border-forest-night/10'
            }`}
          >
            <Search
              aria-hidden="true"
              className={`pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                darkSurface ? 'text-clinical-white/45' : 'text-forest-night/45'
              }`}
            />
            <input
              ref={searchInputRef}
              type="text"
              aria-label="Search country by name"
              placeholder="Search country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`w-full min-h-[42px] rounded-xl border pl-9 pr-8 text-sm ${
                darkSurface
                  ? 'nc-focus-ring-dark border-clinical-white/14 bg-dark-surface text-clinical-white placeholder:text-clinical-white/40'
                  : 'nc-focus-ring border-forest-night/14 bg-paper/70 text-forest-night placeholder:text-forest-night/45'
              }`}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear country search"
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full opacity-65 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Country List */}
          <ul
            role="listbox"
            aria-label="Countries"
            className="max-h-64 overflow-y-auto p-1.5 space-y-0.5"
          >
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => {
                const isSelected = country.code === value
                return (
                  <li key={country.code}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(country.code)
                        setOpen(false)
                        setSearch('')
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? darkSurface
                            ? 'bg-leaf/55 text-clinical-white font-semibold'
                            : 'bg-mint text-leaf font-semibold'
                          : darkSurface
                            ? 'hover:bg-dark-surface text-clinical-white/88'
                            : 'hover:bg-sage-mist/60 text-forest-night'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="text-base leading-none" aria-hidden="true">
                          {country.flag}
                        </span>
                        <span className="truncate">{country.name}</span>
                      </span>

                      <span className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-[10px] ${
                            darkSurface
                              ? 'text-clinical-white/50'
                              : 'text-forest-night/50'
                          }`}
                        >
                          {country.currencyCode}
                        </span>
                        {isSelected && (
                          <Check
                            className={`h-4 w-4 ${
                              darkSurface ? 'text-lime' : 'text-leaf'
                            }`}
                          />
                        )}
                      </span>
                    </button>
                  </li>
                )
              })
            ) : (
              <li className="px-3 py-6 text-center text-xs opacity-65">
                No countries match &ldquo;{search}&rdquo;.
              </li>
            )}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-chilli">
          {error}
        </p>
      )}
    </div>
  )
}
