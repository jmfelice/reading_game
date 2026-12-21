import type { ChildProgress } from './profile.ts'
import { restoredStoryPages } from './rewards.ts'
import { formatWordsCorrectPerMinute } from './scoring.ts'
import { todayKey } from './story.ts'

export const COMPREHENSION_STAR_TOTAL = 5
export const CREATURE_ROW_SLOTS = 6

export function starsFromAccuracy(
  accuracy: number | null,
  total = COMPREHENSION_STAR_TOTAL,
): number {
  if (accuracy === null) {
    return 0
  }

  return Math.max(0, Math.min(total, Math.round(accuracy * total)))
}

export function minutesReadToday(progress: ChildProgress, today = todayKey()): number {
  const todayMinutes = progress.habit.minutesReadToday
  if (!todayMinutes || todayMinutes.date !== today) {
    return 0
  }

  return todayMinutes.minutes
}

export function formatTodayMinutes(minutes: number): string {
  if (minutes > 0 && minutes < 1) {
    return 'less than 1 minute'
  }

  const rounded = Math.round(minutes)
  return rounded === 1 ? '1 minute' : `${rounded} minutes`
}

export function storiesCount(progress: ChildProgress): number {
  return restoredStoryPages(progress).length
}

export function newWordsCount(progress: ChildProgress): number {
  return progress.vocabulary.wordsMet.length
}

export function lanternLevel(progress: ChildProgress): number {
  return progress.lanternsLit.length
}

export function comprehensionCard(progress: ChildProgress): {
  filledStars: number
  label: string
} {
  const filledStars = starsFromAccuracy(progress.comprehension.recentAccuracy)
  if (progress.comprehension.recentAccuracy === null) {
    return {
      filledStars: 0,
      label: 'Not yet',
    }
  }

  return {
    filledStars,
    label: `${filledStars} of ${COMPREHENSION_STAR_TOTAL} stars`,
  }
}

export function fluencyCard(progress: ChildProgress): {
  missingReread: boolean
  headline: string
  speed: string
  filledStars: number
} {
  const speedValue = progress.readingSpeed.latestWordsCorrectPerMinute
  if (speedValue === null) {
    return {
      missingReread: true,
      headline: 'Star trail',
      speed: 'The reread has not happened yet.',
      filledStars: 0,
    }
  }

  return {
    missingReread: false,
    headline: 'Star trail',
    speed: formatWordsCorrectPerMinute(speedValue),
    filledStars: starsFromAccuracy(progress.readingSpeed.latestAccuracy),
  }
}

export function vocabularyCard(progress: ChildProgress): {
  headline: string
  detail: string
} {
  const words = progress.vocabulary.wordsMet
  if (words.length === 0) {
    return {
      headline: 'Treasure chest',
      detail: 'No new words yet.',
    }
  }

  return {
    headline: 'Treasure chest',
    detail: words.length === 1 ? 'with new word' : 'with new words',
  }
}

function understoodTheStory(challengeType: string): boolean {
  return challengeType === 'meaning-check' || challengeType === 'review-gate'
}

function lanternWaitingLine(islandName?: string | null): string {
  return islandName ? `The ${islandName} lantern is waiting.` : 'The island lantern is waiting.'
}

export function celebrationCopy(
  passed: boolean,
  challengeType: string,
  message: string,
  islandName?: string | null,
): { title: string; storyLine: string } {
  if (!passed) {
    return {
      title: 'One more try',
      storyLine: message,
    }
  }

  if (understoodTheStory(challengeType)) {
    return {
      title: 'Lantern Lit!',
      storyLine: 'You understood the story.',
    }
  }

  const waitingLine = lanternWaitingLine(islandName)
  const keepChallengeLine =
    Boolean(message) && !/lantern is lit/i.test(message) && !/lantern is waiting/i.test(message)

  return {
    title: 'Keep glowing',
    storyLine: keepChallengeLine ? message : waitingLine,
  }
}

export function creatureRowIds(collected: string[], slotCount = CREATURE_ROW_SLOTS): Array<string | null> {
  const ids = collected.slice(0, Math.max(slotCount - 1, 0))
  const slots: Array<string | null> = ['pip', ...ids]
  while (slots.length < slotCount) {
    slots.push(null)
  }
  return slots.slice(0, slotCount)
}
