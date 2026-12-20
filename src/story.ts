import type { ContentPack, IslandRecord } from './content.ts'
import { islandById, storyBeatSummary } from './content.ts'
import { islandLabel, type ChildSave, type Grade } from './profile.ts'

export function todayKey(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function keepersBookOpening(nickname: string): string[] {
  return [
    `Welcome, ${nickname}. I am Pip.`,
    'The Lantern Isles once stayed bright because island lanterns were lit from the Keeper’s Book.',
    'Page by page, those stories have gone dim, and a soft fog called the Hush has settled over the water.',
    'You are a new Lantern Keeper. Read each lost page clearly, understand it, and carry its light back to the island lantern.',
    'I will point to the next glowing challenge. The reading is yours.',
  ]
}

export function pipWorldLine(pack: ContentPack, child: ChildSave): string {
  const island = islandById(pack, child.progress.currentIsland ?? '')
  const beat = island ? storyBeatSummary(pack, island.storyBeat) : ''
  const islandName = islandLabel(child.progress.currentIsland)

  if (island && child.progress.lanternsLit.includes(island.id)) {
    const index = pack.islands.findIndex((item) => item.id === island.id)
    const nextIsland = index >= 0 ? pack.islands[index + 1] : undefined
    if (nextIsland) {
      const nextBeat = storyBeatSummary(pack, nextIsland.storyBeat)
      return `${child.nickname}, the ${island.name} lantern is lit. ${nextIsland.name} is ready. ${nextBeat}`
    }

    return `${child.nickname}, the ${island.name} lantern is lit. The harbor can rest in the restored light.`
  }

  if (beat) {
    return `${child.nickname}, ${islandName} is waiting. ${beat}`
  }

  return `${child.nickname}, the harbor lantern is waiting. Pick an island and restore a page.`
}

export function pipIslandLine(
  pack: ContentPack,
  island: IslandRecord,
  nextChallengePrompt: string | null,
): string {
  const beat = storyBeatSummary(pack, island.storyBeat)

  if (nextChallengePrompt) {
    return `The ${island.name} lantern is waiting for this page. ${beat} Next: ${nextChallengePrompt}`
  }

  return `${island.name} is quiet for now. ${beat}`
}

export function pipLockedNodeLine(neededTitle: string | null): string {
  if (neededTitle) {
    return `That lantern is still dim. First, finish ${neededTitle}.`
  }

  return 'That lantern is still dim. First, finish the page that comes before it.'
}

export function pipLockedIslandLine(neededIslandName: string): string {
  return `That island is still in the Hush. Light the ${neededIslandName} lantern first.`
}

export function pipLibraryLockedLine(): string {
  return 'The harbor library opens after you restore one required page today.'
}

export function resultLine(challengeType: string, passed: boolean): string {
  if (!passed) {
    return 'That page needs one more try. Pip will point to the skill to practice.'
  }

  if (challengeType === 'glow-read') {
    return 'That page glowed brighter.'
  }

  if (challengeType === 'word-chest') {
    return 'Those words are in your chest now.'
  }

  if (challengeType === 'meaning-check') {
    return 'The page glowed, and its light is ready for the lantern.'
  }

  if (challengeType === 'review-gate') {
    return 'The gate opened. The next stretch of the path is ready.'
  }

  if (challengeType === 'library-page') {
    return 'You read a free page. The required path stays the same.'
  }

  return 'This lantern is lit. The map is waiting.'
}

export function stopOfferLine(): string {
  return 'The lantern is lit for today. You can stop, or keep going.'
}

export function gradeIslandName(grade: Grade): string {
  return islandLabel(
    {
      K: 'letter-lagoon',
      '1': 'sound-shore',
      '2': 'blend-bay',
      '3': 'story-grove',
      '4': 'evidence-ridge',
      '5': 'theme-peak',
    }[grade],
  )
}
