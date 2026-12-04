import { useEffect, useState } from 'react'

export type Letter = 'A' | 'B' | 'C' | 'D' | 'E'
export const LETTERS: Letter[] = ['A', 'B', 'C', 'D', 'E']

export interface Question {
  n: number
  img: string
  w: number
  h: number
  answer: Letter | null
  subject?: string
  group?: string
  text?: string
}

export interface Group {
  from: number
  to: number
  img: string
  w: number
  h: number
  kind: 'passage' | 'note'
  text?: string
}

export interface Section {
  code: string
  title: string
  groups: Group[]
  questions: Question[]
}

export interface Exam {
  id: string
  type: 'TYT' | 'AYT' | 'YDT'
  year: number
  source: string
  durationMin: number
  sections: Section[]
}

export interface ExamSummary {
  id: string
  type: string
  year: number
  source: string
  questionCount: number
  sections: { code: string; title: string; count: number }[]
}

const BASE = import.meta.env.BASE_URL

export const imgUrl = (examId: string, file: string) => `${BASE}data/exams/${examId}/${file}`

const examCache = new Map<string, Promise<Exam>>()
let indexPromise: Promise<ExamSummary[]> | null = null

export function loadIndex(): Promise<ExamSummary[]> {
  indexPromise ??= fetch(`${BASE}data/index.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json()
    })
    .then((j) => j.exams as ExamSummary[])
    .catch((e) => {
      indexPromise = null
      throw e
    })
  return indexPromise
}

export function loadExam(id: string): Promise<Exam> {
  let p = examCache.get(id)
  if (!p) {
    p = fetch(`${BASE}data/exams/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status))
      return r.json()
    })
    p.catch(() => examCache.delete(id))
    examCache.set(id, p)
  }
  return p
}

type Async<T> = { data?: T; error?: unknown; loading: boolean }

function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): Async<T> {
  const [state, setState] = useState<Async<T>>({ loading: true })
  useEffect(() => {
    let alive = true
    setState({ loading: true })
    fn().then(
      (data) => alive && setState({ data, loading: false }),
      (error) => alive && setState({ error, loading: false }),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return state
}

export const useIndex = () => useAsync(loadIndex, [])
export const useExam = (id: string | undefined) => useAsync(() => (id ? loadExam(id) : Promise.reject('no id')), [id])

/** Unique key of a question across all exams. */
export const qKey = (examId: string, sec: string, n: number) => `${examId}|${sec}|${n}`
export const parseQKey = (k: string) => {
  const [examId, sec, n] = k.split('|')
  return { examId, sec, n: Number(n) }
}

/** Pre-fetch every image of an exam so it works offline (the service worker caches them). */
export async function cacheExamOffline(exam: Exam, onProgress?: (done: number, total: number) => void) {
  const files = exam.sections.flatMap((s) => [...s.questions.map((q) => q.img), ...s.groups.map((g) => g.img)])
  let done = 0
  const queue = [...files]
  const worker = async () => {
    while (queue.length) {
      const f = queue.shift()!
      try {
        await fetch(imgUrl(exam.id, f))
      } catch {
        /* ignore */
      }
      onProgress?.(++done, files.length)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
}

export function examTitle(e: { type: string; year: number }) {
  return `${e.year} ${e.type}`
}

/** Every exam in the index (for the question bank). Each file is cached after the first load. */
export const loadAllExams = () => loadIndex().then((idx) => Promise.all(idx.map((e) => loadExam(e.id))))
export const useAllExams = () => useAsync(loadAllExams, [])
