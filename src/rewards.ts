import type { ChallengeRecord } from './content.ts'
import { islandLabel, type ChildProgress } from './profile.ts'

export type StoryCreature = {
  id: string
  name: string
  glyph: string
}

const ISLAND_CREATURES: Record<string, StoryCreature[]> = {
  'letter-lagoon': [
    { id: 'lumi', name: 'Lumi', glyph: '🪼' },
    { id: 'pebble', name: 'Pebble', glyph: '🦀' },
    { id: 'shellie', name: 'Shellie', glyph: '🐚' },
  ],
  'sound-shore': [
    { id: 'ripple', name: 'Ripple', glyph: '🐬' },
    { id: 'echo', name: 'Echo', glyph: '🦭' },
    { id: 'nori', name: 'Nori', glyph: '🐢' },
  ],
  'blend-bay': [
    { id: 'mossly', name: 'Mossly', glyph: '🌿' },
    { id: 'coralyn', name: 'Coralyn', glyph: '🪸' },
    { id: 'tidekin', name: 'Tidekin', glyph: '🐉' },
  ],
  'story-grove': [
    { id: 'fern', name: 'Fern', glyph: '🦊' },
    { id: 'bramble', name: 'Bramble', glyph: '🦔' },
    { id: 'willow', name: 'Willow', glyph: '🦉' },
  ],
  'evidence-ridge': [
    { id: 'cliff', name: 'Cliff', glyph: '🦅' },
    { id: 'quartz', name: 'Quartz', glyph: '💎' },
    { id: 'ridge', name: 'Ridge', glyph: '🐐' },
  ],
  'theme-peak': [
    { id: 'aurora', name: 'Aurora', glyph: '✨' },
    { id: 'summit', name: 'Summit', glyph: '🦌' },
    { id: 'ember', name: 'Ember', glyph: '🔥' },
  ],
}

const LIBRARY_CREATURE: StoryCreature = {
  id: 'harbor-pippin',
  name: 'Pippin',
  glyph: '📖',
}

export function creatureById(id: string): StoryCreature | undefined {
  if (id === LIBRARY_CREATURE.id) {
    return LIBRARY_CREATURE
  }

  for (const creatures of Object.values(ISLAND_CREATURES)) {
    const match = creatures.find((creature) => creature.id === id)
    if (match) {
      return match
    }
  }

  const legacyGate = id.match(/^challenge-(?:k|[1-5])-cluster-(\d+)-review-gate-creature$/)
  if (legacyGate) {
    return undefined
  }

  return undefined
}

export function creatureForReviewGate(challenge: ChallengeRecord): StoryCreature | null {
  if (challenge.challengeType !== 'review-gate' || !challenge.payload.revealsCreature) {
    return null
  }

  const roster = ISLAND_CREATURES[challenge.island]
  if (!roster || !challenge.cluster) {
    return null
  }

  return roster[challenge.cluster - 1] ?? null
}

export function creatureForLibrary(): StoryCreature {
  return LIBRARY_CREATURE
}

export function creatureLabel(id: string): string {
  return creatureById(id)?.name ?? 'A story creature'
}

export function restoredStoryPages(progress: ChildProgress): string[] {
  return progress.pagesRestored.filter((id) => !id.startsWith('chapter:'))
}

export type EarnedRewards = {
  starsAdded: number
  restoredPageId: string | null
  lanternIslandId: string | null
  creatureId: string | null
}

export function emptyEarnedRewards(): EarnedRewards {
  return {
    starsAdded: 0,
    restoredPageId: null,
    lanternIslandId: null,
    creatureId: null,
  }
}

export function earnedRewardsFrom(
  before: ChildProgress,
  after: ChildProgress,
  restoredPageId: string | null,
): EarnedRewards {
  return {
    starsAdded: Math.max(after.rewards.stars - before.rewards.stars, 0),
    restoredPageId,
    lanternIslandId:
      after.lanternsLit.find((islandId) => !before.lanternsLit.includes(islandId)) ?? null,
    creatureId:
      after.rewards.creatures.find((creatureId) => !before.rewards.creatures.includes(creatureId)) ??
      null,
  }
}

export function rewardLines(earned: EarnedRewards, pageTitle: string | null): string[] {
  const lines: string[] = []

  if (earned.restoredPageId) {
    lines.push(
      pageTitle
        ? `Keeper’s Book page restored: ${pageTitle}.`
        : 'A Keeper’s Book page was restored.',
    )
  }

  if (earned.starsAdded > 0) {
    lines.push(
      earned.starsAdded === 1
        ? 'A star for finishing this reading.'
        : `${earned.starsAdded} stars for finishing this reading.`,
    )
  }

  if (earned.creatureId) {
    const creature = creatureById(earned.creatureId)
    lines.push(
      creature
        ? `Story creature found: ${creature.name}.`
        : 'A story creature came out to meet you.',
    )
  }

  if (earned.lanternIslandId) {
    lines.push(`The ${islandLabel(earned.lanternIslandId)} lantern is lit.`)
  }

  return lines
}
