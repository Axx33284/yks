import { Link, useNavigate } from 'react-router-dom'
import { IconBank, IconCalc, IconChevron, IconFlame, IconMistakes, IconMoon, IconPin, IconPlay, IconSettings, IconSun } from '../components/Icons'
import { CountUp, Group, PageHeader, Rings, useIsDark } from '../components/ui'
import { examTitle, useIndex } from '../data'
import { useT } from '../i18n'
import { streakDays, today, useStore } from '../store'

export default function Home() {
  const t = useT()
  const nav = useNavigate()
  const { settings, attempts, pins, activity, days, wrongs, setSettings, startAttempt } = useStore()
  const isDark = useIsDark()
  const index = useIndex()

  const d = days[today()] ?? { c: 0, w: 0, sec: 0 }
  const solved = activity[today()] ?? 0
  const accuracy = d.c + d.w ? Math.round((d.c / (d.c + d.w)) * 100) : 0
  const minutes = Math.floor(d.sec / 60)
  const streak = streakDays(activity)
  const daysLeft = Math.max(0, Math.ceil((new Date(settings.examDate).getTime() - Date.now()) / 86400000))
  const active = Object.values(attempts)
    .filter((a) => a.status === 'active')
    .sort((a, b) => b.startedAt - a.startedAt)
  const pinned = pins.map((id) => index.data?.find((e) => e.id === id)).filter((e) => !!e)
  const newest = index.data?.[0]
  const wrongKeys = Object.keys(wrongs)
  const locale = settings.lang === 'ar' ? 'ar' : settings.lang

  const rings = [
    { label: t('ringQuestions'), value: solved, max: settings.dailyGoal, color: 'var(--ring-q)', text: `${solved}/${settings.dailyGoal}` },
    { label: t('ringAccuracy'), value: accuracy, max: 100, color: 'var(--ring-a)', text: `${accuracy}%` },
    { label: t('ringMinutes'), value: minutes, max: 60, color: 'var(--ring-t)', text: `${minutes} ${t('min')}` },
  ]

  return (
    <>
      <PageHeader
        title={t('today')}
        subtitle={new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}
        trailing={
          <div className="flex gap-2 lg:hidden">
            <button
              onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })}
              className="btn btn-gray btn-icon"
              aria-label={isDark ? t('light') : t('dark')}
            >
              {isDark ? <IconSun /> : <IconMoon />}
            </button>
            <Link to="/settings" className="btn btn-gray btn-icon" aria-label={t('settings')}>
              <IconSettings className="size-[22px]" />
            </Link>
          </div>
        }
      />

      <div className="stagger grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        {/* Signature: Today rings */}
        <section className="group mb-7 p-5 lg:col-span-2">
          <div className="flex items-center gap-6">
            <Rings rings={rings} size={136} stroke={15} />
            <div className="flex-1 space-y-2.5">
              {rings.map((r) => (
                <div key={r.label}>
                  <div className="t-foot text-secondary">{r.label}</div>
                  <div className="t-title3 tabular" style={{ color: r.color }}>
                    {r.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4 border-t border-separator pt-3">
            <span className="t-sub flex items-center gap-1.5">
              <IconFlame className="size-[18px] text-orange" />
              <b className="tabular">{streak}</b>
              <span className="text-secondary">{t('streak')}</span>
            </span>
            <span className="t-sub ms-auto text-secondary">
              <b className="tabular text-label">
                <CountUp value={daysLeft} />
              </b>{' '}
              {t('daysLeft')}
            </span>
          </div>
        </section>

        {active.length > 0 && (
          <Group header={t('continue')}>
            {active.slice(0, 3).map((a) => {
              const done = Object.keys(a.answers).length
              const pct = Math.round((done / a.items.length) * 100)
              return (
                <Link key={a.id} to={`/play/${a.id}`} className="row">
                  <div className="min-w-0 flex-1">
                    <div className="t-headline truncate">{a.label}</div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fill">
                      <div className="h-full rounded-full bg-tint transition-[width] duration-500" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="t-foot mt-1 text-secondary">
                      {done}/{a.items.length} · {a.mode === 'exam' ? t('examMode') : t('practiceMode')}
                    </div>
                  </div>
                  <IconPlay className="size-5 text-tint" />
                </Link>
              )
            })}
          </Group>
        )}

        <Group header={t('quickActions')}>
          {newest && (
            <button
              className="row row-inset"
              onClick={() => nav(`/exam/${newest.id}`)}
            >
              <span className="grid size-8 place-items-center rounded-[8px] bg-tint text-white">
                <IconPlay className="size-4" />
              </span>
              <span className="flex-1">
                {t('newest')}
                <span className="t-foot block text-secondary">{examTitle(newest)}</span>
              </span>
              <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
            </button>
          )}
          <Link to="/build" className="row row-inset">
            <span className="grid size-8 place-items-center rounded-[8px] bg-[#5e5ce6] text-white">
              <IconBank className="size-[18px]" filled />
            </span>
            <span className="flex-1">
              {t('buildTest')}
              <span className="t-foot block text-secondary">{t('buildTestDesc')}</span>
            </span>
            <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
          </Link>
          <button
            className="row row-inset"
            disabled={wrongKeys.length === 0}
            onClick={() => {
              const id = startAttempt({ examId: null, label: t('mistakes'), mode: 'practice', items: wrongKeys, limitSec: 0 })
              nav(`/play/${id}`)
            }}
          >
            <span className="grid size-8 place-items-center rounded-[8px] bg-red text-white">
              <IconMistakes className="size-[18px]" filled />
            </span>
            <span className={`flex-1 ${wrongKeys.length ? '' : 'text-secondary'}`}>{t('solveAgain')}</span>
            <span className="t-sub tabular text-secondary">{wrongKeys.length}</span>
            <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
          </button>
          <Link to="/calc" className="row row-inset">
            <span className="grid size-8 place-items-center rounded-[8px] bg-orange text-white">
              <IconCalc className="size-[18px]" />
            </span>
            <span className="flex-1">{t('netCalc')}</span>
            <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
          </Link>
        </Group>

        <Group header={t('pinned')} footer={pinned.length === 0 ? t('noPinned') : undefined}>
          {pinned.length === 0 ? (
            <Link to="/tests" className="row text-tint">
              <IconPin className="size-5" />
              <span className="flex-1">{t('browseTests')}</span>
              <IconChevron className="size-4 rtl:rotate-180" />
            </Link>
          ) : (
            pinned.map((e) => (
              <Link key={e.id} to={`/exam/${e.id}`} className="row">
                <TypeTile type={e.type} />
                <span className="flex-1">
                  <span className="t-headline block">{examTitle(e)}</span>
                  <span className="t-foot text-secondary">
                    {e.questionCount} {t('questions')}
                  </span>
                </span>
                <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
              </Link>
            ))
          )}
        </Group>
      </div>
    </>
  )
}

export function TypeTile({ type, size = 'size-10' }: { type: string; size?: string }) {
  const bg = type === 'AYT' ? 'bg-[#5e5ce6]' : 'bg-tint'
  return (
    <span className={`${size} ${bg} grid shrink-0 place-items-center rounded-[10px] text-[12px] font-bold tracking-wide text-white`}>
      {type}
    </span>
  )
}
