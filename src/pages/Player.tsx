import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  IconBookmark,
  IconChevron,
  IconClock,
  IconFlag,
  IconGrid,
  IconTranslate,
  IconX,
} from '../components/Icons'
import { REPORT_URL } from '../config'
import { LETTERS, imgUrl, type Letter } from '../data'
import { sectionName, subjectName, useT } from '../i18n'
import { fmtTime, grade, resolveItems, type ResolvedItem } from '../scoring'
import { useStore } from '../store'

export default function Player() {
  const { attemptId = '' } = useParams()
  const attempt = useStore((s) => s.attempts[attemptId])
  if (!attempt) return <Navigate to="/" replace />
  if (attempt.status === 'done') return <Navigate to={`/result/${attemptId}`} replace />
  return <PlayerInner attemptId={attemptId} />
}

function PlayerInner({ attemptId }: { attemptId: string }) {
  const t = useT()
  const nav = useNavigate()
  const lang = useStore((s) => s.settings.lang)
  const attempt = useStore((s) => s.attempts[attemptId])
  const { answer, setCurrent, tick, finishAttempt, toggleBookmark, markPracticeResult } = useStore.getState()
  const bookmarks = useStore((s) => s.bookmarks)

  const [items, setItems] = useState<ResolvedItem[] | null>(null)
  const [loadErr, setLoadErr] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [textOpen, setTextOpen] = useState(false)
  const [zoom, setZoom] = useState<string | null>(null)
  const finishing = useRef(false)

  useEffect(() => {
    resolveItems(attempt.items).then(setItems, () => setLoadErr(true))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId])

  const i = Math.min(attempt.current, attempt.items.length - 1)
  const item = items?.[i]
  const k = attempt.items[i]
  const chosen = attempt.answers[k]
  const isPractice = attempt.mode === 'practice'
  const revealed = isPractice && !!chosen
  const remaining = attempt.limitSec ? attempt.limitSec - attempt.elapsedSec : 0

  const finish = useCallback(async () => {
    if (finishing.current) return
    finishing.current = true
    const resolved = items ?? (await resolveItems(attempt.items))
    const a = useStore.getState().attempts[attemptId]
    const { graded, scores, totalNet } = grade(resolved, a.answers)
    finishAttempt(attemptId, graded, scores, totalNet)
    nav(`/result/${attemptId}`, { replace: true })
  }, [items, attempt.items, attemptId, finishAttempt, nav])

  // timer (pauses when the tab is hidden)
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') tick(attemptId, 1)
    }, 1000)
    return () => clearInterval(id)
  }, [attemptId, tick])

  useEffect(() => {
    if (attempt.limitSec && remaining <= 0 && items) {
      alert(t('timeUp'))
      finish()
    }
  }, [remaining, attempt.limitSec, items, finish, t])

  const go = (n: number) => {
    if (n < 0 || n >= attempt.items.length) return
    setCurrent(attemptId, n)
    window.scrollTo({ top: 0 })
  }

  const choose = (L: Letter) => {
    if (!item) return
    if (isPractice) {
      if (chosen) return // locked once answered in practice mode
      answer(attemptId, k, L)
      markPracticeResult(k, L === item.q.answer)
      return
    }
    answer(attemptId, k, chosen === L ? null : L)
  }

  // swipe between questions
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return
    const forward = lang === 'ar' ? dx > 0 : dx < 0
    go(forward ? i + 1 : i - 1)
  }

  const answeredCount = Object.keys(attempt.answers).length
  const confirmFinish = () => {
    const blank = attempt.items.length - answeredCount
    if (confirm(`${t('finishConfirm')} ${blank}`)) finish()
  }

  const sectionLabel = item ? sectionName(item.section.code, item.section.title, lang) : ''
  const subject = item?.q.subject ? subjectName(item.q.subject, lang) : null

  return (
    <div className="flex min-h-full flex-col">
      {/* top bar */}
      <header className="sticky top-0 z-20 border-b border-line bg-card/95 backdrop-blur safe-top">
        <div className="flex items-center gap-2 px-3 py-2.5">
          <button onClick={() => nav(-1)} className="btn btn-ghost p-2" aria-label={t('exit')}>
            <IconX />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{attempt.label}</div>
            <div className="text-xs text-muted">
              {i + 1} / {attempt.items.length} · {answeredCount} {t('answered')}
            </div>
          </div>
          <div
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-bold tabular-nums ${
              attempt.limitSec && remaining < 300 ? 'bg-bad/15 text-bad' : 'bg-card2'
            }`}
          >
            <IconClock className="size-4" />
            {fmtTime(attempt.limitSec ? remaining : attempt.elapsedSec)}
          </div>
          <button onClick={() => setSheet(true)} className="btn btn-ghost p-2" aria-label={t('answerSheet')}>
            <IconGrid />
          </button>
        </div>
        <div className="h-1 bg-card2">
          <div className="h-full bg-primary transition-all" style={{ width: `${((i + 1) / attempt.items.length) * 100}%` }} />
        </div>
      </header>

      {/* question */}
      <div className="flex-1 px-3 pb-44 pt-3" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {loadErr && <p className="p-4 text-bad">{t('loadError')}</p>}
        {!items && !loadErr && <p className="p-4 text-muted">{t('loading')}</p>}
        {item && (
          <div key={k} className="pop space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-primary/15 text-primary">{sectionLabel}</span>
              {subject && subject !== sectionLabel && <span className="chip">{subject}</span>}
              <span className="chip">
                {t('question')} {item.q.n}
              </span>
            </div>

            {item.group && (
              <button className="paper block w-full" onClick={() => setZoom(imgUrl(item.exam.id, item.group!.img))}>
                <img
                  src={imgUrl(item.exam.id, item.group.img)}
                  width={item.group.w}
                  height={item.group.h}
                  className="h-auto w-full"
                  alt=""
                />
              </button>
            )}
            <button className="paper block w-full" onClick={() => setZoom(imgUrl(item.exam.id, item.q.img))}>
              <img
                src={imgUrl(item.exam.id, item.q.img)}
                width={item.q.w}
                height={item.q.h}
                className="h-auto w-full"
                alt={`${t('question')} ${item.q.n}`}
              />
            </button>
            <p className="text-center text-[11px] text-muted">{t('tapToZoom')}</p>

            {revealed && (
              <div
                className={`pop rounded-2xl p-3 text-center font-semibold ${
                  chosen === item.q.answer ? 'bg-ok/15 text-ok' : 'bg-bad/15 text-bad'
                }`}
              >
                {chosen === item.q.answer ? `✓ ${t('correct')}` : `✗ ${t('wrong')} — ${t('correctAnswer')}: ${item.q.answer}`}
              </div>
            )}
          </div>
        )}
      </div>

      {/* bottom controls */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card/95 backdrop-blur safe-bottom">
        <div className="mx-auto max-w-xl px-3 pt-3">
          <div dir="ltr" className="flex justify-between gap-2">
            {LETTERS.map((L) => {
              let cls = 'bg-card2 text-ink'
              if (revealed && item) {
                if (L === item.q.answer) cls = 'bg-ok text-white'
                else if (L === chosen) cls = 'bg-bad text-white'
                else cls = 'bg-card2 text-muted opacity-60'
              } else if (chosen === L) cls = 'bg-primary text-white ring-4 ring-primary/30'
              return (
                <button
                  key={L}
                  onClick={() => choose(L)}
                  className={`aspect-square flex-1 rounded-2xl text-xl font-bold transition active:scale-95 ${cls}`}
                >
                  {L}
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2 py-3">
            <button onClick={() => go(i - 1)} disabled={i === 0} className="btn btn-ghost px-3" aria-label={t('prev')}>
              <IconChevron className="size-5 rotate-180 rtl:rotate-0" />
            </button>
            <button
              onClick={() => toggleBookmark(k)}
              className={`btn btn-ghost px-3 ${bookmarks[k] ? 'text-accent' : ''}`}
              aria-label={t('bookmark')}
            >
              <IconBookmark filled={!!bookmarks[k]} />
            </button>
            <button onClick={() => setTextOpen(true)} className="btn btn-ghost px-3" aria-label={t('textAndTranslate')}>
              <IconTranslate />
            </button>
            {REPORT_URL && item && (
              <a
                className="btn btn-ghost px-3"
                aria-label={t('report')}
                target="_blank"
                rel="noreferrer"
                href={`${REPORT_URL}?title=${encodeURIComponent(`[${item.exam.id}] ${item.section.code} ${item.q.n}`)}`}
              >
                <IconFlag />
              </a>
            )}
            <div className="flex-1" />
            {i === attempt.items.length - 1 ? (
              <button onClick={confirmFinish} className="btn btn-accent">
                {t('finish')}
              </button>
            ) : (
              <button onClick={() => go(i + 1)} className="btn btn-primary">
                {t('next')}
                <IconChevron className="size-5 rtl:rotate-180" />
              </button>
            )}
          </div>
        </div>
      </footer>

      {sheet && items && (
        <AnswerSheet
          items={items}
          answers={attempt.answers}
          current={i}
          practice={isPractice}
          bookmarks={bookmarks}
          onPick={(n) => {
            go(n)
            setSheet(false)
          }}
          onClose={() => setSheet(false)}
          onFinish={confirmFinish}
        />
      )}
      {textOpen && item && <TextSheet item={item} onClose={() => setTextOpen(false)} />}
      {zoom && <Zoom src={zoom} onClose={() => setZoom(null)} />}
    </div>
  )
}

function AnswerSheet(props: {
  items: ResolvedItem[]
  answers: Record<string, Letter>
  current: number
  practice: boolean
  bookmarks: Record<string, number>
  onPick: (i: number) => void
  onClose: () => void
  onFinish: () => void
}) {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const groups: { key: string; title: string; list: { it: ResolvedItem; idx: number }[] }[] = []
  props.items.forEach((it, idx) => {
    const key = `${it.exam.id}|${it.section.code}`
    const last = groups[groups.length - 1]
    if (last?.key === key) last.list.push({ it, idx })
    else groups.push({ key, title: sectionName(it.section.code, it.section.title, lang), list: [{ it, idx }] })
  })
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/50" onClick={props.onClose}>
      <div
        className="sheet mx-auto max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-card p-4 safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('answerSheet')}</h2>
          <button onClick={props.onClose} className="btn btn-ghost p-2">
            <IconX />
          </button>
        </div>
        {groups.map((g, gi) => (
          <div key={gi} className="mb-4">
            <h3 className="mb-2 text-sm font-semibold text-muted">{g.title}</h3>
            <div className="grid grid-cols-6 gap-2" dir="ltr">
              {g.list.map(({ it, idx }) => {
                const a = props.answers[it.k]
                let cls = 'bg-card2'
                if (a && props.practice) cls = a === it.q.answer ? 'bg-ok text-white' : 'bg-bad text-white'
                else if (a) cls = 'bg-primary text-white'
                return (
                  <button
                    key={it.k}
                    onClick={() => props.onPick(idx)}
                    className={`relative rounded-xl py-2 text-sm font-semibold ${cls} ${
                      idx === props.current ? 'ring-2 ring-accent' : ''
                    }`}
                  >
                    {it.q.n}
                    {a && <span className="ms-0.5 text-[10px] opacity-80">{a}</span>}
                    {props.bookmarks[it.k] && <span className="absolute -top-1 -end-1 size-2.5 rounded-full bg-accent" />}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
        <button onClick={props.onFinish} className="btn btn-accent mt-2 w-full">
          {t('finish')}
        </button>
      </div>
    </div>
  )
}

function TextSheet({ item, onClose }: { item: ResolvedItem; onClose: () => void }) {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const target = lang === 'en' ? 'en' : 'ar'
  const text = useMemo(
    () => [item.group?.kind === 'passage' ? item.group.text : '', item.q.text].filter(Boolean).join('\n\n'),
    [item],
  )
  const open = (s: string) =>
    window.open(
      `https://translate.google.com/?sl=tr&tl=${target}&op=translate&text=${encodeURIComponent(s.slice(0, 4000))}`,
      '_blank',
      'noopener',
    )
  const translateSelection = () => {
    const sel = window.getSelection()?.toString().trim()
    open(sel || text)
  }
  return (
    <div className="fixed inset-0 z-40 flex items-end bg-black/50" onClick={onClose}>
      <div
        className="sheet mx-auto flex max-h-[85vh] w-full max-w-xl flex-col rounded-t-3xl bg-card p-4 safe-bottom"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('textAndTranslate')}</h2>
          <button onClick={onClose} className="btn btn-ghost p-2">
            <IconX />
          </button>
        </div>
        <p className="mb-2 text-xs text-muted">{t('translateHint')}</p>
        <div
          dir="ltr"
          lang="tr"
          className="flex-1 select-text overflow-y-auto whitespace-pre-wrap rounded-2xl bg-card2 p-3 text-start text-[15px] leading-relaxed"
        >
          {text || '—'}
        </div>
        <p className="mt-2 text-[11px] text-muted">{t('textWarning')}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={translateSelection} className="btn btn-primary">
            <IconTranslate /> {t('translate')}
          </button>
          <button onClick={() => open(text)} className="btn btn-ghost">
            {t('translateAll')}
          </button>
        </div>
      </div>
    </div>
  )
}

function Zoom({ src, onClose }: { src: string; onClose: () => void }) {
  const [big, setBig] = useState(false)
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-black/90" onClick={onClose}>
      <button className="fixed end-3 top-3 z-10 rounded-full bg-white/15 p-2 text-white safe-top" onClick={onClose}>
        <IconX />
      </button>
      <div className="flex min-h-full items-center justify-center p-2" style={{ touchAction: 'pinch-zoom pan-x pan-y' }}>
        <img
          src={src}
          onClick={(e) => {
            e.stopPropagation()
            setBig((b) => !b)
          }}
          className="rounded-xl bg-white transition-all"
          style={{ width: big ? '200%' : '100%', maxWidth: big ? 'none' : '100%' }}
          alt=""
        />
      </div>
    </div>
  )
}
