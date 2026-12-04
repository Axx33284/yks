import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { IconBookmark, IconChevron, IconClock, IconFlag, IconGrid, IconReport, IconTranslate, IconVideo, IconX } from '../components/Icons'
import { Badge, Sheet } from '../components/ui'
import { REPORT_URL } from '../config'
import { LETTERS, imgUrl, type Letter } from '../data'
import { sectionName, subjectName, topicName, useT } from '../i18n'
import { fmtTime, grade, resolveItems, topicOf, videoUrl, type ResolvedItem } from '../scoring'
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
  const bookmarks = useStore((s) => s.bookmarks)
  const { answer, setCurrent, tick, finishAttempt, toggleBookmark, markPracticeResult, toggleFlag } = useStore.getState()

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
  const answeredCount = Object.keys(attempt.answers).length
  const last = i === attempt.items.length - 1
  const flags = attempt.flags ?? {}
  const flagged = !!flags[k]
  const currentKey = useRef(k)
  currentKey.current = k

  // load the next two questions in the background so "Next" feels instant
  useEffect(() => {
    if (!items) return
    for (const it of items.slice(i + 1, i + 3)) {
      new Image().src = imgUrl(it.exam.id, it.q.img)
      if (it.group) new Image().src = imgUrl(it.exam.id, it.group.img)
    }
  }, [items, i])

  const finish = useCallback(async () => {
    if (finishing.current) return
    finishing.current = true
    const resolved = items ?? (await resolveItems(attempt.items))
    const a = useStore.getState().attempts[attemptId]
    const { graded, scores, totalNet } = grade(resolved, a.answers, a.examId == null)
    finishAttempt(attemptId, graded, scores, totalNet)
    nav(`/result/${attemptId}`, { replace: true })
  }, [items, attempt.items, attemptId, finishAttempt, nav])

  // timer — pauses while the page is hidden
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') tick(attemptId, 1, currentKey.current)
    }, 1000)
    return () => clearInterval(id)
  }, [attemptId, tick])

  useEffect(() => {
    if (attempt.limitSec && remaining <= 0 && items) {
      alert(t('timeUp'))
      finish()
    }
  }, [remaining, attempt.limitSec, items, finish, t])

  const go = useCallback(
    (n: number) => {
      if (n < 0 || n >= attempt.items.length) return
      setCurrent(attemptId, n)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [attempt.items.length, attemptId, setCurrent],
  )

  const choose = useCallback(
    (L: Letter) => {
      if (!item) return
      if (isPractice) {
        if (chosen) return // locked once answered in practice mode
        answer(attemptId, k, L)
        if (item.q.answer) markPracticeResult(k, L === item.q.answer)
        return
      }
      answer(attemptId, k, chosen === L ? null : L)
    },
    [item, isPractice, chosen, answer, attemptId, k, markPracticeResult],
  )

  const confirmFinish = useCallback(() => {
    const a = useStore.getState().attempts[attemptId]
    const blank = attempt.items.length - Object.keys(a.answers).length
    const nFlag = Object.keys(a.flags ?? {}).length
    if (confirm(`${t('finishConfirm')} ${blank}${nFlag ? `\n${t('flaggedLeft')} ${nFlag}` : ''}`)) finish()
  }, [attempt.items.length, attemptId, finish, t])

  // keyboard: A–E answer, arrows move (mirrored in RTL), B bookmark, Esc closes overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet || textOpen || zoom || e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toUpperCase()
      if ((LETTERS as string[]).includes(key)) choose(key as Letter)
      else if (e.key === 'ArrowRight') go(lang === 'ar' ? i - 1 : i + 1)
      else if (e.key === 'ArrowLeft') go(lang === 'ar' ? i + 1 : i - 1)
      else if (e.key === 'Enter') (last ? confirmFinish() : go(i + 1))
      else if (key === 'F') toggleFlag(attemptId, k)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, go, i, lang, last, confirmFinish, sheet, textOpen, zoom, toggleFlag, attemptId, k])

  // swipe between questions on touch screens
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return
    go((lang === 'ar' ? dx > 0 : dx < 0) ? i + 1 : i - 1)
  }

  const sectionLabel = item ? sectionName(item.section.code, item.section.title, lang) : ''
  const subject = item?.q.subject ? subjectName(item.q.subject, lang) : null
  const lowTime = attempt.limitSec > 0 && remaining < 300

  const tools = (
    <>
      <button
        onClick={() => toggleFlag(attemptId, k)}
        aria-pressed={flagged}
        className={`btn btn-gray btn-icon ${flagged ? '!bg-orange/20 !text-orange-text' : ''}`}
        aria-label={t('flag')}
        title={t('flag')}
      >
        <IconFlag filled={flagged} />
      </button>
      <button
        onClick={() => toggleBookmark(k)}
        aria-pressed={!!bookmarks[k]}
        className={`btn btn-gray btn-icon ${bookmarks[k] ? '!text-orange' : ''}`}
        aria-label={t('bookmark')}
        title={t('bookmark')}
      >
        <IconBookmark filled={!!bookmarks[k]} />
      </button>
      <button onClick={() => setTextOpen(true)} className="btn btn-gray btn-icon" aria-label={t('textAndTranslate')} title={t('textAndTranslate')}>
        <IconTranslate />
      </button>
      {REPORT_URL && item && (
        <a
          className="btn btn-gray btn-icon hidden lg:inline-flex"
          aria-label={t('report')}
          title={t('report')}
          target="_blank"
          rel="noreferrer"
          href={`${REPORT_URL}?title=${encodeURIComponent(`[${item.exam.id}] ${item.section.code} ${item.q.n}`)}`}
        >
          <IconReport />
        </a>
      )}
    </>
  )

  const navButtons = (
    <>
      <button onClick={() => go(i - 1)} disabled={i === 0} className="btn btn-gray btn-icon" aria-label={t('prev')}>
        <IconChevron className="size-5 rotate-180 rtl:rotate-0" />
      </button>
      {last ? (
        <button onClick={confirmFinish} className="btn btn-filled flex-1">
          {t('finish')}
        </button>
      ) : (
        <button onClick={() => go(i + 1)} className="btn btn-filled flex-1">
          {t('next')}
          <IconChevron className="size-4 rtl:rotate-180" />
        </button>
      )}
    </>
  )

  return (
    <div className="min-h-screen bg-bg">
      {/* top bar */}
      <header className="material sticky top-0 z-20 border-b border-separator safe-top">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2 lg:px-8">
          <button onClick={() => nav(-1)} className="btn btn-gray btn-icon" aria-label={t('exit')}>
            <IconX />
          </button>
          <div className="min-w-0 flex-1 px-1">
            <div className="t-headline truncate">{attempt.label}</div>
            <div className="t-foot tabular text-secondary">
              {t('question')} {i + 1} / {attempt.items.length} · {answeredCount} {t('answered')}
            </div>
          </div>
          <div
            className={`t-sub tabular flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold transition-colors ${
              lowTime ? 'bg-red/12 text-red-text' : 'bg-fill'
            }`}
            aria-label={attempt.limitSec ? `${fmtTime(remaining)} ${t('remaining')}` : undefined}
          >
            <IconClock className="size-4" />
            {fmtTime(attempt.limitSec ? remaining : attempt.elapsedSec)}
          </div>
          <button onClick={() => setSheet(true)} className="btn btn-gray btn-icon lg:hidden" aria-label={t('answerSheet')}>
            <IconGrid />
          </button>
        </div>
        <div className="h-[3px] bg-fill">
          <div
            className="h-full bg-tint transition-[width] duration-300 ease-[var(--ease-ios)]"
            style={{ width: `${((i + 1) / attempt.items.length) * 100}%` }}
          />
        </div>
      </header>

      <div className="mx-auto max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:px-8 lg:py-6">
        {/* question */}
        <div className="px-3 pb-52 pt-3 lg:px-0 lg:pb-10 lg:pt-0" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {loadErr && <p className="t-sub p-4 text-red-text">{t('loadError')}</p>}
          {!items && !loadErr && <div className="paper h-80 animate-pulse opacity-40" />}
          {item && (
            <div key={k} className="anim-pop mx-auto max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone="tint">{sectionLabel}</Badge>
                {subject && subject !== sectionLabel && <Badge>{subject}</Badge>}
                <Badge>
                  {t('question')} {item.q.n}
                </Badge>
                {attempt.examId == null && <Badge>{`${item.exam.year} ${item.exam.type}`}</Badge>}
                {flagged && <Badge tone="orange">{t('flagged')}</Badge>}
              </div>
              {item.group && (
                <button className="paper block w-full cursor-zoom-in" onClick={() => setZoom(imgUrl(item.exam.id, item.group!.img))}>
                  <img src={imgUrl(item.exam.id, item.group.img)} width={item.group.w} height={item.group.h} alt={item.group.text ?? ''} lang="tr" />
                </button>
              )}
              <button className="paper block w-full cursor-zoom-in" onClick={() => setZoom(imgUrl(item.exam.id, item.q.img))}>
                <img
                  src={imgUrl(item.exam.id, item.q.img)}
                  width={item.q.w}
                  height={item.q.h}
                  alt={item.q.text ? `${item.q.n}. ${item.q.text}` : `${t('question')} ${item.q.n}`}
                  lang="tr"
                />
              </button>
              <p className="t-cap text-center text-secondary">{t('tapToZoom')}</p>
              {revealed && <Feedback ok={chosen === item.q.answer} answer={item.q.answer} video={videoUrl(item)} />}
            </div>
          )}
        </div>

        {/* desktop side panel */}
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="group mb-4 p-3">
            <Choices item={item} chosen={chosen} revealed={revealed} onChoose={choose} vertical />
          </div>
          <div className="mb-4 flex items-center gap-2">
            {tools}
            <div className="flex flex-1 gap-2">{navButtons}</div>
          </div>
          {items && (
            <div className="group p-4">
              <AnswerGrid
                items={items}
                answers={attempt.answers}
                current={i}
                practice={isPractice}
                bookmarks={bookmarks}
                flags={flags}
                mixed={attempt.examId == null}
                onPick={go}
              />
              <button onClick={confirmFinish} className="btn btn-tinted mt-3 w-full">
                {t('finish')}
              </button>
            </div>
          )}
          <p className="t-cap mt-3 text-center text-secondary">{t('keyboardHint')}</p>
        </aside>
      </div>

      {/* phone bottom bar */}
      <footer className="material fixed inset-x-0 bottom-0 z-20 border-t border-separator safe-bottom lg:hidden">
        <div className="mx-auto max-w-2xl px-3 pt-3">
          <Choices item={item} chosen={chosen} revealed={revealed} onChoose={choose} />
          <div className="flex items-center gap-2 py-3">
            {tools}
            <div className="flex flex-1 gap-2">{navButtons}</div>
          </div>
        </div>
      </footer>

      {sheet && items && (
        <Sheet
          title={t('answerSheet')}
          onClose={() => setSheet(false)}
          footer={
            <button onClick={confirmFinish} className="btn btn-filled w-full">
              {t('finish')}
            </button>
          }
        >
          <AnswerGrid
            items={items}
            answers={attempt.answers}
            current={i}
            practice={isPractice}
            bookmarks={bookmarks}
            flags={flags}
            mixed={attempt.examId == null}
            onPick={(n) => {
              go(n)
              setSheet(false)
            }}
          />
        </Sheet>
      )}
      {textOpen && item && <TextSheet item={item} onClose={() => setTextOpen(false)} />}
      {zoom && <Zoom src={zoom} onClose={() => setZoom(null)} />}
    </div>
  )
}

