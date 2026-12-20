import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave, hydrateProgress } from './profile.ts'
import {
  allQuestionsCorrect,
  formatPercent,
  formatWordsCorrectPerMinute,
  glowReadBodyText,
  missedWordCount,
  minimumRereadMs,
  passageWordCount,
  rereadAccuracy,
  scoreGlowRead,
  scoreQuestions,
  smootherRereadNote,
  timedRereadMs,
  wordsCorrectPerMinute,
} from './scoring.ts'
import { applyChallengeOutcome } from './unlocks.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadPack(): ContentPack {
  const files = [
    'content/index.json',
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

test('content records keep questions, trail items, and vocabulary for play', () => {
  const pack = loadPack()
  const pageRead = pack.challenges.find((challenge) => challenge.id === 'challenge-2-p1-page-read')
  const trail = pack.challenges.find((challenge) => challenge.id === 'challenge-2-p1-sound-trail')
  const story = pack.stories.find((item) => item.id === 'story-2-p1-map-in-sand')

  assert.equal(pageRead?.questions[0]?.prompt, 'What does the fox find?')
  assert.equal(trail?.payload.items[0]?.target, 'sand')
  assert.equal(story?.tappableWords[0]?.word, 'map')
  assert.ok(story?.vocabulary.some((item) => item.word === 'path'))
})

test('a wrong Meaning Check answer fails the comprehension pass', () => {
  const pack = loadPack()
  const challenge = pack.challenges.find((item) => item.id === 'challenge-2-p1-meaning-check')
  assert.ok(challenge)
  const missed = scoreQuestions(challenge.questions, { 'g2-p1-where-map': 'forest' })
  const passed = scoreQuestions(challenge.questions, { 'g2-p1-where-map': 'beach' })

  assert.equal(allQuestionsCorrect(missed), false)
  assert.equal(allQuestionsCorrect(passed), true)
})

test('Glow Read records words correct per minute without using speed as the pass', () => {
  assert.equal(passageWordCount('The fox finds a map in the sand.'), 8)
  assert.equal(rereadAccuracy(7, 8), 0.875)
  assert.equal(wordsCorrectPerMinute(8, 60000), 8)
  assert.equal(wordsCorrectPerMinute(8, 0), 0)

  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
  ]) {
    child = applyChallengeOutcome(pack, child, id, 'complete', '2026-12-20').child
  }

  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-glow-read',
    'complete',
    '2026-12-20',
    {
      glowRead: {
        challengeId: 'challenge-2-p1-glow-read',
        wordsCorrectPerMinute: 42,
        accuracy: 0.9,
      },
      minutesRead: 1.2,
    },
  )

  assert.equal(finished.passed, true)
  assert.equal(finished.child.progress.readingSpeed.latestWordsCorrectPerMinute, 42)
  assert.equal(finished.child.progress.readingSpeed.latestAccuracy, 0.9)
  assert.ok(finished.child.progress.challengesCompleted.includes('challenge-2-p1-glow-read'))
})

test('the latest Glow Read overwrites the selected child speed and keeps earlier rereads', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
  ]) {
    child = applyChallengeOutcome(pack, child, id, 'complete', '2026-12-20').child
  }

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-glow-read', 'complete', '2026-12-20', {
    glowRead: {
      challengeId: 'challenge-2-p1-glow-read',
      wordsCorrectPerMinute: 36,
      accuracy: 0.8,
    },
  }).child

  const later = applyChallengeOutcome(pack, child, 'challenge-2-p1-glow-read', 'complete', '2026-12-20', {
    glowRead: {
      challengeId: 'challenge-2-p1-glow-read',
      wordsCorrectPerMinute: 41,
      accuracy: 0.95,
    },
  })

  assert.equal(later.child.progress.readingSpeed.latestWordsCorrectPerMinute, 41)
  assert.equal(later.child.progress.readingSpeed.latestAccuracy, 0.95)
  assert.equal(later.child.progress.readingSpeed.recentGlowReads.length, 2)
  assert.equal(later.child.progress.readingSpeed.recentGlowReads[0]?.wordsCorrectPerMinute, 36)
  assert.equal(
    smootherRereadNote(0.8, 0.95),
    'This reread was smoother than the last one.',
  )
})

