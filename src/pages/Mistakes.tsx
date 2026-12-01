import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { IconMistakes } from '../components/Icons'
import { PageHeader, Segmented } from '../components/ui'
import { examTitle, imgUrl } from '../data'
import { sectionName, subjectName, useT } from '../i18n'
import { resolveItems, type ResolvedItem } from '../scoring'
import { useStore } from '../store'

export default function Mistakes() {
  const t = useT()
  const nav = useNavigate()
  const lang = useStore((s) => s.settings.lang)
  const { wrongs, bookmarks, removeWrong, toggleBookmark, startAttempt } = useStore()
  const [tab, setTab] = useState<'wrong' | 'saved'>('wrong')
  const [items, setItems] = useState<ResolvedItem[] | null>(null)
  const [open, setOpen] = useState<string | null>(null)

  const source = tab === 'wrong' ? wrongs : bookmarks
  const keys = Object.keys(source).sort((a, b) => source[b] - source[a])
  const keySig = keys.join(',')

  useEffect(() => {
    let alive = true
    resolveItems(keys).then((r) => alive && setItems(r), () => alive && setItems([]))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySig])

  const solve = () => {
    const id = startAttempt({ examId: null, label: tab === 'wrong' ? t('mistakes') : t('saved'), mode: 'practice', items: keys, limitSec: 0 })
    nav(`/play/${id}`)
  }

  return (
    <>
      <PageHeader title={t('mistakes')} subtitle={t('mistakesSub')} />
      <div className="mb-5">
        <Segmented
          value={tab}
          onChange={(v) => {
            setTab(v)
            setOpen(null)
          }}
          options={[
            { value: 'wrong', label: `${t('wrongOnes')} (${Object.keys(wrongs).length})` },
            { value: 'saved', label: `${t('saved')} (${Object.keys(bookmarks).length})` },
          ]}
        />
      </div>

      {keys.length === 0 ? (
        <div className="anim-pop flex flex-col items-center px-6 py-16 text-center">
          <span className="mb-4 grid size-16 place-items-center rounded-full bg-fill text-secondary">
            <IconMistakes className="size-8" />
          </span>
          <p className="t-headline mb-1">{t('noMistakes')}</p>
          <Link to="/tests" className="btn btn-tinted mt-4">
            {t('browseTests')}
          </Link>
        </div>
      ) : (
        <>
          <button onClick={solve} className="btn btn-filled mb-6 w-full lg:w-auto">
            {t('solveAgain')} ({keys.length})
          </button>
          {!items && <p className="t-sub text-secondary">{t('loading')}</p>}
          <div key={tab} className="group anim-fade">
            {items?.map((it) => {
              const isOpen = open === it.k
              return (
                <div key={it.k} className="row !block !p-0">
                  <div className="flex items-center gap-2 px-4 py-2.5">
                    <button className="min-w-0 flex-1 text-start" onClick={() => setOpen(isOpen ? null : it.k)} aria-expanded={isOpen}>
                      <span className="block truncate">
                        {examTitle(it.exam)} · {sectionName(it.section.code, it.section.title, lang)} · {t('question')} {it.q.n}
                      </span>
                      {it.q.subject && <span className="t-foot text-secondary">{subjectName(it.q.subject, lang)}</span>}
                    </button>
                    <button
                      onClick={() => (tab === 'wrong' ? removeWrong(it.k) : toggleBookmark(it.k))}
                      className="btn btn-plain t-sub !text-red-text"
                    >
                      {t('remove')}
                    </button>
                  </div>
                  {isOpen && (
                    <div className="anim-fade space-y-2 px-4 pb-4">
                      {it.group && (
                        <div className="paper">
                          <img src={imgUrl(it.exam.id, it.group.img)} alt="" />
                        </div>
                      )}
                      <div className="paper">
                        <img src={imgUrl(it.exam.id, it.q.img)} alt="" />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
