import type { CSSProperties } from 'react'
import type { ContentPack, GradeIslandId } from './content.ts'
import { isIslandOpen } from './unlocks.ts'
import { pipWorldLine } from './story.ts'
import { useEffect } from 'react'
import type { ChildSave } from './profile.ts'
import { speakText, stopSpeaking } from './speech.ts'
import { WORLD_ISLAND_HOTSPOTS, WORLD_MAP_SCENE } from './map/mapArt.ts'
import './map/map.css'

type WorldMapProps = {
  pack: ContentPack
  child: ChildSave
  pipLine: string | null
  onOpenIsland: (islandId: string) => void
  onOpenHarbor: () => void
  onOpenBookPages: () => void
  onOpenParentView: () => void
  onSwitchChild: () => void
  onPlay: () => void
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
  onPlay,
}: WorldMapProps) {
  const spokenPip = pipLine ?? pipWorldLine(pack, child)
  const early = child.grade === 'K' || child.grade === '1'
  const islandsById = new Map(pack.islands.map((island) => [island.id, island]))

  useEffect(() => {
    if (early) {
      speakText(spokenPip)
    }
    return () => stopSpeaking()
  }, [early, spokenPip])

  return (
    <section className="world-map-scene" aria-labelledby="world-heading" data-testid="world-map">
      <h1 id="world-heading" className="visually-quiet">
        Lantern Isles
      </h1>

      <div className="world-map-canvas">
        <img
          className="world-map-art"
          src={WORLD_MAP_SCENE}
          alt="Painted Lantern Isles with six islands, stone paths, and Pip holding a lantern"
        />

        {WORLD_ISLAND_HOTSPOTS.map((hotspot) => {
          const island = islandsById.get(hotspot.id as GradeIslandId)
          if (!island) {
            return null
          }

          const open = isIslandOpen(pack, child.grade, child.progress.lanternsLit, island.id)
          const lit = child.progress.lanternsLit.includes(island.id)
          const current = child.progress.currentIsland === island.id
          const status = lit ? 'Lantern lit' : open ? 'Path open' : 'Still in the Hush'

          return (
            <button
              key={island.id}
              className={[
                'painted-island',
                open ? 'open' : 'locked',
                lit ? 'lit' : '',
                current ? 'current' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              type="button"
              data-testid={`island-${island.id}`}
              data-open={open ? 'true' : 'false'}
              style={
                {
                  left: hotspot.left,
                  top: hotspot.top,
                  width: hotspot.width,
                  height: hotspot.height,
                  '--label-left': hotspot.labelLeft,
                  '--label-top': hotspot.labelTop,
                } as CSSProperties
              }
              onClick={() => onOpenIsland(island.id)}
            >
              <span className="island-nameplate">{island.name}</span>
              <span className="visually-quiet">
                Chapter {island.chapter} · Grade {island.grade}. {status}
              </span>
            </button>
          )
        })}

        <button
          className="harbor-marker"
          type="button"
          data-testid="island-home-harbor"
          onClick={onOpenHarbor}
        >
          Home Harbor
        </button>

        <button
          className="pip-marker"
          type="button"
          aria-label="Hear Pip"
          data-testid="speak-pip"
          onClick={() => speakText(spokenPip)}
        />

        <button className="world-play" type="button" data-testid="world-play" onClick={onPlay}>
          <span className="world-play-triangle" aria-hidden="true" />
          <span className="world-play-label">Play</span>
        </button>
      </div>

      <p
        className={pipLine ? 'map-pip-line' : 'map-pip-line visually-quiet'}
        data-testid="pip-line"
        role="status"
      >
        Pip: {spokenPip}
      </p>
      <div className="map-dock">
        {early ? (
          <button type="button" onClick={() => speakText(spokenPip)}>
            Hear Pip
          </button>
        ) : null}
        <button type="button" data-testid="open-book-pages" onClick={onOpenBookPages}>
          Keeper’s Book
        </button>
        <button type="button" data-testid="open-parent-view" onClick={onOpenParentView}>
          Family reading
        </button>
        <button type="button" data-testid="switch-child" onClick={onSwitchChild}>
          Switch child
        </button>
      </div>
    </section>
  )
}
