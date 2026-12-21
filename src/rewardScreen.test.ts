import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave, hydrateProgress } from './profile.ts'
import {
  celebrationCopy,
  comprehensionCard,
  creatureRowIds,
  fluencyCard,
  formatTodayMinutes,
  minutesReadToday,
  newWordsCount,
  storiesCount,
} from './rewardScreen.ts'
import { minutesFromMs } from './scoring.ts'
import { applyChallengeOutcome, unlockedChallengeIds } from './unlocks.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadPack(): ContentPack {
  const files = [
    'content/index.json',
    'content/skills.json',
    'content/examples/stories.json',
    'content/examples/challenges.json',
    'content/blend-bay/stories.json',
    'content/blend-bay/challenges.json',
    'content/letter-lagoon/stories.json',
    'content/letter-lagoon/challenges.json',
    'content/sound-shore/stories.json',
    'content/sound-shore/challenges.json',
    'content/story-grove/stories.json',
    'content/story-grove/challenges.json',
    'content/evidence-ridge/stories.json',
    'content/evidence-ridge/challenges.json',
    'content/theme-peak/stories.json',
    'content/theme-peak/challenges.json',
  ].map((path) => ({
    path: `../${path}`,
    data: JSON.parse(readFileSync(join(root, path), 'utf8')) as unknown,
  }))

  return packFromLoadedFiles(files)
}

test('a passed Meaning Check celebrates that the child understood the story', () => {
  assert.deepEqual(celebrationCopy(true, 'meaning-check', 'The page glowed.'), {
    title: 'Lantern Lit!',
    storyLine: 'You understood the story.',
  })
})

test('a passed Pick the Sound does not say the island lantern is lit', () => {
  const copy = celebrationCopy(true, 'sound-trail', 'The island lantern is waiting.', 'Blend Bay')

  assert.equal(copy.title, 'Keep glowing')
  assert.equal(copy.storyLine, 'The Blend Bay lantern is waiting.')
  assert.doesNotMatch(copy.title, /Lantern Lit/)
  assert.doesNotMatch(copy.storyLine, /lantern is lit/i)
})

test('a passed sound match leaves the Blend Bay lantern waiting', () => {
  assert.deepEqual(celebrationCopy(true, 'sound-trail', 'This lantern is lit. The map is waiting.', 'Blend Bay'), {
    title: 'Keep glowing',
    storyLine: 'The Blend Bay lantern is waiting.',
  })
})

test('comprehension stars come from that child\'s saved accuracy', () => {
  const child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  child.progress.comprehension.recentAccuracy = 0.8

  assert.deepEqual(comprehensionCard(child.progress), {
    filledStars: 4,
    label: '4 of 5 stars',
  })
})

test('a missing Glow Read says the reread has not happened yet', () => {
  const child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  const card = fluencyCard(child.progress)

  assert.equal(card.missingReread, true)
  assert.equal(card.speed, 'The reread has not happened yet.')
})

test('the creature row keeps empty slots empty and still shows collected creatures', () => {
  assert.deepEqual(creatureRowIds([]), ['pip', null, null, null, null, null])
  assert.deepEqual(creatureRowIds(['mossly', 'coralyn']), [
    'pip',
    'mossly',
    'coralyn',
    null,
    null,
    null,
  ])
})

test('today\'s minutes, stories, and new words come from that child\'s save', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today, {
    minutesRead: 4,
  }).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today, {
    minutesRead: 5,
  }).child
  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-meaning-check',
    'complete',
    today,
    {
      minutesRead: 3,
      comprehension: {
        correct: 1,
        total: 1,
        accuracy: 1,
        literalCorrect: 1,
        literalTotal: 1,
        inferentialCorrect: 0,
        inferentialTotal: 0,
        answers: [],
      },
    },
  )

  assert.equal(minutesReadToday(finished.child.progress, today), 12)
  assert.equal(storiesCount(finished.child.progress), 1)
  assert.ok(newWordsCount(finished.child.progress) > 0)
  assert.equal(finished.child.progress.lanternsLit.length, 0)
})

test('stars still do not skip a lantern after the reward screen numbers are saved', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-meaning-check', 'complete', today).child

  assert.ok(child.progress.rewards.stars > 0)
  assert.equal(child.progress.lanternsLit.includes('blend-bay'), false)
  assert.equal(unlockedChallengeIds(pack, child, today).includes('challenge-3-p1-sound-trail'), false)
})

test('a played check that lasts a moment still saves minutes', () => {
  assert.equal(minutesFromMs(0), 0)
  assert.equal(minutesFromMs(180), 0.01)
  assert.equal(formatTodayMinutes(minutesFromMs(180)), 'less than 1 minute')
})

test('a missed Meaning Check still shows that child\'s saved minutes', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Leo', avatar: 'fox', grade: '2' })
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today, {
    minutesRead: minutesFromMs(180),
  }).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today, {
    minutesRead: minutesFromMs(240),
  }).child
  const missed = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-meaning-check',
    'miss',
    today,
    {
      minutesRead: minutesFromMs(120),
      comprehension: {
        correct: 0,
        total: 1,
        accuracy: 0,
        literalCorrect: 0,
        literalTotal: 1,
        inferentialCorrect: 0,
        inferentialTotal: 0,
        answers: [],
      },
    },
  )

  assert.equal(missed.passed, false)
  assert.equal(minutesReadToday(missed.child.progress, today), 0.03)
  assert.equal(formatTodayMinutes(minutesReadToday(missed.child.progress, today)), 'less than 1 minute')
  assert.equal(missed.child.progress.pagesRestored.includes('story-2-p1-map-in-sand'), false)
})

test('an older save without today\'s minutes still loads', () => {
  const hydrated = hydrateProgress('2', {
    habit: {
      minutesRead: 9,
      pagesRestored: 1,
      libraryPagesRead: 0,
      creaturesFound: [],
    },
  })

  assert.equal(hydrated.habit.minutesRead, 9)
  assert.deepEqual(hydrated.habit.minutesReadToday, { date: '', minutes: 0 })
  assert.equal(minutesReadToday(hydrated, '2026-12-20'), 0)
})
