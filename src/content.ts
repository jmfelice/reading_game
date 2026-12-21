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

export function pathChallengeLabel(challengeType: ChallengeType, grade: Grade): string {
  if (challengeType === 'sound-trail') {
    return grade === '3' || grade === '4' || grade === '5' ? 'Read It Another Way' : 'Pick the Sound'
  }
  if (challengeType === 'page-read') {
    return 'Words Falling'
  }
  if (challengeType === 'word-chest') {
    return 'Word Picking Game'
  }
  if (challengeType === 'meaning-check') {
    return 'Find a Word'
  }
  if (challengeType === 'glow-read') {
    return 'Speed Reading'
  }
  return CHALLENGE_TYPE_LABELS[challengeType]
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

export type VocabularyItem = {
  word: string
  kidMeaning: string
  solCodes: string[]
  returnsLater: boolean
}

export type TappableWord = {
  word: string
  kidMeaning: string
  solCodes: string[]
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
  textType: 'literary' | 'informational'
  heading: string
  passageText: string
  pairedText: string
  sentences: string[]
  tappableWords: TappableWord[]
  vocabulary: VocabularyItem[]
  speakerOnEveryPage: boolean
  readAloud: 'required' | 'supported' | 'optional'
  libraryPage: boolean
}

export type ChallengeUnlock = {
  opensAfter: string[]
  opensNodes: string[]
  retryChallengeId: string | null
  notes: string | null
}

export type ChoiceRecord = {
  id: string
  label: string
  pictureHint: string | null
  correct: boolean
}

export type QuestionKind =
  | 'literal'
  | 'inferential'
  | 'vocabulary'
  | 'foundations'
  | 'evidence'
  | 'retell'
  | 'fluency'

export type QuestionRecord = {
  id: string
  solCodes: string[]
  skillIds: string[]
  kind: QuestionKind
  prompt: string
  spokenPrompt: string | null
  responseType: string
  choices: ChoiceRecord[]
  evidenceSpan: string | null
}

export type TrailItem = {
  id: string
  task: string
  target: string
  choices: ChoiceRecord[]
  solCodes: string[]
}

export type ChallengePayload = {
  trailKind: string | null
  items: TrailItem[]
  mode: string | null
  highlightWords: boolean
  tappableVocabulary: boolean
  closingCheck: boolean
  passageSource: string | null
  twinPassage: string | null
  recordWordsCorrectPerMinute: boolean
  speedUnlocksNextNode: boolean
  encouragement: string | null
  words: string[]
  task: string | null
  focus: string | null
  clusterPageIds: string[]
  newPageText: string | null
  mixedChecks: string[]
  revealsCreature: boolean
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
  learningGoals: string[]
  solCodes: string[]
  skillIds: string[]
  records: string[]
  unlock: ChallengeUnlock
  questions: QuestionRecord[]
  payload: ChallengePayload
  clusterPageIds: string[]
  retryHint: string | null
}

export type SkillRecord = {
  id: string
  solCode: string
  strand: string
  grade: Grade
  title: string
  summary: string
}

export type ContentPack = {
  islands: IslandRecord[]
  storyBeats: StoryBeatRecord[]
  stories: StoryRecord[]
  challenges: ChallengeRecord[]
  skills: SkillRecord[]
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

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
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

function parseVocabulary(value: unknown): VocabularyItem[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => {
      if (!isRecord(item) || typeof item.word !== 'string') {
        return null
      }

      return {
        word: item.word,
        kidMeaning: asString(item.kidMeaning),
        solCodes: asStringArray(item.solCodes),
        returnsLater: item.returnsLater === true,
      }
    })
    .filter((item): item is VocabularyItem => item !== null)
}

function parseTappableWords(value: unknown): TappableWord[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => {
      if (!isRecord(item) || typeof item.word !== 'string') {
        return null
      }

      return {
        word: item.word,
        kidMeaning: asString(item.kidMeaning),
        solCodes: asStringArray(item.solCodes),
      }
    })
    .filter((item): item is TappableWord => item !== null)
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
  const audio = isRecord(value.audioCues) ? value.audioCues : null
  const readAloud = asString(audio?.readAloud, 'optional')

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
    textType: value.textType === 'informational' ? 'informational' : 'literary',
    heading: passage ? asString(passage.heading) : '',
    passageText: passage ? asString(passage.text) : '',
    pairedText: passage ? asString(passage.pairedText) : '',
    sentences: passage ? asStringArray(passage.sentences) : [],
    tappableWords: passage ? parseTappableWords(passage.tappableWords) : [],
    vocabulary: parseVocabulary(value.vocabulary),
    speakerOnEveryPage: asBoolean(audio?.speakerOnEveryPage),
    readAloud:
      readAloud === 'required' || readAloud === 'supported' ? readAloud : 'optional',
    libraryPage: value.libraryPage === true,
  }
}

