import styles from './Landing.module.css'

const channels = [
  { label: 'Gmail', action: 'Enviar un email', href: 'mailto:mperloing@gmail.com', icon: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 6l10 7 10-7' },
  { label: 'WhatsApp', action: 'Escribir por WhatsApp', href: 'https://wa.me/5493533418702', icon: 'M22 12a10 10 0 0 1-15 8.6L2 22l1.4-5A10 10 0 1 1 22 12ZM8 8q1 7 8 8' },
  { label: 'Instagram', action: 'Ver Instagram', href: 'https://www.instagram.com/meinardiperlo.rrhh/', icon: 'M8 2h8q6 0 6 6v8q0 6-6 6H8q-6 0-6-6V8q0-6 6-6ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17.5 6.5h.1' },
]

export default function LandingContactLinks({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? styles.socials : styles.channels}>
      {channels.map(({ label, action, href, icon }) => (
        <li key={href}>
          <a href={href} {...(href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {!compact && <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>}
            {compact ? label : action}
          </a>
        </li>
      ))}
    </ul>
  )
}
