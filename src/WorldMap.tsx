import type { ContentPack } from './content.ts'
import { isIslandOpen } from './unlocks.ts'
import { pipWorldLine } from './story.ts'
import { useEffect } from 'react'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { avatarById, GRADE_LABELS, type ChildSave } from './profile.ts'
import { ReadingGrowth } from './ReadingGrowth.tsx'
import { RewardShelf } from './RewardShelf.tsx'
import { speakText, stopSpeaking } from './speech.ts'

type WorldMapProps = {
  pack: ContentPack
  child: ChildSave
  pipLine: string | null
  onOpenIsland: (islandId: string) => void
  onOpenHarbor: () => void
  onOpenBookPages: () => void
  onOpenParentView: () => void
  onSwitchChild: () => void
}

export function WorldMap({
  pack,
  child,
  pipLine,
  onOpenIsland,
  onOpenHarbor,
  onOpenBookPages,
  onOpenParentView,
  onSwitchChild,
}: WorldMapProps) {
  const avatar = avatarById(child.avatar)
  const spokenPip = pipLine ?? pipWorldLine(pack, child)
  const early = child.grade === 'K' || child.grade === '1'

  useEffect(() => {
    if (early) {
      speakText(spokenPip)
    }
    return () => stopSpeaking()
  }, [early, spokenPip])

  return (
    <section className="map-shell" aria-labelledby="world-heading" data-testid="world-map">
      <header className="map-header">
        <div>
          <p className="eyebrow">World map</p>
          <h1 id="world-heading">Lantern Isles</h1>
          <p className="lede map-lede">
            <span className="portrait-inline">
              <AvatarPortrait avatar={child.avatar} size={28} title={avatar.label} />
            </span>
            {child.nickname} · {GRADE_LABELS[child.grade]}
          </p>
        </div>
        <div className="header-actions">
          <button className="secondary" type="button" data-testid="open-book-pages" onClick={onOpenBookPages}>
            Keeper’s Book
          </button>
          <button className="secondary" type="button" data-testid="open-parent-view" onClick={onOpenParentView}>
            Family reading
          </button>
          <button className="secondary" type="button" onClick={onSwitchChild}>
            Switch child
          </button>
        </div>
      </header>

      <p className="pip-line" data-testid="pip-line" role="status">
        Pip: {spokenPip}
      </p>
      {early ? (
        <button className="secondary" type="button" onClick={() => speakText(spokenPip)}>
          Hear Pip
        </button>
      ) : null}

      <ReadingGrowth progress={child.progress} />
      <RewardShelf progress={child.progress} />

      <div className="world-grid">
        <button
          className="island-card harbor"
          type="button"
          data-testid="island-home-harbor"
          onClick={onOpenHarbor}
        >
          <span className="island-kicker">Start</span>
          <strong>Home Harbor</strong>
          <span>Pip, the Keeper’s Book, and the library</span>
        </button>

        {pack.islands.map((island) => {
          const open = isIslandOpen(pack, child.grade, child.progress.lanternsLit, island.id)
          const lit = child.progress.lanternsLit.includes(island.id)
          const current = child.progress.currentIsland === island.id
          return (
            <button
              key={island.id}
              className={[
                'island-card',
                open ? 'open' : 'locked',
                lit ? 'lit' : '',
                current ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              type="button"
              data-testid={`island-${island.id}`}
              data-open={open ? 'true' : 'false'}
              onClick={() => onOpenIsland(island.id)}
            >
              <span className="island-kicker">
                Chapter {island.chapter} · Grade {island.grade}
              </span>
              <strong>{island.name}</strong>
              <span>
                {lit ? 'Lantern lit' : open ? 'Path open' : 'Still in the Hush'}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