function parseChoice(value: unknown): ChoiceRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.label !== 'string') {
    return null
  }

  return {
    id: value.id,
    label: value.label,
    pictureHint: typeof value.pictureHint === 'string' ? value.pictureHint : null,
    correct: value.correct === true,
  }
}

function parseQuestion(value: unknown): QuestionRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  const kind = asString(value.kind, 'literal') as QuestionKind

  return {
    id: value.id,
    solCodes: asStringArray(value.solCodes),
    skillIds: asStringArray(value.skillIds),
    kind,
    prompt: asString(value.prompt, 'Answer this question.'),
    spokenPrompt: typeof value.spokenPrompt === 'string' ? value.spokenPrompt : null,
    responseType: asString(value.responseType, 'text-choice'),
    choices: Array.isArray(value.choices)
      ? value.choices.map(parseChoice).filter((item): item is ChoiceRecord => item !== null)
      : [],
    evidenceSpan: typeof value.evidenceSpan === 'string' ? value.evidenceSpan : null,
  }
}

function parseTrailItem(value: unknown): TrailItem | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  return {
    id: value.id,
    task: asString(value.task, 'Read this item.'),
    target: asString(value.target),
    choices: Array.isArray(value.choices)
      ? value.choices.map(parseChoice).filter((item): item is ChoiceRecord => item !== null)
      : [],
    solCodes: asStringArray(value.solCodes),
  }
}

function emptyPayload(): ChallengePayload {
  return {
    trailKind: null,
    items: [],
    mode: null,
    highlightWords: false,
    tappableVocabulary: false,
    closingCheck: false,
    passageSource: null,
    twinPassage: null,
    recordWordsCorrectPerMinute: false,
    speedUnlocksNextNode: false,
    encouragement: null,
    words: [],
    task: null,
    focus: null,
    clusterPageIds: [],
    newPageText: null,
    mixedChecks: [],
    revealsCreature: false,
  }
}

function parsePayload(value: unknown): ChallengePayload {
  const payload = emptyPayload()
  if (!isRecord(value)) {
    return payload
  }

  return {
    trailKind: typeof value.trailKind === 'string' ? value.trailKind : null,
    items: Array.isArray(value.items)
      ? value.items.map(parseTrailItem).filter((item): item is TrailItem => item !== null)
      : [],
    mode: typeof value.mode === 'string' ? value.mode : null,
    highlightWords: value.highlightWords === true,
    tappableVocabulary: value.tappableVocabulary === true,
    closingCheck: value.closingCheck === true,
    passageSource: typeof value.passageSource === 'string' ? value.passageSource : null,
    twinPassage: typeof value.twinPassage === 'string' ? value.twinPassage : null,
    recordWordsCorrectPerMinute: value.recordWordsCorrectPerMinute === true,
    speedUnlocksNextNode: value.speedUnlocksNextNode === true,
    encouragement: typeof value.encouragement === 'string' ? value.encouragement : null,
    words: asStringArray(value.words),
    task: typeof value.task === 'string' ? value.task : null,
    focus: typeof value.focus === 'string' ? value.focus : null,
    clusterPageIds: asStringArray(value.clusterPageIds),
    newPageText: typeof value.newPageText === 'string' ? value.newPageText : null,
    mixedChecks: asStringArray(value.mixedChecks),
    revealsCreature: value.revealsCreature === true,
  }
}

