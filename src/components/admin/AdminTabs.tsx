/**
 * Admin Tabs Component
 * Navegación por pestañas del panel administrativo
 */

'use client'
import AppIcon from '@/components/ui/AppIcon'

export type AdminTab = 'vacancies' | 'applications' | 'candidates' | 'contacts' | 'settings'

interface TabButtonProps {
  isActive: boolean
  onClick: () => void
  icon: Parameters<typeof AppIcon>[0]['name']
  label: string
  mobileLabel?: string
  badge?: number
  compact?: boolean
}

function TabButton({
  isActive,
  onClick,
  icon,
  label,
  mobileLabel,
  badge,
  compact = false
}: TabButtonProps) {
  const effectiveLabel = compact ? (mobileLabel ?? label) : label
  return (
    <button
      onClick={onClick}
      type="button"
      className="admin-tab"
      aria-current={isActive ? 'page' : undefined}
      aria-label={effectiveLabel}
    >
      <AppIcon name={icon} className="size-[18px] shrink-0" />
      <span>{effectiveLabel}</span>
      {badge !== undefined && badge > 0 && (
        <span className="admin-tab-count">{badge}</span>
      )}
    </button>
  )
}

interface AdminTabsProps {
  activeTab: AdminTab
  onTabChange: (tab: AdminTab) => void
  className?: string
  stats?: {
    activeVacancies?: number
    pendingApplications?: number
    totalCandidates?: number
    pendingContacts?: number
  }
}

export default function AdminTabs({ activeTab, onTabChange, className = '', stats = {} }: AdminTabsProps) {
  return (
    <div
      data-tour="tabs"
      className={`admin-navigation ${className}`}
    >
      <nav
        aria-label="Navegación principal del panel admin"
        className="admin-nav-mobile md:hidden"
      >
        <TabButton
          isActive={activeTab === 'vacancies'}
          onClick={() => onTabChange('vacancies')}
          icon="briefcase"
          label="Vacantes"
          mobileLabel="Vacantes"
          badge={stats.activeVacancies}
          compact
        />
        <TabButton
          isActive={activeTab === 'applications'}
          onClick={() => onTabChange('applications')}
          icon="file"
          label="Postulaciones"
          mobileLabel="Postulac."
          badge={stats.pendingApplications}
          compact
        />
        <TabButton
          isActive={activeTab === 'candidates'}
          onClick={() => onTabChange('candidates')}
          icon="users"
          label="Candidatos"
          mobileLabel="Cand."
          badge={stats.totalCandidates}
          compact
        />
        <TabButton
          isActive={activeTab === 'contacts'}
          onClick={() => onTabChange('contacts')}
          icon="mail"
          label="Contactos"
          mobileLabel="Contactos"
          badge={stats.pendingContacts}
          compact
        />
        <TabButton
          isActive={activeTab === 'settings'}
          onClick={() => onTabChange('settings')}
          icon="settings"
          label="Configuración"
          mobileLabel="Ajustes"
          compact
        />
      </nav>

      <nav aria-label="Navegación principal del panel admin" className="admin-wrap admin-nav-desktop hidden md:flex">
        <TabButton
          isActive={activeTab === 'vacancies'}
          onClick={() => onTabChange('vacancies')}
          icon="briefcase"
          label="Vacantes"
          badge={stats.activeVacancies}
        />
        <TabButton
          isActive={activeTab === 'applications'}
          onClick={() => onTabChange('applications')}
          icon="file"
          label="Postulaciones"
          badge={stats.pendingApplications}
        />
        <TabButton
          isActive={activeTab === 'candidates'}
          onClick={() => onTabChange('candidates')}
          icon="users"
          label="Candidatos"
          badge={stats.totalCandidates}
        />
        <TabButton
          isActive={activeTab === 'contacts'}
          onClick={() => onTabChange('contacts')}
          icon="mail"
          label="Contactos"
          badge={stats.pendingContacts}
        />
        <TabButton
          isActive={activeTab === 'settings'}
          onClick={() => onTabChange('settings')}
          icon="settings"
          label="Ajustes"
        />
      </nav>
    </div>
  )
}
