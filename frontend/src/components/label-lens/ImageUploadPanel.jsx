import { useRef, useState } from 'react'
import { Camera, ImagePlus, RefreshCw, Trash2, UploadCloud } from 'lucide-react'
import { validateLabelImageFile } from '../../utils/labelValidation'

export function ImageUploadPanel({
  imagePreview,
  onSelectImage,
  onRemoveImage,
  onSwitchToManual,
  onLoadSample,
}) {
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState(null)

  const processFile = (file) => {
    if (!file) return
    const check = validateLabelImageFile(file)
    if (!check.valid) {
      setFileError(check.error)
      return
    }
    setFileError(null)
    onSelectImage(file)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const droppedFile = event.dataTransfer?.files?.[0]
    processFile(droppedFile)
  }

  return (
    <div className="space-y-5">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="sr-only"
        aria-label="Upload nutrition label image"
        onChange={(e) => {
          processFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        aria-label="Capture nutrition label photo with camera"
        onChange={(e) => {
          processFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {!imagePreview ? (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-colors ${
            isDragging
              ? 'border-lime bg-leaf/25'
              : 'border-clinical-white/22 bg-forest-night/55 hover:border-lime/55'
          }`}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-clinical-white/14 bg-dark-surface text-lime">
            <UploadCloud className="h-6 w-6" />
          </span>
          <p className="mt-4 font-display text-lg font-medium text-clinical-white">
            Drop your food label photo here
          </p>
          <p className="mt-1 text-xs text-clinical-white/65">
            Supports JPG, JPEG, PNG, and WEBP up to 10 MB. Stays in your browser session.
          </p>

          <div className="mt-5 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="nc-focus-ring-dark inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-forest-night hover:bg-clinical-white transition-colors cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Choose Image</span>
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="nc-focus-ring-dark inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-clinical-white/20 bg-dark-surface px-5 py-2.5 text-sm font-medium text-clinical-white hover:border-lime/55 hover:text-lime transition-colors cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Use Camera</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-clinical-white/15 bg-forest-night/70 p-4">
          <div className="overflow-hidden rounded-xl border border-clinical-white/10 bg-night/70">
            <img
              src={imagePreview.url}
              alt={`Uploaded food label preview: ${imagePreview.name}`}
              className="max-h-[320px] w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="truncate font-mono text-clinical-white/75 max-w-[200px]">
              {imagePreview.name}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-clinical-white/18 px-3 py-1.5 font-mono text-xs text-clinical-white hover:border-lime/55 hover:text-lime cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFileError(null)
                  onRemoveImage()
                }}
                className="nc-focus-ring-dark inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-chilli/45 px-3 py-1.5 font-mono text-xs text-chilli hover:bg-chilli/15 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {fileError && (
        <p role="alert" className="rounded-xl border border-chilli/50 bg-chilli/12 px-3.5 py-2.5 text-xs text-clinical-white">
          {fileError}
        </p>
      )}

      {/* Honest OCR status notice */}
      <div className="rounded-2xl border border-turmeric/40 bg-turmeric/10 p-4 text-xs leading-relaxed text-clinical-white/85">
        <span className="block font-mono text-[11px] uppercase tracking-wider text-turmeric">
          Image Preview Only
        </span>
        <p className="mt-1">
          Automatic label recognition is coming in a future update. For now, enter the values from your package or explore our sample label.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSwitchToManual}
            className="nc-focus-ring-dark inline-flex min-h-[40px] items-center rounded-full bg-lime px-3.5 py-1.5 font-mono text-xs font-medium text-forest-night hover:bg-clinical-white cursor-pointer"
          >
            Enter Values Manually
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="nc-focus-ring-dark inline-flex min-h-[40px] items-center rounded-full border border-clinical-white/20 px-3.5 py-1.5 font-mono text-xs text-clinical-white hover:border-lime/55 hover:text-lime cursor-pointer"
          >
            Load Sample Label
          </button>
        </div>
      </div>
    </div>
  )
}
