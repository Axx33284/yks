import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { IconCheck, IconChevron, IconClock, IconDownload, IconPin } from '../components/Icons'
import { Group, PageHeader, Segmented } from '../components/ui'
import { cacheExamOffline, examTitle, useExam } from '../data'
import { sectionName, useT } from '../i18n'
import { examItems } from '../scoring'
import { useStore, type Mode } from '../store'
import { TypeTile } from './Home'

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

  if (loading) return <PageHeader back title={t('loading')} />
  if (error || !exam) return <PageHeader back title={t('loadError')} />

  const total = exam.sections.reduce((s, x) => s + x.questions.length, 0)
  const codes = choice === 'ALL' ? exam.sections.map((s) => s.code) : [choice]
  const count = exam.sections.filter((s) => codes.includes(s.code)).reduce((s, x) => s + x.questions.length, 0)
  const minutes = Math.round((exam.durationMin * count) / total)
  const pinned = pins.includes(exam.id)
  const history = Object.values(attempts)
    .filter((a) => a.examId === exam.id)
    .sort((a, b) => b.startedAt - a.startedAt)

  const start = () => {
    const label =
      choice === 'ALL'
        ? examTitle(exam)
        : `${examTitle(exam)} · ${sectionName(choice, exam.sections.find((s) => s.code === choice)!.title, lang)}`
    const aid = startAttempt({ examId: exam.id, label, mode, items: examItems(exam, codes), limitSec: mode === 'exam' ? minutes * 60 : 0 })
    nav(`/play/${aid}`)
  }

  const download = async () => {
    setDl(0)
    await cacheExamOffline(exam, (d, n) => setDl(Math.round((d / n) * 100)))
    setOffline(exam.id)
    setDl(null)
  }

  return (
    <>
      <PageHeader
        back
        title={examTitle(exam)}
        subtitle={`${exam.source} · ${total} ${t('questions')} · ${exam.durationMin} ${t('minutes')}`}
        trailing={
          <button
            onClick={() => togglePin(exam.id)}
            aria-pressed={pinned}
            aria-label={pinned ? t('unpin') : t('pin')}
            className={`btn btn-gray btn-icon ${pinned ? '!text-orange' : ''}`}
          >
            <IconPin filled={pinned} />
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <Group header={t('sections')}>
            <Choice selected={choice === 'ALL'} onClick={() => setChoice('ALL')}>
              <TypeTile type={exam.type} size="size-8" />
              <span className="flex-1">
                {t('fullExam')}
                <span className="t-foot block text-secondary">
                  {total} {t('questions')}
                </span>
              </span>
            </Choice>
            {exam.sections.map((s) => (
              <Choice key={s.code} selected={choice === s.code} onClick={() => setChoice(s.code)}>
                <span className="size-8" />
                <span className="flex-1">
                  {sectionName(s.code, s.title, lang)}
                  <span className="t-foot block text-secondary">
                    {s.questions.length} {t('questions')}
                  </span>
                </span>
              </Choice>
            ))}
          </Group>
        </div>

        <div className="lg:sticky lg:top-10 lg:self-start">
          <Group header={t('mode')} footer={mode === 'exam' ? t('examModeDesc') : t('practiceModeDesc')}>
            <div className="p-3">
              <Segmented
                label={t('mode')}
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'exam', label: t('examMode') },
                  { value: 'practice', label: t('practiceMode') },
                ]}
              />
            </div>
          </Group>

          <button onClick={start} className="btn btn-filled mb-3 w-full !min-h-[52px] text-[17px]">
            {t('start')}
            {mode === 'exam' && (
              <span className="flex items-center gap-1 text-[15px] font-normal opacity-85">
                · <IconClock className="size-4" /> {minutes} {t('min')}
              </span>
            )}
          </button>
          <button onClick={download} disabled={dl !== null || offline[exam.id]} className="btn btn-tinted mb-7 w-full">
            <IconDownload className="size-[18px]" />
            {offline[exam.id] ? t('savedOffline') : dl !== null ? `${dl}%` : t('saveOffline')}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <Group header={t('attempts')}>
          {history.map((a) => (
            <div key={a.id} className="row">
              <Link to={a.status === 'done' ? `/result/${a.id}` : `/play/${a.id}`} className="min-w-0 flex-1">
                <span className="block truncate">{a.label}</span>
                <span className="t-foot text-secondary">
                  {new Date(a.startedAt).toLocaleDateString()} ·{' '}
                  {a.status === 'done' ? `${t('net')} ${a.totalNet}` : t('inProgress')}
                </span>
              </Link>
              <button onClick={() => deleteAttempt(a.id)} className="btn btn-plain !text-red-text t-sub">
                {t('delete')}
              </button>
              <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
            </div>
          ))}
        </Group>
      )}

      <p className="t-foot px-4 text-center text-secondary">{t('copyright')}</p>
    </>
  )
}

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} role="radio" aria-checked={selected} className="row">
      {children}
      <IconCheck className={`size-5 text-tint transition-opacity duration-200 ${selected ? 'opacity-100' : 'opacity-0'}`} />
    </button>
  )
}
