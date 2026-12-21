import { useEffect, useRef, useState } from 'react'
import { ChallengeScreen } from './challenges/ChallengeScreen.tsx'
import { StoryChrome, type ChromeLayout } from './chrome/StoryChrome.tsx'
import type { ChallengePlayDetails } from './scoring.ts'
import { CreateProfile } from './CreateProfile.tsx'
import { IslandMap } from './IslandMap.tsx'
import { KeepersBook } from './KeepersBook.tsx'
import { KeepersBookPages } from './KeepersBookPages.tsx'
import {
  challengeById,
  islandById,
  storyById,
  type ContentPack,
} from './content.ts'
import { islandPageCount } from './challenges/readingArt.ts'
import { loadContentPack } from './loadContent.ts'
import { makeGateChallenge, type GateChallenge } from './parentGate.ts'
import { ParentGate } from './ParentGate.tsx'
import { ParentView } from './ParentView.tsx'
import { emptyEarnedRewards, type EarnedRewards } from './rewards.ts'
import { SessionResult } from './SessionResult.tsx'
import { SessionStop } from './SessionStop.tsx'
import {
  createChildSave,
  STARTING_ISLAND,
  type AvatarId,
  type ChildSave,
  type Grade,
} from './profile.ts'
import {
  clearActiveChild,
  deleteChild,
  loadFamily,
  openChild,
  saveChild,
} from './profileStore.ts'
import { ProfilePicker } from './ProfilePicker.tsx'
import {
  pipLockedIslandLine,
  pipLockedNodeLine,
  pipLibraryLockedLine,
  resultLine,
} from './story.ts'
import {
  applyChallengeOutcome,
  isIslandOpen,
  isLibraryOpen,
  nextOpenChallenge,
  withRecomputedUnlocks,
} from './unlocks.ts'
import { speakCurrentReading } from './chrome/readingSpeak.ts'
import { replayLastSpoken, stopSpeaking } from './speech.ts'
import { WorldMap } from './WorldMap.tsx'
import seaBackdrop from './assets/art/sea-backdrop.jpg'
import './App.css'
import './map/map.css'
import './challenges/reading-activity.css'

type Screen = 'loading' | 'pick' | 'create' | 'play' | 'parent-gate' | 'parent-view'
type ParentReturn = 'pick' | 'play'

type PlayView =
  | { kind: 'keepers-book' }
  | { kind: 'book-pages' }
  | { kind: 'world' }
  | { kind: 'island'; islandId: string }
  | { kind: 'harbor' }
  | { kind: 'challenge'; challengeId: string; returnTo: PlayView }
  | {
      kind: 'result'
      challengeId: string
      message: string
      passed: boolean
      retryChallengeId: string | null
      returnTo: PlayView
    }
  | { kind: 'stop'; returnTo: PlayView }

function initialPlayView(child: ChildSave): PlayView {
  if (!child.progress.keepersBookOpened) {
    return { kind: 'keepers-book' }
  }

  if (child.progress.mapView === 'harbor') {
    return { kind: 'harbor' }
  }

  if (child.progress.mapView === 'island' && child.progress.currentIsland) {
    return { kind: 'island', islandId: child.progress.currentIsland }
  }

  return { kind: 'world' }
}

