'use client'

import { useEffect, useId, useRef } from 'react'
import styles from './JobFilters.module.css'

export type FilterOption = { value: string; label: string }

type JobFilterSelectProps = {
  label: string
  value: string
  options: FilterOption[]
  onChange: (value: string) => void
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onRequestOpen: () => void
}

export default function JobFilterSelect({
  label,
  value,
  options,
  onChange,
  isOpen,
  onOpenChange,
  onRequestOpen,
}: JobFilterSelectProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const selected = Math.max(0, options.findIndex((option) => option.value === value))

  useEffect(() => {
    if (isOpen) root.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onOpenChange(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [isOpen, onOpenChange])

  const focusOption = (index: number) => root.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[index]?.focus()

  return (
    <div
      ref={root}
      className="relative min-w-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onOpenChange(false)
        }
      }}
    >
      <span id={`${id}-label`} className={styles.label}>
        {label}
      </span>
      <button
        ref={trigger}
        type="button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-list` : undefined}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            if (isOpen) focusOption(selected)
            else onRequestOpen()
          }
          if (event.key === 'Escape') {
            onOpenChange(false)
            trigger.current?.focus()
          }
        }}
        onClick={() => (isOpen ? onOpenChange(false) : onRequestOpen())}
        className={styles.trigger}
      >
        <span id={`${id}-value`} className="truncate">
          {options[selected]?.label}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
        >
          <path
            d="m5 7 5 5 5-5"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {isOpen && (
        <div
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className={styles.listbox}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => {
                onChange(option.value)
                onOpenChange(false)
                trigger.current?.focus()
              }}
              onKeyDown={(event) => {
                if (event.key === 'Tab') {
                  trigger.current?.focus()
                  onOpenChange(false)
                }
                if (event.key === 'Escape') {
                  event.preventDefault()
                  onOpenChange(false)
                  trigger.current?.focus()
                }
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault()
                  focusOption(
                    (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length,
                  )
                }
                if (event.key === 'Home' || event.key === 'End') {
                  event.preventDefault()
                  focusOption(event.key === 'Home' ? 0 : options.length - 1)
                }
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onChange(option.value)
                  onOpenChange(false)
                  trigger.current?.focus()
                }
              }}
              className={styles.option}
            >
              {option.label}
              {option.value === value && (
                <span aria-hidden="true" className="shrink-0 font-bold">
                  ✓
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
