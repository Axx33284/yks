import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { imgUrl } from '../data'
import { sectionName, subjectName, useT } from '../i18n'
import { fmtTime, resolveItems, type ResolvedItem } from '../scoring'
import { useStore } from '../store'

export default function Result() {
  const { attemptId = '' } = useParams()
  const t = useT()
  const nav = useNavigate()
  const lang = useStore((s) => s.settings.lang)
  const attempt = useStore((s) => s.attempts[attemptId])
  const { startAttempt, wrongs } = useStore()
  const [items, setItems] = useState<ResolvedItem[] | null>(null)
  const [onlyWrong, setOnlyWrong] = useState(true)
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    if (attempt) resolveItems(attempt.items).then(setItems)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId])

  if (!attempt) return <Navigate to="/" replace />
  if (attempt.status !== 'done') return <Navigate to={`/play/${attemptId}`} replace />

  const graded = new Map(attempt.graded?.map((g) => [g.k, g]))
  const scores = attempt.scores ?? []
  const hasAlt = items?.some((it) => it.section.groups.filter((g) => g.kind === 'note').length === 2)
  const wrongKeys = attempt.items.filter((k) => graded.get(k)?.r === 'w' && wrongs[k])
  const list = (items ?? []).filter((it) => !onlyWrong || graded.get(it.k)?.r !== 'c')

  const resolve = () => {
    const id = startAttempt({ examId: null, label: `${attempt.label} · ${t('wrongOnes')}`, mode: 'practice', items: wrongKeys, limitSec: 0 })
    nav(`/play/${id}`)
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-muted">{attempt.label}</p>
        <h1 className="text-2xl font-bold">{t('results')}</h1>
      </header>

      <section className="rounded-3xl bg-gradient-to-br from-[#2a2f6b] to-[#6f7dff] p-5 text-center text-white">
        <div className="text-sm opacity-80">{t('totalNet')}</div>
        <div className="text-6xl font-extrabold tabular-nums">{attempt.totalNet}</div>
        <div className="mt-1 text-xs opacity-70">{t('netRule')}</div>
        <div className="mt-3 text-xs opacity-80">
          {t('timeSpent')}: {fmtTime(attempt.elapsedSec)}
        </div>
      </section>

      <section className="card divide-y divide-line overflow-hidden">
        <div className="grid grid-cols-[1fr_repeat(4,3rem)] gap-1 px-4 py-2 text-[11px] font-semibold text-muted">
          <span />
          <span className="text-center text-ok">{t('correct')}</span>
          <span className="text-center text-bad">{t('wrong')}</span>
          <span className="text-center">{t('blank')}</span>
          <span className="text-center">{t('net')}</span>
        </div>
        {scores.map((s) => (
          <div key={s.code} className="grid grid-cols-[1fr_repeat(4,3rem)] items-center gap-1 px-4 py-3 text-sm">
            <span className="font-semibold">{sectionName(s.code, s.title, lang)}</span>
            <span className="text-center tabular-nums text-ok">{s.correct}</span>
            <span className="text-center tabular-nums text-bad">{s.wrong}</span>
            <span className="text-center tabular-nums text-muted">{s.blank}</span>
            <span className="text-center font-bold tabular-nums">{s.net}</span>
          </div>
        ))}
      </section>
      {hasAlt && <p className="px-1 text-xs text-muted">{t('altNote')}</p>}

      <div className="grid grid-cols-2 gap-2">
        <button onClick={resolve} disabled={wrongKeys.length === 0} className="btn btn-accent">
          {t('solveAgain')} ({wrongKeys.length})
        </button>
        <Link to="/" className="btn btn-ghost">
          {t('backHome')}
        </Link>
      </div>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{t('review')}</h2>
          <div className="flex gap-1 rounded-full bg-card2 p-1 text-xs font-semibold">
            <button onClick={() => setOnlyWrong(true)} className={`rounded-full px-3 py-1 ${onlyWrong ? 'bg-card shadow' : 'text-muted'}`}>
              {t('onlyWrong')}
            </button>
            <button onClick={() => setOnlyWrong(false)} className={`rounded-full px-3 py-1 ${!onlyWrong ? 'bg-card shadow' : 'text-muted'}`}>
              {t('all')}
            </button>
          </div>
        </div>
        {!items && <p className="text-muted">{t('loading')}</p>}
        {list.map((it) => {
          const g = graded.get(it.k)
          const your = attempt.answers[it.k]
          return (
            <div key={it.k} className="card overflow-hidden">
              <button className="flex w-full items-center gap-3 p-3 text-start" onClick={() => setOpen(open === it.k ? null : it.k)}>
                <span
                  className={`grid size-9 place-items-center rounded-xl text-sm font-bold text-white ${
                    g?.r === 'c' ? 'bg-ok' : g?.r === 'w' ? 'bg-bad' : 'bg-muted'
                  }`}
                >
                  {it.q.n}
                </span>
                <div className="flex-1 text-sm">
                  <div className="font-semibold">
                    {sectionName(it.section.code, it.section.title, lang)}
                    {it.q.subject && <span className="text-muted"> · {subjectName(it.q.subject, lang)}</span>}
                  </div>
                  <div className="text-xs text-muted">
                    {t('yourAnswer')}: <b>{your ?? '—'}</b> · {t('correctAnswer')}: <b className="text-ok">{it.q.answer}</b>
                    {g && !g.counted && ' · (—)'}
                  </div>
                </div>
              </button>
              {open === it.k && (
                <div className="space-y-2 px-3 pb-3">
                  {it.group && <img src={imgUrl(it.exam.id, it.group.img)} className="paper w-full" alt="" />}
                  <img src={imgUrl(it.exam.id, it.q.img)} className="paper w-full" alt="" />
                </div>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}
