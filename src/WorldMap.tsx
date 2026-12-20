import type { ContentPack } from './content.ts'
import { isIslandOpen } from './unlocks.ts'
import { pipWorldLine } from './story.ts'
import { avatarById, GRADE_LABELS, type ChildSave } from './profile.ts'

type WorldMapProps = {
  pack: ContentPack
  child: ChildSave
  pipLine: string | null
  onOpenIsland: (islandId: string) => void
  onOpenHarbor: () => void
  onSwitchChild: () => void
}

export function WorldMap({
  pack,
  child,
  pipLine,
  onOpenIsland,
  onOpenHarbor,
  onSwitchChild,
}: WorldMapProps) {
  const avatar = avatarById(child.avatar)

  return (
    <section className="map-shell" aria-labelledby="world-heading" data-testid="world-map">
      <header className="map-header">
        <div>
          <p className="eyebrow">World map</p>
          <h1 id="world-heading">Lantern Isles</h1>
          <p className="lede map-lede">
            {avatar.glyph} {child.nickname} · {GRADE_LABELS[child.grade]}
          </p>
        </div>
        <button className="secondary" type="button" onClick={onSwitchChild}>
          Switch child
        </button>
      </header>

      <p className="pip-line" data-testid="pip-line" role="status">
        Pip: {pipLine ?? pipWorldLine(pack, child)}
      </p>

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
