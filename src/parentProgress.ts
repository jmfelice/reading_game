import { islandById, type ContentPack, type SkillRecord } from './content.ts'
import {
  GRADE_LABELS,
  islandLabel,
  type ChildSave,
  type SkillStatus,
} from './profile.ts'
import { formatPercent, formatWordsCorrectPerMinute } from './scoring.ts'
import { restoredStoryPages } from './rewards.ts'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export type PracticeBar = {
  label: string
  percent: number | null
  note: string
}

export type SkillPracticeNote = {
  skillId: string
  title: string
  solCode: string
  status: SkillStatus
  statusLabel: string
}

export type GradeSkillRow = {
  skillId: string
  title: string
  displayTitle: string
  solCode: string
  practicedThisWeek: boolean
  status: SkillStatus
  statusLabel: string
}

export type ChildFamilyReport = {
  childId: string
  nickname: string
  grade: ChildSave['grade']
  gradeLabel: string
  chapterLabel: string
  avatar: ChildSave['avatar']
  comprehension: PracticeBar
  readingSpeed: PracticeBar
  vocabulary: PracticeBar
  funTime: PracticeBar
  minutesRead: number
  wordsMet: string[]
  skillsThisWeek: SkillPracticeNote[]
  gradeSkills: GradeSkillRow[]
  pagesRestored: number
  lanternsLit: number
  stars: number
  progressHeadline: string
  encouragement: string
}

export const FUN_TIME_GOAL_MINUTES = 20

export function practicedThisWeek(practicedAt: string | undefined, now = new Date()): boolean {
  if (!practicedAt) {
    return false
  }

  const then = Date.parse(practicedAt)
  if (!Number.isFinite(then)) {
    return false
  }

  return now.getTime() - then <= WEEK_MS
}

function statusLabel(status: SkillStatus): string {
  if (status === 'secure') {
    return 'got it right on more than one page'
  }
  if (status === 'practicing') {
    return 'still practicing'
  }
  return 'not started'
}

function skillById(pack: ContentPack, skillId: string): SkillRecord | undefined {
  return pack.skills.find((skill) => skill.id === skillId)
}

export function chapterLabel(pack: ContentPack, child: ChildSave): string {
  const islandId = child.progress.currentIsland ?? child.progress.lanternsLit.at(-1) ?? null
  const island = islandId ? islandById(pack, islandId) : undefined
  if (island) {
    return `Chapter ${island.chapter}: ${island.name}`
  }

  return islandLabel(islandId)
}

function vocabularyPercent(child: ChildSave): number | null {
  const met = child.progress.vocabulary.wordsMet.length
  if (met === 0) {
    return null
  }

  const recognized = child.progress.vocabulary.wordsRecognizedLater.length
  const shaky = child.progress.vocabulary.wordsStillShaky.length
  if (recognized === 0 && shaky === 0) {
    return null
  }

  return recognized / met
}

export function funTimePercent(minutesRead: number): number | null {
  if (!Number.isFinite(minutesRead) || minutesRead <= 0) {
    return null
  }

  return Math.min(1, minutesRead / FUN_TIME_GOAL_MINUTES)
}

function formatMinutes(minutes: number): string {
  const rounded = Math.round(minutes * 10) / 10
  return rounded === 1 ? '1 minute' : `${rounded} minutes`
}

export function familySkillTitle(skill: SkillRecord): string {
  if (skill.strand === 'DSR') {
    return 'Reading accuracy and fluency'
  }
  if (skill.strand === 'RV') {
    return 'Vocabulary in context'
  }
  if (skill.solCode.endsWith('.FFR.1')) {
    return 'Concepts of print'
  }
  if (skill.solCode.endsWith('.FFR.2')) {
    return 'Phonological awareness'
  }
  if (skill.solCode.endsWith('.FFR.3')) {
    return 'Phonics and word analysis'
  }
  if (skill.solCode.endsWith('.RL.1')) {
    return 'Comprehension of literary texts'
  }
  if (skill.solCode.endsWith('.RL.3')) {
    return 'Making connections and retelling'
  }
  if (skill.solCode.endsWith('.RI.1')) {
    return 'Asking and answering questions'
  }
  if (skill.solCode.endsWith('.RI.2')) {
    return 'Comprehension of informational texts'
  }
  if (skill.solCode.endsWith('.RI.3')) {
    return 'Connecting ideas across texts'
  }

  return skill.title
}

function practicedSkillIds(child: ChildSave, now: Date): string[] {
  return Object.entries(child.progress.skills)
    .filter(([, status]) => status === 'practicing' || status === 'secure')
    .filter(([skillId, status]) => {
      const stamped = child.progress.skillPracticedAt[skillId]
      if (stamped) {
        return practicedThisWeek(stamped, now)
      }
      return status === 'practicing' || status === 'secure'
    })
    .map(([skillId]) => skillId)
}

