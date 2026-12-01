import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconClock, IconDownload, IconPin } from '../components/Icons'
import { cacheExamOffline, examTitle, useExam } from '../data'
import { sectionName, useT } from '../i18n'
import { examItems } from '../scoring'
import { useStore, type Mode } from '../store'

export default function ExamDetail() {
  const { id } = useParams()
  const t = useT()
  const nav = useNavigate()
  const lang = useStore((s) => s.settings.lang)
  const { pins, togglePin, startAttempt, attempts, offline, setOffline, deleteAttempt } = useStore()
  const { data: exam, loading, error } = useExam(id)
  const [choice, setChoice] = useState<string>('ALL')
  const [mode, setMode] = useState<Mode>('exam')
  const [dl, setDl] = useState<number | null>(null)

  if (loading) return <p className="text-muted">{t('loading')}</p>
  if (error || !exam) return <p className="text-bad">{t('loadError')}</p>

  const total = exam.sections.reduce((s, x) => s + x.questions.length, 0)
  const codes = choice === 'ALL' ? exam.sections.map((s) => s.code) : [choice]
  const count = exam.sections.filter((s) => codes.includes(s.code)).reduce((s, x) => s + x.questions.length, 0)
  const minutes = Math.round((exam.durationMin * count) / total)
  const history = Object.values(attempts)
    .filter((a) => a.examId === exam.id)
    .sort((a, b) => b.startedAt - a.startedAt)

  const start = () => {
    const label =
      choice === 'ALL'
        ? examTitle(exam)
        : `${examTitle(exam)} · ${sectionName(choice, exam.sections.find((s) => s.code === choice)!.title, lang)}`
    const aid = startAttempt({
      examId: exam.id,
      label,
      mode,
      items: examItems(exam, codes),
      limitSec: mode === 'exam' ? minutes * 60 : 0,
    })
    nav(`/play/${aid}`)
  }

  const download = async () => {
    setDl(0)
    await cacheExamOffline(exam, (d, n) => setDl(Math.round((d / n) * 100)))
    setOffline(exam.id)
    setDl(null)
  }

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <div className="chip mb-2">{exam.source}</div>
          <h1 className="text-3xl font-extrabold">{examTitle(exam)}</h1>
          <p className="text-sm text-muted">
            {total} {t('questions')} · {exam.durationMin} {t('minutes')}
          </p>
        </div>
        <button
          onClick={() => togglePin(exam.id)}
          className={`btn btn-ghost px-3 ${pins.includes(exam.id) ? 'text-accent' : ''}`}
          aria-label={t('pin')}
        >
          <IconPin filled={pins.includes(exam.id)} />
        </button>
      </header>

      {/* What to solve */}
      <section className="space-y-2">
        <Option selected={choice === 'ALL'} onClick={() => setChoice('ALL')}>
          <div className="font-semibold">{t('fullExam')}</div>
          <div className="text-xs text-muted">
            {total} {t('questions')}
          </div>
        </Option>
        <p className="px-1 pt-1 text-xs text-muted">{t('chooseSection')}</p>
        <div className="grid grid-cols-2 gap-2">
          {exam.sections.map((s) => (
            <Option key={s.code} selected={choice === s.code} onClick={() => setChoice(s.code)}>
              <div className="font-semibold">{sectionName(s.code, s.title, lang)}</div>
              <div className="text-xs text-muted">
                {s.questions.length} {t('questions')}
              </div>
            </Option>
          ))}
        </div>
      </section>

      {/* Mode */}
      <section className="space-y-2">
        <h2 className="px-1 text-sm font-semibold text-muted">{t('mode')}</h2>
        <div className="grid grid-cols-2 gap-2">
          <Option selected={mode === 'exam'} onClick={() => setMode('exam')}>
            <div className="font-semibold">{t('examMode')}</div>
            <div className="text-xs text-muted">{t('examModeDesc')}</div>
          </Option>
          <Option selected={mode === 'practice'} onClick={() => setMode('practice')}>
            <div className="font-semibold">{t('practiceMode')}</div>
            <div className="text-xs text-muted">{t('practiceModeDesc')}</div>
          </Option>
        </div>
      </section>

      <button onClick={start} className="btn btn-primary w-full py-4 text-lg">
        {t('start')}
        {mode === 'exam' && (
          <span className="flex items-center gap-1 text-sm font-medium opacity-80">
            <IconClock className="size-4" /> {minutes} {t('minutes')}
          </span>
        )}
      </button>

      <button onClick={download} disabled={dl !== null || offline[exam.id]} className="btn btn-ghost w-full text-sm">
        <IconDownload className="size-4" />
        {offline[exam.id] ? t('savedOffline') : dl !== null ? `${dl}%` : t('saveOffline')}
      </button>

      {history.length > 0 && (
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted">{t('attempts')}</h2>
          {history.map((a) => (
            <div key={a.id} className="card flex items-center gap-3 p-3">
              <Link to={a.status === 'done' ? `/result/${a.id}` : `/play/${a.id}`} className="flex-1">
                <div className="text-sm font-semibold">{a.label}</div>
                <div className="text-xs text-muted">
                  {new Date(a.startedAt).toLocaleDateString()} ·{' '}
                  {a.status === 'done' ? `${t('net')}: ${a.totalNet}` : t('inProgress')}
                </div>
              </Link>
              <button onClick={() => deleteAttempt(a.id)} className="text-xs text-muted underline">
                {t('delete')}
              </button>
            </div>
          ))}
        </section>
      )}

      <p className="text-center text-xs text-muted">{t('copyright')}</p>
    </div>
  )
}

function Option({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`card w-full p-4 text-start transition ${selected ? 'border-primary ring-2 ring-primary/40' : ''}`}
    >
      {children}
    </button>
  )
}
