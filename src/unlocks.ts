import {
  challengeById,
  challengeMeetsStoryWords,
  islandById,
  islandChallenges,
  storyById,
  storyWordsOnPage,
  type ChallengeRecord,
  type ContentPack,
} from './content.ts'
import {
  STARTING_ISLAND,
  type ChildProgress,
  type ChildSave,
  type Grade,
  type SkillStatus,
} from './profile.ts'
import {
  creatureForLibrary,
  creatureForReviewGate,
  earnedRewardsFrom,
  emptyEarnedRewards,
  type EarnedRewards,
} from './rewards.ts'
import {
  mergeWordLists,
  removeWords,
  rollingAccuracy,
  type ChallengePlayDetails,
} from './scoring.ts'
import { todayKey } from './story.ts'

export type NodeStatus = 'locked' | 'open' | 'lit'

function unique(ids: string[]): string[] {
  return [...new Set(ids)]
}

function completedSet(progress: ChildProgress): Set<string> {
  return new Set(progress.challengesCompleted)
}

function meaningCheckForStory(
  pack: ContentPack,
  storyId: string,
): ChallengeRecord | undefined {
  return pack.challenges.find(
    (challenge) => challenge.storyId === storyId && challenge.challengeType === 'meaning-check',
  )
}

function pageReadForStory(pack: ContentPack, storyId: string): ChallengeRecord | undefined {
  return pack.challenges.find(
    (challenge) => challenge.storyId === storyId && challenge.challengeType === 'page-read',
  )
}

export function islandOrder(pack: ContentPack): string[] {
  return pack.islands.map((island) => island.id)
}

export function gradeIslandIndex(pack: ContentPack, grade: Grade): number {
  return islandOrder(pack).indexOf(STARTING_ISLAND[grade])
}

export function isIslandOpen(
  pack: ContentPack,
  grade: Grade,
  lanternsLit: string[],
  islandId: string,
): boolean {
  if (islandId === 'home-harbor') {
    return true
  }

  const order = islandOrder(pack)
  const targetIndex = order.indexOf(islandId)
  const childIndex = gradeIslandIndex(pack, grade)

  if (targetIndex < 0 || childIndex < 0) {
    return false
  }

  if (targetIndex <= childIndex) {
    return true
  }

  const previousIsland = order[targetIndex - 1]
  return !!previousIsland && lanternsLit.includes(previousIsland)
}

export function pagesRestoredToday(progress: ChildProgress, today = todayKey()): string[] {
  if (progress.pagesRestoredToday.date !== today) {
    return []
  }

  return progress.pagesRestoredToday.storyIds
}

export function isLibraryOpen(progress: ChildProgress, today = todayKey()): boolean {
  return pagesRestoredToday(progress, today).length >= 1
}

function clusterMeaningChecks(pack: ContentPack, challenge: ChallengeRecord): string[] {
  const pageIds =
    challenge.clusterPageIds.length > 0
      ? challenge.clusterPageIds
      : pack.stories
          .filter(
            (story) =>
              story.island === challenge.island &&
              story.cluster === challenge.cluster &&
              !story.libraryPage,
          )
          .map((story) => story.id)

  return pageIds
    .map((storyId) => meaningCheckForStory(pack, storyId)?.id)
    .filter((id): id is string => typeof id === 'string')
}

function previousClusterReviewGate(pack: ContentPack, challenge: ChallengeRecord): string[] {
  if (!challenge.pageNumber || challenge.pageNumber <= 1 || challenge.island === 'home-harbor') {
    return []
  }

  const pageNodes = islandChallenges(pack, challenge.island).filter(
    (node) => node.pageNumber === challenge.pageNumber,
  )
  if (pageNodes[0]?.id !== challenge.id) {
    return []
  }

  const previousStory = pack.stories.find(
    (story) =>
      story.island === challenge.island && story.pageNumber === challenge.pageNumber! - 1,
  )
  const currentStory = pack.stories.find(
    (story) => story.island === challenge.island && story.pageNumber === challenge.pageNumber,
  )
  if (!previousStory?.cluster || !currentStory?.cluster || previousStory.cluster === currentStory.cluster) {
    return []
  }

  const gate = islandChallenges(pack, challenge.island).find(
    (node) => node.challengeType === 'review-gate' && node.cluster === previousStory.cluster,
  )
  return gate ? [gate.id] : []
}

function previousPageMeaningChecks(pack: ContentPack, challenge: ChallengeRecord): string[] {
  if (!challenge.pageNumber || challenge.pageNumber <= 1 || challenge.island === 'home-harbor') {
    return []
  }

  const pageNodes = islandChallenges(pack, challenge.island).filter(
    (node) => node.pageNumber === challenge.pageNumber,
  )
  if (pageNodes[0]?.id !== challenge.id) {
    return []
  }

  return pack.stories
    .filter(
      (story) =>
        story.island === challenge.island && story.pageNumber === challenge.pageNumber! - 1,
    )
    .map((story) => meaningCheckForStory(pack, story.id)?.id)
    .filter((id): id is string => typeof id === 'string')
}

