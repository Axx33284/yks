/* SF Symbols–style icons: 1.8 stroke for outline, solid shapes for the selected tab. */
type P = { className?: string; filled?: boolean }
const s = (className = 'size-6') => ({
  className,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export const IconHome = ({ className, filled }: P) =>
  filled ? (
    <svg {...s(className)} fill="currentColor" stroke="none">
      <path d="M11.3 2.6a1.1 1.1 0 0 1 1.4 0l8.4 7.1c.6.5.2 1.5-.6 1.5H19v8.6c0 .7-.5 1.2-1.2 1.2H15v-5.6c0-.6-.5-1-1-1h-4c-.6 0-1 .4-1 1V21H6.2c-.7 0-1.2-.5-1.2-1.2v-8.6H3.5c-.8 0-1.2-1-.6-1.5z" />
    </svg>
  ) : (
    <svg {...s(className)}>
      <path d="M3.5 10.5 12 3.3l8.5 7.2M5.5 9v11h4.5v-6h4v6h4.5V9" />
    </svg>
  )

export const IconTests = ({ className, filled }: P) =>
  filled ? (
    <svg {...s(className)} fill="currentColor" stroke="none">
      <path d="M6.5 2h11A2.5 2.5 0 0 1 20 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2zm1.8 5a.8.8 0 0 0 0 1.6h7.4a.8.8 0 0 0 0-1.6zm0 4a.8.8 0 0 0 0 1.6h7.4a.8.8 0 0 0 0-1.6zm0 4a.8.8 0 0 0 0 1.6h4.4a.8.8 0 0 0 0-1.6z" />
    </svg>
  ) : (
    <svg {...s(className)}>
      <rect x="4.5" y="2.8" width="15" height="18.4" rx="2.5" />
      <path d="M8.3 7.8h7.4M8.3 11.8h7.4M8.3 15.8h4.4" />
    </svg>
  )

export const IconMistakes = ({ className, filled }: P) =>
  filled ? (
    <svg {...s(className)} fill="currentColor" stroke="none">
      <path d="M6 2h12.5c.8 0 1.5.7 1.5 1.5V17c0 .6-.4 1-1 1H6.5a1.5 1.5 0 0 0 0 3H19a1 1 0 1 1 0 2H6.5A3.5 3.5 0 0 1 3 19.5V5a3 3 0 0 1 3-3zm4.2 5.2a.9.9 0 0 0-1.2 1.3L10.7 10 9 11.6a.9.9 0 1 0 1.2 1.2l1.7-1.6 1.6 1.6a.9.9 0 0 0 1.3-1.2L13.2 10l1.6-1.6a.9.9 0 0 0-1.3-1.2l-1.6 1.6z" />
    </svg>
  ) : (
    <svg {...s(className)}>
      <path d="M4 19.5V5a2.2 2.2 0 0 1 2.2-2.2H19v15.4H6.5A2.5 2.5 0 0 0 4 20.7 2.3 2.3 0 0 0 6.3 22H19" />
      <path d="m9.8 7.8 4.4 4.4m0-4.4-4.4 4.4" />
    </svg>
  )

export const IconStats = ({ className, filled }: P) =>
  filled ? (
    <svg {...s(className)} fill="currentColor" stroke="none">
      <rect x="3" y="11" width="4.5" height="10" rx="1.4" />
      <rect x="9.75" y="3" width="4.5" height="18" rx="1.4" />
      <rect x="16.5" y="7.5" width="4.5" height="13.5" rx="1.4" />
    </svg>
  ) : (
    <svg {...s(className)}>
      <rect x="3.6" y="11.5" width="3.6" height="9" rx="1" />
      <rect x="10.2" y="3.5" width="3.6" height="17" rx="1" />
      <rect x="16.8" y="8" width="3.6" height="12.5" rx="1" />
    </svg>
  )

export const IconSettings = ({ className, filled }: P) => (
  <svg {...s(className)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M10.3 2.8h3.4l.6 2.6 1.6.9 2.5-.9 1.7 2.9-2 1.8v1.8l2 1.8-1.7 2.9-2.5-.9-1.6.9-.6 2.6h-3.4l-.6-2.6-1.6-.9-2.5.9-1.7-2.9 2-1.8v-1.8l-2-1.8 1.7-2.9 2.5.9 1.6-.9z" />
    <circle cx="12" cy="12" r="3" fill={filled ? 'var(--bg)' : 'none'} />
  </svg>
)

export const IconPin = ({ className = 'size-5', filled }: P) => (
  <svg {...s(className)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 16.5V22M8.5 2.8h7l-1 5.7 3.6 3.9v2.1H5.9v-2.1l3.6-3.9z" />
  </svg>
)
export const IconBookmark = ({ className = 'size-5', filled }: P) => (
  <svg {...s(className)} fill={filled ? 'currentColor' : 'none'}>
    <path d="M6.5 3h11v18L12 17l-5.5 4z" />
  </svg>
)
export const IconClock = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <circle cx="12" cy="12" r="8.8" />
    <path d="M12 7v5l3.2 2" />
  </svg>
)
export const IconGrid = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" />
  </svg>
)
export const IconTranslate = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <path d="M3.5 5.5h9M8 3.5v2m2.6 0c-1 4-3.6 7-6.6 8.6m2-5.1c1 2.1 3 3.7 5 4.6M12.8 21l4-9.5 4 9.5m-6.6-3.2h5.2" />
  </svg>
)
export const IconX = ({ className = 'size-5' }: P) => (
  <svg {...s(className)} strokeWidth={2.2}>
    <path d="M17.5 6.5l-11 11m0-11 11 11" />
  </svg>
)
export const IconChevron = ({ className = 'size-4' }: P) => (
  <svg {...s(className)} strokeWidth={2.4}>
    <path d="m9 5.5 6.5 6.5L9 18.5" />
  </svg>
)
export const IconBack = ({ className = 'size-6' }: P) => (
  <svg {...s(className)} strokeWidth={2.4}>
    <path d="M15 4.5 7.5 12l7.5 7.5" />
  </svg>
)
export const IconFlag = ({ className = 'size-5', filled }: P) => (
  <svg {...s(className)}>
    <path d="M5 21.5V4m0 0h12.5l-2 4.2 2 4.3H5" fill={filled ? 'currentColor' : 'none'} />
  </svg>
)
export const IconReport = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" />
    <path d="M12 6.8v4.2M12 13.4v.1" />
  </svg>
)
export const IconVideo = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <rect x="2.8" y="5" width="18.4" height="14" rx="3.5" />
    <path d="m10 9 5 3-5 3z" fill="currentColor" />
  </svg>
)
export const IconBank = ({ className, filled }: P) =>
  filled ? (
    <svg {...s(className)} fill="currentColor" stroke="none">
      <rect x="3" y="3" width="5" height="18" rx="1.5" />
      <rect x="9.5" y="3" width="5" height="18" rx="1.5" />
      <path d="M16.3 4.6a1.5 1.5 0 0 1 1.9-1l1.2.4a1.5 1.5 0 0 1 1 1.9l-4.4 14.6a1.5 1.5 0 0 1-1.9 1l-.2-.1z" />
    </svg>
  ) : (
    <svg {...s(className)}>
      <rect x="3.5" y="3.5" width="4.5" height="17" rx="1.2" />
      <rect x="10" y="3.5" width="4.5" height="17" rx="1.2" />
      <path d="m16.8 4.6 3.2 1-4.8 15.2-.6-.2" />
    </svg>
  )
