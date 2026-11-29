/**
 * Reportes de publicaciones que revisa el administrador.
 * Estados: pendiente | aprobado | descartado
 */
import { readList, write } from './storage'

const REPORTS_KEY = 'ancap_reports'

export function getReports() {
  return readList(REPORTS_KEY)
}

export function saveReports(reports) {
  write(REPORTS_KEY, reports)
}

export function addReport(session, propertyId, reason) {
  const report = {
    id: `r${Date.now()}`,
    propertyId,
    by: session ? `${session.name} ${session.last || ''}`.trim() : 'Visitante',
    byEmail: session ? session.email : '',
    reason,
    status: 'pendiente',
    at: new Date().toISOString(),
  }
  saveReports([...getReports(), report])
}

export function setReportStatus(id, status) {
  saveReports(getReports().map((report) => (report.id === id ? { ...report, status } : report)))
}
