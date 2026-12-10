/**
 * Pure search and filtering utilities for the Information Centre Knowledge Library.
 */

export function matchesReadingTimeFilter(minutes, filterId) {
  if (!filterId || filterId === 'all') return true
  if (filterId === 'quick') return minutes <= 3
  if (filterId === 'standard') return minutes >= 4 && minutes <= 5
  if (filterId === 'deep') return minutes >= 6
  return true
}

export function filterKnowledgeArticles(
  articles,
  { searchQuery = '', category = 'All', readingTime = 'all' } = {},
) {
  const query = String(searchQuery || '').trim().toLowerCase()

  return articles.filter((article) => {
    if (category && category !== 'All' && article.category !== category) {
      return false
    }

    if (!matchesReadingTimeFilter(article.readingTimeMinutes, readingTime)) {
      return false
    }

    if (!query) return true

    const searchableText = [
      article.title,
      article.category,
      article.intro,
      ...(article.explanation || []),
      ...(article.importantPoints || []),
      ...(article.practicalRecommendations || []),
    ]
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })
}
