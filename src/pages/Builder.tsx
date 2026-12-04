import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Group, PageHeader, Segmented } from '../components/ui'
import { bankQuestions, shuffle, solvedKeys, topicsOf } from '../bank'
import { useAllExams } from '../data'
import { sectionName, topicName, useT } from '../i18n'
import { useStore, type Mode } from '../store'

type Count = '10' | '20' | '40' | 'all'
type Order = 'random' | 'year'

/** Build your own test from the question bank: subjects × years × count. */
export default function Builder() {
  const t = useT()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const lang = useStore((s) => s.settings.lang)
  const attempts = useStore((s) => s.attempts)
  const startAttempt = useStore((s) => s.startAttempt)
  const exams = useAllExams()

  const [type, setType] = useState<'TYT' | 'AYT'>(params.get('type') === 'AYT' ? 'AYT' : 'TYT')
  const [topics, setTopics] = useState<Set<string>>(() => new Set(params.get('t') ? [params.get('t')!] : []))
  const [years, setYears] = useState<Set<number> | null>(null) // null = every year
  const [count, setCount] = useState<Count>('20')
  const [order, setOrder] = useState<Order>('random')
  const [unsolved, setUnsolved] = useState(false)
  const [mode, setMode] = useState<Mode>('practice')

  const all = useMemo(() => bankQuestions(exams.data ?? []), [exams.data])
  const solved = useMemo(() => solvedKeys(all, attempts), [all, attempts])
  const sections = useMemo(() => topicsOf(all, type), [all, type])
  const allYears = useMemo(
    () => [...new Set(all.filter((b) => b.exam.type === type).map((b) => b.exam.year))].sort((a, b) => b - a),
    [all, type],
  )

  const pool = all.filter(
    (b) =>
      b.exam.type === type &&
      b.q.answer != null &&
      topics.has(b.topic) &&
      (!years || years.has(b.exam.year)) &&
      (!unsolved || !solved.has(b.k)),
  )
  const n = count === 'all' ? pool.length : Math.min(Number(count), pool.length)

  const switchType = (v: 'TYT' | 'AYT') => {
    setType(v)
    setTopics(new Set())
    setYears(null)
  }
  const toggleTopic = (tp: string) =>
    setTopics((s) => {
      const x = new Set(s)
      if (x.has(tp)) x.delete(tp)
      else x.add(tp)
      return x
    })
  const toggleYear = (y: number) =>
    setYears((s) => {
      const x = new Set(s ?? allYears)
      if (x.has(y)) x.delete(y)
      else x.add(y)
      return x.size === allYears.length ? null : x
    })

  const start = () => {
    const picked =
      order === 'random'
        ? shuffle(pool).slice(0, n)
        : [...pool]
            .sort((a, b) => b.exam.year - a.exam.year || a.section.code.localeCompare(b.section.code) || a.q.n - b.q.n)
            .slice(0, n)
    const names = [...topics].map((tp) => topicName(tp, lang))
    const label = names.length === 1 ? `${type} ${names[0]}` : `${t('customTest')} · ${type}`
    // ÖSYM pace: about 1.35 min per question in TYT and 1.125 in AYT
    const perQ = type === 'TYT' ? 81 : 68
    const id = startAttempt({
      examId: null,
      label: `${label} · ${n}`,
      mode,
      items: picked.map((b) => b.k),
      limitSec: mode === 'exam' ? n * perQ : 0,
    })
    nav(`/play/${id}`)
  }

  return (
    <>
      <PageHeader back title={t('buildTest')} subtitle={t('buildTestDesc')} />

      <div className="mb-5 w-48">
        <Segmented
          value={type}
          onChange={switchType}
          options={[
            { value: 'TYT', label: 'TYT' },
            { value: 'AYT', label: 'AYT' },
          ]}
        />
      </div>

      {exams.loading && <p className="t-sub text-secondary">{t('loading')}</p>}
      {exams.error != null && <p className="t-sub text-red-text">{t('loadError')}</p>}

      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <div className="mb-1.5 flex items-end justify-between px-4">
            <h2 className="t-section !mb-0 !px-0">{t('subjects')}</h2>
            <button
              className="t-foot text-tint"
              onClick={() =>
                setTopics(topics.size ? new Set() : new Set(sections.flatMap((s) => s.topics.map((x) => x.topic))))
              }
            >
              {topics.size ? t('clearAll') : t('selectAll')}
            </button>
          </div>
          <div className="group mb-7 space-y-4 p-4">
            {sections.map((sec) => (
              <div key={sec.code}>
                <div className="t-foot mb-2 text-secondary">{sectionName(sec.code, sec.title, lang)}</div>
                <div className="flex flex-wrap gap-2">
                  {sec.topics.map((tp) => (
                    <Chip key={tp.topic} on={topics.has(tp.topic)} onClick={() => toggleTopic(tp.topic)}>
                      {topicName(tp.topic, lang)}
                      <span className="tabular opacity-70">{tp.questions.length}</span>
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Group header={t('years')}>
            <div className="flex flex-wrap gap-2 p-4">
              <Chip on={!years} onClick={() => setYears(null)}>
                {t('all')}
              </Chip>
              {allYears.map((y) => (
                <Chip key={y} on={!years || years.has(y)} onClick={() => toggleYear(y)}>
                  <span className="tabular">{y}</span>
                </Chip>
              ))}
            </div>
          </Group>
        </div>

        <div className="lg:sticky lg:top-10 lg:self-start">
          <Group>
            <div className="row !block space-y-2">
              <div className="t-foot text-secondary">{t('questionCount')}</div>
              <Segmented
                value={count}
                onChange={setCount}
                options={[
                  { value: '10', label: '10' },
                  { value: '20', label: '20' },
                  { value: '40', label: '40' },
                  { value: 'all', label: t('all') },
                ]}
              />
            </div>
            <div className="row !block space-y-2">
              <div className="t-foot text-secondary">{t('order')}</div>
              <Segmented
                value={order}
                onChange={setOrder}
                options={[
                  { value: 'random', label: t('random') },
                  { value: 'year', label: t('byYear') },
                ]}
              />
            </div>
            <div className="row !block space-y-2">
              <div className="t-foot text-secondary">{t('mode')}</div>
              <Segmented
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'practice', label: t('practiceMode') },
                  { value: 'exam', label: t('examMode') },
                ]}
              />
            </div>
            <div className="row">
              <span className="flex-1">{t('onlyUnsolved')}</span>
              <Switch on={unsolved} onChange={setUnsolved} label={t('onlyUnsolved')} />
            </div>
          </Group>

          <div className="mb-7">
            <p className="t-foot mb-2 px-4 text-center text-secondary" aria-live="polite">
              {topics.size === 0 ? (
                t('pickSubject')
              ) : (
                <>
                  <b className="tabular text-label">{pool.length}</b> {t('available')}
                </>
              )}
            </p>
            <button onClick={start} disabled={n === 0} className="btn btn-filled w-full">
              {t('start')}
              {n > 0 && <span className="tabular opacity-80">· {n}</span>}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-[15px] font-medium transition-colors duration-150 active:scale-[0.97] ${
        on ? 'bg-tint text-white' : 'bg-fill text-label'
      }`}
    >
      {children}
    </button>
  )
}

/** iOS-style switch (HIG › Toggles). */
function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-green' : 'bg-fill'}`}
    >
      <span
        className={`absolute top-[2px] size-[27px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-[inset-inline-start] duration-200 ease-[var(--ease-ios)] ${
          on ? 'start-[22px]' : 'start-[2px]'
        }`}
      />
    </button>
  )
}
