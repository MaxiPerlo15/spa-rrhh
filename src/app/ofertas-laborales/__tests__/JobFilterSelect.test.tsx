// @vitest-environment jsdom
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import JobFilterSelect from '../JobFilterSelect'

function Example() {
  const [value, setValue] = useState('all')
  const [open, setOpen] = useState(false)
  return <><JobFilterSelect label="Modalidad" value={value} options={[{ value: 'all', label: 'Todas' }, { value: 'remote', label: 'Remoto' }, { value: 'onsite', label: 'Presencial' }]} onChange={setValue} isOpen={open} onOpenChange={setOpen} onRequestOpen={() => setOpen(true)} /><button>Fuera</button></>
}

describe('JobFilterSelect', () => {
  it('opens at selected option, navigates and selects with keyboard', () => {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Modalidad Todas' })
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Todas' }))
    fireEvent.keyDown(document.activeElement!, { key: 'End' })
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Presencial' }))
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' })
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' })
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Modalidad Remoto' }))
    fireEvent.click(trigger)
    expect(screen.getByRole('option', { name: 'Remoto' }).getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Remoto' }))
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(document.activeElement).toBe(trigger)
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('dismisses outside and lets Tab leave without trapping focus', () => {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Modalidad Todas' })
    fireEvent.click(trigger)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Fuera' }))
    expect(screen.queryByRole('listbox')).toBeNull()
    fireEvent.click(trigger)
    fireEvent.keyDown(document.activeElement!, { key: 'Tab' })
    fireEvent.blur(document.activeElement!, { relatedTarget: screen.getByRole('button', { name: 'Fuera' }) })
    expect(screen.queryByRole('listbox')).toBeNull()
  })
})
