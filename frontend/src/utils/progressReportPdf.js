/**
 * Pure Client-Side Multi-Script Downloadable PDF Progress Report Builder (%PDF-1.4).
 * Uses HTML5 high-DPI Canvas rendering embedded as JPEG streams inside a standard PDF binary
 * when running in the browser so Kannada, Hindi, Tamil, Telugu, Malayalam, and English
 * text render cleanly without external dependencies. Falls back to pure ASCII text PDF streams
 * in non-DOM test environments.
 *
 * Strictly exports ONLY real recorded user data (never fictional sample data) and labels all estimates.
 */

function encodeAscii(str) {
  const bytes = new Uint8Array(str.length)
  for (let i = 0; i < str.length; i += 1) {
    bytes[i] = str.charCodeAt(i) & 0xff
  }
  return bytes
}

function concatUint8Arrays(chunks) {
  const totalLen = chunks.reduce((s, c) => s + c.length, 0)
  const out = new Uint8Array(totalLen)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return out
}

function base64ToUint8Array(base64) {
  const binStr = atob(base64)
  const bytes = new Uint8Array(binStr.length)
  for (let i = 0; i < binStr.length; i += 1) {
    bytes[i] = binStr.charCodeAt(i)
  }
  return bytes
}

/**
 * Builds a valid %PDF-1.4 binary from an array of JPEG image byte arrays (A4 proportion).
 */