export const IconDownload = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <path d="M12 3.5v11.5m0 0-4.5-4.5M12 15l4.5-4.5M4.5 19.5h15" />
  </svg>
)
export const IconFlame = ({ className = 'size-5' }: P) => (
  <svg {...s(className)} fill="currentColor" stroke="none">
    <path d="M12.6 2.3c.3 2.9 2 4.6 3.6 6.3 1.5 1.7 2.8 3.4 2.8 6 0 4-3.2 6.9-7 6.9S5 18.6 5 14.8c0-2.4 1-4.4 2.8-6 .3 1.5 1 2.6 2 3.1-.4-3.6.4-6.8 2.8-9.6z" />
  </svg>
)
export const IconCheck = ({ className = 'size-5' }: P) => (
  <svg {...s(className)} strokeWidth={2.4}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)
export const IconCheckCircle = ({ className = 'size-5' }: P) => (
  <svg {...s(className)} fill="currentColor" stroke="none">
    <path d="M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zm4.2 6.2a.9.9 0 0 0-1.3.1l-4 5-1.8-1.8a.9.9 0 1 0-1.3 1.3l2.5 2.5a.9.9 0 0 0 1.3-.1l4.7-5.7a.9.9 0 0 0-.1-1.3z" />
  </svg>
)
export const IconSun = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
)
export const IconMoon = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <path d="M20 14.6A8.5 8.5 0 0 1 9.4 4a8.5 8.5 0 1 0 10.6 10.6z" />
  </svg>
)
export const IconCalc = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <rect x="4.5" y="2.8" width="15" height="18.4" rx="3" />
    <path d="M8 7h8M8.2 11.5h.1M12 11.5h.1M15.8 11.5h.1M8.2 15h.1M12 15h.1M15.8 15h.1M8.2 18.3h.1M12 18.3h.1M15.8 18.3h.1" strokeWidth={2.6} />
  </svg>
)
export const IconPlay = ({ className = 'size-5' }: P) => (
  <svg {...s(className)} fill="currentColor" stroke="none">
    <path d="M7.5 4.9v14.2c0 .9 1 1.4 1.7.9l10.6-7.1c.7-.4.7-1.4 0-1.8L9.2 4c-.7-.5-1.7 0-1.7.9z" />
  </svg>
)
export const IconSidebar = ({ className = 'size-5' }: P) => (
  <svg {...s(className)}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M9.5 4v16" />
  </svg>
)
