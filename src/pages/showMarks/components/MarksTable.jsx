import usePermission from '../../../hooks/usePermission'
import { LoaderCircle } from 'lucide-react'
import { useRef, useState } from 'react'
import { getMarksheetImage } from '../utils/marksheetImage'

import { sendWhatsAppMessage } from '../../utils/sendWhatsAppMessage'

const PremiumLoader = ({ compact = false }) => (
  <span
    aria-hidden="true"
    className={`premium-loader ${compact ? 'premium-loader--compact' : ''}`}
  >
    <span className="premium-loader__orbit"></span>
  </span>
)

const getOrderedExamNames = (student) => {
  const marksheet = student?.marksheet || {}
  const marks = marksheet.marks || {}

  if (Array.isArray(marksheet.exam_order) && marksheet.exam_order.length > 0) {
    return marksheet.exam_order.filter((examName) => examName in marks)
  }

  return Object.keys(marks).sort((a, b) => {
    const aOrder = marks[a]?.exam_display_order ?? Number.MAX_SAFE_INTEGER
    const bOrder = marks[b]?.exam_display_order ?? Number.MAX_SAFE_INTEGER
    return aOrder - bOrder
  })
}

const getOrderedSubjects = (student, examNames) => {
  const marksheet = student?.marksheet || {}
  const marks = marksheet.marks || {}
  const firstExamName = examNames[0]
  const firstExam = firstExamName ? marks[firstExamName] : null
  const subjectMarks = firstExam?.subject_marks_dict || {}

  if (Array.isArray(marksheet.subject_order) && marksheet.subject_order.length > 0) {
    return marksheet.subject_order.filter((subject) => subject in subjectMarks)
  }

  return Object.keys(subjectMarks)
}

const formatPercentage = (value) => {
  if (value === null || value === undefined || value === '' || value === '-' || value === '—') {
    return '—'
  }

  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) {
    return '—'
  }

  const precision = Number.isInteger(numericValue) ? 0 : 2
  return `${numericValue.toFixed(precision)}%`
}