test('a saved child keeps the latest Glow Read beside comprehension after hydrate', () => {
  const restored = hydrateProgress('2', {
    comprehension: { recentAccuracy: 1, literalAccuracy: 1, inferentialAccuracy: null },
    readingSpeed: {
      latestWordsCorrectPerMinute: 38.5,
      latestAccuracy: 0.92,
      recentGlowReads: [
        {
          challengeId: 'challenge-2-p1-glow-read',
          wordsCorrectPerMinute: 38.5,
          accuracy: 0.92,
          recordedAt: '2026-12-20T19:00:00.000Z',
        },
      ],
    },
  })

  assert.equal(restored.comprehension.recentAccuracy, 1)
  assert.equal(restored.readingSpeed.latestWordsCorrectPerMinute, 38.5)
  assert.equal(restored.readingSpeed.latestAccuracy, 0.92)
  assert.equal(formatPercent(restored.comprehension.recentAccuracy), '100%')
  assert.equal(formatWordsCorrectPerMinute(restored.readingSpeed.latestWordsCorrectPerMinute), '38.5 words correct per minute')
})

test('a rushed Glow Read cannot record an instant words-correct-per-minute rate', () => {
  const passage =
    'The fox finds a map in the sand. Pip can see a path on the map. The path can help the fox cross the bay.'
  const totalWords = passageWordCount(passage)
  assert.equal(totalWords, 25)

  const rushed = scoreGlowRead(24, totalWords, 4300)
  const honest = scoreGlowRead(24, totalWords, 20000)
  const minMs = minimumRereadMs(totalWords)

  assert.ok(minMs > 4300)
  assert.equal(timedRereadMs(4300, totalWords), minMs)
  assert.ok(rushed.wordsCorrectPerMinute <= 160)
  assert.ok(rushed.wordsCorrectPerMinute < 200)
  assert.equal(honest.wordsCorrectPerMinute, 72)
  assert.equal(honest.elapsedMs, 20000)
  assert.equal(honest.accuracy, 0.96)
})

test('Glow Read counts only tapped words and strips a heading before scoring', () => {
  const text = glowReadBodyText('The Map\nThe fox finds a map.', 'The Map')
  assert.equal(text, 'The fox finds a map.')
  assert.equal(passageWordCount(text), 5)
  assert.equal(missedWordCount(text, [0, 1]), 1)
  assert.equal(rereadAccuracy(4, 5), 0.8)
})

test('Word Chest writes recognized and shaky words onto the child save', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', '2026-12-20').child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', '2026-12-20').child

  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-word-chest',
    'complete',
    '2026-12-20',
    {
      wordsMet: ['map', 'sand', 'path', 'finds'],
      wordsRecognized: ['map', 'sand', 'path'],
      wordsShaky: ['finds'],
      skillIds: ['skill-2-rv-1'],
    },
  )

  assert.ok(finished.child.progress.vocabulary.wordsMet.includes('map'))
  assert.ok(finished.child.progress.vocabulary.wordsRecognizedLater.includes('path'))
  assert.ok(finished.child.progress.vocabulary.wordsStillShaky.includes('finds'))
  assert.equal(finished.child.progress.skills['skill-2-rv-1'], 'practicing')
})

test('Library Page records free reading and does not restore a required page', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
  ]) {
    child = applyChallengeOutcome(pack, child, id, 'complete', '2026-12-20').child
  }

  const pagesBefore = [...child.progress.pagesRestored]
  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-library-shell-path',
    'complete',
    '2026-12-20',
    { minutesRead: 0.8, wordsMet: ['shell'] },
  )

  assert.equal(finished.child.progress.habit.libraryPagesRead, 1)
  assert.deepEqual(finished.child.progress.pagesRestored, pagesBefore)
  assert.ok(finished.child.progress.vocabulary.wordsMet.includes('shell'))
})
