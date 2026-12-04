import { qKey, type Exam, type Question, type Section } from './data'
import type { Attempt } from './store'

export interface BankQ {
  k: string
  exam: Exam
  section: Section
  q: Question
  topic: string // subject, or the section code for one-subject sections (TUR, TEM, MAT)
}

export interface Topic {
  topic: string
  sectionCode: string
  sectionTitle: string
  questions: BankQ[]
  years: number[]
}

export function bankQuestions(exams: Exam[]): BankQ[] {
  const out: BankQ[] = []
  for (const exam of exams)
    for (const section of exam.sections)
      for (const q of section.questions)
        out.push({ k: qKey(exam.id, section.code, q.n), exam, section, q, topic: q.subject ?? section.code })
  return out
}

/** Topics of one exam type, grouped under their section, in booklet order (newest exam first). */
export function topicsOf(all: BankQ[], type: string) {
  const sections: { code: string; title: string; topics: Topic[] }[] = []
  const byKey = new Map<string, Topic>()
  for (const b of all) {
    if (b.exam.type !== type) continue
    const code = normCode(b.section.code)
    let sec = sections.find((s) => s.code === code)
    if (!sec) sections.push((sec = { code, title: b.section.title, topics: [] }))
    let t = byKey.get(b.topic)
    if (!t) {
      t = { topic: b.topic, sectionCode: code, sectionTitle: b.section.title, questions: [], years: [] }
      byKey.set(b.topic, t)
      sec.topics.push(t)
    }
    t.questions.push(b)
    if (!t.years.includes(b.exam.year)) t.years.push(b.exam.year)
  }
  return sections
}

const normCode = (c: string) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()

/** Questions the student has answered correctly at least once, in any attempt. */
export function solvedKeys(all: BankQ[], attempts: Record<string, Attempt>) {
  const answer = new Map(all.map((b) => [b.k, b.q.answer]))
  const out = new Set<string>()
  for (const a of Object.values(attempts))
    for (const [k, l] of Object.entries(a.answers)) if (answer.get(k) === l) out.add(k)
  return out
}

export function shuffle<T>(arr: T[]) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
