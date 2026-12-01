import { subjectName, sectionName, useT } from '../i18n'
import { useStore } from '../store'

export default function Stats() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const attempts = useStore((s) => s.attempts)
  const done = Object.values(attempts)
    .filter((a) => a.status === 'done')
    .sort((a, b) => (a.finishedAt ?? 0) - (b.finishedAt ?? 0))

  if (done.length === 0)
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t('stats')}</h1>
        <div className="card p-6 text-center text-muted">{t('noStats')}</div>
      </div>
    )

  const graded = done.flatMap((a) => a.graded ?? []).filter((g) => g.counted)
  const answered = graded.filter((g) => g.r !== 'b')
  const correct = answered.filter((g) => g.r === 'c').length
  const accuracy = answered.length ? Math.round((correct / answered.length) * 100) : 0

  // by subject (or section code when there is no finer subject)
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
    const translated = subjectName(name, lang)
    return translated !== name ? translated : sectionName(name, name, lang)
  }

  const exams = done.filter((a) => a.examId).slice(-10)
  const maxNet = Math.max(1, ...exams.map((a) => a.totalNet ?? 0))

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t('stats')}</h1>

      <section className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="text-3xl font-bold tabular-nums">{done.length}</div>
          <div className="text-xs text-muted">{t('attempts')}</div>
        </div>
        <div className="card p-4">
          <div className="text-3xl font-bold tabular-nums">{accuracy}%</div>
          <div className="text-xs text-muted">{t('accuracy')}</div>
        </div>
      </section>

      {exams.length > 0 && (
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">{t('netHistory')}</h2>
          <div className="flex h-40 items-end gap-2" dir="ltr">
            {exams.map((a) => (
              <div key={a.id} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] font-semibold tabular-nums">{a.totalNet}</span>
                <div
                  className="w-full rounded-t-lg bg-primary"
                  style={{ height: `${Math.max(4, ((a.totalNet ?? 0) / maxNet) * 120)}px` }}
                  title={a.label}
                />
                <span className="text-[9px] text-muted">
                  {new Date(a.finishedAt ?? 0).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card p-4">
        <h2 className="mb-3 font-semibold">{t('bySubject')}</h2>
        <div className="space-y-3">
          {subjects.map((s, i) => (
            <div key={s.name}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">
                  {label(s.name)}
                  {i < 2 && subjects.length > 2 && s.pct < 70 && (
                    <span className="ms-2 chip bg-bad/15 text-bad">{t('weakest')}</span>
                  )}
                </span>
                <span className="tabular-nums text-muted">
                  {s.pct}% · {s.n}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-card2">
                <div
                  className={`h-full rounded-full ${s.pct >= 70 ? 'bg-ok' : s.pct >= 45 ? 'bg-accent' : 'bg-bad'}`}
                  style={{ width: `${s.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
