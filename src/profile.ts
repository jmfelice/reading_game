export const GRADES = ['K', '1', '2', '3', '4', '5'] as const

export type Grade = (typeof GRADES)[number]

export const AVATARS = [
  { id: 'fox', label: 'Fox', glyph: '🦊' },
  { id: 'lantern', label: 'Lantern', glyph: '🏮' },
  { id: 'shell', label: 'Shell', glyph: '🐚' },
  { id: 'star', label: 'Star', glyph: '⭐' },
  { id: 'boat', label: 'Boat', glyph: '⛵' },
  { id: 'owl', label: 'Owl', glyph: '🦉' },
] as const

export type AvatarId = (typeof AVATARS)[number]['id']

export const GRADE_LABELS: Record<Grade, string> = {
  K: 'Kindergarten',
  '1': 'Grade 1',
  '2': 'Grade 2',
  '3': 'Grade 3',
  '4': 'Grade 4',
  '5': 'Grade 5',
}

export const STARTING_ISLAND: Record<Grade, string> = {
  K: 'letter-lagoon',
  '1': 'sound-shore',
  '2': 'blend-bay',
  '3': 'story-grove',
  '4': 'evidence-ridge',
  '5': 'theme-peak',
}

export const ISLAND_LABELS: Record<string, string> = {
  'letter-lagoon': 'Letter Lagoon',
  'sound-shore': 'Sound Shore',
  'blend-bay': 'Blend Bay',
  'story-grove': 'Story Grove',
  'evidence-ridge': 'Evidence Ridge',
  'theme-peak': 'Theme Peak',
}

export type SkillStatus = 'not_started' | 'practicing' | 'secure'

export type GlowReadRecord = {
  challengeId: string
  wordsCorrectPerMinute: number
  accuracy: number
  recordedAt: string
}

export type ReviewGateResult = {
  gateId: string
  passed: boolean
  recordedAt: string
}

export type MapView = 'world' | 'island' | 'harbor'

export type ChildProgress = {
  currentIsland: string | null
  currentMapNode: string | null
  mapView: MapView
  keepersBookOpened: boolean
  pagesRestored: string[]
  pagesRestoredToday: {
    date: string
    storyIds: string[]
  }
  lanternsLit: string[]
  challengesCompleted: string[]
  reviewGateResults: ReviewGateResult[]
  unlockedNodes: string[]
  skills: Record<string, SkillStatus>
  skillPracticedAt: Record<string, string>
  comprehension: {
    recentAccuracy: number | null
    literalAccuracy: number | null
    inferentialAccuracy: number | null
  }
  readingSpeed: {
    latestWordsCorrectPerMinute: number | null
    latestAccuracy: number | null
    recentGlowReads: GlowReadRecord[]
  }
  vocabulary: {
    wordsMet: string[]
    wordsRecognizedLater: string[]
    wordsStillShaky: string[]
  }
  habit: {
    minutesRead: number
    minutesReadToday: {
      date: string
      minutes: number
    }
    pagesRestored: number
    libraryPagesRead: number
    creaturesFound: string[]
  }
  rewards: {
    stars: number
    creatures: string[]
    cosmetics: string[]
  }
}

export type ChildSave = {
  id: string
  nickname: string
  avatar: AvatarId
  grade: Grade
  createdAt: string
  updatedAt: string
  lastOpenedAt: string | null
  progress: ChildProgress
}

export const NICKNAME_MAX_LENGTH = 16

export function isGrade(value: string): value is Grade {
  return (GRADES as readonly string[]).includes(value)
}

export function isAvatarId(value: string): value is AvatarId {
  return AVATARS.some((avatar) => avatar.id === value)
}

export function avatarById(id: AvatarId) {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0]
}

export function emptyProgress(grade: Grade): ChildProgress {
  return {
    currentIsland: STARTING_ISLAND[grade],
    currentMapNode: null,
    mapView: 'world',
    keepersBookOpened: false,
    pagesRestored: [],
    pagesRestoredToday: {
      date: '',
      storyIds: [],
    },
    lanternsLit: [],
    challengesCompleted: [],
    reviewGateResults: [],
    unlockedNodes: [],
    skills: {},
    skillPracticedAt: {},
    comprehension: {
      recentAccuracy: null,
      literalAccuracy: null,
      inferentialAccuracy: null,
    },
    readingSpeed: {
      latestWordsCorrectPerMinute: null,
      latestAccuracy: null,
      recentGlowReads: [],
    },
    vocabulary: {
      wordsMet: [],
      wordsRecognizedLater: [],
      wordsStillShaky: [],
    },
    habit: {
      minutesRead: 0,
      minutesReadToday: {
        date: '',
        minutes: 0,
      },
      pagesRestored: 0,
      libraryPagesRead: 0,
      creaturesFound: [],
    },
    rewards: {
      stars: 0,
      creatures: [],
      cosmetics: [],
    },
  }
}