function App() {
  const [pack, setPack] = useState<ContentPack | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [screen, setScreen] = useState<Screen>('loading')
  const [childrenSaves, setChildrenSaves] = useState<ChildSave[]>([])
  const [activeChild, setActiveChild] = useState<ChildSave | null>(null)
  const activeChildRef = useRef<ChildSave | null>(null)
  const [storeError, setStoreError] = useState<string | null>(null)
  const [playView, setPlayView] = useState<PlayView>({ kind: 'world' })
  const [pipLine, setPipLine] = useState<string | null>(null)
  const [sessionPageIds, setSessionPageIds] = useState<string[]>([])
  const [sessionStars, setSessionStars] = useState(0)
  const [earnedRewards, setEarnedRewards] = useState<EarnedRewards>(emptyEarnedRewards())
  const [gateChallenge, setGateChallenge] = useState<GateChallenge | null>(null)
  const [parentReturn, setParentReturn] = useState<ParentReturn>('pick')

  useEffect(() => {
    let cancelled = false

    Promise.all([loadContentPack(), loadFamily()])
      .then(([loadedPack, family]) => {
        if (cancelled) {
          return
        }

        setPack(loadedPack)
        setChildrenSaves(family.children)
        setScreen('pick')
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Could not open the game'
          setLoadError(message)
          setScreen('pick')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function refreshChildren() {
    const family = await loadFamily()
    setChildrenSaves(family.children)
    return family
  }

  async function persistChild(child: ChildSave) {
    const saved = await saveChild(child)
    activeChildRef.current = saved
    setActiveChild(saved)
    await refreshChildren()
    return saved
  }

  function currentChild(): ChildSave | null {
    return activeChildRef.current ?? activeChild
  }

  async function handleDeleteChild(childId: string) {
    await deleteChild(childId)
    if (activeChildRef.current?.id === childId) {
      activeChildRef.current = null
      setActiveChild(null)
    }
    await refreshChildren()
  }

  async function handleCreate(input: {
    nickname: string
    avatar: AvatarId
    grade: Grade
  }) {
    const child = createChildSave(input)
    await saveChild(child)
    await refreshChildren()
    setScreen('pick')
  }

  async function handlePick(childId: string) {
    if (!pack) {
      setStoreError('The story pack is not ready yet.')
      return
    }

    const opened = await openChild(childId)
    if (!opened) {
      setStoreError('That child save could not be opened.')
      return
    }

    const ready = withRecomputedUnlocks(pack, opened)
    const saved = await persistChild(ready)
    setPipLine(null)
    setSessionPageIds([])
    setSessionStars(0)
    setPlayView(initialPlayView(saved))
    setScreen('play')
  }

  function handleSwitchChild() {
    stopSpeaking()
    clearActiveChild()
    activeChildRef.current = null
    setActiveChild(null)
    setPipLine(null)
    setSessionPageIds([])
    setSessionStars(0)
    setScreen('pick')
  }

  async function saveMapPlace(
    child: ChildSave,
    nextView: PlayView,
    islandId: string | null,
    mapNode: string | null,
  ) {
    if (!pack) {
      return
    }

    const mapView =
      nextView.kind === 'harbor' || (nextView.kind === 'challenge' && nextView.returnTo.kind === 'harbor')
        ? 'harbor'
        : nextView.kind === 'island' ||
            (nextView.kind === 'challenge' && nextView.returnTo.kind === 'island') ||
            (nextView.kind === 'result' && nextView.returnTo.kind === 'island')
          ? 'island'
          : 'world'

    const next = withRecomputedUnlocks(pack, {
      ...child,
      progress: {
        ...child.progress,
        mapView,
        currentIsland: islandId ?? child.progress.currentIsland,
        currentMapNode: mapNode ?? child.progress.currentMapNode,
      },
    })
    await persistChild(next)
  }

  async function handleOpenBook() {
    const child = currentChild()
    if (!child) {
      return
    }

    await persistChild({
      ...child,
      progress: {
        ...child.progress,
        keepersBookOpened: true,
        mapView: 'world',
      },
    })
    setPlayView({ kind: 'world' })
  }

  async function handleOpenIsland(islandId: string) {
    const child = currentChild()
    if (!pack || !child) {
      return
    }

    if (!isIslandOpen(pack, child.grade, child.progress.lanternsLit, islandId)) {
      const index = pack.islands.findIndex((island) => island.id === islandId)
      const previous = index > 0 ? islandById(pack, pack.islands[index - 1]?.id ?? '') : undefined
      setPipLine(pipLockedIslandLine(previous?.name ?? 'earlier'))
      return
    }

    setPipLine(null)
    const nextView: PlayView = { kind: 'island', islandId }
    setPlayView(nextView)
    await saveMapPlace(child, nextView, islandId, child.progress.currentMapNode)
  }

  async function handlePlay() {
    const child = currentChild()
    if (!pack || !child) {
      return
    }

    const currentIsland = child.progress.currentIsland
    const islandId =
      currentIsland && isIslandOpen(pack, child.grade, child.progress.lanternsLit, currentIsland)
        ? currentIsland
        : STARTING_ISLAND[child.grade]

    if (islandId === 'home-harbor') {
      await handleOpenHarbor()
      return
    }

    const next = nextOpenChallenge(pack, child, islandId)
    if (next) {
      await handleOpenChallenge(next.id, { kind: 'island', islandId })
      return
    }

    await handleOpenIsland(islandId)
  }

  async function handleOpenHarbor() {
    const child = currentChild()
    if (!child) {
      return
    }

    setPipLine(null)
    const nextView: PlayView = { kind: 'harbor' }
    setPlayView(nextView)
    await saveMapPlace(child, nextView, 'home-harbor', child.progress.currentMapNode)
  }

  async function handleBackToWorld() {
    const child = currentChild()
    if (!child) {
      return
    }

    setPipLine(null)
    const nextView: PlayView = { kind: 'world' }
    setPlayView(nextView)
    await saveMapPlace(
      child,
      nextView,
      child.progress.currentIsland,
      child.progress.currentMapNode,
    )
  }

  async function handleOpenChallenge(challengeId: string, returnTo: PlayView) {
    const child = currentChild()
    if (!pack || !child) {
      return
    }

    const challenge = challengeById(pack, challengeId)
    if (!challenge) {
      return
    }

    if (
      challenge.challengeType === 'library-page' &&
      !isLibraryOpen(child.progress)
    ) {
      setPipLine(pipLibraryLockedLine())
      return
    }

    const nextView: PlayView = { kind: 'challenge', challengeId, returnTo }
    setPlayView(nextView)
    await saveMapPlace(
      child,
      nextView,
      challenge.island === 'home-harbor' ? child.progress.currentIsland : challenge.island,
      challenge.id,
    )
  }

  function handleLockedNode(neededTitle: string) {
    if (neededTitle === 'one required page today') {
      setPipLine(pipLibraryLockedLine())
      return
    }

    setPipLine(pipLockedNodeLine(neededTitle))
  }

  async function finishChallenge(
    outcome: 'complete' | 'miss' | 'leave',
    details?: ChallengePlayDetails,
  ) {
    const child = currentChild()
    if (!pack || !child || playView.kind !== 'challenge') {
      return
    }

    const alreadyDone = child.progress.challengesCompleted.includes(playView.challengeId)
    const applied = applyChallengeOutcome(
      pack,
      child,
      playView.challengeId,
      outcome,
      undefined,
      details,
    )
    await persistChild(applied.child)
    setEarnedRewards(applied.earned)
    if (outcome === 'complete' && applied.passed && !alreadyDone) {
      setSessionStars((current) => Math.min(current + 1, 3))
    }

    if (applied.restoredPageId) {
      const restoredPageId = applied.restoredPageId
      setSessionPageIds((current) =>
        current.includes(restoredPageId) ? current : [...current, restoredPageId],
      )
    }

    if (outcome === 'leave') {
      setPlayView(playView.returnTo)
      setPipLine(null)
      return
    }

    const challenge = challengeById(pack, playView.challengeId)
    setPlayView({
      kind: 'result',
      challengeId: playView.challengeId,
      message: resultLine(challenge?.challengeType ?? '', applied.passed),
      passed: applied.passed,
      retryChallengeId: applied.retryChallengeId,
      returnTo: playView.returnTo,
    })
    setPipLine(null)
  }

  function openParentGate(from: ParentReturn) {
    stopSpeaking()
    setParentReturn(from)
    setGateChallenge(makeGateChallenge())
    setScreen('parent-gate')
  }

  function closeParentFlow() {
    stopSpeaking()
    setGateChallenge(null)
    setScreen(parentReturn)
  }

  async function handleOpenBookPages() {
    setPlayView({ kind: 'book-pages' })
  }

  async function handleReturnFromResult() {
    if (playView.kind !== 'result' || !currentChild()) {
      return
    }

    if (playView.returnTo.kind === 'island' || playView.returnTo.kind === 'harbor') {
      setPlayView(playView.returnTo)
    } else {
      setPlayView({ kind: 'world' })
    }
  }

  async function handleResultContinue() {
    if (!pack || playView.kind !== 'result') {
      return
    }

    const challenge = challengeById(pack, playView.challengeId)
    if (
      challenge?.challengeType === 'review-gate' &&
      currentChild()?.progress.challengesCompleted.includes(challenge.id)
    ) {
      setPlayView({ kind: 'stop', returnTo: playView.returnTo })
      return
    }

    await handleReturnFromResult()
  }

  const chromeChild = screen === 'play' ? activeChild : null
  const chromeLayout: ChromeLayout =
    screen === 'parent-gate'
      ? 'family'
      : screen === 'play' && playView.kind === 'challenge'
        ? 'story'
        : screen === 'play'
          ? 'map'
          : 'picker'

  const chromeTitle =
    screen === 'play' && playView.kind === 'island' && pack
      ? (islandById(pack, playView.islandId)?.name ?? 'Lantern Isles')
      : screen === 'play' && playView.kind === 'harbor'
        ? 'Home Harbor'
        : 'Lantern Isles'

  const readingChallengeId =
    playView.kind === 'challenge' || playView.kind === 'result' ? playView.challengeId : null
  const readingStoryId =
    pack && readingChallengeId ? challengeById(pack, readingChallengeId)?.storyId : null
  const pageStars =
    pack && activeChild && readingStoryId
      ? pack.challenges.filter(
          (challenge) =>
            challenge.storyId === readingStoryId &&
            challenge.challengeType !== 'library-page' &&
            activeChild.progress.challengesCompleted.includes(challenge.id),
        ).length
      : 0
  const readingStars = Math.min(3, Math.max(sessionStars, pageStars))
  const readingStory = pack && readingStoryId ? storyById(pack, readingStoryId) : undefined
  const readingPageTotal =
    pack && readingStory ? islandPageCount(pack.stories, readingStory.island) : 0
  const restoredIslandPages =
    pack && activeChild && readingStory
      ? pack.stories.filter(
          (story) =>
            story.island === readingStory.island &&
            !story.libraryPage &&
            activeChild.progress.pagesRestored.includes(story.id),
        ).length
      : 0
  const readingFillMax = readingPageTotal > 0 ? readingPageTotal : undefined
  const readingFill =
    readingFillMax === undefined
      ? undefined
      : Math.max(readingStory?.pageNumber ?? 0, restoredIslandPages)

  function handleChromeHome() {
    if (screen !== 'play') {
      return
    }

    if (playView.kind === 'challenge') {
      void finishChallenge('leave')
      return
    }

    if (playView.kind === 'result') {
      void handleReturnFromResult()
      return
    }

    if (playView.kind === 'stop') {
      setPlayView(playView.returnTo)
      return
    }

    if (playView.kind === 'island' || playView.kind === 'harbor' || playView.kind === 'book-pages') {
      void handleBackToWorld()
      return
    }

    if (playView.kind === 'keepers-book' || playView.kind === 'world') {
      handleSwitchChild()
    }
  }

  const showChromeHome =
    screen === 'play' &&
    (playView.kind === 'challenge' ||
      playView.kind === 'result' ||
      playView.kind === 'stop' ||
      playView.kind === 'island' ||
      playView.kind === 'harbor' ||
      playView.kind === 'book-pages' ||
      playView.kind === 'keepers-book')

  const supportingLook =
    screen === 'pick' ||
    screen === 'create' ||
    screen === 'parent-gate' ||
    (screen === 'play' &&
      (playView.kind === 'keepers-book' || playView.kind === 'book-pages' || playView.kind === 'stop'))

  useEffect(() => {
    document.documentElement.classList.toggle('supporting-look', supportingLook)
    document.body.classList.toggle('supporting-look', supportingLook)
    return () => {
      document.documentElement.classList.remove('supporting-look')
      document.body.classList.remove('supporting-look')
    }
  }, [supportingLook])

  return (
    <main
      className={[
        'shell',
        screen === 'play' ? 'play-shell' : '',
        screen === 'parent-view' ? 'family-shell' : '',
        screen === 'play' && playView.kind === 'world' ? 'world-shell' : '',
        screen === 'play' && (playView.kind === 'island' || playView.kind === 'harbor') ? 'island-shell' : '',
        screen === 'play' && playView.kind === 'result' ? 'reward-shell' : '',
        screen === 'play' && playView.kind === 'challenge' ? 'reading-shell' : '',
        supportingLook ? 'supporting-shell' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={
        screen === 'play' && playView.kind === 'challenge'
          ? { backgroundImage: `url(${seaBackdrop})` }
          : undefined
      }
    >
      {screen === 'loading' || screen === 'parent-view' || (screen === 'play' && playView.kind === 'result') ? null : (
        <StoryChrome
          layout={chromeLayout}
          child={chromeChild}
          title={chromeTitle}
          onHome={showChromeHome ? handleChromeHome : undefined}
          homeLabel={playView.kind === 'challenge' ? 'Back to the map' : 'Home'}
          readingStars={readingStars}
          readingFill={readingFill}
          readingFillMax={readingFillMax}
          onSpeak={() => {
            if (screen === 'play' && playView.kind === 'challenge') {
              speakCurrentReading()
              return
            }
            replayLastSpoken(chromeTitle)
          }}
        />
      )}
      {screen === 'loading' ? (
        <p className="status" role="status">
          Opening the Keeper’s Book…
        </p>
      ) : null}

      {screen === 'pick' ? (
        <ProfilePicker
          childrenSaves={childrenSaves}
          onAddChild={() => setScreen('create')}
          onPickChild={(childId) => {
            void handlePick(childId)
          }}
          onOpenParentView={() => openParentGate('pick')}
        />
      ) : null}

      {screen === 'create' ? (
        <CreateProfile
          onCancel={() => setScreen('pick')}
          onCreate={handleCreate}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'keepers-book' ? (
        <KeepersBook child={activeChild} onContinue={() => void handleOpenBook()} />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'book-pages' ? (
        <KeepersBookPages
          pack={pack}
          child={activeChild}
          onBack={() => setPlayView({ kind: 'world' })}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'world' ? (
        <WorldMap
          pack={pack}
          child={activeChild}
          pipLine={pipLine}
          onOpenIsland={(islandId) => {
            void handleOpenIsland(islandId)
          }}
          onOpenHarbor={() => {
            void handleOpenHarbor()
          }}
          onOpenBookPages={() => {
            void handleOpenBookPages()
          }}
          onOpenParentView={() => openParentGate('play')}
          onSwitchChild={handleSwitchChild}
          onPlay={() => {
            void handlePlay()
          }}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'island' ? (
        <IslandMap
          pack={pack}
          child={activeChild}
          islandId={playView.islandId}
          pipLine={pipLine}
          onBackToWorld={() => {
            void handleBackToWorld()
          }}
          onOpenChallenge={(challengeId) => {
            void handleOpenChallenge(challengeId, playView)
          }}
          onLockedNode={handleLockedNode}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'harbor' ? (
        <IslandMap
          pack={pack}
          child={activeChild}
          islandId="home-harbor"
          pipLine={pipLine}
          onBackToWorld={() => {
            void handleBackToWorld()
          }}
          onOpenChallenge={(challengeId) => {
            void handleOpenChallenge(challengeId, playView)
          }}
          onLockedNode={handleLockedNode}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'challenge' ? (
        <ChallengeScreen
          pack={pack}
          child={activeChild}
          challengeId={playView.challengeId}
          onLeave={() => {
            void finishChallenge('leave')
          }}
          onFinish={(details) => {
            void finishChallenge('complete', details)
          }}
          onMiss={(details) => {
            void finishChallenge('miss', details)
          }}
        />
      ) : null}

      {screen === 'play' && playView.kind === 'result' ? (
        <SessionResult
          message={playView.message}
          pack={pack}
          child={activeChild}
          earned={earnedRewards}
          challengeType={pack ? (challengeById(pack, playView.challengeId)?.challengeType ?? '') : ''}
          islandName={
            pack
              ? (islandById(pack, challengeById(pack, playView.challengeId)?.island ?? '')?.name ?? null)
              : null
          }
          passed={playView.passed}
          showGlowNote={
            pack ? challengeById(pack, playView.challengeId)?.challengeType === 'glow-read' : false
          }
          retryLabel={playView.retryChallengeId ? 'Practice that skill again' : null}
          onContinue={() => {
            void handleResultContinue()
          }}
          onRetry={
            playView.retryChallengeId
              ? () => {
                  void handleOpenChallenge(playView.retryChallengeId!, playView.returnTo)
                }
              : null
          }
          onOpenParentView={() => openParentGate('play')}
        />
      ) : null}

      {screen === 'play' && pack && activeChild && playView.kind === 'stop' ? (
        <SessionStop
          pack={pack}
          child={activeChild}
          sessionPageIds={sessionPageIds}
          onKeepGoing={() => setPlayView(playView.returnTo)}
          onStop={handleSwitchChild}
        />
      ) : null}

      {screen === 'parent-gate' && gateChallenge ? (
        <ParentGate
          challenge={gateChallenge}
          onCancel={closeParentFlow}
          onPassed={() => setScreen('parent-view')}
        />
      ) : null}

      {screen === 'parent-view' && pack ? (
        <ParentView
          pack={pack}
          childrenSaves={childrenSaves}
          onSwitchChild={() => {
            setGateChallenge(null)
            handleSwitchChild()
          }}
          onDeleteChild={handleDeleteChild}
        />
      ) : null}

      {storeError || loadError ? (
        <p className="form-error" role="alert">
          {storeError ?? loadError}
        </p>
      ) : null}
    </main>
  )
}

export default App
