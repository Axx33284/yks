import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Letter } from './data'
import type { Lang } from './i18n'

export type Mode = 'exam' | 'practice'

export interface GradedItem {
  k: string // qKey
  sec: string
  subject?: string
  r: 'c' | 'w' | 'b' // correct / wrong / blank
  counted: boolean // false for the Sosyal alternative block that is not scored
}

export interface SectionScore {
  code: string
  title: string
  correct: number
  wrong: number
  blank: number
  net: number
}

export interface Attempt {
  id: string
  examId: string | null // null => mixed (mistakes review)
  label: string
  mode: Mode
  items: string[] // qKeys in order
  answers: Record<string, Letter>
  current: number
  startedAt: number
  finishedAt?: number
  limitSec: number // 0 = no limit
  elapsedSec: number
  status: 'active' | 'done'
  graded?: GradedItem[]
  scores?: SectionScore[]
  totalNet?: number
  flags?: Record<string, true> // "come back later"
  times?: Record<string, number> // seconds spent per qKey
}

export interface Settings {
  lang: Lang
  theme: 'dark' | 'light' | 'system'
  examDate: string
  dailyGoal: number
}

export interface DayStat {
  c: number // correct
  w: number // wrong
  sec: number // seconds studied
}

interface State {
  settings: Settings
  attempts: Record<string, Attempt>
  pins: string[]
  bookmarks: Record<string, number>
  wrongs: Record<string, number>
  activity: Record<string, number> // yyyy-mm-dd -> questions answered
  offline: Record<string, boolean>
  days: Record<string, DayStat>

  setSettings: (p: Partial<Settings>) => void
  togglePin: (examId: string) => void
  toggleBookmark: (k: string) => void
  removeWrong: (k: string) => void
  startAttempt: (a: Omit<Attempt, 'id' | 'answers' | 'current' | 'startedAt' | 'elapsedSec' | 'status'>) => string
  answer: (attemptId: string, k: string, letter: Letter | null) => void
  setCurrent: (attemptId: string, i: number) => void
  tick: (attemptId: string, sec: number, k?: string) => void
  toggleFlag: (attemptId: string, k: string) => void
  finishAttempt: (attemptId: string, graded: GradedItem[], scores: SectionScore[], totalNet: number) => void
  deleteAttempt: (attemptId: string) => void
  markPracticeResult: (k: string, ok: boolean) => void
  setOffline: (examId: string) => void
  importState: (s: Partial<State>) => void
  resetAll: () => void
}

/** Local calendar day as yyyy-mm-dd (not UTC, so midnight in Türkiye starts a new day). */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => dayKey(new Date())

type Data = Pick<State, 'settings' | 'attempts' | 'pins' | 'bookmarks' | 'wrongs' | 'activity' | 'offline' | 'days'>

