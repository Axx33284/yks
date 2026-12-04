import { loadExam, parseQKey, qKey, type Exam, type Group, type Letter, type Question, type Section } from './data'
import { sectionName } from './i18n'
import type { GradedItem, SectionScore } from './store'

export interface ResolvedItem {
  k: string
  exam: Exam
  section: Section
  q: Question
  group?: Group
}

/** Loads every exam referenced by the keys and returns rich items in the same order. */
export async function resolveItems(keys: string[]): Promise<ResolvedItem[]> {
  const ids = [...new Set(keys.map((k) => parseQKey(k).examId))]
  const exams = new Map((await Promise.all(ids.map(loadExam))).map((e) => [e.id, e]))
  const out: ResolvedItem[] = []
  for (const k of keys) {
    const { examId, sec, n } = parseQKey(k)
    const exam = exams.get(examId)
    const section = exam?.sections.find((s) => s.code === sec)
    const q = section?.questions.find((x) => x.n === n)
    if (exam && section && q) {
      const group = section.groups.find((g) => g.from <= n && n <= g.to)
      out.push({ k, exam, section, q, group })
    }
  }
  return out
}

export const net = (c: number, w: number) => Math.round((c - w / 4) * 100) / 100

/**
 * Grade an attempt. Handles the TYT Sosyal Bilimler rule: questions 16–20 (Religion)
 * and 21–25 (alternative) are mutually exclusive — only the block the student answered more counts.
 */
export function grade(items: ResolvedItem[], answers: Record<string, Letter>, byTopic = false) {
  const excluded = new Set<string>()
  const bySection = new Map<string, ResolvedItem[]>()
  for (const it of items) {
    const key = byTopic ? topicOf(it) : `${it.exam.id}|${it.section.code}`
    if (!bySection.has(key)) bySection.set(key, [])
    bySection.get(key)!.push(it)
  }
  // Custom and mixed tests: every answered question counts, so the alternative-block rule is skipped.
  if (!byTopic) for (const list of bySection.values()) {
    const notes = list[0].section.groups.filter((g) => g.kind === 'note')
    if (notes.length === 2) {
      const count = (g: Group) => list.filter((it) => it.q.n >= g.from && it.q.n <= g.to && answers[it.k]).length
      const inAttempt = (g: Group) => list.some((it) => it.q.n >= g.from && it.q.n <= g.to)
      if (inAttempt(notes[0]) && inAttempt(notes[1])) {
        const drop = count(notes[0]) >= count(notes[1]) ? notes[1] : notes[0]
        for (const it of list) if (it.q.n >= drop.from && it.q.n <= drop.to) excluded.add(it.k)
      }
    }
  }

  const graded: GradedItem[] = items.map((it) => {
    const a = answers[it.k]
    // ÖSYM sometimes cancels a question ("İPTAL"); it has no answer and is left out of the score
    const cancelled = !it.q.answer
    const r: GradedItem['r'] = !a || cancelled ? 'b' : a === it.q.answer ? 'c' : 'w'
    return { k: it.k, sec: byTopic ? topicOf(it) : `${it.exam.id}|${it.section.code}`, subject: it.q.subject ?? it.section.code, r, counted: !excluded.has(it.k) && !cancelled }
  })

  const scores: SectionScore[] = []
  for (const [key, list] of bySection) {
    const g = graded.filter((x) => x.sec === key && x.counted)
    const correct = g.filter((x) => x.r === 'c').length
    const wrong = g.filter((x) => x.r === 'w').length
    const blank = g.filter((x) => x.r === 'b').length
    const code = byTopic ? key : list[0].section.code
    const title = byTopic ? key : list[0].section.title
    scores.push({ code, title, correct, wrong, blank, net: net(correct, wrong) })
  }
  const totalNet = Math.round(scores.reduce((s, x) => s + x.net, 0) * 100) / 100
  return { graded, scores, totalNet }
}

/** Topic of a question: its subject, or the section code when the section is one subject (TUR, TEM, MAT). */
export const topicOf = (it: { q: Question; section: Section }) => it.q.subject ?? it.section.code

export function examItems(exam: Exam, sectionCodes: string[]) {
  return exam.sections
    .filter((s) => sectionCodes.includes(s.code))
    .flatMap((s) => s.questions.map((q) => qKey(exam.id, s.code, q.n)))
}

export function fmtTime(sec: number) {
  sec = Math.max(0, Math.floor(sec))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/** YouTube search for a video solution, e.g. "2025 TYT Temel Matematik 12. soru çözümü". */
export function videoUrl(it: ResolvedItem) {
  const sec = sectionName(it.section.code, it.section.title, 'tr')
  const subj = it.q.subject && !sec.includes(it.q.subject) ? ` ${it.q.subject}` : ''
  const q = `${it.exam.year} ${it.exam.type} ${sec}${subj} ${it.q.n}. soru çözümü`
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
}
