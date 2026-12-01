import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconCalc, IconCheckCircle, IconChevron, IconPin } from '../components/Icons'
import { Badge, Group, PageHeader, Segmented } from '../components/ui'
import { examTitle, useIndex } from '../data'
import { sectionName, useT } from '../i18n'
import { useStore } from '../store'
import { TypeTile } from './Home'

export default function Tests() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const { pins, togglePin, attempts } = useStore()
  const index = useIndex()
  const [filter, setFilter] = useState<'ALL' | 'TYT' | 'AYT'>('ALL')

  const all = index.data ?? []
  const exams = all.filter((e) => filter === 'ALL' || e.type === filter)
  const years = [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a)
  const done = (id: string) => Object.values(attempts).filter((a) => a.examId === id && a.status === 'done')
  const solvedCount = exams.filter((e) => done(e.id).length > 0).length

  return (
    <>
      <PageHeader title={t('tests')} subtitle={t('pastExams')} />

      <div className="mb-5">
        <Segmented
          label={t('tests')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: t('all') },
            { value: 'TYT', label: 'TYT' },
            { value: 'AYT', label: 'AYT' },
          ]}
        />
      </div>

      {index.loading && <p className="t-sub text-secondary">{t('loading')}</p>}
      {index.error != null && <p className="t-sub text-red-text">{t('loadError')}</p>}

      {exams.length > 0 && (
        <div className="group mb-7 p-4">
          <div className="flex items-baseline justify-between">
            <span className="t-headline tabular">
              {solvedCount} / {exams.length}
            </span>
            <span className="t-foot text-secondary">{t('examsSolved')}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-fill">
            <div
              className="h-full rounded-full bg-green transition-[width] duration-700 ease-[var(--ease-ios)]"
              style={{ width: `${(solvedCount / exams.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div key={filter} className="stagger grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        {years.map((y) => (
          <Group key={y} header={String(y)}>
            {exams
              .filter((e) => e.year === y)
              .map((e) => {
                const d = done(e.id)
                const best = d.length ? Math.max(...d.map((a) => a.totalNet ?? 0)) : null
                const pinned = pins.includes(e.id)
                return (
                  <div key={e.id} className="row !p-0">
                    <Link to={`/exam/${e.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 ps-4">
                      <TypeTile type={e.type} />
                      <span className="min-w-0 flex-1">
                        <span className="t-headline flex items-center gap-1.5">
                          {examTitle(e)}
                          {best != null && <IconCheckCircle className="size-4 text-green" />}
                        </span>
                        <span className="t-foot block truncate text-secondary">
                          {e.questionCount} {t('questions')} · {e.sections.map((s) => sectionName(s.code, s.title, lang)).join(' · ')}
                        </span>
                        {best != null && (
                          <span className="mt-1 inline-block">
                            <Badge tone="green">
                              {t('bestNet')}: {best}
                            </Badge>
                          </span>
                        )}
                      </span>
                      <IconChevron className="size-4 shrink-0 text-tertiary rtl:rotate-180" />
                    </Link>
                    <button
                      onClick={() => togglePin(e.id)}
                      aria-label={pinned ? t('unpin') : t('pin')}
                      aria-pressed={pinned}
                      className={`grid min-h-11 w-12 place-items-center self-stretch transition-colors ${pinned ? 'text-orange' : 'text-tertiary hover:text-secondary'}`}
                    >
                      <IconPin filled={pinned} />
                    </button>
                  </div>
                )
              })}
          </Group>
        ))}
      </div>

      <Group>
        <Link to="/calc" className="row row-inset">
          <span className="grid size-8 place-items-center rounded-[8px] bg-orange text-white">
            <IconCalc className="size-[18px]" />
          </span>
          <span className="flex-1">
            {t('netCalc')}
            <span className="t-foot block text-secondary">{t('netCalcDesc')}</span>
          </span>
          <IconChevron className="size-4 text-tertiary rtl:rotate-180" />
        </Link>
      </Group>

      <p className="t-foot px-4 text-center text-secondary">{t('copyright')}</p>
    </>
  )
}