function buildPdfFromJpegPages(jpegPages, pageW = 595.28, pageH = 841.89) {
  const chunks = []
  const offsets = []
  let bytePos = 0

  const pushBytes = (bytes) => {
    chunks.push(bytes)
    bytePos += bytes.length
  }
  const pushStr = (s) => pushBytes(encodeAscii(s))

  pushStr('%PDF-1.4\n')

  const nPages = jpegPages.length
  // Object map:
  // 1 = Catalog, 2 = Pages
  // For each page i:
  //   pageObj = 3 + i*3
  //   contentObj = 4 + i*3
  //   imgObj = 5 + i*3

  const startObj = (id) => {
    offsets[id] = bytePos
    pushStr(`${id} 0 obj\n`)
  }

  const pageRefs = jpegPages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')

  startObj(1)
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')

  startObj(2)
  pushStr(`<< /Type /Pages /Kids [ ${pageRefs} ] /Count ${nPages} >>\nendobj\n`)

  jpegPages.forEach((img, idx) => {
    const pageObjId = 3 + idx * 3
    const contentObjId = 4 + idx * 3
    const imgObjId = 5 + idx * 3

    startObj(pageObjId)
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`,
    )

    const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`
    startObj(contentObjId)
    pushStr(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`)

    startObj(imgObjId)
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
    )
    pushBytes(img.bytes)
    pushStr('\nendstream\nendobj\n')
  })

  const totalObjs = 2 + nPages * 3
  const xrefPos = bytePos
  pushStr(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`)
  for (let id = 1; id <= totalObjs; id += 1) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`)
  }
  pushStr(
    `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`,
  )

  return concatUint8Arrays(chunks)
}

/**
 * Fallback ASCII text PDF builder used only in non-DOM test environments.
 */
function buildFallbackTextPdf(lines) {
  const safeEsc = (s) =>
    String(s || '')
      .replace(/[^\x20-\x7E]/g, '?')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')

  const textOps = lines
    .slice(0, 42)
    .map((line, i) => `1 0 0 1 48 ${780 - i * 16} Tm (${safeEsc(line)}) Tj`)
    .join('\n')
  const stream = `BT\n/F1 10 Tf\n${textOps}\nET\n`

  const chunks = []
  const offsets = []
  let bytePos = 0
  const pushStr = (s) => {
    const b = encodeAscii(s)
    chunks.push(b)
    bytePos += b.length
  }
  const obj = (id, body) => {
    offsets[id] = bytePos
    pushStr(`${id} 0 obj\n${body}\nendobj\n`)
  }

  pushStr('%PDF-1.4\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
  obj(2, '<< /Type /Pages /Kids [ 3 0 R ] /Count 1 >>')
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>')
  obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  obj(5, `<< /Length ${stream.length} >>\nstream\n${stream}endstream`)

  const xrefPos = bytePos
  pushStr('xref\n0 6\n0000000000 65535 f \n')
  for (let i = 1; i <= 5; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`)
  }
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`)
  return concatUint8Arrays(chunks)
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/)
  const lines = []
  let current = ''
  for (const w of words) {
    const test = current ? `${current} ${w}` : w
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = w
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Generates an attractive multi-script formatted PDF Blob containing ONLY recorded user metrics.
 */
export function buildProgressReportPdfBytes(reportModel) {
  const {
    title,
    generatedDateLabel,
    dateRangeLabel,
    profileLine,
    sections = [],
    disclaimer,
    lang = 'en',
  } = reportModel

  // Non-DOM Node unit test fallback
  if (typeof document === 'undefined') {
    const flatLines = [
      title || 'NutriCare Health Progress Report',
      generatedDateLabel || '',
      dateRangeLabel || '',
      profileLine || '',
      '---',
      ...sections.flatMap((sec) => [sec.heading, ...sec.rows.map((r) => `  - ${r}`), '']),
      disclaimer || '',
    ]
    return buildFallbackTextPdf(flatLines)
  }

  const width = 1190
  const height = 1684
  const fontStack = `'Manrope', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Malayalam', sans-serif`
  const displayStack = `'Fraunces', 'Noto Sans Kannada', 'Noto Sans Devanagari', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Malayalam', serif`

  const pages = []

  const createCanvasPage = (pageNum) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')

    // Paper cream background
    ctx.fillStyle = '#F7F2E8'
    ctx.fillRect(0, 0, width, height)

    // Top Forest Night header bar on page 1, minimal bar on subsequent pages
    if (pageNum === 1) {
      ctx.fillStyle = '#0D2218'
      ctx.fillRect(0, 0, width, 220)

      ctx.fillStyle = '#B7F34A'
      ctx.font = `600 22px ${fontStack}`
      ctx.fillText('NutriCare · GLOBAL PROGRESS REPORT', 64, 62)

      ctx.fillStyle = '#FBFDFB'
      ctx.font = `600 44px ${displayStack}`
      ctx.fillText(title || 'Health Progress Report', 64, 122)

      ctx.fillStyle = '#E4EBDC'
      ctx.font = `400 22px ${fontStack}`
      ctx.fillText(`${dateRangeLabel}  ·  ${generatedDateLabel}`, 64, 168)

      if (profileLine) {
        ctx.fillStyle = '#B7F34A'
        ctx.font = `500 20px ${fontStack}`
        ctx.fillText(profileLine, 64, 200)
      }
      return { canvas, ctx, y: 265 }
    }

    ctx.fillStyle = '#0D2218'
    ctx.fillRect(0, 0, width, 74)
    ctx.fillStyle = '#B7F34A'
    ctx.font = `600 20px ${fontStack}`
    ctx.fillText(`NutriCare · ${title} (${lang.toUpperCase()})`, 64, 46)
    return { canvas, ctx, y: 120 }
  }

  let current = createCanvasPage(1)

  const commitPage = () => {
    // Footer stamp
    current.ctx.fillStyle = '#1F5C3F'
    current.ctx.font = `400 18px ${fontStack}`
    const footLines = wrapTextLines(current.ctx, disclaimer, width - 128)
    let fy = height - 80 - (footLines.length - 1) * 24
    for (const fl of footLines) {
      current.ctx.fillText(fl, 64, fy)
      fy += 24
    }
    const dataUrl = current.canvas.toDataURL('image/jpeg', 0.92)
    const base64 = dataUrl.split(',')[1]
    pages.push({
      width,
      height,
      bytes: base64ToUint8Array(base64),
    })
  }

  const ensureSpace = (neededPx) => {
    if (current.y + neededPx > height - 130) {
      commitPage()
      current = createCanvasPage(pages.length + 2)
    }
  }

  for (const sec of sections) {
    ensureSpace(120)

    // Section card heading strip
    current.ctx.fillStyle = '#0D2218'
    current.ctx.fillRect(64, current.y, width - 128, 48)
    current.ctx.fillStyle = '#B7F34A'
    current.ctx.font = `600 22px ${fontStack}`
    current.ctx.fillText(sec.heading, 84, current.y + 32)
    current.y += 72

    for (const row of sec.rows) {
      current.ctx.font = `400 22px ${fontStack}`
      const wrapped = wrapTextLines(current.ctx, row, width - 168)
      ensureSpace(wrapped.length * 32 + 12)
      current.ctx.fillStyle = '#0D2218'
      for (const line of wrapped) {
        current.ctx.fillText(`•  ${line}`, 80, current.y)
        current.y += 32
      }
      current.y += 4
    }
    current.y += 18
  }

  commitPage()
  return buildPdfFromJpegPages(pages)
}

export function createProgressReportBlob(reportModel) {
  const bytes = buildProgressReportPdfBytes(reportModel)
  return new Blob([bytes], { type: 'application/pdf' })
}