export function prerequisitesFor(pack: ContentPack, challenge: ChallengeRecord): string[] {
  const extra: string[] = []

  if (challenge.challengeType === 'meaning-check' || challenge.challengeType === 'word-chest') {
    const pageRead = pageReadForStory(pack, challenge.storyId)
    if (pageRead) {
      extra.push(pageRead.id)
    }
  }

  if (challenge.challengeType === 'glow-read') {
    const meaning = meaningCheckForStory(pack, challenge.storyId)
    if (meaning) {
      extra.push(meaning.id)
    }
  }

  if (challenge.challengeType === 'review-gate') {
    extra.push(...clusterMeaningChecks(pack, challenge))
  }

  extra.push(...previousPageMeaningChecks(pack, challenge))
  extra.push(...previousClusterReviewGate(pack, challenge))

  return unique([...challenge.unlock.opensAfter, ...extra])
}

export function unlockedChallengeIds(
  pack: ContentPack,
  child: ChildSave,
  today = todayKey(),
): string[] {
  const done = completedSet(child.progress)
  const unlocked: string[] = []

  for (const challenge of pack.challenges) {
    if (challenge.challengeType === 'library-page') {
      if (challenge.grade === child.grade && isLibraryOpen(child.progress, today)) {
        unlocked.push(challenge.id)
      }
      continue
    }

    if (!isIslandOpen(pack, child.grade, child.progress.lanternsLit, challenge.island)) {
      continue
    }

    const needed = prerequisitesFor(pack, challenge)
    if (needed.every((id) => done.has(id))) {
      unlocked.push(challenge.id)
    }
  }

  return unlocked
}

export function nodeStatus(
  pack: ContentPack,
  child: ChildSave,
  challenge: ChallengeRecord,
  today = todayKey(),
): NodeStatus {
  if (child.progress.challengesCompleted.includes(challenge.id)) {
    return 'lit'
  }

  if (unlockedChallengeIds(pack, child, today).includes(challenge.id)) {
    return 'open'
  }

  return 'locked'
}

export function nextOpenChallenge(
  pack: ContentPack,
  child: ChildSave,
  islandId: string,
  today = todayKey(),
): ChallengeRecord | undefined {
  return islandChallenges(pack, islandId).find(
    (challenge) => nodeStatus(pack, child, challenge, today) === 'open',
  )
}

export function lockReasonTitle(
  pack: ContentPack,
  child: ChildSave,
  challenge: ChallengeRecord,
): string | null {
  const done = completedSet(child.progress)
  const missing = prerequisitesFor(pack, challenge).find((id) => !done.has(id))
  if (!missing) {
    if (challenge.challengeType === 'library-page') {
      return 'one required page today'
    }
    return null
  }

  const needed = challengeById(pack, missing)
  if (!needed) {
    return null
  }

  const story = storyById(pack, needed.storyId)
  return story?.title ?? needed.prompt
}

function withTodayPages(progress: ChildProgress, today: string): ChildProgress {
  const pagesAreToday = progress.pagesRestoredToday.date === today
  const minutesAreToday = progress.habit.minutesReadToday?.date === today

  if (pagesAreToday && minutesAreToday) {
    return progress
  }

  return {
    ...progress,
    pagesRestoredToday: pagesAreToday
      ? progress.pagesRestoredToday
      : { date: today, storyIds: [] },
    habit: {
      ...progress.habit,
      minutesReadToday: minutesAreToday
        ? progress.habit.minutesReadToday
        : { date: today, minutes: 0 },
    },
  }
}

function lastReviewGate(pack: ContentPack, islandId: string): ChallengeRecord | undefined {
  const gates = islandChallenges(pack, islandId).filter(
    (challenge) => challenge.challengeType === 'review-gate',
  )
  return gates.at(-1)
}

export function withRecomputedUnlocks(
  pack: ContentPack,
  child: ChildSave,
  today = todayKey(),
): ChildSave {
  return {
    ...child,
    progress: {
      ...child.progress,
      unlockedNodes: unlockedChallengeIds(pack, child, today),
    },
  }
}

export type ChallengeOutcome = 'complete' | 'miss' | 'leave'

export type ChallengeApplyResult = {
  child: ChildSave
  passed: boolean
  restoredPageId: string | null
  offerStop: boolean
  retryChallengeId: string | null
  earned: EarnedRewards
}

