import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave } from './profile.ts'
import {
  familyReports,
  funTimePercent,
  FUN_TIME_GOAL_MINUTES,
  PRACTICE_DISCLAIMER,
} from './parentProgress.ts'
import { gateAnswerMatches, makeGateChallenge } from './parentGate.ts'
import { applyChallengeOutcome } from './unlocks.ts'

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

test('the parent gate accepts the number for a word and rejects a wrong answer', () => {
  const challenge = makeGateChallenge(() => 0)
  assert.equal(challenge.word, 'four')
  assert.equal(gateAnswerMatches(challenge, '4'), true)
  assert.equal(gateAnswerMatches(challenge, 'four'), true)
  assert.equal(gateAnswerMatches(challenge, '7'), false)
  assert.equal(gateAnswerMatches(challenge, ''), false)
})

test('two children keep separate family progress notes', () => {
  const pack = loadPack()
  const today = '2026-12-20'
  let maya = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  const leo = createChildSave({ nickname: 'Leo', avatar: 'owl', grade: 'K' })

  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
  ]) {
    maya = applyChallengeOutcome(pack, maya, id, 'complete', today, {
      skillIds: pack.challenges.find((item) => item.id === id)?.skillIds,
      minutesRead: 2,
      comprehension:
        id === 'challenge-2-p1-meaning-check'
          ? {
              correct: 1,
              total: 1,
              accuracy: 1,
              literalCorrect: 1,
              literalTotal: 1,
              inferentialCorrect: 0,
              inferentialTotal: 0,
              answers: [],
            }
          : undefined,
    }).child
  }

  const reports = familyReports(pack, [maya, leo], new Date('2026-12-20T18:00:00Z'))
  const mayaReport = reports.find((report) => report.nickname === 'Maya')
  const leoReport = reports.find((report) => report.nickname === 'Leo')

  assert.ok(mayaReport)
  assert.ok(leoReport)
  assert.equal(mayaReport?.pagesRestored, 1)
  assert.equal(leoReport?.pagesRestored, 0)
  assert.equal(mayaReport?.comprehension.percent, 1)
  assert.equal(leoReport?.comprehension.percent, null)
  assert.ok((mayaReport?.skillsThisWeek.length ?? 0) > 0)
  assert.equal(leoReport?.skillsThisWeek.length, 0)
  assert.match(mayaReport?.comprehension.note ?? '', /practice strength/)
  assert.ok(mayaReport?.wordsMet.includes('map'))
  assert.ok(mayaReport?.wordsMet.includes('sand'))
  assert.ok(mayaReport?.wordsMet.includes('path'))
  assert.match(mayaReport?.vocabulary.note ?? '', /map/)
  assert.doesNotMatch(mayaReport?.vocabulary.note ?? '', /has not met a story word yet/)
  assert.equal(leoReport?.wordsMet.length, 0)
  assert.match(leoReport?.vocabulary.note ?? '', /has not met a story word yet/)
  assert.match(PRACTICE_DISCLAIMER, /not an official Virginia SOL score/)
  assert.doesNotMatch(PRACTICE_DISCLAIMER, /SOL score of/)
  assert.equal(maya.progress.habit.minutesRead, 6)
  assert.equal(mayaReport?.funTime.percent, funTimePercent(6))
  assert.equal(leoReport?.funTime.percent, null)
  assert.equal(mayaReport?.minutesRead, 6)
  assert.equal(mayaReport?.gradeSkills.length, pack.skills.filter((skill) => skill.grade === '2').length)
  assert.equal(leoReport?.gradeSkills.length, pack.skills.filter((skill) => skill.grade === 'K').length)
  assert.ok(mayaReport?.gradeSkills.some((skill) => skill.practicedThisWeek))
  assert.equal(leoReport?.gradeSkills.every((skill) => !skill.practicedThisWeek), true)
  assert.match(mayaReport?.funTime.note ?? '', /practice time/)
})

test('fun time fills from saved reading minutes', () => {
  assert.equal(funTimePercent(0), null)
  assert.equal(funTimePercent(FUN_TIME_GOAL_MINUTES / 2), 0.5)
  assert.equal(funTimePercent(FUN_TIME_GOAL_MINUTES), 1)
  assert.equal(funTimePercent(FUN_TIME_GOAL_MINUTES + 8), 1)
})

test('finishing a page records story words even if the child never taps them', () => {
  const pack = loadPack()
  let maya = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  maya = applyChallengeOutcome(pack, maya, 'challenge-2-p1-sound-trail', 'complete', '2026-12-20').child
  maya = applyChallengeOutcome(pack, maya, 'challenge-2-p1-page-read', 'complete', '2026-12-20').child

  assert.ok(maya.progress.vocabulary.wordsMet.includes('map'))
  assert.ok(maya.progress.vocabulary.wordsMet.includes('sand'))
  assert.ok(maya.progress.vocabulary.wordsMet.includes('path'))
  assert.ok(maya.progress.vocabulary.wordsMet.includes('finds'))
})
