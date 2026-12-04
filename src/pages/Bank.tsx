import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconChevron, IconPlay } from '../components/Icons'
import { Group, PageHeader, Segmented } from '../components/ui'
import { bankQuestions, solvedKeys, topicsOf } from '../bank'
import { useAllExams } from '../data'
import { sectionName, topicName, useT } from '../i18n'
import { useStore } from '../store'

/** Soru Bankası: every past ÖSYM question, grouped by subject. */
export default function Bank() {
  const t = useT()
  const lang = useStore((s) => s.settings.lang)
  const attempts = useStore((s) => s.attempts)
  const exams = useAllExams()
  const [type, setType] = useState<'TYT' | 'AYT'>('TYT')

  const all = useMemo(() => bankQuestions(exams.data ?? []), [exams.data])
  const solved = useMemo(() => solvedKeys(all, attempts), [all, attempts])
  const sections = useMemo(() => topicsOf(all, type), [all, type])
  const total = all.filter((b) => b.exam.type === type).length

  return (
    <>
      <PageHeader title={t('bank')} subtitle={t('bankDesc')} />

      <Link to={`/build?type=${type}`} className="group anim-pop mb-7 flex items-center gap-4 p-4 transition-transform active:scale-[0.99]">
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-gradient-to-br from-[#0a84ff] to-[#5e5ce6] text-white">
          <IconPlay className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-headline block">{t('buildTest')}</span>
          <span className="t-foot block text-secondary">{t('buildTestDesc')}</span>
        </span>
        <IconChevron className="size-4 shrink-0 text-tertiary rtl:rotate-180" />
      </Link>

      <div className="mb-5 flex items-center gap-3">
        <div className="w-48">
          <Segmented
            label={t('bank')}
            value={type}
            onChange={setType}
            options={[
              { value: 'TYT', label: 'TYT' },
              { value: 'AYT', label: 'AYT' },
            ]}
          />
        </div>
        {total > 0 && (
          <span className="t-foot tabular ms-auto text-secondary">
            {total.toLocaleString()} {t('questions')}
          </span>
        )}
      </div>

      {exams.loading && <p className="t-sub text-secondary">{t('loading')}</p>}
      {exams.error != null && <p className="t-sub text-red-text">{t('loadError')}</p>}

      <div key={type} className="stagger grid grid-cols-1 gap-x-6 lg:grid-cols-2">
        {sections.map((sec) => (
          <Group key={sec.code} header={sectionName(sec.code, sec.title, lang)}>
            {sec.topics.map((tp) => {
              const n = tp.questions.length
              const done = tp.questions.filter((b) => solved.has(b.k)).length
              const pct = Math.round((done / n) * 100)
              const yrs = [...tp.years].sort()
              return (
                <Link key={tp.topic} to={`/build?type=${type}&t=${encodeURIComponent(tp.topic)}`} className="row">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="t-headline truncate">{topicName(tp.topic, lang)}</span>
                      <span className="t-foot tabular shrink-0 text-secondary">
                        {done}/{n}
                      </span>
                    </span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-fill">
                      <span
                        className="block h-full rounded-full bg-green transition-[width] duration-700 ease-[var(--ease-ios)]"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                    <span className="t-cap mt-1 block text-secondary">
                      {n} {t('questions')} · {yrs[0]}–{yrs[yrs.length - 1]}
                    </span>
                  </span>
                  <IconChevron className="size-4 shrink-0 text-tertiary rtl:rotate-180" />
                </Link>
              )
            })}
          </Group>
        ))}
      </div>

      <p className="t-foot px-4 text-center text-secondary">{t('copyright')}</p>
    </>
  )
}
