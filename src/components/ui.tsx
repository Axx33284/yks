import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { IconBack, IconX } from './Icons'

/** Large-title page header (HIG › Typography: large title 34pt on iOS). */
export function PageHeader({
  title,
  subtitle,
  trailing,
  back,
}: {
  title: ReactNode
  subtitle?: ReactNode
  trailing?: ReactNode
  back?: boolean
}) {
  const nav = useNavigate()
  return (
    <header className="mb-5 pt-2">
      {back && (
        <button onClick={() => nav(-1)} className="btn btn-plain -ms-3 mb-1 gap-0.5" aria-label="Back">
          <IconBack className="size-6 rtl:rotate-180" />
        </button>
      )}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="t-large truncate">{title}</h1>
          {subtitle && <p className="t-sub mt-0.5 text-secondary">{subtitle}</p>}
        </div>
        {trailing && <div className="flex shrink-0 items-center gap-1 pb-1">{trailing}</div>}
      </div>
    </header>
  )
}

/** Inset grouped list section (HIG › Lists and tables). */
export function Group({
  header,
  footer,
  children,
  className = '',
}: {
  header?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`mb-7 ${className}`}>
      {header && <h2 className="t-section">{header}</h2>}
      <div className="group">{children}</div>
      {footer && <p className="t-foot mt-2 px-4 text-secondary">{footer}</p>}
    </section>
  )
}

/** iOS segmented control with a sliding selection thumb. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (v: T) => void
  label?: string
}) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div role="radiogroup" aria-label={label} className="relative flex rounded-[10px] bg-fill p-[2px]">
      <span
        aria-hidden
        className="absolute inset-y-[2px] rounded-[8px] bg-surface shadow-[0_3px_8px_rgba(0,0,0,0.12),0_3px_1px_rgba(0,0,0,0.04)] transition-[inset-inline-start] duration-300 ease-[var(--ease-ios)] dark:bg-[#636366]"
        style={{
          width: `calc((100% - 4px) / ${options.length})`,
          insetInlineStart: `calc(2px + (100% - 4px) / ${options.length} * ${idx})`,
        }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={`relative z-10 min-h-8 flex-1 rounded-[8px] px-2 text-[14px] transition-colors ${
            o.value === value ? 'font-semibold' : 'text-label/80'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Activity-style concentric rings — the app's signature "Today" element. */
export function Rings({
  rings,
  size = 132,
  stroke = 15,
}: {
  rings: { value: number; max: number; color: string; label: string }[]
  size?: number
  stroke?: number
}) {
  const gap = 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img"
      aria-label={rings.map((r) => `${r.label}: ${Math.round(r.value)}/${r.max}`).join(', ')}>
      {rings.map((r, i) => {
        const radius = size / 2 - stroke / 2 - i * (stroke + gap)
        const len = 2 * Math.PI * radius
        const pct = Math.min(1, r.max ? r.value / r.max : 0)
        return (
          <g key={i}>
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={r.color} strokeOpacity={0.2} strokeWidth={stroke} />
            {pct > 0 && (
              <circle
                className="ring-progress"
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={r.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - pct)}
                style={{ ['--ring-len' as string]: len }}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/**
 * Sheet: slides up from the bottom on phones (with a grabber), centered panel on desktop.
 * Escape, the backdrop and the close button dismiss it (HIG › Sheets: always a way out).
 */
export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: ReactNode
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    panel.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center" role="dialog" aria-modal="true">
      <div className="anim-fade absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={panel}
        tabIndex={-1}
        className="anim-sheet relative flex max-h-[88vh] w-full max-w-xl flex-col rounded-t-[22px] bg-surface outline-none safe-bottom lg:max-h-[80vh] lg:rounded-[22px] lg:shadow-2xl lg:[animation-name:pop]"
      >
        <div className="mx-auto mt-2 h-[5px] w-9 rounded-full bg-tertiary lg:hidden" aria-hidden />
        <div className="flex items-center justify-between px-5 pb-2 pt-3">
          <h2 className="t-headline">{title}</h2>
          <button onClick={onClose} className="btn btn-gray btn-icon !min-h-8 !w-8" aria-label="Close">
            <IconX className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="border-t border-separator px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

/** Count-up number for a gentle reveal of stats. */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [v, setV] = useState(value)
  const from = useRef(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(value)
      return
    }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 700)
      const e = 1 - Math.pow(1 - p, 3)
      setV(a + (value - a) * e)
      if (p < 1) raf = requestAnimationFrame(step)
      else from.current = value
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <>{v.toFixed(decimals)}</>
}

export function Badge({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'tint' | 'green' | 'red' | 'orange' }) {
  const cls = {
    gray: 'bg-fill text-secondary',
    tint: 'bg-tint-fill text-tint',
    green: 'bg-green/15 text-green-text',
    red: 'bg-red/12 text-red-text',
    orange: 'bg-orange/18 text-orange-text',
  }[tone]
  return <span className={`t-cap inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${cls}`}>{children}</span>
}

/** Whether the dark appearance is currently in effect (setting + device preference). */
export function useIsDark() {
  const theme = useStore((s) => s.settings.theme)
  const [sys, setSys] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const h = () => setSys(mq.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return theme === 'dark' || (theme === 'system' && sys)
}
