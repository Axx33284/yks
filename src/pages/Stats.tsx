import { Link } from 'react-router-dom'
import { IconStats } from '../components/Icons'
import { CountUp, Group, PageHeader } from '../components/ui'
import { sectionName, subjectName, useT } from '../i18n'
import { dayKey, useStore } from '../store'

export default function Stats() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const attempts = useStore((s) => s.attempts)
  const activity = useStore((s) => s.activity)
  const done = Object.values(attempts)
    .filter((a) => a.status === 'done')
    .sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0))

  if (done.length === 0)
    return (
      <>
        <PageHeader title={t('stats')} />
        <div className="anim-pop flex flex-col items-center px-6 py-16 text-center">
          <span className="mb-4 grid size-16 place-items-center rounded-full bg-fill text-secondary">
            <IconStats className="size-8" />
          </span>
          <p className="t-headline">{t('noStats')}</p>
          <Link to="/tests" className="btn btn-tinted mt-4">
            {t('browseTests')}
          </Link>
        </div>
      </>
    )

  const graded = done.flatMap((a) => a.graded ?? []).filter((g) => g.counted)
  const answered = graded.filter((g) => g.r !== 'b')
  const correct = answered.filter((g) => g.r === 'c').length
  const accuracy = answered.length ? Math.round((correct / answered.length) * 100) : 0

  const subj = new Map<string, { c: number; n: number }>()
  for (const g of answered) {
    const key = g.subject ?? g.sec
    const v = subj.get(key) ?? { c: 0, n: 0 }
    v.n++
    if (g.r === 'c') v.c++
    subj.set(key, v)
  }
  const subjects = [...subj.entries()]
    .map(([name, v]) => ({ name, pct: Math.round((v.c / v.n) * 100), n: v.n }))
    .sort((a, b) => a.pct - b.pct)
  const label = (name: string) => {
    const tr = subjectName(name, lang)
    return tr !== name ? tr : sectionName(name, name, lang)
  }

  const exams = done.filter((a) => a.examId).slice(-12)
  const maxNet = Math.max(1, ...exams.map((a) => a.totalNet ?? 0))

  // last 7 days of answered questions
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return { d, n: activity[dayKey(d)] ?? 0 }
  })
  const maxDay = Math.max(1, ...week.map((w) => w.n))
  const locale = lang === 'ar' ? 'ar' : lang

  return (
    <>
      <PageHeader title={t('stats')} />
      <div className="stagger">
        <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile value={done.length} label={t('attempts')} />
          <Tile value={accuracy} suffix="%" label={t('accuracy')} />
          <Tile value={answered.length} label={t('totalSolved')} />
          <Tile value={Math.max(0, ...done.map((a) => a.totalNet ?? 0))} label={t('bestNet')} decimals={2} />
        </div>

        <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-2">
          <Group header={t('netHistory')}>
            <div className="flex h-44 items-end gap-2 p-4" dir="ltr">
              {exams.map((a) => (
                <div key={a.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={a.label}>
                  <span className="t-cap tabular font-semibold">{a.totalNet}</span>
                  <div
                    className="w-full max-w-10 origin-bottom rounded-t-[6px] bg-tint transition-[height] duration-700 ease-[var(--ease-ios)]"
                    style={{ height: `${Math.max(3, ((a.totalNet ?? 0) / maxNet) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
          </Group>

          <Group header={t('solvedToday')}>
            <div className="flex h-44 items-end gap-2 p-4" dir="ltr">
              {week.map((w) => (
                <div key={w.d.toDateString()} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <span className="t-cap tabular text-secondary">{w.n || ''}</span>
                  <div className="w-full max-w-8 rounded-t-[6px] bg-[var(--ring-q)]" style={{ height: `${Math.max(3, (w.n / maxDay) * 100)}%`, opacity: w.n ? 1 : 0.25 }} />
                  <span className="t-cap text-secondary">{w.d.toLocaleDateString(locale, { weekday: 'narrow' })}</span>
                </div>
              ))}
            </div>
          </Group>
        </div>

        <Group header={t('bySubject')}>
          {subjects.map((s, i) => (
            <div key={s.name} className="row !block">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  {label(s.name)}
                  {i < 2 && subjects.length > 2 && s.pct < 70 && (
                    <span className="t-cap rounded-full bg-red/12 px-2 py-0.5 font-semibold text-red-text">{t('weakest')}</span>
                  )}
                </span>
                <span className="t-foot tabular text-secondary">
                  {s.pct}% · {s.n}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-fill">
                <div
                  className={`h-full rounded-full transition-[width] duration-700 ease-[var(--ease-ios)] ${s.pct >= 70 ? 'bg-green' : s.pct >= 45 ? 'bg-orange' : 'bg-red'}`}
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          ))}
        </Group>
      </div>
    </>
  )
}

function Tile({ value, label, suffix = '', decimals = 0 }: { value: number; label: string; suffix?: string; decimals?: number }) {
  return (
    <div className="group p-4">
      <div className="t-title2 tabular">
        <CountUp value={value} decimals={decimals} />
        {suffix}
      </div>
      <div className="t-foot text-secondary">{label}</div>
    </div>
  )
}
