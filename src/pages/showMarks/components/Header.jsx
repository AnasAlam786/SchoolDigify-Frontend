import { Palette, Printer } from 'lucide-react'

function Header({ onPrintFront, canPrintFront, selectedDesignName, onChooseDesign }) {
  return (
    <div className="mb-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            View Marksheet
          </h1>
          <p className="mt-3 text-gray-400 text-sm md:text-base max-w-xl leading-relaxed">
            Search, filter, and download student marksheets efficiently.
          </p>
        </div>
        {canPrintFront && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onChooseDesign}
              className="inline-flex w-fit items-center gap-3 rounded-md border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition hover:border-amber-200/50 hover:bg-white/[0.08]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/10">
                <Palette className="h-4 w-4 text-amber-200" aria-hidden="true" />
              </span>
              <span className="text-left">
                <span className="block text-xs font-normal text-slate-400">Marksheet design</span>
                {selectedDesignName || 'Choose design'}
              </span>
            </button>
            <button
              type="button"
              onClick={onPrintFront}
              className="inline-flex w-fit items-center gap-3 rounded-md border border-amber-200/50 bg-[#9b1d31] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:bg-[#811729] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-200 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/10">
                <Printer className="h-4 w-4" aria-hidden="true" />
              </span>
              Print front page
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Header
