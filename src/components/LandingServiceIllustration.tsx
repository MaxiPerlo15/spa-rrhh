const artwork: Record<number, React.ReactNode> = {
  1: <>
    <rect x="14" y="18" width="76" height="49" rx="6" fill="white" />
    <path d="M6 67h92l-4 5q-2 3-6 3H16q-4 0-6-3Z" fill="#cee2ff" />
    <circle cx="47" cy="37" r="8" fill="#bedbff" />
    <path d="M30 60c1-17 33-17 34 0Z" fill="#bedbff" />
    <path d="M69 9h26q6 0 6 6v12q0 6-6 6H82l-9 7v-7h-4q-5 0-5-6V15q0-6 5-6Z" fill="#ffcf60" stroke="#153c70" />
    <path d="M75 21h.1m7 0h.1m7 0h.1" stroke="#153c70" strokeWidth="4" />
  </>,
  2: <>
    <path d="M44 29h44q8 0 8 8v21q0 8-8 8h-3v11L70 66H44q-8 0-8-8V37q0-8 8-8Z" fill="#c7e1ff" />
    <path d="M16 11h48q8 0 8 8v24q0 8-8 8H35L19 63V51h-3q-8 0-8-8V19q0-8 8-8Z" fill="white" />
    <path d="M23 26h33M23 36h22" />
    <circle cx="79" cy="19" r="11" fill="#ffcf60" stroke="#153c70" />
    <path d="M75 19l3 3 5-6" stroke="#153c70" />
  </>,
  3: <>
    <rect x="17" y="15" width="63" height="61" rx="6" fill="white" />
    <rect x="35" y="8" width="27" height="13" rx="5" fill="#c7e1ff" />
    <path d="M30 62V51h8v11m7 0V41h8v21m7 0V31h8v31" fill="#c7e1ff" />
    <path d="M27 62h44" />
    <circle cx="82" cy="52" r="16" fill="#ffcf60" stroke="#153c70" />
    <path d="m75 52 5 5 9-11" stroke="#153c70" />
  </>,
  4: <>
    <circle cx="25" cy="38" r="10" fill="white" />
    <circle cx="80" cy="38" r="10" fill="white" />
    <path d="M6 65c0-25 38-25 38 0Zm55 0c0-25 38-25 38 0Z" fill="white" />
    <circle cx="52" cy="30" r="12" fill="#c7e1ff" />
    <path d="M28 71c0-32 48-32 48 0Z" fill="#c7e1ff" />
    <path d="m52 55 3 5 6 1-4 4 1 6-6-3-5 3 1-6-5-4 6-1Z" fill="#ffcf60" stroke="#153c70" strokeWidth="1.7" />
    <path d="M52 3v7M32 9l5 6m34-6-5 6" stroke="#e5a106" strokeWidth="3" />
  </>,
}

export default function LandingServiceIllustration({ serviceId }: { serviceId: number }) {
  return (
    <svg aria-hidden="true" width="112" height="86" viewBox="0 0 108 85" fill="none" stroke="#095bc4" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      {artwork[serviceId]}
    </svg>
  )
}
