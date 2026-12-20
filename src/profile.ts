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

export type ChildProgress = {
  currentIsland: string | null
  currentMapNode: string | null
  pagesRestored: string[]
  lanternsLit: string[]
  challengesCompleted: string[]
  reviewGateResults: ReviewGateResult[]
  unlockedNodes: string[]
  skills: Record<string, SkillStatus>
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
    pagesRestored: [],
    lanternsLit: [],
    challengesCompleted: [],
    reviewGateResults: [],
    unlockedNodes: [],
    skills: {},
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

  return ISLAND_LABELS[islandId] ?? islandId
}
