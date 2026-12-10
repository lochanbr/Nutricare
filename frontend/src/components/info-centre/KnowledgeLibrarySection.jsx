import { useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown, Clock, Search, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  READING_TIME_FILTERS,
} from '../../data/infoCentreData'
import { translateInfoCategory } from '../../i18n/contentTranslator'
import { filterKnowledgeArticles } from '../../utils/infoCentreSearch'

export function KnowledgeLibrarySection({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onOpenArticle,
}) {
  const { t } = useTranslation(['health', 'common'])
  const [readingTimeFilter, setReadingTimeFilter] = useState('all')
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false)

  const filteredArticles = useMemo(
    () =>
      filterKnowledgeArticles(KNOWLEDGE_ARTICLES, {
        searchQuery,
        category: selectedCategory,
        readingTime: readingTimeFilter,
      }),
    [searchQuery, selectedCategory, readingTimeFilter],
  )

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    readingTimeFilter !== 'all'

  const clearAllFilters = () => {
    onSearchChange('')
    onSelectCategory('All')
    setReadingTimeFilter('all')
  }

  const leadArticle = filteredArticles[0] || null
  const remainingArticles = filteredArticles.slice(1)

  return (
    <section
      id="knowledge-library"
      aria-labelledby="ic-library-heading"
      className="scroll-mt-16 bg-paper py-14 text-forest-night sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Heading + Inline Library Search & Reading Time */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-leaf">
              {t('health:infoCentre.eyebrow')}
            </p>
            <h2
              id="ic-library-heading"
              className="mt-2 font-display text-3xl font-medium tracking-tight text-forest-night sm:text-4xl"
            >
              {t('health:infoCentre.title')}
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-night/45"
              />
              <input
                type="search"
                aria-label="Filter knowledge library"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter articles..."
                className="nc-focus-ring min-h-[44px] w-full sm:w-64 rounded-full border border-forest-night/16 bg-clinical-white pl-10 pr-4 text-xs text-forest-night placeholder:text-forest-night/45"
              />
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="ic-reading-time" className="sr-only">
                Filter by reading time
              </label>
              <select
                id="ic-reading-time"
                value={readingTimeFilter}
                onChange={(e) => setReadingTimeFilter(e.target.value)}
                className="nc-focus-ring min-h-[44px] rounded-full border border-forest-night/16 bg-clinical-white px-4 py-2 font-mono text-xs text-forest-night"
              >
                {READING_TIME_FILTERS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1 rounded-full border border-forest-night/18 bg-clinical-white px-3.5 py-2 font-mono text-xs text-forest-night hover:border-leaf hover:text-leaf cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Selector: Collapsible on mobile, horizontal editorial pills on md+ */}
        <div className="space-y-3">
          <button
            type="button"
            aria-expanded={mobileCatsOpen}
            onClick={() => setMobileCatsOpen((prev) => !prev)}
            className="nc-focus-ring md:hidden flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-forest-night/14 bg-clinical-white px-4 py-2.5 text-sm font-medium text-forest-night cursor-pointer"
          >
            <span>
              Category:{' '}
              <strong className="text-leaf">{selectedCategory}</strong>
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                mobileCatsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            role="tablist"
            aria-label="Knowledge library categories"
            className={`${
              mobileCatsOpen ? 'flex' : 'hidden'
            } md:flex flex-wrap gap-2`}
          >
            {['All', ...KNOWLEDGE_CATEGORIES].map((cat) => {
              const isSelected = selectedCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectCategory(cat)
                    setMobileCatsOpen(false)
                  }}
                  className={`nc-focus-ring min-h-[44px] rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-leaf bg-leaf text-clinical-white'
                      : 'border-forest-night/14 bg-clinical-white text-forest-night/80 hover:border-leaf/45'
                  }`}
                >
                  {translateInfoCategory(cat, t)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Results Count */}
        <p className="font-mono text-xs text-forest-night/60">
          Showing {filteredArticles.length}{' '}
          {filteredArticles.length === 1 ? 'article' : 'articles'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>

        {/* Editorial Lead Feature + Remaining Reading List */}
        {filteredArticles.length > 0 ? (
          <div className="space-y-6">
            {leadArticle && (
              <article className="grid grid-cols-1 gap-6 rounded-3xl border border-forest-night/12 bg-clinical-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px]">
                    <span className="rounded-full bg-lime/65 px-2.5 py-0.5 font-medium text-forest-night">
                      Featured Guide · {leadArticle.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-forest-night/60">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{leadArticle.readingTimeMinutes} min read</span>
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-medium leading-snug text-forest-night sm:text-3xl">
                    {leadArticle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-forest-night/76 sm:text-base">
                    {leadArticle.intro}
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-between gap-4 border-t border-forest-night/10 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                  <p className="font-mono text-[11px] text-forest-night/60 lg:text-right">
                    Updated {leadArticle.lastReviewed} ·{' '}
                    {leadArticle.importantPoints.length} key takeaways
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenArticle(leadArticle)}
                    className="nc-focus-ring inline-flex min-h-[46px] items-center gap-2 rounded-full bg-leaf px-5 py-2.5 text-sm font-semibold text-clinical-white hover:bg-forest-night transition-colors cursor-pointer"
                  >
                    <span>Read Full Guide</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            )}

            {remainingArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {remainingArticles.map((article) => (
                  <article
                    key={article.id}
                    className="flex flex-col justify-between rounded-2xl border border-forest-night/12 bg-clinical-white/85 p-5 transition-colors hover:border-leaf/45"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-leaf font-medium">
                          {article.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-forest-night/55">
                          <Clock className="h-3 w-3" />
                          <span>{article.readingTimeMinutes} min</span>
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-medium leading-snug text-forest-night">
                        {article.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-forest-night/74">
                        {article.intro}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-forest-night/8 pt-3">
                      <span className="font-mono text-[11px] text-forest-night/50">
                        {article.lastReviewed}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenArticle(article)}
                        className="nc-focus-ring inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1.5 font-mono text-xs font-medium text-leaf hover:bg-sage-mist/70 cursor-pointer"
                      >
                        <span>Read article</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-forest-night/12 bg-clinical-white px-6 py-14 text-center space-y-3">
            <p className="font-display text-xl font-medium text-forest-night">
              No articles match your current search or filters.
            </p>
            <p className="mx-auto max-w-md text-sm text-forest-night/70">
              Try searching a broader word like &ldquo;iron&rdquo;, &ldquo;sleep&rdquo;, or &ldquo;hydration&rdquo;, or reset your active filters.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="nc-focus-ring mt-2 inline-flex min-h-[44px] items-center rounded-full bg-leaf px-5 py-2 text-sm font-semibold text-clinical-white hover:bg-forest-night cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