function withPracticingSkills(
  skills: Record<string, SkillStatus>,
  skillIds: string[],
): Record<string, SkillStatus> {
  const next = { ...skills }
  for (const skillId of skillIds) {
    if (next[skillId] !== 'secure') {
      next[skillId] = 'practicing'
    }
  }
  return next
}

function withMetStoryWords(progress: ChildProgress, words: string[]): ChildProgress {
  if (words.length === 0) {
    return progress
  }

  return {
    ...progress,
    vocabulary: {
      ...progress.vocabulary,
      wordsMet: mergeWordLists(progress.vocabulary.wordsMet, words),
    },
  }
}

function withRecordedDetails(
  progress: ChildProgress,
  challenge: ChallengeRecord,
  details: ChallengePlayDetails | undefined,
): ChildProgress {
  if (!details) {
    return progress
  }

  let next = { ...progress }

  if (details.minutesRead && details.minutesRead > 0) {
    const todayMinutes = next.habit.minutesReadToday ?? { date: '', minutes: 0 }
    next = {
      ...next,
      habit: {
        ...next.habit,
        minutesRead: Math.round((next.habit.minutesRead + details.minutesRead) * 100) / 100,
        minutesReadToday: {
          date: todayMinutes.date,
          minutes: Math.round((todayMinutes.minutes + details.minutesRead) * 100) / 100,
        },
      },
    }
  }

  const skillIds = [
    ...challenge.skillIds,
    ...(details.skillIds ?? []),
    ...(details.comprehension?.answers.flatMap((answer) => answer.skillIds) ?? []),
  ]
  if (skillIds.length > 0) {
    const practicedAt = new Date().toISOString()
    const skillPracticedAt = { ...next.skillPracticedAt }
    for (const skillId of skillIds) {
      skillPracticedAt[skillId] = practicedAt
    }
    next = {
      ...next,
      skills: withPracticingSkills(next.skills, skillIds),
      skillPracticedAt,
    }
  }

  if (details.comprehension) {
    const score = details.comprehension
    next = {
      ...next,
      comprehension: {
        recentAccuracy: rollingAccuracy(next.comprehension.recentAccuracy, score.accuracy),
        literalAccuracy:
          score.literalTotal > 0
            ? rollingAccuracy(
                next.comprehension.literalAccuracy,
                score.literalCorrect / score.literalTotal,
              )
            : next.comprehension.literalAccuracy,
        inferentialAccuracy:
          score.inferentialTotal > 0
            ? rollingAccuracy(
                next.comprehension.inferentialAccuracy,
                score.inferentialCorrect / score.inferentialTotal,
              )
            : next.comprehension.inferentialAccuracy,
      },
    }
  }

  const met = details.wordsMet ?? []
  const recognized = details.wordsRecognized ?? []
  const shaky = details.wordsShaky ?? []
  if (met.length > 0 || recognized.length > 0 || shaky.length > 0) {
    next = {
      ...next,
      vocabulary: {
        wordsMet: mergeWordLists(next.vocabulary.wordsMet, [...met, ...recognized, ...shaky]),
        wordsRecognizedLater: removeWords(
          mergeWordLists(next.vocabulary.wordsRecognizedLater, recognized),
          shaky,
        ),
        wordsStillShaky: removeWords(
          mergeWordLists(next.vocabulary.wordsStillShaky, shaky),
          recognized,
        ),
      },
    }
  }

  if (details.glowRead && challenge.challengeType === 'glow-read') {
    const recordedAt = new Date().toISOString()
    next = {
      ...next,
      readingSpeed: {
        latestWordsCorrectPerMinute: details.glowRead.wordsCorrectPerMinute,
        latestAccuracy: details.glowRead.accuracy,
        recentGlowReads: [
          ...next.readingSpeed.recentGlowReads,
          {
            challengeId: details.glowRead.challengeId,
            wordsCorrectPerMinute: details.glowRead.wordsCorrectPerMinute,
            accuracy: details.glowRead.accuracy,
            recordedAt,
          },
        ].slice(-8),
      },
    }
  }

  if (details.creatureId) {
    next = {
      ...next,
      habit: {
        ...next.habit,
        creaturesFound: mergeWordLists(next.habit.creaturesFound, [details.creatureId]),
      },
      rewards: {
        ...next.rewards,
        creatures: mergeWordLists(next.rewards.creatures, [details.creatureId]),
      },
    }
  }

  return next
}

