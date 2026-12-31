import { Check, Palette, X } from 'lucide-react'
import { useContext, useMemo, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { AuthContext } from '../../../auth/authProvider'
import { MARKSHEET_CONFIG } from '../marksheetDesign/designDirectory'

const DEMO_MARKSHEET_DATA = {
  students: [
    {
      student: {
        STUDENTS_NAME: 'Aarav Sharma',
        ROLL: '12',
        CLASS: 'VII - A',
        PEN: '226541872',
        GENDER: 'Male',
        DOB: '14 Aug 2013',
        FATHERS_NAME: 'Rajesh Sharma',
        MOTHERS_NAME: 'Priya Sharma',
        PHONE: '+91 98765 43210',
        ADDRESS: '12 Learning Road, New Delhi',
        Attendance: '176',
        working_days: '200',
        encrypted_student_id: 'demo-student',
      },
      summary: {
        rank: '2',
        grand_max_total: '600',
      },
      marksheet: {
        exam_columns: [
          {
            name: 'Unit Test',
            weightage: '100',
            subject_marks: { English: '78', Hindi: '82', Mathematics: '88', Science: '84', 'Social Studies': '76' },
            exam_total: '408',
            percentage: '81.6',
          },
          {
            name: 'Half Yearly',
            weightage: '100',
            subject_marks: { English: '82', Hindi: '86', Mathematics: '92', Science: '88', 'Social Studies': '80' },
            exam_total: '428',
            percentage: '85.6',
          },
          {
            name: 'Grand Total',
            weightage: '600',
            subject_marks: { English: '160', Hindi: '168', Mathematics: '180', Science: '172', 'Social Studies': '156' },
            exam_total: '836',
            percentage: '83.6',
          },
        ],
        subject_order: ['English', 'Hindi', 'Mathematics', 'Science', 'Social Studies'],
      },
    },
  ],
  static_url: '/static',
  sesion_year: '2026-2027',
  logo: '',
  school_heading_image: '',
  teacher_name: 'Meera Singh',
  principal_name: 'Anita Verma',
}

function MarksheetDesignPreview({ design }) {
  const { sessionData } = useContext(AuthContext)
  const srcDoc = useMemo(() => {
    const DesignMarksheet = design.marksheet
    const markup = renderToStaticMarkup(
      <DesignMarksheet
        {...DEMO_MARKSHEET_DATA}
        logo={sessionData?.logo || ''}
        school_heading_image={sessionData?.school_heading_image || ''}
      />,
    )

    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>${markup}</body></html>`
  }, [design, sessionData])

  const landscape = design.id === 'landscape'

  return (
    <div className={`marksheet-design-preview ${landscape ? 'marksheet-design-preview-landscape' : 'marksheet-design-preview-portrait'}`}>
      <style>{`
        .marksheet-design-preview {
          display: flex;
          width: 100%;
          height: 101mm;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #fff;
        }
        .marksheet-design-preview iframe {
          flex: none;
          border: 0;
          pointer-events: none;
          transform-origin: center center;
        }
        .marksheet-design-preview-portrait iframe {
          width: 210mm;
          height: 297mm;
          transform: scale(.34);
        }
        .marksheet-design-preview-landscape iframe {
          width: 297mm;
          height: 210mm;
          transform: scale(.24);
        }
        @media (max-width: 640px) {
          .marksheet-design-preview {
            height: 92mm;
          }
          .marksheet-design-preview-portrait iframe {
            transform: scale(.31);
          }
          .marksheet-design-preview-landscape iframe {
            transform: scale(.22);
          }
        }
      `}</style>
      <iframe
        title={`${design.name} marksheet preview`}
        srcDoc={srcDoc}
        scrolling="no"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}

function MarksheetDesignModal({ open, selectedDesignId, onClose, onSelect }) {
  const [designs] = useState(
    Object.entries(MARKSHEET_CONFIG.designs).map(([id, design]) => ({ id, ...design })),
  )
  const [pendingDesignId, setPendingDesignId] = useState(selectedDesignId)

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
              <p className="hidden text-sm text-slate-400 sm:block sm:mt-1">Select the complete front and back design to use for this marksheet.</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 md:max-h-[62vh] md:flex-none">
          {designs.length === 0 ? (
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
                    <div className="relative mb-3 overflow-hidden rounded-lg border border-white/10 bg-slate-100">
                      <MarksheetDesignPreview design={design} />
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
