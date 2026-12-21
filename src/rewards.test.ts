import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave, type ChildSave } from './profile.ts'
import { applyChallengeOutcome, unlockedChallengeIds } from './unlocks.ts'
import { creatureForReviewGate, restoredStoryPages } from './rewards.ts'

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

function gradeTwoChild(): ChildSave {
  return createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
}

test('finishing a page restores a Keeper’s Book page and awards a star', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today).child
  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-p1-meaning-check',
    'complete',
    today,
  )

  assert.equal(finished.earned.restoredPageId, 'story-2-p1-map-in-sand')
  assert.equal(finished.earned.starsAdded, 1)
  assert.ok(finished.child.progress.pagesRestored.includes('story-2-p1-map-in-sand'))
  assert.equal(finished.child.progress.rewards.stars, 3)
  assert.equal(restoredStoryPages(finished.child.progress).length, 1)
  assert.equal(finished.child.progress.lanternsLit.length, 0)
})

test('a missed Meaning Check does not restore a page or award a star', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today).child
  const missed = applyChallengeOutcome(pack, child, 'challenge-2-p1-meaning-check', 'miss', today)

  assert.equal(missed.earned.starsAdded, 0)
  assert.equal(missed.earned.restoredPageId, null)
  assert.equal(missed.child.progress.pagesRestored.includes('story-2-p1-map-in-sand'), false)
  assert.equal(missed.child.progress.rewards.stars, 2)
})

test('a passed Review Gate reveals a named story creature', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  for (const page of [1, 2, 3, 4]) {
    for (const type of ['sound-trail', 'page-read', 'meaning-check']) {
      child = applyChallengeOutcome(pack, child, `challenge-2-p${page}-${type}`, 'complete', today).child
    }
  }

  const gate = pack.challenges.find((item) => item.id === 'challenge-2-cluster-1-review-gate')
  assert.equal(creatureForReviewGate(gate!)?.name, 'Mossly')

  const finished = applyChallengeOutcome(
    pack,
    child,
    'challenge-2-cluster-1-review-gate',
    'complete',
    today,
  )

  assert.equal(finished.earned.creatureId, 'mossly')
  assert.ok(finished.child.progress.rewards.creatures.includes('mossly'))
  assert.equal(finished.child.progress.lanternsLit.includes('blend-bay'), false)
})

test('the last Review Gate lights the island lantern without letting stars skip a lock', () => {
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
  assert.ok(child.progress.rewards.stars > 0)
  assert.deepEqual(child.progress.rewards.creatures, ['mossly', 'coralyn', 'tidekin'])
  assert.equal(unlockedChallengeIds(pack, child, today).includes('challenge-3-p1-words-falling'), true)
})

test('stars from a first page do not open a later island', () => {
  const pack = loadPack()
  let child = gradeTwoChild()
  const today = '2026-12-20'

  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-sound-trail', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-page-read', 'complete', today).child
  child = applyChallengeOutcome(pack, child, 'challenge-2-p1-meaning-check', 'complete', today).child

  assert.ok(child.progress.rewards.stars > 0)
  assert.equal(child.progress.lanternsLit.includes('blend-bay'), false)
})
