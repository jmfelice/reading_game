import type { LoadedContentFile } from './loadContent.ts'
import type { Grade } from './profile.ts'

export const GRADE_ISLAND_IDS = [
  'letter-lagoon',
  'sound-shore',
  'blend-bay',
  'story-grove',
  'evidence-ridge',
  'theme-peak',
] as const

export type GradeIslandId = (typeof GRADE_ISLAND_IDS)[number]
export type IslandId = GradeIslandId | 'home-harbor'

export const CHALLENGE_TYPES = [
  'sound-trail',
  'page-read',
  'glow-read',
  'word-chest',
  'meaning-check',
  'review-gate',
  'library-page',
] as const

export type ChallengeType = (typeof CHALLENGE_TYPES)[number]

export const CHALLENGE_TYPE_LABELS: Record<ChallengeType, string> = {
  'sound-trail': 'Sound Trail',
  'page-read': 'Page Read',
  'glow-read': 'Glow Read',
  'word-chest': 'Word Chest',
  'meaning-check': 'Meaning Check',
  'review-gate': 'Review Gate',
  'library-page': 'Library Page',
}

export type IslandRecord = {
  id: GradeIslandId
  name: string
  grade: Grade
  chapter: number
  storyBeat: string
}

export type StoryBeatRecord = {
  id: string
  summary: string
}

export type StoryRecord = {
  id: string
  grade: Grade
  island: IslandId
  chapter: number | null
  pageNumber: number | null
  cluster: number | null
  storyBeat: string
  pageBeat: string
  title: string
  passageText: string
  libraryPage: boolean
}

export type ChallengeUnlock = {
  opensAfter: string[]
  opensNodes: string[]
  retryChallengeId: string | null
  notes: string | null
}

export type ChallengeRecord = {
  id: string
  challengeType: ChallengeType
  grade: Grade
  island: IslandId
  storyId: string
  storyBeat: string
  pageNumber: number | null
  cluster: number | null
  mapNodeId: string
  orderOnPath: number
  prompt: string
  spokenPrompt: string | null
  required: boolean
  passCondition: 'comprehension' | 'completion' | 'fluency-practice'
  unlock: ChallengeUnlock
  clusterPageIds: string[]
  retryHint: string | null
}

export type ContentPack = {
  islands: IslandRecord[]
  storyBeats: StoryBeatRecord[]
  stories: StoryRecord[]
  challenges: ChallengeRecord[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter((item): item is string => typeof item === 'string')
}

function fileBySuffix(files: LoadedContentFile[], suffix: string): unknown {
  const match = files.find((file) => file.path.endsWith(suffix))
  return match?.data
}

function collectionRecords(value: unknown): unknown[] {
  if (Array.isArray(value)) {
    return value
  }

  if (isRecord(value) && Array.isArray(value.records)) {
    return value.records
  }

  return []
}

function parseIsland(value: unknown): IslandRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  if (!(GRADE_ISLAND_IDS as readonly string[]).includes(value.id)) {
    return null
  }

  return {
    id: value.id as GradeIslandId,
    name: asString(value.name, value.id),
    grade: asString(value.grade, '2') as Grade,
    chapter: asNumber(value.chapter) ?? 1,
    storyBeat: asString(value.storyBeat),
  }
}

function parseStory(value: unknown): StoryRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  const passage = isRecord(value.passage) ? value.passage : null

  return {
    id: value.id,
    grade: asString(value.grade, '2') as Grade,
    island: asString(value.island, 'home-harbor') as IslandId,
    chapter: asNumber(value.chapter),
    pageNumber: asNumber(value.pageNumber),
    cluster: asNumber(value.cluster),
    storyBeat: asString(value.storyBeat),
    pageBeat: asString(value.pageBeat),
    title: asString(value.title, value.id),
    passageText: passage ? asString(passage.text) : '',
    libraryPage: value.libraryPage === true,
  }
}