export function applyChallengeOutcome(
  pack: ContentPack,
  child: ChildSave,
  challengeId: string,
  outcome: ChallengeOutcome,
  today = todayKey(),
  details?: ChallengePlayDetails,
): ChallengeApplyResult {
  const challenge = challengeById(pack, challengeId)
  if (!challenge) {
    return {
      child,
      passed: false,
      restoredPageId: null,
      offerStop: false,
      retryChallengeId: null,
      earned: emptyEarnedRewards(),
    }
  }

  let progress = withTodayPages({ ...child.progress }, today)
  progress.currentIsland =
    challenge.island === 'home-harbor' ? progress.currentIsland : challenge.island
  progress.currentMapNode = challenge.id
  progress.mapView = challenge.island === 'home-harbor' ? 'harbor' : 'island'

  if (outcome === 'leave') {
    const nextChild = withRecomputedUnlocks(
      pack,
      { ...child, progress },
      today,
    )
    return {
      child: nextChild,
      passed: false,
      restoredPageId: null,
      offerStop: false,
      retryChallengeId: null,
      earned: emptyEarnedRewards(),
    }
  }

  progress = withRecordedDetails(progress, challenge, details)
  if (challengeMeetsStoryWords(challenge.challengeType)) {
    progress = withMetStoryWords(progress, storyWordsOnPage(storyById(pack, challenge.storyId)))
  }

  if (outcome === 'miss') {
    if (challenge.challengeType === 'review-gate') {
      progress = {
        ...progress,
        reviewGateResults: [
          ...progress.reviewGateResults,
          { gateId: challenge.id, passed: false, recordedAt: new Date().toISOString() },
        ],
      }
    }

    const nextChild = withRecomputedUnlocks(pack, { ...child, progress }, today)
    return {
      child: nextChild,
      passed: false,
      restoredPageId: null,
      offerStop: false,
      retryChallengeId: challenge.unlock.retryChallengeId,
      earned: emptyEarnedRewards(),
    }
  }

  const alreadyDone = progress.challengesCompleted.includes(challenge.id)
  if (!alreadyDone) {
    progress = {
      ...progress,
      challengesCompleted: [...progress.challengesCompleted, challenge.id],
    }
  }

  let restoredPageId: string | null = null

  if (challenge.challengeType === 'meaning-check') {
    if (!progress.pagesRestored.includes(challenge.storyId)) {
      progress = {
        ...progress,
        pagesRestored: [...progress.pagesRestored, challenge.storyId],
        habit: {
          ...progress.habit,
          pagesRestored: progress.habit.pagesRestored + 1,
        },
      }
      restoredPageId = challenge.storyId
    }

    if (!progress.pagesRestoredToday.storyIds.includes(challenge.storyId)) {
      progress = {
        ...progress,
        pagesRestoredToday: {
          date: today,
          storyIds: [...progress.pagesRestoredToday.storyIds, challenge.storyId],
        },
      }
    }
  }

  if (challenge.challengeType === 'review-gate') {
    progress = {
      ...progress,
      reviewGateResults: [
        ...progress.reviewGateResults,
        { gateId: challenge.id, passed: true, recordedAt: new Date().toISOString() },
      ],
    }

    const creature = creatureForReviewGate(challenge)
    if (creature && !alreadyDone) {
      progress = {
        ...progress,
        habit: {
          ...progress.habit,
          creaturesFound: mergeWordLists(progress.habit.creaturesFound, [creature.id]),
        },
        rewards: {
          ...progress.rewards,
          creatures: mergeWordLists(progress.rewards.creatures, [creature.id]),
        },
      }
    }

    const lastGate = lastReviewGate(pack, challenge.island)
    if (lastGate?.id === challenge.id && !progress.lanternsLit.includes(challenge.island)) {
      const island = islandById(pack, challenge.island)
      progress = {
        ...progress,
        lanternsLit: [...progress.lanternsLit, challenge.island],
        pagesRestored: island
          ? unique([...progress.pagesRestored, `chapter:${island.id}`])
          : progress.pagesRestored,
      }
    }
  }

  if (challenge.challengeType === 'library-page') {
    const libraryCreature = creatureForLibrary()
    progress = {
      ...progress,
      habit: {
        ...progress.habit,
        libraryPagesRead: progress.habit.libraryPagesRead + 1,
        creaturesFound: alreadyDone
          ? progress.habit.creaturesFound
          : mergeWordLists(progress.habit.creaturesFound, [libraryCreature.id]),
      },
      rewards: {
        ...progress.rewards,
        creatures: alreadyDone
          ? progress.rewards.creatures
          : mergeWordLists(progress.rewards.creatures, [libraryCreature.id]),
      },
    }
  }

  if (!alreadyDone) {
    progress = {
      ...progress,
      rewards: {
        ...progress.rewards,
        stars: progress.rewards.stars + 1,
      },
    }
  }

  const nextChild = withRecomputedUnlocks(pack, { ...child, progress }, today)
  return {
    child: nextChild,
    passed: true,
    restoredPageId,
    offerStop: challenge.challengeType === 'review-gate',
    retryChallengeId: null,
    earned: earnedRewardsFrom(child.progress, nextChild.progress, restoredPageId),
  }
}