function Feedback({ ok, answer, video }: { ok: boolean; answer: Letter | null; video: string }) {
  const t = useT()
  return (
    <div className="anim-pop space-y-2">
      <div
        role="status"
        className={`t-headline rounded-[14px] px-4 py-3 text-center ${
          !answer ? 'bg-fill text-secondary' : ok ? 'bg-green/15 text-green-text' : 'bg-red/12 text-red-text'
        }`}
      >
        {!answer ? t('cancelled') : ok ? `✓ ${t('correct')}` : `✗ ${t('wrong')} — ${t('correctAnswer')}: ${answer}`}
      </div>
      <VideoLink href={video} />
    </div>
  )
}

export function VideoLink({ href }: { href: string }) {
  const t = useT()
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn btn-gray w-full !text-[#ff0033] dark:!text-[#ff4d6d]">
      <IconVideo className="size-5" />
      {t('videoSolution')}
    </a>
  )
}

function Choices({
  item,
  chosen,
  revealed,
  onChoose,
  vertical,
}: {
  item?: ResolvedItem
  chosen?: Letter
  revealed: boolean
  onChoose: (l: Letter) => void
  vertical?: boolean
}) {
  return (
    <div dir="ltr" className={vertical ? 'grid gap-2' : 'flex gap-2'}>
      {LETTERS.map((L) => {
        let cls = 'bg-fill text-label'
        let mark = ''
        if (revealed && item && !item.q.answer) {
          cls = L === chosen ? 'bg-tertiary text-white' : 'bg-fill text-secondary opacity-60' // cancelled by ÖSYM
        } else if (revealed && item) {
          if (L === item.q.answer) (cls = 'bg-green text-white'), (mark = '✓')
          else if (L === chosen) (cls = 'bg-red text-white'), (mark = '✗')
          else cls = 'bg-fill text-secondary opacity-60'
        } else if (chosen === L) cls = 'bg-tint text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--tint)_40%,transparent)]'
        return (
          <button
            key={L}
            onClick={() => onChoose(L)}
            aria-pressed={chosen === L}
            aria-label={`${L}${mark ? ' ' + mark : ''}`}
            className={`relative flex items-center justify-center rounded-[14px] text-[20px] font-semibold transition-all duration-200 ease-[var(--ease-ios)] active:scale-95 ${
              vertical ? 'h-12 justify-start gap-3 px-4 text-[17px]' : 'aspect-square max-h-16 flex-1'
            } ${cls}`}
          >
            {vertical ? (
              <>
                <span className="grid size-7 place-items-center rounded-full bg-black/5 text-[15px] dark:bg-white/10">{L}</span>
                <span className="text-[15px] font-medium opacity-80">{mark}</span>
              </>
            ) : (
              L
            )}
          </button>
        )
      })}
    </div>
  )
}

