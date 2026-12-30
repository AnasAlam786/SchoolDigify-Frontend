import { useContext, useEffect, useMemo, useState } from 'react'
import { apiPost, apiGet } from '../../api/api'
import { AuthContext } from '../../auth/authProvider'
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
import { MARKSHEET_CONFIG } from './marksheetDesign/designDirectory'
import {
  buildMarksheetFrontHtml,
  buildMarksheetHtml,
  openPrintWindow,
} from './utils/marksheetRenderer'

function ShowMarks() {

  const { hasPermission, PERMISSIONS } = usePermission()
  const { sessionData } = useContext(AuthContext)

  const [selectedClass, setSelectedClass] = useState('')
  const [students, setStudents] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [error, setError] = useState(null)
  const [marksheetLoading, setMarksheetLoading] = useState(null)
  const [signatureDetails, setSignatureDetails] = useState({
    teacherName: '',
    teacherSign: '',
    principalName: '',
    principalSign: '',
  })
  const [selectedDesign, setSelectedDesign] = useState(
    () => {
      const defaultId = MARKSHEET_CONFIG.default
      const defaultDesign = MARKSHEET_CONFIG.designs[defaultId]
      return defaultDesign ? { id: defaultId, ...defaultDesign } : null
    },
  )
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false)
  const [schoolData, setSchoolData] = useState(null)

  useEffect(() => {
    const loadSchoolData = async () => {
      try {
        const response = await apiGet('/api/school_data_api_bp')
        const data = await response.json()
        if (response.ok) setSchoolData(data.school_data || null)
      } catch (error) {
        console.error(error)
      }
    }

    loadSchoolData()
  }, [])

    const { 
        data: classes = [], isPending: isClassesLoading, error: classError
    } = useClasses();

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return students

    return students.filter((student) => {
      const details = student.student || {}
      const name = details.name?.toString().toLowerCase() || ''
      const father = details.FATHERS_NAME?.toString().toLowerCase() || ''
      const roll = details.ROLL?.toString().toLowerCase() || ''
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
      setSignatureDetails({
        teacherName: data.teacher_name || '',
        teacherSign: data.teacher_sign || '',
        principalName: data.principal_name || '',
        principalSign: data.principal_sign || '',
      })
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
        .filter((student) => studentIds.has(student.student.session_id))
        .map((student) => ({
          student_session_id: student.student.session_id,
          STUDENTS_NAME: student.student.STUDENTS_NAME,
          FATHERS_NAME: student.student.FATHERS_NAME,
          CLASS: student.student.CLASS,
          IMAGE: student.student.IMAGE,
          overall_rank: student.summary?.rank,
          percentage: student.marksheet?.marks?.['G. Total']?.percentage ?? 0,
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
    const html = buildMarksheetFrontHtml({
      designId: selectedDesign?.id,
      school: schoolData,
      session: sessionData,
    })
    openPrintWindow(html)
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
        selectedStudentIds.has(student.student.session_id)
      )

      const html = buildMarksheetHtml({
        students: selectedStudents,
        designId: selectedDesign?.id,
        school: schoolData,
        session: sessionData,
        teacherSign: signatureDetails.teacherSign,
        teacherName: signatureDetails.teacherName,
        principalName: signatureDetails.principalName,
        principalSign: signatureDetails.principalSign
      })
      openPrintWindow(html)

    } catch (error) {
      console.error(error);
    } finally {
      setMarksheetLoading(null)
    }
  };

  const handlePrintGazette = (studentIds) => {
    const selectedStudents = students.filter((student) =>
      studentIds.has(student.student.session_id)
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
          schoolData={schoolData}
          sessionData={sessionData}
          signatureDetails={signatureDetails}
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
