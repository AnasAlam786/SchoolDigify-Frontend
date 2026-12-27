import { Check, Palette, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiGet } from '../../../api/api'

function MarksheetDesignModal({ open, selectedDesignId, onClose, onSelect }) {
  const [designs, setDesigns] = useState([])
  const [pendingDesignId, setPendingDesignId] = useState(selectedDesignId)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!open) return

    const loadDesigns = async () => {
      setIsLoading(true)
      setLoadError('')
      try {
        const response = await apiGet('/api/marksheet_designs')
        const data = await response.json()
        if (response.ok) {
          const availableDesigns = Array.isArray(data.designs) ? data.designs : []
          setDesigns(availableDesigns)
          const selectedDesignIsAvailable = availableDesigns.some((design) => design.id === selectedDesignId)
          setPendingDesignId(
            (selectedDesignIsAvailable && selectedDesignId)
            || availableDesigns.find((design) => design.id === data.default_design_id)?.id
            || availableDesigns[0]?.id
            || null,
          )
        } else {
          setLoadError(data.message || data.error || 'Unable to load marksheet designs.')
        }
      } catch (error) {
        setLoadError(error.message || 'Unable to load marksheet designs.')
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDesigns()
  }, [open, selectedDesignId])

  if (!open) return null

  const applySelection = () => {
    const selectedDesign = designs.find((design) => design.id === pendingDesignId)
    if (selectedDesign) onSelect(selectedDesign)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-sm sm:p-4 md:p-8" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="marksheet-design-title"
        className="flex h-[calc(100dvh-1rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl sm:h-[calc(100dvh-2rem)] md:h-auto md:max-h-[90vh]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#9b1d31]/20 text-amber-200">
              <Palette className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 id="marksheet-design-title" className="truncate text-base font-semibold text-white sm:text-xl">Choose marksheet design</h2>
              <p className="hidden text-sm text-slate-400 sm:block sm:mt-1">Select the complete front and back design to use for printing.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 md:max-h-[62vh] md:flex-none">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-slate-400">Loading designs...</p>
          ) : loadError ? (
            <p className="py-12 text-center text-sm text-red-300">{loadError}</p>
          ) : designs.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">No complete marksheet designs are available.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {designs.map((design) => {
                const selected = pendingDesignId === design.id
                return (
                  <button
                    key={design.id}
                    type="button"
                    onClick={() => setPendingDesignId(design.id)}
                    className={`group rounded-xl border p-3 text-left transition ${selected ? 'border-amber-300 bg-amber-200/[0.08] ring-2 ring-amber-300/20' : 'border-white/10 bg-white/[0.03] hover:border-amber-200/50 hover:bg-white/[0.05]'}`}
                  >
                    <div className="relative mb-3 aspect-[1.25] overflow-hidden rounded-lg border border-white/10 bg-slate-100 p-3">
                      <div className="h-3 w-3/4 rounded-sm bg-[#9b1d31]" />
                      <div className="mt-2 h-2 w-1/2 rounded-sm bg-slate-300" />
                      <div className="mt-3 grid grid-cols-4 gap-1">
                        {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
                          <div key={item} className="h-5 rounded-sm border border-slate-300 bg-white" />
                        ))}
                      </div>
                      {selected && (
                        <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#9b1d31] text-white shadow">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-white">{design.name}</span>
                      {selected && <span className="text-xs font-medium text-amber-200">Selected</span>}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-white/10 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
          <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5 sm:flex-none">Cancel</button>
          <button
            type="button"
            onClick={applySelection}
            disabled={!pendingDesignId}
            className="flex-1 rounded-lg bg-[#9b1d31] px-5 py-2 text-sm font-semibold text-white shadow-md hover:bg-[#811729] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            Use this design
          </button>
        </div>
      </div>
    </div>
  )
}

export default MarksheetDesignModal
