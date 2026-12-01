import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
    setItems(null)
    resolveItems(keys).then((r) => alive && setItems(r), () => alive && setItems([]))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keySig])

  const solve = () => {
    const id = startAttempt({
      examId: null,
      label: tab === 'wrong' ? t('mistakes') : t('saved'),
      mode: 'practice',
      items: keys,
      limitSec: 0,
    })
    nav(`/play/${id}`)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('mistakes')}</h1>
      <p className="text-sm text-muted">{t('mistakesSub')}</p>

      <div className="flex gap-1 rounded-full bg-card2 p-1 text-sm font-semibold">
        {(['wrong', 'saved'] as const).map((x) => (
          <button
            key={x}
            onClick={() => setTab(x)}
            className={`flex-1 rounded-full py-2 ${tab === x ? 'bg-card shadow' : 'text-muted'}`}
          >
            {x === 'wrong' ? t('wrongOnes') : t('saved')} ({Object.keys(x === 'wrong' ? wrongs : bookmarks).length})
          </button>
        ))}
      </div>

      {keys.length === 0 ? (
        <div className="card p-6 text-center text-muted">
          <p>{t('noMistakes')}</p>
          <Link to="/tests" className="btn btn-primary mt-4">
            {t('browseTests')}
          </Link>
        </div>
      ) : (
        <>
          <button onClick={solve} className="btn btn-accent w-full">
            {t('solveAgain')} ({keys.length})
          </button>
          {!items && <p className="text-muted">{t('loading')}</p>}
          <div className="space-y-2">
            {items?.map((it) => (
              <div key={it.k} className="card overflow-hidden">
                <div className="flex items-center gap-3 p-3">
                  <button className="flex-1 text-start text-sm" onClick={() => setOpen(open === it.k ? null : it.k)}>
                    <div className="font-semibold">
                      {examTitle(it.exam)} · {sectionName(it.section.code, it.section.title, lang)} · {t('question')} {it.q.n}
                    </div>
                    {it.q.subject && <div className="text-xs text-muted">{subjectName(it.q.subject, lang)}</div>}
                  </button>
                  <button
                    onClick={() => (tab === 'wrong' ? removeWrong(it.k) : toggleBookmark(it.k))}
                    className="text-xs text-muted underline"
                  >
                    {t('remove')}
                  </button>
                </div>
                {open === it.k && (
                  <div className="space-y-2 px-3 pb-3">
                    {it.group && <img src={imgUrl(it.exam.id, it.group.img)} className="paper w-full" alt="" />}
                    <img src={imgUrl(it.exam.id, it.q.img)} className="paper w-full" alt="" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
