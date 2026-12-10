import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { createProgressReportBlob } from '../../utils/progressReportPdf'

export function ProgressReportGenerator({ reportModel, hasRealData }) {
  const { t } = useTranslation('dashboard')
  const [notice, setNotice] = useState('')

  const handleDownloadPdf = () => {
    if (!hasRealData) {
      setNotice(t('report.emptyReportWarning'))
      return
    }
    setNotice('')
    const blob = createProgressReportBlob(reportModel)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `NutriCare-Progress-Report-${reportModel.dateStamp || 'export'}.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="nc-focus-ring-dark inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-lime px-5 py-2 text-xs font-semibold text-forest-night transition-colors hover:bg-clinical-white"
        >
          <Download className="h-4 w-4" />
          <span>{t('report.button')}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="nc-focus-ring-dark inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-clinical-white/20 bg-dark-surface px-4 py-2 text-xs font-semibold text-clinical-white transition-colors hover:border-lime hover:text-lime"
        >
          <Printer className="h-4 w-4" />
          <span>{t('report.printButton')}</span>
        </button>
      </div>

      {notice && (
        <p role="alert" className="max-w-xs text-right text-xs text-turmeric">
          {notice}
        </p>
      )}
    </div>
  )
}