function parseSkill(value: unknown): SkillRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  return {
    id: value.id,
    solCode: asString(value.solCode),
    strand: asString(value.strand),
    grade: asString(value.grade, '2') as Grade,
    title: asString(value.title, value.id),
    summary: asString(value.summary),
  }
}

function parseChallenge(value: unknown): ChallengeRecord | null {
  if (!isRecord(value) || typeof value.id !== 'string') {
    return null
  }

  const unlock = isRecord(value.unlock) ? value.unlock : {}
  const payload = parsePayload(value.payload)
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
    learningGoals: asStringArray(value.learningGoals),
    solCodes: asStringArray(value.solCodes),
    skillIds: asStringArray(value.skillIds),
    records: asStringArray(value.records),
    unlock: {
      opensAfter: asStringArray(unlock.opensAfter),
      opensNodes: asStringArray(unlock.opensNodes),
      retryChallengeId:
        typeof unlock.retryChallengeId === 'string' ? unlock.retryChallengeId : null,
      notes: typeof unlock.notes === 'string' ? unlock.notes : null,
    },
    questions: Array.isArray(value.questions)
      ? value.questions.map(parseQuestion).filter((item): item is QuestionRecord => item !== null)
      : [],
    payload,
    clusterPageIds: payload.clusterPageIds,
    retryHint: payload.encouragement,
  }
}

export function packFromLoadedFiles(files: LoadedContentFile[]): ContentPack {
  const index = fileBySuffix(files, 'content/index.json')
  const storyFiles = files.filter(
    (file) => file.path.endsWith('stories.json') && !file.path.includes('/schema/'),
  )
  const challengeFiles = files.filter(
    (file) => file.path.endsWith('challenges.json') && !file.path.includes('/schema/'),
  )
  const skillFile = fileBySuffix(files, 'content/skills.json')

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
    stories: storyFiles
      .flatMap((file) => collectionRecords(file.data))
      .map(parseStory)
      .filter((item): item is StoryRecord => item !== null),
    challenges: challengeFiles
      .flatMap((file) => collectionRecords(file.data))
      .map(parseChallenge)
      .filter((item): item is ChallengeRecord => item !== null)
      .sort((left, right) => left.orderOnPath - right.orderOnPath || left.id.localeCompare(right.id)),
    skills: collectionRecords(skillFile)
      .map(parseSkill)
      .filter((item): item is SkillRecord => item !== null),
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

export function kidMeaningForWord(story: StoryRecord | undefined, word: string): string | null {
  if (!story) {
    return null
  }

  const needle = word.toLowerCase()
  const tapped = story.tappableWords.find((item) => item.word.toLowerCase() === needle)
  if (tapped?.kidMeaning) {
    return tapped.kidMeaning
  }

  const listed = story.vocabulary.find((item) => item.word.toLowerCase() === needle)
  return listed?.kidMeaning || null
}

export function storyWordsOnPage(story: StoryRecord | undefined): string[] {
  if (!story) {
    return []
  }

  const words: string[] = []
  const seen = new Set<string>()
  for (const item of [...story.vocabulary, ...story.tappableWords]) {
    const key = item.word.trim().toLowerCase()
    if (!key || seen.has(key)) {
      continue
    }
    seen.add(key)
    words.push(item.word.trim())
  }
  return words
}

const PAGE_WORD_CHALLENGES = new Set([
  'page-read',
  'glow-read',
  'meaning-check',
  'review-gate',
  'library-page',
])

export function challengeMeetsStoryWords(challengeType: string): boolean {
  return PAGE_WORD_CHALLENGES.has(challengeType)
}

export function glowingWords(story: StoryRecord | undefined, extraWords: string[] = []): Set<string> {
  const words = new Set<string>()
  for (const item of story?.tappableWords ?? []) {
    words.add(item.word.toLowerCase())
  }
  for (const item of story?.vocabulary ?? []) {
    words.add(item.word.toLowerCase())
  }
  for (const word of extraWords) {
    words.add(word.toLowerCase())
  }
  return words
}
