/**
 * Pure, zero-dependency HTML whitelist sanitizer & step extractor for external exercise descriptions.
 * Never uses dangerouslySetInnerHTML; parses external HTML cleanly into structured safe plain-text
 * steps and paragraphs while stripping scripts, iframes, styles, and event handlers.
 */

const ENTITY_MAP = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
}

function decodeBasicEntities(str) {
  return String(str || '').replace(
    /&(amp|lt|gt|quot|#39|nbsp);/gi,
    (m) => ENTITY_MAP[m.toLowerCase()] || m,
  )
}

/**
 * Strips dangerous tags/attributes completely first, then extracts clean readable steps
 * from <li>, <p>, <br>, or sentence boundaries without ever injecting raw HTML into DOM.
 */
export function extractSafeInstructions(rawHtmlOrList) {
  if (Array.isArray(rawHtmlOrList)) {
    return rawHtmlOrList
      .map((item) => decodeBasicEntities(String(item || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0)
  }

  const raw = String(rawHtmlOrList || '')
  if (!raw.trim()) return []

  // Remove executable/dangerous elements and their inner contents completely
  const strippedDangerous = raw
    .replace(/<(script|style|iframe|object|embed|svg|link|meta)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/on\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]*)/gi, ' ')
    .replace(/javascript:/gi, '')

  // Extract explicit list items or paragraph blocks in order
  const listMatches = [...strippedDangerous.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
  if (listMatches.length > 0) {
    return listMatches
      .map((m) =>
        decodeBasicEntities(m[1].replace(/<[^>]+>/g, ' '))
          .replace(/\s+/g, ' ')
          .trim(),
      )
      .filter((s) => s.length > 0)
  }

  // Normalize block boundaries into newlines, then strip any remaining tags
  const normalized = strippedDangerous
    .replace(/<\/?(p|div|br|h[1-6]|ul|ol)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')

  const lines = decodeBasicEntities(normalized)
    .split(/\n+/)
    .map((line) => line.replace(/^\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 2)

  // If external source gave one dense paragraph, gently split at sentence endings
  if (lines.length === 1 && lines[0].length > 160) {
    const sentences = lines[0]
      .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
      .map((s) => s.trim())
      .filter((s) => s.length > 4)
    if (sentences.length > 1) return sentences
  }

  return lines
}

/**
 * Pure sanity check to test whether raw HTML contains stripped unsafe vectors.
 */
export function stripUnsafeHtmlToText(rawHtml) {
  return extractSafeInstructions(rawHtml).join(' ')
}
