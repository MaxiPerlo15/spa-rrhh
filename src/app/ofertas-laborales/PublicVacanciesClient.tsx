'use client'

import { useState } from 'react'
import NavBar from '@/components/NavBar'
import Footer from '@/components/Footer'
import VacancyCard from '@/components/VacancyCard'
import OnDemandPostularForm from '@/components/OnDemandPostularForm'
import JobFilterSelect, { type FilterOption } from './JobFilterSelect'
import motion from '@/components/LandingMotion.module.css'
import filters from './JobFilters.module.css'
import styles from './JobBoardPresentation.module.css'
import {
  buildJobBoardVacancies,
  type JobBoardVacancy as Vacancy,
} from '@/application/public/jobBoardCollections'

type PublicVacanciesClientProps = {
  initialVacancies: Vacancy[]
  initialLocations: string[]
  initialLoadError?: string | null
}

type ApplicationTarget =
  | { mode: 'vacancy'; id: string; title: string }
  | { mode: 'spontaneous' }

export default function PublicVacanciesClient({
  initialVacancies,
  initialLocations,
  initialLoadError = null,
}: PublicVacanciesClientProps) {
  const [selectedTarget, setSelectedTarget] = useState<ApplicationTarget | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterWorkday, setFilterWorkday] = useState('all')
  const [filterModality, setFilterModality] = useState('all')
  const [filterLocation, setFilterLocation] = useState('all')
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [openFilter, setOpenFilter] = useState<string | null>(null)
  const activeFilterCount = [filterWorkday, filterModality, filterLocation].filter((value) => value !== 'all').length

  const filteredVacancies = buildJobBoardVacancies(initialVacancies, {
    searchTerm,
    workday: filterWorkday,
    modality: filterModality,
    location: filterLocation,
  })
  const hasActiveFilters = Boolean(
    searchTerm ||
      filterWorkday !== 'all' ||
      filterModality !== 'all' ||
      filterLocation !== 'all',
  )
  const count = filteredVacancies.length
  const countLabel = count === 1 ? 'vacante disponible' : 'vacantes disponibles'

  const workdayOptions: FilterOption[] = [
    { value: 'all', label: 'Todas las jornadas' },
    { value: 'FULL_TIME', label: 'Jornada Completa' },
    { value: 'PART_TIME', label: 'Media Jornada' },
    { value: 'PROJECT_BASED', label: 'Por Proyecto' },
    { value: 'INTERNSHIP', label: 'Pasantía' },
  ]
  const modalityOptions: FilterOption[] = [
    { value: 'all', label: 'Todas las modalidades' },
    { value: 'ON_SITE', label: 'Presencial' },
    { value: 'REMOTE', label: 'Remoto' },
    { value: 'HYBRID', label: 'Híbrido' },
  ]
  const locationOptions: FilterOption[] = [
    { value: 'all', label: 'Todas las ubicaciones' },
    ...initialLocations.map((location) => ({ value: location, label: location })),
  ]

  const clearFilters = () => {
    setSearchTerm('')
    setFilterWorkday('all')
    setFilterModality('all')
    setFilterLocation('all')
  }

  const closeModal = () => setSelectedTarget(null)

  return (
    <div className="min-h-screen bg-white">
      <NavBar />
      <main className={styles.board}>
        <header className={`${styles.wrap} ${styles.heading}`}>
          <h1>Ofertas Laborales</h1>
          <p>Consultá las oportunidades laborales disponibles y encontrá búsquedas acordes a tu perfil.</p>
        </header>

        <section aria-label="Buscar y filtrar vacantes" className={styles.wrap}>
          <div className={filters.controls}>
            <div className={filters.searchRow}>
              <div className={filters.search}>
                <label htmlFor="jobs-search" className={filters.label}>Buscar vacantes</label>
                <div className="relative">
                  <input
                    id="jobs-search"
                    name="jobs_search"
                    type="text"
                    autoComplete="off"
                    placeholder="Buscar por título, descripción o ubicación..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    className={filters.searchInput}
                  />
                  <svg aria-hidden="true" className={filters.searchIcon} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              <button
                type="button"
                aria-expanded={filtersOpen}
                aria-controls="job-filter-panel"
                aria-label={`${filtersOpen ? 'Ocultar' : 'Mostrar'} filtros, ${activeFilterCount} ${activeFilterCount === 1 ? 'filtro aplicado' : 'filtros aplicados'}`}
                onClick={() => {
                  setFiltersOpen((open) => !open)
                  setOpenFilter(null)
                }}
                className={filters.toggle}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5h16l-6.4 7.1v5.4l-3.2 1.8v-7.2L4 5z" />
                </svg>
                <span aria-hidden="true" className={filters.badge}>{activeFilterCount}</span>
              </button>
            </div>
            {filtersOpen && (
              <div id="job-filter-panel" className={filters.facets}>
                <JobFilterSelect
                  label="Jornada"
                  value={filterWorkday}
                  options={workdayOptions}
                  onChange={setFilterWorkday}
                  isOpen={openFilter === 'workday'}
                  onOpenChange={(open) =>
                    setOpenFilter((current) =>
                      open ? 'workday' : current === 'workday' ? null : current,
                    )
                  }
                  onRequestOpen={() => setOpenFilter('workday')}
                />
                <JobFilterSelect
                  label="Modalidad"
                  value={filterModality}
                  options={modalityOptions}
                  onChange={setFilterModality}
                  isOpen={openFilter === 'modality'}
                  onOpenChange={(open) =>
                    setOpenFilter((current) =>
                      open ? 'modality' : current === 'modality' ? null : current,
                    )
                  }
                  onRequestOpen={() => setOpenFilter('modality')}
                />
                <JobFilterSelect
                  label="Ubicación"
                  value={filterLocation}
                  options={locationOptions}
                  onChange={setFilterLocation}
                  isOpen={openFilter === 'location'}
                  onOpenChange={(open) =>
                    setOpenFilter((current) =>
                      open ? 'location' : current === 'location' ? null : current,
                    )
                  }
                  onRequestOpen={() => setOpenFilter('location')}
                />
              </div>
            )}
          </div>

          <div className={filters.count}>
            <div className={filters.summary}>
              <p role="status" aria-live="polite" aria-label={initialLoadError ? 'Listado no disponible' : `${count} ${countLabel}`}>
                {initialLoadError ? 'Listado no disponible' : count}
                {!initialLoadError && count > 0 && <span aria-hidden="true" className={filters.availability} />}
              </p>
              {!initialLoadError && <span aria-hidden="true">{countLabel}</span>}
            </div>
            <div aria-label="Filtros aplicados" className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              {filterWorkday !== 'all' && <button type="button" aria-label={`Quitar filtro de jornada: ${workdayOptions.find((option) => option.value === filterWorkday)?.label}`} onClick={() => setFilterWorkday('all')} className={filters.chip}>Jornada: {workdayOptions.find((option) => option.value === filterWorkday)?.label} ×</button>}
              {filterModality !== 'all' && <button type="button" aria-label={`Quitar filtro de modalidad: ${modalityOptions.find((option) => option.value === filterModality)?.label}`} onClick={() => setFilterModality('all')} className={filters.chip}>Modalidad: {modalityOptions.find((option) => option.value === filterModality)?.label} ×</button>}
              {filterLocation !== 'all' && <button type="button" aria-label={`Quitar filtro de ubicación: ${filterLocation}`} onClick={() => setFilterLocation('all')} className={filters.chip}>Ubicación: {filterLocation} ×</button>}
            </div>
            {hasActiveFilters && (
              <button type="button" aria-label="Limpiar filtros" title="Limpiar filtros" onClick={clearFilters} className={filters.reset}>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </button>
            )}
          </div>
        </section>

        <section aria-label="Resultados de vacantes" className={styles.wrap}>
          <div className={styles.results}>
            {initialLoadError ? (
              <div role="alert" className={`${styles.empty} ${styles.error}`}>
                <h2>Ocurrió un error al cargar vacantes</h2>
                <p>{initialLoadError}</p>
                <button type="button" onClick={() => window.location.reload()} className={`btn-motion ${motion.action} ${styles.button}`}>
                  Reintentar
                </button>
              </div>
            ) : filteredVacancies.length ? (
              filteredVacancies.map((vacancy) => (
                <VacancyCard
                  key={vacancy.id}
                  id={vacancy.id}
                  title={vacancy.title}
                  description={vacancy.description}
                  location={vacancy.location}
                  workday={vacancy.workday}
                  modality={vacancy.modality}
                  salary={vacancy.salary}
                  requirements={vacancy.requirements}
                  benefits={vacancy.benefits}
                  createdAt={vacancy.createdAt}
                  onApply={(id, title) => setSelectedTarget({ mode: 'vacancy', id, title })}
                />
              ))
            ) : (
              <div className={styles.empty}>
                <h2>
                  {initialVacancies.length === 0
                    ? 'No hay ofertas laborales disponibles en este momento.'
                    : 'No se encontraron vacantes'}
                </h2>
                {initialVacancies.length > 0 && <p>Intenta ajustar tus filtros de búsqueda.</p>}
              </div>
            )}
          </div>

          <div className={styles.spontaneous}>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2>¿No encontraste una oferta para tu perfil?</h2>
                <p>Dejanos tu CV para que podamos tenerte en cuenta en futuras búsquedas acordes a tu perfil.</p>
              </div>
              <button type="button" onClick={() => setSelectedTarget({ mode: 'spontaneous' })} className={`btn-motion ${motion.action} ${styles.button}`}>
                Enviar CV
              </button>
            </div>
          </div>
        </section>
      </main>
      {selectedTarget && (
        <OnDemandPostularForm
          {...(selectedTarget.mode === 'vacancy'
            ? {
                vacancyId: selectedTarget.id,
                vacancyTitle: selectedTarget.title,
                mode: 'vacancy' as const,
              }
            : { mode: 'spontaneous' as const })}
          onClose={closeModal}
        />
      )}
      <Footer />
    </div>
  )
}
