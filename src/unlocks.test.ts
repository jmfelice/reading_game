import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave, type ChildSave } from './profile.ts'
import {
  applyChallengeOutcome,
  isIslandOpen,
  unlockedChallengeIds,
} from './unlocks.ts'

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
  ].map((path) => ({
    path: `../${path}`,
    data: JSON.parse(readFileSync(join(root, path), 'utf8')) as unknown,
  }))

  return packFromLoadedFiles(files)
}

function gradeTwoChild(): ChildSave {
  return createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
}

test('a new grade 2 child starts with only the first Blend Bay Sound Trail open', () => {
  const pack = loadPack()
  const child = gradeTwoChild()
  const unlocked = unlockedChallengeIds(pack, child, '2026-12-20')

  assert.deepEqual(unlocked.filter((id) => id.startsWith('challenge-2-')), [
    'challenge-2-p1-sound-trail',
  ])
  assert.equal(isIslandOpen(pack, '2', [], 'blend-bay'), true)
  assert.equal(isIslandOpen(pack, '2', [], 'letter-lagoon'), true)
  assert.equal(isIslandOpen(pack, '2', [], 'story-grove'), false)
})

test('finishing a node opens the next Blend Bay challenges by the plan rules', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today).child
  assert.ok(unlockedChallengeIds(pack, child, today).includes('challenge-2-p1-page-read'))
  assert.equal(unlockedChallengeIds(pack, child, today).includes('challenge-2-p1-word-chest'), false)

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today).child
  const afterPage = unlockedChallengeIds(pack, child, today)
  assert.ok(afterPage.includes('challenge-2-p1-word-chest'))
  assert.ok(afterPage.includes('challenge-2-p1-meaning-check'))
  assert.equal(afterPage.includes('challenge-2-p1-glow-read'), false)

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-word-chest', 'complete', today).child
  assert.equal(unlockedChallengeIds(pack, child, today).includes('challenge-2-p1-glow-read'), false)

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-meaning-check', 'complete', today).child
  const afterMeaning = unlockedChallengeIds(pack, child, today)
  assert.ok(afterMeaning.includes('challenge-2-p1-glow-read'))
  assert.ok(afterMeaning.includes('challenge-2-p2-sound-trail'))
  assert.equal(afterMeaning.includes('challenge-2-cluster-1-review-gate'), false)
  assert.ok(afterMeaning.includes('challenge-2-library-shell-path'))
  assert.ok(child.progress.pagesRestored.includes('story-2-p1-map-in-sand'))
})

test('leaving a challenge early keeps the node unfinished', () => {
  const pack = loadPack()
  const child = gradeTwoChild()
  const left = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-sound-trail',
    'leave',
    '2026-12-20',
  ).child

  assert.equal(left.progress.challengesCompleted.includes('challenge-2-p1-sound-trail'), false)
  assert.equal(left.progress.currentMapNode, 'challenge-2-p1-sound-trail')
  assert.equal(left.progress.mapView, 'island')
})

test('missing a Review Gate keeps it closed and names a practice node', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  for (const page of [1, 2, 3, 4]) {
    for (const type of ['sound-trail', 'page-read', 'meaning-check']) {
      child = applyChallengeOutcome(pack, child, `challenge-2-p${page}-${type}`, 'complete', today).child
    }
  }

  const missed = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-cluster-1-review-gate',
    'miss',
    today,
  )

  assert.equal(
    missed.child.progress.challengesCompleted.includes('challenge-2-cluster-1-review-gate'),
    false,
  )
  assert.equal(missed.retryChallengeId, 'challenge-2-p3-meaning-check')
  assert.equal(missed.child.progress.lanternsLit.includes('blend-bay'), false)
  assert.equal(unlockedChallengeIds(pack, missed.child, today).includes('challenge-2-p5-sound-trail'), false)
})

test('passing the first Review Gate opens the next stretch without lighting the island lantern', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  for (const page of [1, 2, 3, 4]) {
    for (const type of ['sound-trail', 'page-read', 'meaning-check']) {
      child = applyChallengeOutcome(pack, child, `challenge-2-p${page}-${type}`, 'complete', today).child
    }
  }

  assert.ok(unlockedChallengeIds(pack, child, today).includes('challenge-2-cluster-1-review-gate'))
  assert.equal(unlockedChallengeIds(pack, child, today).includes('challenge-2-p5-sound-trail'), false)

  child = applyChallengeOutcome(pack, child, 'challenge-2-cluster-1-review-gate', 'complete', today).child
  assert.ok(unlockedChallengeIds(pack, child, today).includes('challenge-2-p5-sound-trail'))
  assert.equal(child.progress.lanternsLit.includes('blend-bay'), false)
  assert.equal(isIslandOpen(pack, '2', child.progress.lanternsLit, 'story-grove'), false)
})