const initial: Data = {
  settings: {
    lang: 'ar', // Arabic first; students can switch in Settings
    theme: 'system', // follow the device (HIG › Dark Mode)
    // ÖSYM announces the official date each year; mid/late June is typical.
    examDate: '2027-06-19',
    dailyGoal: 40,
  },
  attempts: {},
  pins: [],
  bookmarks: {},
  wrongs: {},
  activity: {},
  offline: {},
  days: {},
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      togglePin: (id) => set((s) => ({ pins: s.pins.includes(id) ? s.pins.filter((x) => x !== id) : [id, ...s.pins] })),
      toggleBookmark: (k) =>
        set((s) => {
          const b = { ...s.bookmarks }
          if (b[k]) delete b[k]
          else b[k] = Date.now()
          return { bookmarks: b }
        }),
      removeWrong: (k) =>
        set((s) => {
          const w = { ...s.wrongs }
          delete w[k]
          return { wrongs: w }
        }),
      startAttempt: (a) => {
        const id = Math.random().toString(36).slice(2, 10)
        set((s) => ({
          attempts: {
            ...s.attempts,
            [id]: { ...a, id, answers: {}, current: 0, startedAt: Date.now(), elapsedSec: 0, status: 'active' },
          },
        }))
        return id
      },
      answer: (id, k, letter) =>
        set((s) => {
          const a = s.attempts[id]
          if (!a || a.status !== 'active') return {}
          const answers = { ...a.answers }
          const isNew = !answers[k] && letter
          if (letter) answers[k] = letter
          else delete answers[k]
          const d = today()
          return {
            attempts: { ...s.attempts, [id]: { ...a, answers } },
            activity: isNew ? { ...s.activity, [d]: (s.activity[d] ?? 0) + 1 } : s.activity,
          }
        }),
      setCurrent: (id, i) =>
        set((s) => (s.attempts[id] ? { attempts: { ...s.attempts, [id]: { ...s.attempts[id], current: i } } } : {})),
      tick: (id, sec, k) =>
        set((s) => {
          const a = s.attempts[id]
          if (!a || a.status !== 'active') return {}
          const times = k ? { ...a.times, [k]: (a.times?.[k] ?? 0) + sec } : a.times
          return {
            attempts: { ...s.attempts, [id]: { ...a, elapsedSec: a.elapsedSec + sec, times } },
            days: bumpDay(s.days, { sec }),
          }
        }),
      toggleFlag: (id, k) =>
        set((s) => {
          const a = s.attempts[id]
          if (!a) return {}
          const flags = { ...a.flags }
          if (flags[k]) delete flags[k]
          else flags[k] = true
          return { attempts: { ...s.attempts, [id]: { ...a, flags } } }
        }),
      finishAttempt: (id, graded, scores, totalNet) =>
        set((s) => {
          const a = s.attempts[id]
          if (!a) return {}
          const wrongs = { ...s.wrongs }
          const days =
            a.mode === 'exam'
              ? bumpDay(s.days, {
                  c: graded.filter((g) => g.r === 'c').length,
                  w: graded.filter((g) => g.r === 'w').length,
                })
              : s.days
          for (const g of graded) {
            if (g.r === 'w') wrongs[g.k] = Date.now()
            if (g.r === 'c') delete wrongs[g.k]
          }
          return {
            wrongs,
            days,
            attempts: {
              ...s.attempts,
              [id]: { ...a, status: 'done', finishedAt: Date.now(), graded, scores, totalNet },
            },
          }
        }),
      deleteAttempt: (id) =>
        set((s) => {
          const attempts = { ...s.attempts }
          delete attempts[id]
          return { attempts }
        }),
      markPracticeResult: (k, ok) =>
        set((s) => {
          const wrongs = { ...s.wrongs }
          if (ok) delete wrongs[k]
          else wrongs[k] = Date.now()
          return { wrongs, days: bumpDay(s.days, ok ? { c: 1 } : { w: 1 }) }
        }),
      setOffline: (examId) => set((s) => ({ offline: { ...s.offline, [examId]: true } })),
      importState: (p) =>
        set(() => ({
          settings: { ...initial.settings, ...(p.settings ?? {}) },
          attempts: p.attempts ?? {},
          pins: p.pins ?? [],
          bookmarks: p.bookmarks ?? {},
          wrongs: p.wrongs ?? {},
          activity: p.activity ?? {},
          days: p.days ?? {},
        })),
      resetAll: () => set({ ...initial, settings: get().settings }),
    }),
    {
      name: 'yks-progress-v1',
      version: 2,
      migrate: (old, v) => {
        const o = old as Partial<Data>
        if (v < 2) {
          o.days = {}
          o.settings = { ...initial.settings, ...o.settings, theme: 'system' }
        }
        return o as State
      },
    },
  ),
)

function bumpDay(days: Record<string, DayStat>, d: Partial<DayStat>) {
  const k = today()
  const cur = days[k] ?? { c: 0, w: 0, sec: 0 }
  return { ...days, [k]: { c: cur.c + (d.c ?? 0), w: cur.w + (d.w ?? 0), sec: cur.sec + (d.sec ?? 0) } }
}

export function streakDays(activity: Record<string, number>) {
  let n = 0
  const d = new Date()
  // today not yet active doesn't break the streak
  if (!activity[dayKey(d)]) d.setDate(d.getDate() - 1)
  while (activity[dayKey(d)]) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
