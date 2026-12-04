import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CountUp, Group, PageHeader, Segmented } from '../components/ui'
import { imgUrl } from '../data'
import { sectionName, subjectName, topicName, useT } from '../i18n'
import { fmtTime, resolveItems, videoUrl, type ResolvedItem } from '../scoring'
import { VideoLink } from './Player'
import { IconClock, IconFlag } from '../components/Icons'
import { useStore } from '../store'

export default function Result() {
  const { attemptId = '' } = useParams()
  const t = useT()
  const nav = useNavigate()
  const lang = useStore((s) => s.settings.lang)
  const attempt = useStore((s) => s.attempts[attemptId])
  const { startAttempt, wrongs } = useStore()
  const [items, setItems] = useState<ResolvedItem[] | null>(null)
  const [filter, setFilter] = useState<'wrong' | 'flagged' | 'all'>('wrong')
  const [open, setOpen] = useState<string | null>(null)

  useEffect(() => {
    if (attempt) resolveItems(attempt.items).then(setItems)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId])

  if (!attempt) return <Navigate to="/" replace />
  if (attempt.status !== 'done') return <Navigate to={`/play/${attemptId}`} replace />

  const graded = new Map(attempt.graded?.map((g) => [g.k, g]))
  const scores = attempt.scores ?? []
  const totals = scores.reduce((s, x) => ({ c: s.c + x.correct, w: s.w + x.wrong, b: s.b + x.blank }), { c: 0, w: 0, b: 0 })
  const hasAlt = items?.some((it) => it.section.groups.filter((g) => g.kind === 'note').length === 2)
  const wrongKeys = attempt.items.filter((k) => graded.get(k)?.r === 'w' && wrongs[k])
  const flags = attempt.flags ?? {}
  const times = attempt.times ?? {}
  const timed = attempt.items.filter((k) => times[k])
  const avg = timed.length ? timed.reduce((s, k) => s + times[k], 0) / timed.length : 0
  const list = (items ?? []).filter((it) =>
    filter === 'all' ? true : filter === 'flagged' ? flags[it.k] : graded.get(it.k)?.r !== 'c',
  )
  const custom = attempt.examId == null

  const resolve = () => {
    const id = startAttempt({ examId: null, label: `${attempt.label} · ${t('wrongOnes')}`, mode: 'practice', items: wrongKeys, limitSec: 0 })
    nav(`/play/${id}`)
  }

  return (
    <>
      <PageHeader title={t('results')} subtitle={attempt.label} />

      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div>
          <section className="group mb-7 p-6 text-center">
            <div className="t-foot text-secondary">{t('totalNet')}</div>
            <div className="t-large tabular !text-[64px] !leading-[72px] text-tint" dir="ltr">
              <CountUp value={attempt.totalNet ?? 0} decimals={2} />
            </div>
            <div className="mt-3 flex justify-center gap-5 t-sub tabular">
              <span className="text-green-text">✓ {totals.c}</span>
              <span className="text-red-text">✗ {totals.w}</span>
              <span className="text-secondary">○ {totals.b}</span>
            </div>
            <div className="t-cap mt-3 text-secondary">
              {t('netRule')} · {t('timeSpent')} {fmtTime(attempt.elapsedSec)}
            </div>
            {avg > 0 && (
              <div className="t-cap mt-1 text-secondary">
                {t('avgTime')}: <span className="tabular font-semibold text-label">{fmtTime(avg)}</span>
              </div>
            )}
          </section>

          <div className="mb-7 grid grid-cols-2 gap-2">
            <button onClick={resolve} disabled={wrongKeys.length === 0} className="btn btn-filled">
              {t('solveAgain')} ({wrongKeys.length})
            </button>
            <Link to="/" className="btn btn-gray">
              {t('backHome')}
            </Link>
          </div>
        </div>

        <div>
          <Group footer={hasAlt ? t('altNote') : undefined}>
            <div className="row t-cap !min-h-9 font-semibold text-secondary">
              <span className="flex-1" />
              <span className="w-10 text-center">{t('correctShort')}</span>
              <span className="w-10 text-center">{t('wrongShort')}</span>
              <span className="w-12 text-center">{t('net')}</span>
            </div>
            {scores.map((s) => (
              <div key={s.code} className="row">
                <span className="flex-1">{custom ? topicName(s.code, lang) : sectionName(s.code, s.title, lang)}</span>
                <span className="tabular w-10 text-center text-green-text">{s.correct}</span>
                <span className="tabular w-10 text-center text-red-text">{s.wrong}</span>
                <span className="tabular w-12 text-center font-semibold" dir="ltr">
                  {s.net}
                </span>
              </div>
            ))}
          </Group>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="t-title3">{t('review')}</h2>
        <div className="w-72 max-w-[62%]">
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'wrong', label: t('onlyWrong') },
              { value: 'flagged', label: t('flagged') },
              { value: 'all', label: t('all') },
            ]}
          />
        </div>
      </div>
      {!items && <p className="t-sub text-secondary">{t('loading')}</p>}
      <div className="group">
        {list.map((it) => {
          const pos = attempt.items.indexOf(it.k) + 1
          const g = graded.get(it.k)
          const your = attempt.answers[it.k]
          const isOpen = open === it.k
          return (
            <div key={it.k} className="row !block !p-0">
              <button className="flex w-full items-center gap-3 px-4 py-2.5 text-start" onClick={() => setOpen(isOpen ? null : it.k)} aria-expanded={isOpen}>
                <span
                  className={`tabular grid size-8 shrink-0 place-items-center rounded-full text-[14px] font-semibold text-white ${
                    g?.r === 'c' ? 'bg-green' : g?.r === 'w' ? 'bg-red' : 'bg-tertiary'
                  }`}
                >
                  {custom ? pos : it.q.n}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    {sectionName(it.section.code, it.section.title, lang)}
                    {it.q.subject && <span className="text-secondary"> · {subjectName(it.q.subject, lang)}</span>}
                  </span>
                  <span className="t-foot text-secondary">
                    {t('yourAnswer')} <b className="text-label">{your ?? '—'}</b> · {t('correctAnswer')}{' '}
                    <b className="text-green-text">{it.q.answer ?? t('cancelledShort')}</b>
                    {custom && <> · {it.exam.year} {it.exam.type}</>}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5">
                  {times[it.k] != null && (
                    <span
                      className={`t-cap tabular flex items-center gap-1 ${times[it.k] > avg * 2 && times[it.k] > 90 ? 'font-semibold text-orange-text' : 'text-secondary'}`}
                      title={times[it.k] > avg * 2 && times[it.k] > 90 ? t('slow') : undefined}
                    >
                      <IconClock className="size-3.5" />
                      {fmtTime(times[it.k])}
                    </span>
                  )}
                  {flags[it.k] && <IconFlag className="size-3.5 text-orange" filled />}
                </span>
              </button>
              {isOpen && (
                <div className="anim-fade space-y-2 px-4 pb-4">
                  {it.group && (
                    <div className="paper">
                      <img src={imgUrl(it.exam.id, it.group.img)} alt="" />
                    </div>
                  )}
                  <div className="paper">
                    <img src={imgUrl(it.exam.id, it.q.img)} alt={it.q.text ?? ''} lang="tr" />
                  </div>
                  <VideoLink href={videoUrl(it)} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )
}