test('passing the last Blend Bay Review Gate lights the lantern and opens the next island', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  for (const page of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    for (const type of ['sound-trail', 'page-read', 'meaning-check']) {
      child = applyChallengeOutcome(pack, child, `challenge-2-p${page}-${type}`, 'complete', today).child
    }
    if (page % 4 === 0) {
      child = applyChallengeOutcome(
        pack,
        child,
        `challenge-2-cluster-${page / 4}-review-gate`,
        'complete',
        today,
      ).child
    }
  }

  assert.ok(child.progress.lanternsLit.includes('blend-bay'))
  assert.ok(child.progress.pagesRestored.includes('chapter:blend-bay'))
  assert.equal(child.progress.pagesRestored.filter((id) => id.startsWith('story-2-p')).length, 12)
  assert.equal(isIslandOpen(pack, '2', child.progress.lanternsLit, 'story-grove'), true)
})

function playChapter(pack: ContentPack, child: ChildSave, prefix: string, today: string): ChildSave {
  let next = child
  for (const page of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    for (const type of ['sound-trail', 'page-read', 'meaning-check']) {
      next = applyChallengeOutcome(pack, next, `challenge-${prefix}-p${page}-${type}`, 'complete', today).child
    }
    if (page % 4 === 0) {
      next = applyChallengeOutcome(
        pack,
        next,
        `challenge-${prefix}-cluster-${page / 4}-review-gate`,
        'complete',
        today,
      ).child
    }
  }
  return next
}

test('a new kindergarten child starts with only the first Letter Lagoon Sound Trail open', () => {
  const pack = loadPack()
  const child = createChildSave({ nickname: 'Kim', avatar: 'shell', grade: 'K' })
  const unlocked = unlockedChallengeIds(pack, child, '2026-12-20')

  assert.deepEqual(
    unlocked.filter((id) => id.startsWith('challenge-k-p') || id.startsWith('challenge-k-cluster')),
    ['challenge-k-p1-sound-trail'],
  )
  assert.equal(isIslandOpen(pack, 'K', [], 'letter-lagoon'), true)
  assert.equal(isIslandOpen(pack, 'K', [], 'sound-shore'), false)
})

test('passing the last Letter Lagoon Review Gate lights the lantern and opens Sound Shore', () => {
  const pack = loadPack()
  const child = playChapter(
    pack,
    createChildSave({ nickname: 'Kim', avatar: 'shell', grade: 'K' }),
    'k',
    '2026-12-20',
  )

  assert.ok(child.progress.lanternsLit.includes('letter-lagoon'))
  assert.ok(child.progress.pagesRestored.includes('chapter:letter-lagoon'))
  assert.equal(child.progress.pagesRestored.filter((id) => id.startsWith('story-k-p')).length, 12)
  assert.equal(isIslandOpen(pack, 'K', child.progress.lanternsLit, 'sound-shore'), true)
})

test('a new grade 1 child starts with only the first Sound Shore Sound Trail open', () => {
  const pack = loadPack()
  const child = createChildSave({ nickname: 'Sam', avatar: 'boat', grade: '1' })
  const unlocked = unlockedChallengeIds(pack, child, '2026-12-20')

  assert.deepEqual(
    unlocked.filter((id) => id.startsWith('challenge-1-p') || id.startsWith('challenge-1-cluster')),
    ['challenge-1-p1-sound-trail'],
  )
  assert.equal(isIslandOpen(pack, '1', [], 'sound-shore'), true)
  assert.equal(isIslandOpen(pack, '1', [], 'blend-bay'), false)
})

test('passing the last Sound Shore Review Gate lights the lantern and opens Blend Bay', () => {
  const pack = loadPack()
  const child = playChapter(
    pack,
    createChildSave({ nickname: 'Sam', avatar: 'boat', grade: '1' }),
    '1',
    '2026-12-20',
  )

  assert.ok(child.progress.lanternsLit.includes('sound-shore'))
  assert.ok(child.progress.pagesRestored.includes('chapter:sound-shore'))
  assert.equal(child.progress.pagesRestored.filter((id) => id.startsWith('story-1-p')).length, 12)
  assert.equal(isIslandOpen(pack, '1', child.progress.lanternsLit, 'blend-bay'), true)
})
