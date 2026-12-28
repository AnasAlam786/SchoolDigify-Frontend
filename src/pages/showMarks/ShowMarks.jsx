import { useEffect, useMemo, useState } from 'react'
import { apiPost, apiGet } from '../../api/api'
import ControlPannel from './components/ControlPannel'
import Header from './components/Header'
import MarksheetDesignModal from './components/MarksheetDesignModal'
import MarksTable from './components/MarksTable'
import SelectionBar from './components/SelectionBar'
import { buildMarksGazetteHtml, getMarksGazetteLayoutIssue } from './utils/marksGazette'
import { useClasses } from '../../hooks/useClasses';

import { ErrorState, NoClassSelectedState, NoStudentsState, SkeletonLoader } from './components/PageStatus'

import './style/ShowMarks.css'
import usePermission from '../../hooks/usePermission'
import { sendWhatsAppMessage } from '../utils/sendWhatsAppMessage'

function ShowMarks() {

  const { hasPermission, PERMISSIONS } = usePermission()

  const [selectedClass, setSelectedClass] = useState('')
  const [students, setStudents] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [error, setError] = useState(null)
  const [marksheetLoading, setMarksheetLoading] = useState(null)
  const [selectedDesign, setSelectedDesign] = useState(null)
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false)

  useEffect(() => {
    const loadDesigns = async () => {
      try {
        const response = await apiGet('/api/marksheet_designs')
        const data = await response.json()
        if (response.ok && Array.isArray(data.designs) && data.designs.length > 0) {
          setSelectedDesign((current) => current
            || data.designs.find((design) => design.id === data.default_design_id)
            || data.designs.find((design) => design.id === 'classical')
            || data.designs[0])
        }
      } catch (error) {
        console.error(error)
      }
    }

    loadDesigns()
  }, [])

    const { 
        data: classes = [], isPending: isClassesLoading, error: classError
    } = useClasses();

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return students

    return students.filter((student) => {
      const name = student.STUDENTS_NAME?.toString().toLowerCase() || ''
      const father = student.FATHERS_NAME?.toString().toLowerCase() || ''
      const roll = student.ROLL?.toString().toLowerCase() || ''
      return [name, father, roll].some((value) => value.includes(query))
    })
  }, [searchQuery, students])


  const loadMarksheets = async (classId) => {
    if (!classId || isLoading) return

    setSelectedClass(classId)
    setIsLoading(true)
    setError(null)
    setSelectedIds(new Set())
    setStudents([])

    try {
      const response = await apiGet(`/api/show_marks?class_id=${encodeURIComponent(classId)}`)
      const data = await response.json()

      console.log('Fetched marksheets:', data)

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load marksheets.')
      }

      const studentMarks = data.student_marks
      setStudents(Array.isArray(studentMarks) ? studentMarks : [])
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to load marksheets.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePrintCertificate = async (studentIds) => {
    try {

      const studentPayload = students
        .filter((student) => studentIds.has(student.student_session_id))
        .map((student) => ({
          student_session_id: student.student_session_id,
          STUDENTS_NAME: student.STUDENTS_NAME,
          FATHERS_NAME: student.FATHERS_NAME,
          CLASS: student.CLASS,
          IMAGE: student.IMAGE,
          overall_rank: student.overall_rank,
          percentage: student.marks?.['G. Total']?.percentage ?? 0,
        }))



      const response = await apiPost("/api/bulk_print_certificate", {
        students_data: studentPayload,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate certificate");
      }

      const printWindow = window.open("", "_blank");
      printWindow.document.write(data.html);
      printWindow.document.close();
      printWindow.onload = () => printWindow.print();

    } catch (error) {
      console.error(error);
    }
  };

  const handlePrintFront = async () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.write('<!DOCTYPE html><title>Preparing marksheet front page</title>')

    try {
      const designQuery = selectedDesign?.id ? `?design_id=${encodeURIComponent(selectedDesign.id)}` : ''
      const response = await apiGet(`/api/print_marksheet_front${designQuery}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to prepare the marksheet front page.')
      }

      printWindow.onload = () => {
        printWindow.focus()
        printWindow.print()
      }
      printWindow.document.open()
      printWindow.document.write(data.html)
      printWindow.document.close()
    } catch (error) {
      printWindow.close()
      console.error(error)
    }
  }

  const handlePrintResult = async (studentIds, source = 'bulk') => {
    if (marksheetLoading) return

    try {

      const selectedStudentIds = studentIds instanceof Set
        ? studentIds
        : Array.isArray(studentIds) ? new Set(studentIds) : null

      if (!selectedStudentIds) {
        throw new Error("studentIds must be a Set or an Array.");
      }

      setMarksheetLoading({
        source,
        studentId: source === 'student' ? [...selectedStudentIds][0] : null,
      })

      const selectedStudents = students.filter((student) =>
        selectedStudentIds.has(student.student_session_id)
      )

      const response = await apiPost('/api/bulk_download_results',
        { students_data: selectedStudents, class_id: selectedClass, design_id: selectedDesign?.id }
      )

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate certificate');
      }

      const printWindow = window.open("", "_blank");
      printWindow.document.write(data.html);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };

    } catch (error) {
      console.error(error);
    } finally {
      setMarksheetLoading(null)
    }
  };

  const handlePrintGazette = (studentIds) => {
    const selectedStudents = students.filter((student) =>
      studentIds.has(student.student_session_id)
    )

    if (selectedStudents.length === 0) return

    const layoutIssue = getMarksGazetteLayoutIssue(selectedStudents)
    if (layoutIssue) {
      window.alert(layoutIssue)
      return
    }

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    printWindow.document.open()
    printWindow.document.write(buildMarksGazetteHtml(selectedStudents))
    printWindow.document.close()
    printWindow.onload = () => {
      printWindow.focus()
      printWindow.print()
    }
  }

  const handleWhatsApp = async (studentId) => {
    try {
      const response = await apiGet(`/api/create_watsapp_message_api?student_id=${encodeURIComponent(studentId)}`)
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Failed to get student WhatsApp number.')
      }
      sendWhatsAppMessage(data.phone, '')
    } catch (error) {
      console.error(error)
      window.alert(error.message || 'Failed to open WhatsApp.')
    }
  }


  return (
    <div className="mx-auto">
      <Header
        onPrintFront={handlePrintFront}
        canPrintFront={hasPermission(PERMISSIONS.GET_RESULT)}
        selectedDesignName={selectedDesign?.name}
        onChooseDesign={() => setIsDesignModalOpen(true)}
      />
      <MarksheetDesignModal
        open={isDesignModalOpen}
        selectedDesignId={selectedDesign?.id}
        onClose={() => setIsDesignModalOpen(false)}
        onSelect={(design) => {
          setSelectedDesign(design)
          setIsDesignModalOpen(false)
        }}
      />
      <ControlPannel
        searchQuery={searchQuery}
        onSearchChange={(value) => setSearchQuery(value)}
        selectedClass={selectedClass}
        onClassChange={loadMarksheets}
        classes={classes}
        isClassesLoading={isClassesLoading}
        classError={classError}
      />

      {hasPermission(PERMISSIONS.GET_RESULT) && (
        <SelectionBar
          filteredStudents={filteredStudents}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}

          handlePrintCertificate={handlePrintCertificate}
          handlePrintResult={handlePrintResult}
          handlePrintGazette={handlePrintGazette}
          marksheetLoading={marksheetLoading}
        />
      )}

      {error && <ErrorState message={error} />}
      {isLoading ? (
        <SkeletonLoader />
      ) : students.length > 0 ? (
        <MarksTable
          students={filteredStudents}
          selectedIds={selectedIds}
          setSelectedIds={setSelectedIds}

          handlePrintCertificate={handlePrintCertificate}
          handlePrintResult={handlePrintResult}
          marksheetLoading={marksheetLoading}
          selectedDesign={selectedDesign}
          selectedClass={selectedClass}
          handleWhatsApp={handleWhatsApp}
        />
      ) : selectedClass ? (
        <NoStudentsState onRetry={() => loadMarksheets(selectedClass)} />
      ) : (
        <NoClassSelectedState onSelectClass={() => document.getElementById('classView')?.focus()}
          onSearch={() => document.getElementById('search-input')?.focus()} />
      )}
    </div>
  )
}

export default ShowMarks
