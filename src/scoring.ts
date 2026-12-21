import type { QuestionRecord, TrailItem } from './content.ts'

export type PassageToken = {
  text: string
  word: string
  isWord: boolean
}

export type AnswerMap = Record<string, string>

export type QuestionScore = {
  questionId: string
  kind: string
  choiceId: string | null
  correct: boolean
  skillIds: string[]
}

export type ComprehensionScore = {
  correct: number
  total: number
  accuracy: number
  literalCorrect: number
  literalTotal: number
  inferentialCorrect: number
  inferentialTotal: number
  answers: QuestionScore[]
}

export type ChallengePlayDetails = {
  minutesRead?: number
  skillIds?: string[]
  wordsMet?: string[]
  wordsRecognized?: string[]
  wordsShaky?: string[]
  comprehension?: ComprehensionScore
  foundations?: { correct: number; total: number }
  glowRead?: {
    challengeId: string
    wordsCorrectPerMinute: number
    accuracy: number
  }
  creatureId?: string | null
}

export function tokenizePassage(text: string): PassageToken[] {
  return text
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((part) => {
      const word = part.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '')
      return {
        text: part,
        word: word.toLowerCase(),
        isWord: word.length > 0 && !/^\s+$/.test(part),
      }
    })
}

export function passageWordCount(text: string): number {
  return tokenizePassage(text).filter((token) => token.isWord).length
}

// Used only to keep a rushed tap from inventing a reading rate. It is not a race target.
export const FASTEST_RECORDABLE_WCPM = 160

export function minimumRereadMs(totalWords: number): number {
  const words = Math.max(totalWords, 1)
  return Math.ceil((words / FASTEST_RECORDABLE_WCPM) * 60000)
}

export function timedRereadMs(elapsedMs: number, totalWords: number): number {
  return Math.max(Math.max(elapsedMs, 0), minimumRereadMs(totalWords))
}

export function wordsCorrectPerMinute(wordsCorrect: number, elapsedMs: number): number {
  if (elapsedMs <= 0) {
    return 0
  }

  return Math.round((Math.max(wordsCorrect, 0) / (elapsedMs / 60000)) * 10) / 10
}

export function scoreGlowRead(
  wordsCorrect: number,
  totalWords: number,
  elapsedMs: number,
): { wordsCorrectPerMinute: number; accuracy: number; elapsedMs: number } {
  const timedMs = timedRereadMs(elapsedMs, totalWords)
  return {
    wordsCorrectPerMinute: wordsCorrectPerMinute(wordsCorrect, timedMs),
    accuracy: rereadAccuracy(wordsCorrect, totalWords),
    elapsedMs: timedMs,
  }
}

export function rereadAccuracy(wordsCorrect: number, totalWords: number): number {
  if (totalWords <= 0) {
    return 1
  }

  return Math.round((Math.max(wordsCorrect, 0) / totalWords) * 1000) / 1000
}

export function glowReadBodyText(passage: string, heading?: string | null): string {
  if (heading && passage.startsWith(heading)) {
    return passage.slice(heading.length).trim()
  }

  return passage
}

export function missedWordCount(text: string, missedTokenIndexes: number[]): number {
  const tokens = tokenizePassage(text)
  return missedTokenIndexes.filter((index) => tokens[index]?.isWord).length
}

export function formatPercent(value: number | null): string {
  if (value === null) {
    return 'Not yet'
  }

  return `${Math.round(value * 100)}%`
}

export function formatWordsCorrectPerMinute(value: number | null): string {
  if (value === null) {
    return 'Not yet'
  }

  return `${value} words correct per minute`
}

export function smootherRereadNote(
  previousAccuracy: number | null,
  nextAccuracy: number,
): string | null {
  if (previousAccuracy === null) {
    return null
  }

  if (nextAccuracy > previousAccuracy) {
    return 'This reread was smoother than the last one.'
  }

  return 'Pip saved this reread. You can try the page again for a clearer voice.'
}

export function minutesFromMs(elapsedMs: number): number {
  const elapsed = Math.max(elapsedMs, 0)
  if (elapsed <= 0) {
    return 0
  }

  const minutes = Math.round((elapsed / 60000) * 100) / 100
  return minutes > 0 ? minutes : 0.01
}

export function choiceById(choices: { id: string; correct: boolean }[], choiceId: string) {
  return choices.find((choice) => choice.id === choiceId)
}

export function isCorrectChoice(
  choices: { id: string; correct: boolean }[],
  choiceId: string | null,
): boolean {
  if (!choiceId) {
    return false
  }

  return choiceById(choices, choiceId)?.correct === true
}

function emptyScore(): ComprehensionScore {
  return {
    correct: 0,
    total: 0,
    accuracy: 1,
    literalCorrect: 0,
    literalTotal: 0,
    inferentialCorrect: 0,
    inferentialTotal: 0,
    answers: [],
  }
}

export function scoreQuestions(questions: QuestionRecord[], answers: AnswerMap): ComprehensionScore {
  if (questions.length === 0) {
    return emptyScore()
  }

  const scored = questions.map((question) => {
    const choiceId = answers[question.id] ?? null
    const correct = isCorrectChoice(question.choices, choiceId)
    return {
      questionId: question.id,
      kind: question.kind,
      choiceId,
      correct,
      skillIds: question.skillIds,
    }
  })

  const literal = scored.filter((item) => item.kind === 'literal' || item.kind === 'evidence')
  const inferential = scored.filter((item) => item.kind === 'inferential' || item.kind === 'retell')
  const correct = scored.filter((item) => item.correct).length

  return {
    correct,
    total: scored.length,
    accuracy: Math.round((correct / scored.length) * 1000) / 1000,
    literalCorrect: literal.filter((item) => item.correct).length,
    literalTotal: literal.length,
    inferentialCorrect: inferential.filter((item) => item.correct).length,
    inferentialTotal: inferential.length,
    answers: scored,
  }
}

export function allQuestionsCorrect(score: ComprehensionScore): boolean {
  return score.total > 0 && score.correct === score.total
}

export function scoreTrail(items: TrailItem[], firstTryCorrect: Record<string, boolean>) {
  const total = items.length
  const correct = items.filter((item) => firstTryCorrect[item.id] === true).length
  return {
    correct,
    total,
    accuracy: total === 0 ? 1 : Math.round((correct / total) * 1000) / 1000,
  }
}

export function rollingAccuracy(previous: number | null, next: number): number {
  if (previous === null) {
    return next
  }

  return Math.round(((previous + next) / 2) * 1000) / 1000
}

export function uniqueWords(words: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const word of words) {
    const key = word.trim().toLowerCase()
    if (!key || seen.has(key)) {
      continue
    }
    seen.add(key)
    result.push(word.trim())
  }
  return result
}

export function mergeWordLists(current: string[], incoming: string[]): string[] {
  return uniqueWords([...current, ...incoming])
}

export function removeWords(current: string[], removing: string[]): string[] {
  const drop = new Set(removing.map((word) => word.toLowerCase()))
  return current.filter((word) => !drop.has(word.toLowerCase()))
}