function AnswerGrid(props: {
  items: ResolvedItem[]
  answers: Record<string, Letter>
  current: number
  practice: boolean
  bookmarks: Record<string, number>
  flags: Record<string, true>
  mixed: boolean // custom or mistakes test: group by subject and number 1…N
  onPick: (i: number) => void
}) {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const groups: { key: string; title: string; list: { it: ResolvedItem; idx: number }[] }[] = []
  props.items.forEach((it, idx) => {
    const key = props.mixed ? topicOf(it) : `${it.exam.id}|${it.section.code}`
    const g = props.mixed ? groups.find((x) => x.key === key) : groups[groups.length - 1]
    if (g?.key === key) g.list.push({ it, idx })
    else
      groups.push({
        key,
        title: props.mixed ? topicName(key, lang) : sectionName(it.section.code, it.section.title, lang),
        list: [{ it, idx }],
      })
  })
  return (
    <div className="max-h-[46vh] space-y-4 overflow-y-auto lg:max-h-[38vh]">
      {groups.map((g) => (
        <div key={g.key}>
          <h3 className="t-foot mb-2 font-semibold text-secondary">{g.title}</h3>
          <div className="grid grid-cols-8 gap-1.5 lg:grid-cols-8" dir="ltr">
            {g.list.map(({ it, idx }) => {
              const a = props.answers[it.k]
              let cls = 'bg-fill'
              if (a && props.practice && !it.q.answer) cls = 'bg-tertiary text-white'
              else if (a && props.practice) cls = a === it.q.answer ? 'bg-green text-white' : 'bg-red text-white'
              else if (a) cls = 'bg-tint text-white'
              return (
                <button
                  key={it.k}
                  onClick={() => props.onPick(idx)}
                  aria-current={idx === props.current}
                  className={`relative min-h-9 rounded-[8px] text-[13px] font-semibold tabular transition-colors ${cls} ${
                    props.flags[it.k] ? 'shadow-[inset_0_0_0_2.5px_var(--orange)]' : ''
                  } ${
                    idx === props.current ? 'ring-2 ring-tint ring-offset-2 ring-offset-[var(--surface)]' : ''
                  }`}
                >
                  {props.mixed ? idx + 1 : it.q.n}
                  {props.bookmarks[it.k] && <span className="absolute -end-0.5 -top-0.5 size-2 rounded-full bg-orange" />}
                </button>
              )
            })}
          </div>
        </div>
      ))}
      <div className="t-cap flex flex-wrap gap-x-4 gap-y-1 text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px] bg-tint" /> {t('legendAnswered')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[4px] shadow-[inset_0_0_0_2px_var(--orange)]" /> {t('flagged')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-orange" /> {t('bookmark')}
        </span>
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
    window.open(`https://translate.google.com/?sl=tr&tl=${target}&op=translate&text=${encodeURIComponent(s.slice(0, 4000))}`, '_blank', 'noopener')
  return (
    <Sheet
      title={t('textAndTranslate')}
      onClose={onClose}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => open(window.getSelection()?.toString().trim() || text)} className="btn btn-filled">
            <IconTranslate className="size-[18px]" /> {t('translate')}
          </button>
          <button onClick={() => open(text)} className="btn btn-gray">
            {t('translateAll')}
          </button>
        </div>
      }
    >
      <p className="t-foot mb-2 text-secondary">{t('translateHint')}</p>
      <div dir="ltr" lang="tr" className="select-text whitespace-pre-wrap rounded-[12px] bg-surface2 p-4 text-start text-[16px] leading-relaxed">
        {text || '—'}
      </div>
      <p className="t-cap mt-2 text-secondary">{t('textWarning')}</p>
      {REPORT_URL && (
        <a
          className="btn btn-plain mt-2 !px-0 lg:hidden"
          target="_blank"
          rel="noreferrer"
          href={`${REPORT_URL}?title=${encodeURIComponent(`[${item.exam.id}] ${item.section.code} ${item.q.n}`)}`}
        >
          <IconReport /> {t('report')}
        </a>
      )}
    </Sheet>
  )
}

function Zoom({ src, onClose }: { src: string; onClose: () => void }) {
  const [big, setBig] = useState(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="anim-fade fixed inset-0 z-50 overflow-auto bg-black/90" onClick={onClose} role="dialog" aria-modal="true">
      <button className="btn btn-icon fixed end-3 top-3 z-10 bg-white/15 text-white safe-top" onClick={onClose} aria-label="Close">
        <IconX />
      </button>
      <div className="flex min-h-full items-center justify-center p-3" style={{ touchAction: 'pinch-zoom pan-x pan-y' }}>
        <div
          className="paper anim-pop transition-[width] duration-300 ease-[var(--ease-ios)]"
          style={{ width: big ? 'min(200%, 1800px)' : 'min(100%, 900px)', maxWidth: big ? 'none' : '100%' }}
          onClick={(e) => {
            e.stopPropagation()
            setBig((b) => !b)
          }}
        >
          <img src={src} alt="" className={big ? 'cursor-zoom-out' : 'cursor-zoom-in'} />
        </div>
      </div>
    </div>
  )
}
