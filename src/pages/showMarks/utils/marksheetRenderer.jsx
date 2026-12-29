import { renderToStaticMarkup } from 'react-dom/server'
import { MARKSHEET_CONFIG } from '../marksheetDesign/designDirectory'
import { ImageHolder } from '../../../assets/iconsDirectory'

const apiOrigin = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export const getMarksheetDesign = (designId) =>
  MARKSHEET_CONFIG.designs[designId]
  || MARKSHEET_CONFIG.designs[MARKSHEET_CONFIG.default]

export const buildMarksheetHtml = ({
  students,
  designId,
  school,
  session,
  teacherSign,
  teacherName,
  principalSign,
  principalName,
}) => {
  const Component = getMarksheetDesign(designId).marksheet
  const sessionId = Number(session?.session_id)
  const sessionYear = Number.isFinite(sessionId)
    ? `${sessionId}-${String(sessionId + 1).slice(-2)}`
    : 'N/A'

  const markup = renderToStaticMarkup(
    <Component
      students={students}
      static_url={`${apiOrigin}/static`}
      logo={session?.logo || ImageHolder}
      school_heading_image={school?.school_heading_image || ''}
      sesion_year={sessionYear}
      principle_sign={principalSign}
      teacher_sign={teacherSign}
      principal_name={principalName}
      teacher_name={teacherName}
    />,
  )

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Marksheet</title></head><body>${markup}</body></html>`
}

export const buildMarksheetFrontHtml = ({
  designId,
  school,
  session,
}) => {
  const Component = getMarksheetDesign(designId).front
  const sessionId = Number(session?.session_id)
  const sessionYear = Number.isFinite(sessionId)
    ? `${sessionId}-${String(sessionId + 1).slice(-2)}`
    : 'N/A'

  const markup = renderToStaticMarkup(
    <Component
      session_year={sessionYear}
      school_logo={session?.logo }
      school_name={school?.school_name || session?.school_name || 'Our School'}
      school_address={school?.address || ''}
      school_phone={school?.phone || ''}
      school_udise={school?.udise || ''}
      school_legacy={school?.school_legacy || ''}
    />,
  )

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Marksheet Front Page</title></head><body>${markup}</body></html>`
}

export const openPrintWindow = (html) => {
  const printWindow = window.open('', '_blank')
  if (!printWindow) return null

  printWindow.document.open()
  printWindow.onload = () => {
    printWindow.focus()
    printWindow.print()
  }
  printWindow.document.write(html)
  printWindow.document.close()
  return printWindow
}
