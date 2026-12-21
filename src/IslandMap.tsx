import { useEffect, useRef, type CSSProperties } from 'react'
import {
  islandById,
  islandChallenges,
  libraryChallengeForGrade,
  pathChallengeLabel,
  storyById,
  type ChallengeRecord,
  type ContentPack,
} from './content.ts'
import { type ChildSave } from './profile.ts'
import { lockReasonTitle, nextOpenChallenge, nodeStatus } from './unlocks.ts'
import { pipIslandLine } from './story.ts'
import { speakText, stopSpeaking } from './speech.ts'
import { ISLAND_PATH_ART, ISLAND_PATH_WAYPOINTS, PIP_FOX } from './map/mapArt.ts'
import './map/map.css'

type IslandMapProps = {
  pack: ContentPack
  child: ChildSave
  islandId: string
  pipLine: string | null
  onBackToWorld: () => void
  onOpenChallenge: (challengeId: string) => void
  onLockedNode: (message: string) => void
}

function groupPathNodes(nodes: ChallengeRecord[]): { key: string; title: string | null; nodes: ChallengeRecord[] }[] {
  const groups: { key: string; title: string | null; nodes: ChallengeRecord[] }[] = []

  for (const challenge of nodes) {
    const key =
      challenge.challengeType === 'review-gate'
        ? `gate-${challenge.cluster ?? 'x'}`
        : challenge.pageNumber
          ? `page-${challenge.pageNumber}`
          : challenge.id
    const title =
      challenge.challengeType === 'review-gate'
        ? `Review Gate ${challenge.cluster ?? ''}`.trim()
        : challenge.pageNumber
          ? `Page ${challenge.pageNumber}`
          : null
    const last = groups.at(-1)
    if (last && last.key === key) {
      last.nodes.push(challenge)
    } else {
      groups.push({ key, title, nodes: [challenge] })
    }
  }

  return groups
}

function waypointFor(islandId: string, index: number, count: number): [number, number] {
  const points = ISLAND_PATH_WAYPOINTS[islandId] ?? ISLAND_PATH_WAYPOINTS['blend-bay']
  if (count <= 1) {
    return points[Math.floor(points.length / 2)] ?? [50, 55]
  }

  const slot = Math.round((index / (count - 1)) * (points.length - 1))
  return points[slot] ?? [50, 55]
}

export function IslandMap({
  pack,
  child,
  islandId,
  pipLine,
  onBackToWorld,
  onOpenChallenge,
  onLockedNode,
}: IslandMapProps) {
  const island = islandById(pack, islandId)
  const nodes =
    islandId === 'home-harbor'
      ? [libraryChallengeForGrade(pack, child.grade)].filter(
          (challenge): challenge is NonNullable<typeof challenge> => !!challenge,
        )
      : islandChallenges(pack, islandId)
  const next = island ? nextOpenChallenge(pack, child, island.id) : undefined
  const heading = islandId === 'home-harbor' ? 'Home Harbor' : (island?.name ?? islandId)
  const defaultPip =
    islandId === 'home-harbor'
      ? 'The harbor library waits until one required page is restored today.'
      : island
        ? pipIslandLine(pack, island, next ? next.prompt : null)
        : 'This island path is waiting.'
  const currentNodeRef = useRef<HTMLButtonElement | null>(null)
  const groups = groupPathNodes(nodes)
  const focusId =
    nodes.find((challenge) => challenge.id === child.progress.currentMapNode)?.id ??
    nodes.find((challenge) => nodeStatus(pack, child, challenge) === 'open')?.id ??
    null
  const pathArt = ISLAND_PATH_ART[islandId] ?? ISLAND_PATH_ART['home-harbor']

  useEffect(() => {
    currentNodeRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [child.progress.currentMapNode, islandId])

  const spokenPip = pipLine ?? defaultPip
  const early = child.grade === 'K' || child.grade === '1'
  useEffect(() => {
    if (early) {
      speakText(spokenPip)
    }
    return () => stopSpeaking()
  }, [early, spokenPip])

  return (
    <section className="island-path-scene" aria-labelledby="island-heading" data-testid="island-map">
      <h1 id="island-heading">{heading}</h1>

      <div className="island-path-tools">
        <button className="island-back" type="button" onClick={onBackToWorld}>
          World map
        </button>
        {early ? (
          <button className="island-back" type="button" data-testid="speak-pip" onClick={() => speakText(spokenPip)}>
            Hear Pip
          </button>
        ) : null}
      </div>

      <p className="island-pip-line" data-testid="pip-line" role="status">
        Pip: {spokenPip}
      </p>

      {nodes.length === 0 ? (
        <p className="empty-note">This path has no sample challenges yet.</p>
      ) : (
        <div className="island-trail" data-testid="challenge-path">
          {groups.map((group, groupIndex) => (
            <section
              className="island-path-tile island-trail-group path-group"
              key={group.key}
              style={{ backgroundImage: `url(${pathArt})` }}
            >
              {groupIndex === 0 ? (
                <img className="island-pip-figure" src={PIP_FOX} alt="Pip holding a lantern" />
              ) : null}
              {group.title ? <h2>{group.title}</h2> : null}
              <ol className="island-trail-nodes">
                {group.nodes.map((challenge, nodeIndex) => {
                  const status = nodeStatus(pack, child, challenge)
                  const story = storyById(pack, challenge.storyId)
                  const current = child.progress.currentMapNode === challenge.id
                  const [left, top] = waypointFor(islandId, nodeIndex, group.nodes.length)
                  return (
                    <li
                      key={challenge.id}
                      style={{ left: `${left}%`, top: `${top}%` } as CSSProperties}
                    >
                      <button
                        ref={challenge.id === focusId ? currentNodeRef : undefined}
                        className={['path-stone', 'path-node', status, current ? 'current' : '']
                          .filter(Boolean)
                          .join(' ')}
                        type="button"
                        data-testid={`node-${challenge.id}`}
                        data-status={status}
                        data-current={current ? 'true' : 'false'}
                        onClick={() => {
                          if (status === 'locked') {
                            onLockedNode(
                              lockReasonTitle(pack, child, challenge) ??
                                'the page that comes first',
                            )
                            return
                          }

                          onOpenChallenge(challenge.id)
                        }}
                      >
                        <span className="path-stone-disk" aria-hidden="true">
                          <span className="path-stone-lantern" />
                        </span>
                        <span className="path-stone-copy">
                          <span className="node-type">
                            {pathChallengeLabel(challenge.challengeType, island?.grade ?? child.grade)}
                          </span>
                          <strong>{story?.title ?? challenge.prompt}</strong>
                          <span className="node-status">
                            {status === 'lit' ? 'Lit' : status === 'open' ? 'Glowing' : 'Dim'}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </section>
  )
}