function parseChallenge(value: unknown): ChallengeRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  const unlock = isRecord(value.unlock) ? value.unlock : {}
  const payload = isRecord(value.payload) ? value.payload : {}
  const challengeType = asString(value.challengeType) as ChallengeType

  return {
    id: value.id,
    challengeType,
    grade: asString(value.grade, '2') as Grade,
    island: asString(value.island, 'home-harbor') as IslandId,
    storyId: asString(value.storyId),
    storyBeat: asString(value.storyBeat),
    pageNumber: asNumber(value.pageNumber),
    cluster: asNumber(value.cluster),
    mapNodeId: asString(value.mapNodeId, value.id),
    orderOnPath: asNumber(value.orderOnPath) ?? 99,
    prompt: asString(value.prompt, 'Try this challenge.'),
    spokenPrompt: typeof value.spokenPrompt === 'string' ? value.spokenPrompt : null,
    required: value.required !== false,
    passCondition:
      value.passCondition === 'comprehension' || value.passCondition === 'fluency-practice'
        ? value.passCondition
        : 'completion',
    unlock: {
      opensAfter: asStringArray(unlock.opensAfter),
      opensNodes: asStringArray(unlock.opensNodes),
      retryChallengeId:
        typeof unlock.retryChallengeId === 'string' ? unlock.retryChallengeId : null,
      notes: typeof unlock.notes === 'string' ? unlock.notes : null,
    },
    clusterPageIds: asStringArray(payload.clusterPageIds),
    retryHint: typeof payload.encouragement === 'string' ? payload.encouragement : null,
  }
}

export function packFromLoadedFiles(files: LoadedContentFile[]): ContentPack {
  const index = fileBySuffix(files, 'content/index.json')
  const storiesFile = fileBySuffix(files, 'content/examples/stories.json')
  const challengesFile = fileBySuffix(files, 'content/examples/challenges.json')

  const islands = isRecord(index)
    ? collectionRecords(index.islands).map(parseIsland).filter((item): item is IslandRecord => item !== null)
    : []
  const storyBeats = isRecord(index)
    ? collectionRecords(index.storyBeats)
        .map((item) => {
          if (!isRecord(item) || typeof item.id !== 'string') {
            return null
          }

          return { id: item.id, summary: asString(item.summary) }
        })
        .filter((item): item is StoryBeatRecord => item !== null)
    : []

  return {
    islands,
    storyBeats,
    stories: collectionRecords(storiesFile)
      .map(parseStory)
      .filter((item): item is StoryRecord => item !== null),
    challenges: collectionRecords(challengesFile)
      .map(parseChallenge)
      .filter((item): item is ChallengeRecord => item !== null)
      .sort((left, right) => left.orderOnPath - right.orderOnPath || left.id.localeCompare(right.id)),
  }
}

export function storyById(pack: ContentPack, storyId: string): StoryRecord | undefined {
  return pack.stories.find((story) => story.id === storyId)
}

export function challengeById(pack: ContentPack, challengeId: string): ChallengeRecord | undefined {
  return pack.challenges.find((challenge) => challenge.id === challengeId)
}

export function islandById(pack: ContentPack, islandId: string): IslandRecord | undefined {
  return pack.islands.find((island) => island.id === islandId)
}

export function storyBeatSummary(pack: ContentPack, beatId: string): string {
  return pack.storyBeats.find((beat) => beat.id === beatId)?.summary ?? ''
}

export function islandChallenges(pack: ContentPack, islandId: string): ChallengeRecord[] {
  return pack.challenges
    .filter((challenge) => challenge.island === islandId)
    .sort((left, right) => left.orderOnPath - right.orderOnPath || left.id.localeCompare(right.id))
}

export function libraryChallengeForGrade(
  pack: ContentPack,
  grade: Grade,
): ChallengeRecord | undefined {
  return pack.challenges.find(
    (challenge) => challenge.challengeType === 'library-page' && challenge.grade === grade,
  )
}