function progressHeadline(report: {
  nickname: string
  comprehension: PracticeBar
  readingSpeed: PracticeBar
  vocabulary: PracticeBar
  funTime: PracticeBar
}): string {
  const filled = [report.comprehension, report.readingSpeed, report.vocabulary, report.funTime].filter(
    (bar) => bar.percent !== null,
  ).length

  if (filled === 0) {
    return `${report.nickname} is ready for a first page.`
  }
  if (filled < 4) {
    return 'Wonderful start!'
  }
  return 'Great progress across the board!'
}

function encouragementLine(child: ChildSave): string {
  if (child.grade === 'K' || child.grade === '1') {
    return `Little steps, bright adventures!`
  }
  return `Keep lighting the way, ${child.nickname}!`
}

export function familyReport(
  pack: ContentPack,
  child: ChildSave,
  now = new Date(),
): ChildFamilyReport {
  const comprehension = child.progress.comprehension.recentAccuracy
  const speed = child.progress.readingSpeed.latestWordsCorrectPerMinute
  const reread = child.progress.readingSpeed.latestAccuracy
  const wordsMet = child.progress.vocabulary.wordsMet
  const vocabPercent = vocabularyPercent(child)
  const met = wordsMet.length
  const recognized = child.progress.vocabulary.wordsRecognizedLater.length
  const shaky = child.progress.vocabulary.wordsStillShaky.length

  const practicedIds = practicedSkillIds(child, now)
  const practicedSet = new Set(practicedIds)

  const skillsThisWeek = practicedIds.flatMap((skillId) => {
    const skill = skillById(pack, skillId)
    const status = child.progress.skills[skillId] ?? 'practicing'
    if (!skill) {
      return [
        {
          skillId,
          title: 'A Virginia reading skill',
          solCode: skillId,
          status,
          statusLabel: statusLabel(status),
        },
      ]
    }

    return [
      {
        skillId,
        title: skill.title,
        solCode: skill.solCode,
        status,
        statusLabel: statusLabel(status),
      },
    ]
  })

  const gradeSkills = pack.skills
    .filter((skill) => skill.grade === child.grade)
    .map((skill) => {
      const status = child.progress.skills[skill.id] ?? 'not_started'
      const practiced = practicedSet.has(skill.id)
      return {
        skillId: skill.id,
        title: skill.title,
        displayTitle: familySkillTitle(skill),
        solCode: skill.solCode,
        practicedThisWeek: practiced,
        status,
        statusLabel: practiced ? statusLabel(status) : statusLabel('not_started'),
      }
    })

  const minutesRead = child.progress.habit.minutesRead
  const funPercent = funTimePercent(minutesRead)

  const reportBase = {
    comprehension: {
      label: 'Comprehension',
      percent: comprehension,
      note:
        comprehension === null
          ? `${child.nickname} has not answered a meaning question yet.`
          : `Recent answers were right ${formatPercent(comprehension)} of the time. This is practice strength in the game.`,
    },
    readingSpeed: {
      label: 'Reading speed',
      percent: reread,
      note:
        speed === null
          ? `${child.nickname} has not finished a Glow Read reread yet.`
          : `Latest Glow Read: ${formatWordsCorrectPerMinute(speed)}, with ${formatPercent(reread)} of words read correctly. This is ${child.nickname}’s own growth, not a race.`,
    },
    vocabulary: {
      label: 'Vocabulary',
      percent: vocabPercent,
      note:
        met === 0
          ? `${child.nickname} has not met a story word yet.`
          : `${child.nickname} has met ${met} story ${met === 1 ? 'word' : 'words'}: ${wordsMet.join(', ')}. ${recognized} ${recognized === 1 ? 'was' : 'were'} recognized later. ${shaky} still ${shaky === 1 ? 'feels' : 'feel'} shaky.`,
    },
    funTime: {
      label: 'Fun time',
      percent: funPercent,
      note:
        funPercent === null
          ? `${child.nickname} has not saved any reading minutes yet.`
          : `${child.nickname} has read for ${formatMinutes(minutesRead)} in this game. This is practice time, not a school score.`,
    },
  }

  return {
    childId: child.id,
    nickname: child.nickname,
    grade: child.grade,
    gradeLabel: GRADE_LABELS[child.grade],
    chapterLabel: chapterLabel(pack, child),
    avatar: child.avatar,
    ...reportBase,
    minutesRead,
    wordsMet,
    skillsThisWeek,
    gradeSkills,
    pagesRestored: restoredStoryPages(child.progress).length,
    lanternsLit: child.progress.lanternsLit.length,
    stars: child.progress.rewards.stars,
    progressHeadline: progressHeadline({ nickname: child.nickname, ...reportBase }),
    encouragement: encouragementLine(child),
  }
}

export function familyReports(
  pack: ContentPack,
  children: ChildSave[],
  now = new Date(),
): ChildFamilyReport[] {
  return children.map((child) => familyReport(pack, child, now))
}

export const PRACTICE_DISCLAIMER =
  'These notes show practice in this game. They are not an official Virginia SOL score or a school screener result.'