function MarksTable(
  {
    students,
    selectedIds,
    setSelectedIds,
    handlePrintCertificate,
    handlePrintResult,
    marksheetLoading,
    selectedDesign,
    selectedClass,
    schoolData,
    sessionData,
    signatureDetails,
  }) {

  const { hasPermission, PERMISSIONS } = usePermission()
  const [actionLoading, setActionLoading] = useState(null)
  const [preparedShare, setPreparedShare] = useState(null)
  const jpgCache = useRef(new Map())

  const safeFileName = (student) => {
    const name = String(student.student?.STUDENTS_NAME || 'student')
      .trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')
    return `${name || 'student'}-marksheet.jpg`
  }

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const createMarksheetBlob = async (student) => {
    const cacheKey = [
      selectedClass,
      selectedDesign?.id || 'default',
      student.student?.session_id,
      signatureDetails.teacherSign,
      signatureDetails.teacherName,
      signatureDetails.principalSign,
      signatureDetails.principalName,
    ].join('-')
    if (jpgCache.current.has(cacheKey)) return jpgCache.current.get(cacheKey)

    const blob = await getMarksheetImage({
      student,
      designId: selectedDesign?.id,
      school: schoolData,
      session: sessionData,
      teacherSign: signatureDetails.teacherSign,
      teacherName: signatureDetails.teacherName,
      principalSign: signatureDetails.principalSign,
      principalName: signatureDetails.principalName,
    })
    jpgCache.current.set(cacheKey, blob)
    return blob
  }

  const handleSave = async (student) => {
    const key = `save-${student.student?.session_id}`
    setActionLoading(key)
    try {
      downloadBlob(await createMarksheetBlob(student), safeFileName(student))
    } catch (error) {
      console.error(error)
      window.alert(error.message || 'Failed to save marksheet.')
    } finally {
      setActionLoading(null)
    }
  }

  // Generate only the selected student's image.
  const handleShare = async (student) => {
    const key = `share-${student.student?.session_id}`
    setActionLoading(key)

    try {
      const blob = await createMarksheetBlob(student)

      setPreparedShare({
        blob,
        fileName: safeFileName(student),
        studentName: student.student?.STUDENTS_NAME || 'Student',
      })
    } catch (error) {
      console.error(error)
      window.alert(error.message || 'Failed to generate marksheet image.')
    } finally {
      setActionLoading(null)
    }
  }

  // Called directly by the modal's Share button.
  const handleNativeShare = async () => {
    if (!preparedShare) return

    const file = new File([preparedShare.blob], preparedShare.fileName, {
      type: preparedShare.blob.type || 'image/jpeg',
    })

    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${preparedShare.studentName} - Marksheet`,
          text: `Marksheet of ${preparedShare.studentName}`,
        })

        setPreparedShare(null)
      } else {
        downloadBlob(preparedShare.blob, preparedShare.fileName)
        setPreparedShare(null)
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error(error)
        window.alert(error.message || 'Failed to share marksheet.')
      }
    }
  }

  const renderHeaderCell = (examName, examData) => {
    const isGrandTotal = examName.includes('G. Total') || examName.includes('Grand')
    const isSummary = !isGrandTotal && (examName.includes('Total') || examName.includes('Grades'))

    if (isGrandTotal) {
      return (
        <th
          key={examName}
          className="py-4 px-2 text-center text-sm md:text-base font-bold uppercase tracking-wider 
            bg-gradient-to-b from-amber-950/80 to-amber-900/60 border-b-2 border-amber-700">
          <div className="flex flex-col items-center">
            <span className="text-amber-200">{examName}</span>
            <span className="text-xs px-2 py-1 mt-1 bg-amber-950/80 text-amber-300 rounded-full border 
                border-amber-700/60">
              {examData?.weightage ?? ''}
            </span>
          </div>
        </th>
      )
    }

    if (isSummary) {
      return (
        <th
          key={examName}
          className="py-4 px-2 text-center text-sm md:text-base font-bold uppercase tracking-wider 
          bg-gradient-to-b from-teal-950/70 to-teal-900/50 border-b-2 border-teal-700" >
          <div className="flex flex-col items-center">
            <span className="text-teal-100">{examName}</span>
            <span className="text-xs px-2 py-1 mt-1 bg-teal-950/60 text-teal-300 rounded-full border 
                border-teal-800/60">
              {examData?.weightage ?? ''}
            </span>
          </div>
        </th>
      )
    }

    return (
      <th
        key={examName}
        className="py-4 px-2 text-center text-sm md:text-base font-semibold uppercase tracking-wider border-b 
            border-gray-700" >
        <div className="flex flex-col items-center">
          <span>{examName}</span>
          <span className="text-xs px-3 py-1 mt-1 bg-blue-950/70 text-blue-300 rounded-full border border-blue-800/50">
            {examData?.weightage ?? ''}
          </span>
        </div>
      </th>
    )
  }

  const onToggleSelection = (studentId) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(studentId)) {
        next.delete(studentId)
      } else {
        next.add(studentId)
      }
      return next
    })
  }

  return (
    <>
      <div className="space-y-6">
        {students.map((student) => {
          const details = student.student || {}
          const marksheet = student.marksheet || {}
          const marks = marksheet.marks || {}
          const examNames = getOrderedExamNames(student)
          const subjects = getOrderedSubjects(student, examNames)
          const studentSessionId = details.session_id
          const isSelected = selectedIds.has(studentSessionId)
          const isPrintingResult = marksheetLoading?.source === 'student'
            && marksheetLoading.studentId === studentSessionId

          return (
            <div
              key={studentSessionId}
              className="marks-card bg-[#1A1A1A] backdrop-blur-sm mt-6 border border-gray-800 shadow-xl 
                  hover:shadow-2xl transition-all duration-300 rounded-2xl overflow-hidden">

              <div
                className={`grid grid-cols-1 gap-4 bg-[#1A1A1A] p-4 transition-shadow sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-8 lg:gap-y-5 ${
                  isSelected ? 'shadow-[inset_3px_0_0_0_#6366f1]' : ''
                }`}
              >
                {/* Identity */}
                <div className="flex min-w-0 items-start gap-3.5 lg:col-start-1 lg:row-start-1">
                  {hasPermission(PERMISSIONS.GET_RESULT) && (
                    <div className="relative mt-0.5 h-6 w-6 shrink-0">
                      <input
                        type="checkbox"
                        className="student-checkbox peer absolute -left-2 -top-2 z-10 m-0 h-10 w-10 cursor-pointer opacity-0"
                        value={details.id}
                        id={`student-${studentSessionId}`}
                        checked={isSelected}
                        onChange={() => onToggleSelection(studentSessionId)}
                      />
                      <div
                        className={`checkbox-ui flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-400/70 ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-500'
                            : 'border-gray-600 bg-white/[0.03] peer-hover:border-indigo-400'
                        }`}
                      >
                        <svg
                          className={`check-icon h-4 w-4 text-white ${isSelected ? 'block' : 'hidden'}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <h3 className="min-w-0 break-words text-xl font-semibold leading-7 tracking-tight text-white">
                        {details.STUDENTS_NAME}
                      </h3>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-xs text-amber-200/80">
                        Rank
                        <span className="font-bold tabular-nums text-amber-300">#{student.summary?.rank}</span>
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                      <i className="fas fa-user-friends text-xs" aria-hidden="true"></i>
                      <span className="min-w-0 break-words">Father: {details.FATHERS_NAME}</span>
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] sm:grid-cols-[1fr_1fr_2fr] lg:col-span-2 lg:row-start-2">
                  <div className="min-w-0 px-4 py-3">
                    <p className="text-xs text-gray-400">Roll</p>
                    <p className="mt-1 truncate text-[15px] font-semibold leading-6 tabular-nums text-white">{details.ROLL}</p>
                  </div>

                  <div className="min-w-0 border-l border-white/[0.07] px-4 py-3">
                    <p className="text-xs text-gray-400">Class</p>
                    <p className="mt-1 truncate text-[15px] font-semibold leading-6 text-white">{details.CLASS}</p>
                  </div>

                  <div className="group/phone relative col-span-2 flex items-center justify-between gap-4 rounded-b-2xl border-t border-white/[0.07] px-4 py-3 transition-colors hover:bg-white/[0.03] sm:col-span-1 sm:rounded-bl-none sm:rounded-r-2xl sm:border-l sm:border-t-0">
                    <div className="min-w-0">
                      <p className="text-xs text-gray-400">Phone</p>
                      {details.PHONE ? (
                        <a
                          href={`tel:${String(details.PHONE).replace(/[^\d+]/g, '')}`}
                          className="mt-1 block truncate text-[15px] font-semibold leading-6 tabular-nums text-white transition-colors hover:text-indigo-300"
                          title={`Call ${details.PHONE}`}
                        >
                          {details.PHONE}
                        </a>
                      ) : (
                        <span className="mt-1 block text-[15px] leading-6 text-gray-500">Not provided</span>
                      )}
                    </div>

                    {details.PHONE && (
                      <>
                        <button
                          type="button"
                          onClick={() => sendWhatsAppMessage(details.PHONE, '')}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 ring-1 ring-inset ring-emerald-400/20 transition hover:bg-emerald-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 active:scale-95"
                          aria-label={`Open WhatsApp chat for ${details.PHONE}`}
                        >
                          <i className="fab fa-whatsapp text-lg" aria-hidden="true"></i>
                        </button>

                        <div
                          role="tooltip"
                          className="pointer-events-none absolute bottom-full right-2 z-30 mb-2 translate-y-1 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-900 opacity-0 shadow-xl shadow-black/40 transition duration-150 group-hover/phone:translate-y-0 group-hover/phone:opacity-100 group-focus-within/phone:translate-y-0 group-focus-within/phone:opacity-100"
                        >
                          Click the WhatsApp icon to chat
                          <span className="absolute -bottom-1 right-5 h-2 w-2 rotate-45 bg-white" aria-hidden="true"></span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {hasPermission(PERMISSIONS.GET_RESULT) && (
                  <div className="flex flex-wrap items-center gap-2 lg:col-start-2 lg:row-start-1 lg:flex-nowrap lg:justify-end">
                    <button
                      type="button"
                      disabled={actionLoading === `save-${studentSessionId}` || actionLoading === `share-${studentSessionId}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 transition hover:border-white/20 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 active:scale-95 disabled:cursor-wait disabled:opacity-60"
                      onClick={() => handleSave(student)}
                      title={actionLoading === `save-${studentSessionId}` ? 'Saving marksheet' : 'Save marksheet'}
                      aria-label={actionLoading === `save-${studentSessionId}` ? 'Saving marksheet' : 'Save marksheet'}
                    >
                      {actionLoading === `save-${studentSessionId}` ? (
                        <PremiumLoader compact />
                      ) : (
                        <i className="fas fa-download" aria-hidden="true"></i>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={actionLoading === `save-${studentSessionId}` || actionLoading === `share-${studentSessionId}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-gray-200 transition hover:border-white/20 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 active:scale-95 disabled:cursor-wait disabled:opacity-60"
                      onClick={() => handleShare(student)}
                      title={actionLoading === `share-${studentSessionId}` ? 'Preparing image' : 'Share marksheet'}
                      aria-label="Share marksheet"
                    >
                      {actionLoading === `share-${studentSessionId}` ? (
                        <PremiumLoader compact />
                      ) : (
                        <i className="fas fa-share-alt" aria-hidden="true"></i>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(marksheetLoading)}
                      aria-busy={isPrintingResult}
                      className="group flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-3 text-[13px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_20px_-10px_rgba(99,102,241,0.9)] transition hover:from-indigo-400 hover:to-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 sm:px-5 sm:text-sm lg:flex-none"
                      onClick={() => handlePrintResult(new Set([studentSessionId]), 'student')}
                    >
                      {isPrintingResult ? (
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <i className="fas fa-print transition-transform group-hover:scale-110" aria-hidden="true"></i>
                      )}
                      <span>{isPrintingResult ? 'Preparing…' : 'Print Result'}</span>
                    </button>

                    <button
                      type="button"
                      className="group flex h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 text-[13px] font-semibold text-amber-300 transition hover:border-amber-400/50 hover:bg-amber-400/20 hover:text-amber-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 active:scale-[0.98] sm:px-5 sm:text-sm lg:flex-none"
                      onClick={() => handlePrintCertificate(new Set([studentSessionId]))}
                    >
                      <i className="fas fa-certificate transition-transform group-hover:scale-110" aria-hidden="true"></i>
                      <span>Print Certificate</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-hidden border-t border-gray-800 bg-[#1A1A1A]">
                {examNames.length > 0 && subjects.length > 0 ? (
                  <>
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-gray-200 border-collapse">
                        <thead>
                          <tr className="bg-[#1F1F1F] text-gray-200">
                            <th className="py-4 px-4 md:px-6 text-left text-sm md:text-base font-semibold uppercase tracking-wider border-b border-gray-700">
                              <div className="flex items-center gap-2">
                                <i className="fas fa-book text-gray-300"></i>
                                <span>Subject</span>
                              </div>
                            </th>
                            {examNames.map((examName) => renderHeaderCell(examName, marks[examName]))}
                          </tr>
                        </thead>

                        <tbody>
                          {subjects.map((subject, index) => (
                            <tr
                              key={subject}
                              className={`${index % 2 === 0 ? 'bg-[#202020]' : 'bg-[#1A1A1A]'} hover:bg-[#2A2A2A] transition-colors duration-150`} >
                              <td className="py-4 px-2 lg:px-4 border-b border-gray-800 text-sm md:text-base font-medium">
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                                  {subject}
                                </div>
                              </td>
                              {examNames.map((examName) => {
                                const examData = marks[examName]
                                const mark = examData?.subject_marks_dict?.[subject] ?? ''
                                const isGrandTotal = examName.includes('G. Total') || examName.includes('Grand')
                                const isSummary = !isGrandTotal && (examName.includes('Total') || examName.includes('Grades'))

                                if (isGrandTotal) {
                                  return (
                                    <td key={`${subject}-${examName}`} className="py-4 px-2 border-b border-gray-800 text-center text-sm md:text-base font-bold bg-amber-950/40">
                                      <span className="text-lg text-amber-300 font-black">{mark}</span>
                                    </td>
                                  )
                                }

                                if (isSummary) {
                                  return (
                                    <td key={`${subject}-${examName}`} className="py-4 px-2 border-b border-gray-800 text-center text-sm md:text-base font-bold bg-teal-950/30">
                                      <span className="text-lg text-teal-200 font-bold">{mark}</span>
                                    </td>
                                  )
                                }

                                return (
                                  <td key={`${subject}-${examName}`} className="py-4 px-2 border-b border-gray-800 text-center text-sm md:text-base font-semibold">
                                    <span className="text-lg text-green-300">{mark}</span>
                                  </td>
                                )
                              })}
                            </tr>
                          ))}

                          <tr className="bg-gradient-to-r from-amber-950/80 to-orange-950/70 border-t-2 border-amber-700">
                            <td className="py-4 px-2 text-sm md:text-base font-black text-amber-100">
                              <div className="flex items-center gap-2">
                                <i className="fas fa-crown text-amber-300"></i>
                                <span className="uppercase tracking-wider">G.Total</span>
                              </div>
                            </td>
                            {examNames.map((examName) => {
                              const examData = marks[examName]
                              const isGrandTotal = examName.includes('G. Total') || examName.includes('Grand')
                              const isSummary = !isGrandTotal && (examName.includes('Total') || examName.includes('Grades'))
                              const totalValue = examData?.exam_total ?? ''
                              const grandTotalWeightage = student.summary.grand_max_total

                              if (isGrandTotal) {
                                return (
                                  <td key={`grand-total-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-black border-l border-amber-700/70 bg-amber-950/80">
                                    <div className="inline-flex items-baseline gap-0.5 bg-amber-950 px-2.5 py-1.5 rounded-lg border-2 border-amber-600 shadow-lg whitespace-nowrap">
                                      <span className="text-amber-100 text-xl font-black">{totalValue}</span>
                                      <span className="text-amber-300/80 text-xs font-semibold">/{grandTotalWeightage}</span>
                                    </div>
                                  </td>
                                )
                              }

                              if (isSummary) {
                                return (
                                  <td key={`grand-total-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-bold border-l border-teal-700/60 bg-teal-950/50">
                                    <div className="inline-flex items-center gap-2 bg-teal-950/60 px-3 py-2 rounded-lg border border-teal-700">
                                      <span className="text-teal-200 text-lg">{totalValue}</span>
                                    </div>
                                  </td>
                                )
                              }

                              return (
                                <td key={`grand-total-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-bold">
                                  <div className="inline-flex items-center gap-2 bg-green-950/50 px-3 py-2 rounded-lg border border-green-800">
                                    <span className="text-green-200 text-lg">{totalValue}</span>
                                  </div>
                                </td>
                              )
                            })}
                          </tr>

                          <tr className="bg-gradient-to-r from-blue-950/70 to-indigo-950/60 border-t border-blue-800">
                            <td className="py-4 px-2 text-sm md:text-base font-bold text-blue-100">
                              <div className="flex items-center gap-3">
                                <i className="fas fa-chart-pie text-blue-300"></i>
                                <span className="tracking-wider">%age</span>
                              </div>
                            </td>
                            {examNames.map((examName) => {
                              const examData = marks[examName]
                              const isGrandTotal = examName.includes('G. Total') || examName.includes('Grand')
                              const isSummary = !isGrandTotal && (examName.includes('Total') || examName.includes('Grades'))
                              const percentageDisplay = formatPercentage(examData?.percentage)

                              if (isGrandTotal) {
                                return (
                                  <td key={`percentage-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-bold border-l border-amber-700/60 bg-amber-950/50">
                                    <div className="inline-flex items-center gap-2 bg-amber-950/60 px-3 py-2 rounded-lg border border-amber-700">
                                      <span className="text-amber-200 text-lg">{percentageDisplay}</span>
                                    </div>
                                  </td>
                                )
                              }

                              if (isSummary) {
                                return (
                                  <td key={`percentage-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-bold border-l border-teal-800/50 bg-teal-950/40">
                                    <div className="inline-flex items-center gap-2 bg-teal-950/50 px-3 py-2 rounded-lg border border-teal-800">
                                      <span className="text-teal-200 text-lg">{percentageDisplay}</span>
                                    </div>
                                  </td>
                                )
                              }

                              return (
                                <td key={`percentage-${examName}`} className="py-4 px-2 text-center text-sm md:text-base font-bold">
                                  <div className="inline-flex items-center gap-2 bg-blue-950/50 px-3 py-2 rounded-lg border border-blue-800">
                                    <span className="text-blue-200 text-lg">{percentageDisplay}</span>
                                  </div>
                                </td>
                              )
                            })}
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-800 bg-[#1A1A1A]/80 text-gray-300 text-sm flex justify-between items-center">
                      <span>
                        <i className="fas fa-info-circle mr-2"></i>
                        {subjects.length} subjects
                      </span>
                      <span className="text-gray-400">Marks are out of respective exam totals</span>
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center bg-[#1A1A1A]">
                    <div className="inline-block p-6 bg-[#1A1A1A]/50 rounded-2xl border border-gray-700/50 mb-4">
                      <i className="fas fa-chart-bar text-4xl text-gray-500"></i>
                    </div>
                    <h4 className="text-lg font-bold text-white mb-2">No marks data available</h4>
                    <p className="text-gray-300">This student doesn't have any marks recorded yet.</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Share confirmation modal */}
      {preparedShare && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setPreparedShare(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-marksheet-title"
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-gray-700 bg-[#1A1A1A] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-gray-800 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-inset ring-indigo-400/20">
                <i className="fas fa-file-image text-2xl" aria-hidden="true"></i>
              </div>

              <h3 id="share-marksheet-title" className="mt-4 text-lg font-bold text-white">
                Marksheet Ready
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                The marksheet image for <span className="font-semibold text-gray-200">{preparedShare.studentName}</span> is ready to share.
              </p>
            </div>

            <div className="flex gap-3 p-4">
              <button
                type="button"
                onClick={() => setPreparedShare(null)}
                className="flex-1 rounded-xl border border-gray-700 bg-white/[0.04] py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                className="flex-1 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-indigo-400 hover:to-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 active:scale-[0.98]"
              >
                <i className="fas fa-share-alt mr-2" aria-hidden="true"></i>
                Share Image
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default MarksTable