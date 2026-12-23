import { useCallback, useEffect, useState } from 'react'
import { apiGet, apiPostFormData } from '../../../api/api'

const formatEnrolledAt = value => {
  if (!value) return 'Unknown'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function StaffFingerprintModal({ staff, onClose }) {
  const [fingerprints, setFingerprints] = useState([])
  const [deletedFingerprints, setDeletedFingerprints] = useState([])
  const [activeTab, setActiveTab] = useState('active')
  const [fingerName, setFingerName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEnrolling, setIsEnrolling] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [commandJob, setCommandJob] = useState(null)
  const [commandPhase, setCommandPhase] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const loadFingerprints = useCallback(async () => {
    const [activeResponse, deletedResponse] = await Promise.all([
      apiGet(`/api/get_staff_fingerprints?staff_id=${encodeURIComponent(staff.id)}&status=active`),
      apiGet(`/api/get_staff_fingerprints?staff_id=${encodeURIComponent(staff.id)}&status=deleted`),
    ])
    const [activeData, deletedData] = await Promise.all([
      activeResponse.json(),
      deletedResponse.json(),
    ])

    if (!activeResponse.ok) throw new Error(activeData.error || 'Unable to load fingerprints.')
    if (!deletedResponse.ok) throw new Error(deletedData.error || 'Unable to load deleted fingerprints.')

    setFingerprints(activeData.fingerprints || [])
    setDeletedFingerprints(deletedData.fingerprints || [])
  }, [staff.id])

  useEffect(() => {
    let ignore = false

    const initialLoad = async () => {
      try {
        await loadFingerprints()
      } catch (fetchError) {
        if (!ignore) setError(fetchError.message)
      } finally {
        if (!ignore) setLoading(false)
      }
    }

    initialLoad()

    return () => {
      ignore = true
    }
  }, [loadFingerprints])

  useEffect(() => {
    if (!commandJob) return undefined

    let cancelled = false

    const poll = async () => {
      try {
        const response = await apiGet(`/api/fingerprint-command/${commandJob.commandId}/status`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Unable to check command status.')
        if (cancelled) return

        if (data.status === 'PENDING' || data.status === 'CLAIMED') {
          setCommandPhase('waiting')
          return
        }

        if (data.status === 'COMPLETED') {
          await loadFingerprints()
          if (cancelled) return
          if (commandJob.type === 'delete' && data.result?.event === 'finger_not_found') {
            const message = "This finger doesn't exist on the device. The fingerprint record was marked as deleted."
            setError(message)
            setCommandPhase('failed')
            setCommandJob(null)
            setIsDeleting(false)
            window.showAlert?.(400, message)
            return
          }
          const message = commandJob.type === 'enroll'
            ? 'Fingerprint enrolled successfully.'
            : 'Fingerprint deleted successfully.'
          setSuccessMessage(message)
          setCommandPhase('success')
          setCommandJob(null)
          setIsEnrolling(false)
          setIsDeleting(false)
          window.showAlert?.(200, message)
          return
        }

        const isExpired = data.status === 'EXPIRED'
        const message = isExpired
          ? 'Device did not respond within 30 seconds.'
          : (data.result?.message || 'Fingerprint command failed.')
        setError(message)
        setCommandPhase(isExpired ? 'expired' : 'failed')
        setCommandJob(null)
        setIsEnrolling(false)
        setIsDeleting(false)
        window.showAlert?.(400, message)
      } catch (pollError) {
        if (!cancelled) setError(pollError.message)
      }
    }

    poll()
    const intervalId = window.setInterval(poll, 1500)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [commandJob, loadFingerprints])

  const handleEnroll = async event => {
    event?.preventDefault()

    const normalizedFingerName = fingerName.trim()
    if (!normalizedFingerName) {
      setError('Finger name is required.')
      return
    }

    setIsEnrolling(true)
    setCommandPhase('sending')
    setSuccessMessage('')
    setError('')

    try {
      const formData = new FormData()
      formData.append('staff_id', staff.id)
      formData.append('finger_name', normalizedFingerName)

      const response = await apiPostFormData('/api/enroll_staff_fingerprint', formData)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to start fingerprint enrollment.')
      }
      if (response.status !== 202 || !data.command_id) {
        throw new Error('The device command was not accepted for processing.')
      }

      setFingerName('')
      setCommandPhase('waiting')
      setCommandJob({ commandId: data.command_id, type: 'enroll' })
    } catch (enrollError) {
      setError(enrollError.message)
      setCommandPhase('failed')
      setIsEnrolling(false)
      window.showAlert?.(400, enrollError.message)
    }
  }

  const handleDelete = async fingerprintId => {
    setIsDeleting(true)
    setCommandPhase('sending')
    setSuccessMessage('')
    setError('')

    try {
      const formData = new FormData()
      formData.append('fingerprint_id', fingerprintId)

      const response = await apiPostFormData('/api/delete_staff_fingerprint', formData)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Unable to delete fingerprint.')
      }
      if (response.status !== 202 || !data.command_id) {
        throw new Error('The device command was not accepted for processing.')
      }

      setDeleteId(null)
      setCommandPhase('waiting')
      setCommandJob({ commandId: data.command_id, type: 'delete' })
    } catch (deleteError) {
      setError(deleteError.message)
      setCommandPhase('failed')
      setIsDeleting(false)
      window.showAlert?.(400, deleteError.message)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fingerprint-modal-title"
      onMouseDown={event => {
        if (event.target === event.currentTarget && !isEnrolling && !isDeleting) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
              <i className="fas fa-fingerprint text-lg" />
            </div>
            <div className="min-w-0">
              <h3 id="fingerprint-modal-title" className="truncate text-lg font-semibold text-white">Fingerprint access</h3>
              <p className="truncate text-sm text-slate-400">{staff.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isEnrolling || isDeleting}
            className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close fingerprint modal"
          >
            <i className="fas fa-times" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-slate-800 px-5 pt-3 sm:px-6" role="tablist" aria-label="Fingerprint sections">
          {[
            { value: 'active', label: 'Enrolled', icon: 'fa-fingerprint', subtle: false },
            { value: 'enroll', label: 'Enroll finger', icon: 'fa-plus', subtle: false },
            { value: 'deleted', label: 'Deleted', icon: 'fa-trash-can', subtle: true },
          ].map(tab => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.value}
              onClick={() => {
                setActiveTab(tab.value)
                setError('')
              }}
              className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors ${activeTab === tab.value
                ? tab.subtle
                  ? 'border-slate-400 text-slate-300'
                  : 'border-blue-500 text-white'
                : tab.subtle
                  ? 'border-transparent text-slate-500 hover:text-slate-300'
                  : 'border-transparent text-slate-400 hover:text-white'
                }`}
            >
              <i className={`fas ${tab.icon} text-xs`} />
              {tab.label}
            </button>
          ))}
        </div>

        {(isEnrolling || isDeleting) && (
          <div
            className="border-b border-blue-500/20 bg-blue-500/10 px-5 py-3 sm:px-6"
            aria-live="polite"
          >
            <div className="flex items-center gap-3 text-blue-300">
              <i className="fas fa-spinner fa-spin" />
              <div>
                <p className="text-sm font-medium">
                  {commandPhase === 'sending'
                    ? 'Sending command to the device...'
                    : commandJob?.type === 'delete'
                      ? 'Command sent. Waiting for fingerprint deletion...'
                      : 'Waiting for user to enroll fingerprint...'}
                </p>
                <p className="text-xs text-blue-300/70">
                  {commandPhase === 'sending'
                    ? 'Publishing the command through MQTT.'
                    : commandJob?.type === 'delete'
                      ? 'The fingerprint will remain active until device deletion succeeds.'
                      : 'Follow the fingerprint sensor prompts and complete the enrollment on the device.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-y-auto p-5 sm:p-6">
          {successMessage && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              <i className="fas fa-circle-check mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}
          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <i className="fas fa-circle-exclamation mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'enroll' ? (
            <form onSubmit={handleEnroll} className="mx-auto max-w-xl rounded-lg border border-slate-700/80 bg-slate-800/40 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <i className="fas fa-fingerprint text-xl" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Enroll a fingerprint</h4>
                  <p className="text-sm text-slate-400">Name this fingerprint before starting enrollment.</p>
                </div>
              </div>
              <label htmlFor="finger-name" className="mb-2 block text-sm font-medium text-slate-300">
                Finger name <span className="text-red-400">*</span>
              </label>
              <input
                id="finger-name"
                value={fingerName}
                onChange={event => setFingerName(event.target.value)}
                required
                maxLength={80}
                placeholder="e.g. Right index finger"
                className="h-11 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="mt-2 text-xs text-slate-500">This name will identify the fingerprint in the staff record.</p>
              <button
                type="submit"
                disabled={isEnrolling || !fingerName.trim()}
                className="mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isEnrolling ? <i className="fas fa-spinner fa-spin" /> : <i className="fas fa-fingerprint" />}
                {isEnrolling ? 'Enrolling...' : 'Enroll fingerprint'}
              </button>
            </form>
          ) : loading ? (
            <div className="space-y-3" aria-label="Loading fingerprints">
              {[0, 1, 2].map(item => (
                <div key={item} className="animate-pulse rounded-lg border border-slate-800 bg-slate-800/40 p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-slate-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-36 rounded bg-slate-700" />
                      <div className="h-3 w-52 max-w-full rounded bg-slate-700/70" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'deleted' ? (
            deletedFingerprints.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-700/70 px-6 py-10 text-center">
                <i className="fas fa-trash-can text-2xl text-slate-600" />
                <h4 className="mt-3 font-medium text-slate-300">No deleted fingerprints</h4>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {deletedFingerprints.map(fingerprint => (
                  <div key={fingerprint.id} className="rounded-lg border border-slate-800 bg-slate-950/40 p-4 opacity-75">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-500">
                        <i className="fas fa-fingerprint" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate font-medium text-slate-300">{fingerprint.finger_name || 'Unnamed fingerprint'}</h4>
                        <p className="text-xs text-slate-500">Sensor ID #{fingerprint.sensor_finger_id}</p>
                      </div>
                    </div>
                    <p className="mt-3 border-t border-slate-800 pt-3 text-xs text-slate-500">Enrolled {formatEnrolledAt(fingerprint.enrolled_at)}</p>
                  </div>
                ))}
              </div>
            )
          ) : fingerprints.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/30 px-6 py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400">
                <i className="fas fa-fingerprint text-2xl" />
              </div>
              <h4 className="mt-4 font-semibold text-white">No fingerprints enrolled</h4>
              <p className="mt-1 text-sm text-slate-400">Enroll the first fingerprint to enable sensor access for this staff member.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {fingerprints.map(fingerprint => (
                <div key={fingerprint.id} className="rounded-lg border border-slate-700/80 bg-slate-800/50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                        <i className="fas fa-fingerprint text-xl" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate font-semibold text-white">{fingerprint.finger_name || 'Unnamed fingerprint'}</h4>
                        <p className="mt-1 text-xs text-slate-400">Sensor fingerprint ID</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteId(fingerprint.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                      aria-label={`Delete ${fingerprint.finger_name || 'fingerprint'}`}
                    >
                      <i className="far fa-trash-alt text-sm" />
                    </button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-700/70 pt-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">Sensor ID</p>
                      <p className="mt-1 font-mono text-sm text-slate-200">#{fingerprint.sensor_finger_id}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">Enrolled at</p>
                      <p className="mt-1 text-xs leading-5 text-slate-200">{formatEnrolledAt(fingerprint.enrolled_at)}</p>
                    </div>
                  </div>

                  {deleteId === fingerprint.id && (
                    <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                      <p className="text-sm text-red-200">Delete this fingerprint?</p>
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDeleteId(null)}
                          disabled={isDeleting}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(fingerprint.id)}
                          disabled={isDeleting}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default StaffFingerprintModal
