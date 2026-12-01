import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconChevron, IconPin } from '../components/Icons'
import { examTitle, useIndex } from '../data'
import { sectionName, useT } from '../i18n'
import { useStore } from '../store'

export default function Tests() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const { pins, togglePin, attempts } = useStore()
  const index = useIndex()
  const [filter, setFilter] = useState<'ALL' | 'TYT' | 'AYT'>('ALL')

  const exams = (index.data ?? []).filter((e) => filter === 'ALL' || e.type === filter)
  const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('pastExams')}</h1>

      <div className="flex gap-2">
        {(['ALL', 'TYT', 'AYT'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              filter === f ? 'bg-primary text-white' : 'bg-card2 text-muted'
            }`}
          >
            {f === 'ALL' ? t('all') : f}
          </button>
        ))}
      </div>

      {index.loading && <p className="text-muted">{t('loading')}</p>}
      {index.error != null && <p className="text-bad">{t('loadError')}</p>}

      {years.map((y) => (
        <section key={y} className="space-y-2">
          <h2 className="text-sm font-semibold text-muted">{y}</h2>
          {exams
            .filter((e) => e.year === y)
            .map((e) => {
              const done = Object.values(attempts).filter((a) => a.examId === e.id && a.status === 'done')
              const best = done.length ? Math.max(...done.map((a) => a.totalNet ?? 0)) : null
              return (
                <div key={e.id} className="card flex items-stretch overflow-hidden">
                  <Link to={`/exam/${e.id}`} className="flex flex-1 items-center gap-3 p-4 active:opacity-80">
                    <div className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-sm font-extrabold text-primary">
                      {e.type}
                    </div>
                    <div className="flex-1">
                      <div className="font-bold">{examTitle(e)}</div>
                      <div className="text-xs text-muted">
                        {e.questionCount} {t('questions')} · {e.sections.map((s) => sectionName(s.code, s.title, lang)).join(' · ')}
                      </div>
                      {best != null && (
                        <div className="mt-1 chip bg-ok/15 text-ok">
                          {t('net')}: {best}
                        </div>
                      )}
                    </div>
                    <IconChevron className="size-5 text-muted rtl:rotate-180" />
                  </Link>
                  <button
                    onClick={() => togglePin(e.id)}
                    aria-label={pins.includes(e.id) ? t('unpin') : t('pin')}
                    className={`border-s border-line px-4 ${pins.includes(e.id) ? 'text-accent' : 'text-muted'}`}
                  >
                    <IconPin filled={pins.includes(e.id)} />
                  </button>
                </div>
              )
            })}
        </section>
      ))}

      <p className="pt-2 text-center text-xs text-muted">{t('copyright')}</p>
    </div>
  )
}