export function nicknameError(raw: string): string | null {
  const nickname = raw.trim()

  if (!nickname) {
    return 'Please type a nickname.'
  }

  if (nickname.length > NICKNAME_MAX_LENGTH) {
    return `Keep the nickname to ${NICKNAME_MAX_LENGTH} letters.`
  }

  if (nickname.includes('@') || nickname.includes('.')) {
    return 'Use a nickname, not an email or full name.'
  }

  if (/\s{2,}/.test(nickname) || nickname.includes(' ')) {
    return 'Use one nickname word, not a full name.'
  }

  if (!/^[A-Za-z][A-Za-z'-]*$/.test(nickname)) {
    return 'Use letters only, with no spaces.'
  }

  return null
}

export function createChildSave(input: {
  nickname: string
  avatar: AvatarId
  grade: Grade
}): ChildSave {
  const now = new Date().toISOString()

  return {
    id: crypto.randomUUID(),
    nickname: input.nickname.trim(),
    avatar: input.avatar,
    grade: input.grade,
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: null,
    progress: emptyProgress(input.grade),
  }
}

export function islandLabel(islandId: string | null): string {
  if (!islandId) {
    return 'Not on the map yet'
  }

  if (islandId === 'home-harbor') {
    return 'Home Harbor'
  }

  return ISLAND_LABELS[islandId] ?? islandId
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter((item): item is string => typeof item === 'string')
}

function asGlowReads(value: unknown): GlowReadRecord[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') {
      return []
    }

    const record = item as Partial<GlowReadRecord>
    if (
      typeof record.challengeId !== 'string' ||
      typeof record.wordsCorrectPerMinute !== 'number' ||
      typeof record.accuracy !== 'number' ||
      typeof record.recordedAt !== 'string'
    ) {
      return []
    }

    return [
      {
        challengeId: record.challengeId,
        wordsCorrectPerMinute: record.wordsCorrectPerMinute,
        accuracy: record.accuracy,
        recordedAt: record.recordedAt,
      },
    ]
  })
}

function asNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function asTodayMinutes(
  value: unknown,
  empty: { date: string; minutes: number },
): { date: string; minutes: number } {
  if (!value || typeof value !== 'object') {
    return empty
  }

  const record = value as { date?: unknown; minutes?: unknown }
  return {
    date: typeof record.date === 'string' ? record.date : empty.date,
    minutes:
      typeof record.minutes === 'number' && Number.isFinite(record.minutes)
        ? record.minutes
        : empty.minutes,
  }
}

function asSkillPracticeDates(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }

  const dates: Record<string, string> = {}
  for (const [skillId, stamped] of Object.entries(value as Record<string, unknown>)) {
    if (typeof stamped === 'string' && stamped) {
      dates[skillId] = stamped
    }
  }
  return dates
}

export function hydrateProgress(grade: Grade, stored: unknown): ChildProgress {
  const empty = emptyProgress(grade)
  if (!stored || typeof stored !== 'object') {
    return empty
  }

  const progress = stored as Partial<ChildProgress> & Record<string, unknown>
  const todayPages =
    progress.pagesRestoredToday && typeof progress.pagesRestoredToday === 'object'
      ? progress.pagesRestoredToday
      : empty.pagesRestoredToday

  return {
    ...empty,
    ...progress,
    currentIsland:
      typeof progress.currentIsland === 'string' ? progress.currentIsland : empty.currentIsland,
    currentMapNode:
      typeof progress.currentMapNode === 'string' ? progress.currentMapNode : empty.currentMapNode,
    mapView:
      progress.mapView === 'island' || progress.mapView === 'harbor' || progress.mapView === 'world'
        ? progress.mapView
        : empty.mapView,
    keepersBookOpened: progress.keepersBookOpened === true,
    pagesRestored: asStringArray(progress.pagesRestored),
    pagesRestoredToday: {
      date: typeof todayPages.date === 'string' ? todayPages.date : '',
      storyIds: asStringArray(todayPages.storyIds),
    },
    lanternsLit: asStringArray(progress.lanternsLit),
    challengesCompleted: asStringArray(progress.challengesCompleted),
    reviewGateResults: Array.isArray(progress.reviewGateResults)
      ? progress.reviewGateResults
      : [],
    unlockedNodes: asStringArray(progress.unlockedNodes),
    skills:
      progress.skills && typeof progress.skills === 'object' ? progress.skills : empty.skills,
    skillPracticedAt: asSkillPracticeDates(progress.skillPracticedAt),
    comprehension: {
      ...empty.comprehension,
      ...(progress.comprehension ?? {}),
    },
    readingSpeed: {
      latestWordsCorrectPerMinute: asNullableNumber(
        progress.readingSpeed?.latestWordsCorrectPerMinute,
      ),
      latestAccuracy: asNullableNumber(progress.readingSpeed?.latestAccuracy),
      recentGlowReads: asGlowReads(progress.readingSpeed?.recentGlowReads).slice(-8),
    },
    vocabulary: {
      wordsMet: asStringArray(progress.vocabulary?.wordsMet),
      wordsRecognizedLater: asStringArray(progress.vocabulary?.wordsRecognizedLater),
      wordsStillShaky: asStringArray(progress.vocabulary?.wordsStillShaky),
    },
    habit: {
      ...empty.habit,
      ...(progress.habit ?? {}),
      minutesRead:
        typeof progress.habit?.minutesRead === 'number' && Number.isFinite(progress.habit.minutesRead)
          ? progress.habit.minutesRead
          : empty.habit.minutesRead,
      minutesReadToday: asTodayMinutes(progress.habit?.minutesReadToday, empty.habit.minutesReadToday),
      creaturesFound: asStringArray(progress.habit?.creaturesFound),
    },
    rewards: {
      ...empty.rewards,
      ...(progress.rewards ?? {}),
      creatures: asStringArray(progress.rewards?.creatures),
      cosmetics: asStringArray(progress.rewards?.cosmetics),
    },
  }
}

export function hydrateChildSave(child: ChildSave): ChildSave {
  return {
    ...child,
    progress: hydrateProgress(child.grade, child.progress),
  }
}
