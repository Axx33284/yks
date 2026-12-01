import { Link } from 'react-router-dom'
import { IconChevron, IconFire, IconPin } from '../components/Icons'
import { examTitle, useIndex } from '../data'
import { useT } from '../i18n'
import { streakDays, today, useStore } from '../store'

export default function Home() {
  const t = useT()
  const { settings, attempts, pins, activity } = useStore()
  const index = useIndex()
  const daysLeft = Math.max(0, Math.ceil((new Date(settings.examDate).getTime() - Date.now()) / 86400000))
  const active = Object.values(attempts)
    .filter((a) => a.status === 'active')
    .sort((a, b) => b.startedAt - a.startedAt)
  const total = Object.values(activity).reduce((s, n) => s + n, 0)
  const pinned = pins.map((id) => index.data?.find((e) => e.id === id)).filter(Boolean)

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('hello')}</h1>
          <p className="text-sm text-muted">{t('homeSub')}</p>
        </div>
        <img src="./icons/icon-192.png" alt="" className="size-11 rounded-2xl" />
      </header>

      {/* Countdown */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a2f6b] via-[#3b3f9a] to-[#6f7dff] p-5 text-white shadow-lg">
        <div className="absolute -end-10 -top-10 size-40 rounded-full border-[18px] border-accent/40" />
        <div className="relative">
          <div className="text-5xl font-extrabold tracking-tight tabular-nums">{daysLeft}</div>
          <div className="mt-1 text-lg font-semibold">{t('daysLeft')}</div>
          <div className="mt-2 text-xs text-white/70">
            {new Date(settings.examDate).toLocaleDateString(settings.lang === 'ar' ? 'ar' : settings.lang, {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}{' '}
            · {t('estimated')}
          </div>
        </div>
      </section>

      {/* Quick stats */}
      <section className="grid grid-cols-3 gap-3">
        <Stat value={streakDays(activity)} label={t('streak')} icon={<IconFire className="size-4 text-accent" />} />
        <Stat value={activity[today()] ?? 0} label={t('solvedToday')} />
        <Stat value={total} label={t('totalSolved')} />
      </section>

      {/* Continue */}
      {active.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-semibold">{t('continue')}</h2>
          {active.slice(0, 3).map((a) => {
            const done = Object.keys(a.answers).length
            const pct = Math.round((done / a.items.length) * 100)
            return (
              <Link key={a.id} to={`/play/${a.id}`} className="card flex items-center gap-3 p-4 active:opacity-80">
                <div className="flex-1">
                  <div className="font-semibold">{a.label}</div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-card2">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {done}/{a.items.length} {t('answered')} · {a.mode === 'exam' ? t('examMode') : t('practiceMode')}
                  </div>
                </div>
                <span className="btn btn-primary px-4 py-2 text-sm">{t('resume')}</span>
              </Link>
            )
          })}
        </section>
      )}

      {/* Pinned */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <IconPin className="size-4 text-accent" filled /> {t('pinned')}
        </h2>
        {pinned.length === 0 ? (
          <div className="card p-4 text-sm text-muted">{t('noPinned')}</div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {pinned.map((e) => (
              <Link key={e!.id} to={`/exam/${e!.id}`} className="card p-4 active:opacity-80">
                <div className="chip mb-2">{e!.source}</div>
                <div className="text-lg font-bold">{examTitle(e!)}</div>
                <div className="text-xs text-muted">
                  {e!.questionCount} {t('questions')}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Link to="/tests" className="btn btn-accent w-full justify-between">
        {t('browseTests')}
        <IconChevron className="size-5 rtl:rotate-180" />
      </Link>
    </div>
  )
}

function Stat({ value, label, icon }: { value: number; label: string; icon?: React.ReactNode }) {
  return (
    <div className="card p-3 text-center">
      <div className="flex items-center justify-center gap-1 text-2xl font-bold tabular-nums">
        {icon}
        {value}
      </div>
      <div className="text-[11px] leading-tight text-muted">{label}</div>
    </div>
  )
}
