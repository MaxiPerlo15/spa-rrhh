interface DashboardStatsProps {
  totalVacancies: number
  activeVacancies: number
  totalApplications: number
  pendingContacts: number
}

export default function DashboardStats({
  totalVacancies,
  activeVacancies,
  totalApplications,
  pendingContacts
}: DashboardStatsProps) {
  return (
    <ul className="admin-stats" aria-label="Indicadores del panel">
      <li><strong>{totalVacancies}</strong> vacantes</li>
      <li><strong>{activeVacancies}</strong> activas</li>
      <li><strong>{totalApplications}</strong> postulaciones</li>
      <li><strong>{pendingContacts}</strong> contactos pendientes</li>
    </ul>
  )
}
