import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { packFromLoadedFiles, type ContentPack } from './content.ts'
import { createChildSave } from './profile.ts'
import { pipWorldLine } from './story.ts'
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

test('the world-map line says an island is waiting before its lantern is lit', () => {
  const pack = loadPack()
  const child = createChildSave({ nickname: 'Rio', avatar: 'owl', grade: '3' })
  const line = pipWorldLine(pack, child)

  assert.match(line, /Story Grove is waiting/)
  assert.doesNotMatch(line, /Story Grove lantern is lit/)
})

test('the world-map line stops saying an island is waiting after its lantern is lit', () => {
  const pack = loadPack()
  let child = createChildSave({ nickname: 'Maya', avatar: 'fox', grade: '2' })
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

  child = {
    ...child,
    progress: {
      ...child.progress,
      currentIsland: 'blend-bay',
    },
  }

  const line = pipWorldLine(pack, child)
  assert.match(line, /Blend Bay lantern is lit/)
  assert.doesNotMatch(line, /Blend Bay is waiting/)
  assert.match(line, /Story Grove is ready/)
})

test('the world-map line for a lit Theme Peak lantern does not say the peak is waiting', () => {
  const pack = loadPack()
  const child = createChildSave({ nickname: 'Ash', avatar: 'lantern', grade: '5' })
  const lit = {
    ...child,
    progress: {
      ...child.progress,
      currentIsland: 'theme-peak',
      lanternsLit: ['theme-peak'],
    },
  }

  const line = pipWorldLine(pack, lit)
  assert.match(line, /Theme Peak lantern is lit/)
  assert.doesNotMatch(line, /Theme Peak is waiting/)
})
