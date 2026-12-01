type P = { className?: string }
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  viewBox: '0 0 24 24',
}

export const IconHome = ({ className = 'size-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
  </svg>
)
export const IconTests = ({ className = 'size-6' }: P) => (
  <svg {...base} className={className}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </svg>
)
export const IconMistakes = ({ className = 'size-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M4 19.5V5a2 2 0 0 1 2-2h12v15H6a2 2 0 0 0-2 2zm0 0A2 2 0 0 0 6 22h12" />
    <path d="m10 8 4 4m0-4-4 4" />
  </svg>
)
export const IconStats = ({ className = 'size-6' }: P) => (
  <svg {...base} className={className}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)
export const IconSettings = ({ className = 'size-6' }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </svg>
)
export const IconPin = ({ className = 'size-5', filled = false }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 17v5M9 3h6l-1 6 4 4v2H6v-2l4-4z" />
  </svg>
)
export const IconBookmark = ({ className = 'size-5', filled = false }: P & { filled?: boolean }) => (
  <svg {...base} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M6 3h12v18l-6-4-6 4z" />
  </svg>
)
export const IconClock = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)
export const IconGrid = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
)
export const IconTranslate = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M4 5h8M8 3v2m2.5 0c-1 4-3.5 7-6.5 8.5M6 9c1 2 3 3.5 5 4.5M13 21l4-9 4 9m-6.8-3h5.6" />
  </svg>
)
export const IconX = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)
export const IconChevron = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="m9 6 6 6-6 6" />
  </svg>
)
export const IconFlag = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M4 22V4m0 0h13l-2 4 2 4H4" />
  </svg>
)
export const IconDownload = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
  </svg>
)
export const IconFire = ({ className = 'size-5' }: P) => (
  <svg {...base} className={className}>
    <path d="M12 22c4 0 7-2.7 7-6.8 0-4.6-4.2-7.4-5.2-11.2-2.3 2-3.3 4.6-3 6.5C9.6 9.6 8.6 8.6 8.2 7 6.2 9 5 11.6 5 15.2 5 19.3 8 22 12 22z" />
  </svg>
)
