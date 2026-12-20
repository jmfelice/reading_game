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
  assert.ok(afterMeaning.includes('challenge-2-cluster-1-review-gate'))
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

  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
  ]) {
    child = applyChallengeOutcome(pack, child, id, 'complete', today).child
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
  assert.equal(missed.retryChallengeId, 'challenge-2-p1-meaning-check')
  assert.equal(missed.child.progress.lanternsLit.includes('blend-bay'), false)
})

test('passing the island Review Gate lights the lantern and opens the next island', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  for (const id of [
    'challenge-2-p1-sound-trail',
    'challenge-2-p1-page-read',
    'challenge-2-p1-meaning-check',
    'challenge-2-cluster-1-review-gate',
  ]) {
    child = applyChallengeOutcome(pack, child, id, 'complete', today).child
  }

  assert.ok(child.progress.lanternsLit.includes('blend-bay'))
  assert.equal(isIslandOpen(pack, '2', child.progress.lanternsLit, 'story-grove'), true)
})
