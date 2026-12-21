import { storyById, type ContentPack } from './content.ts'
import { PaintedLantern } from './chrome/PaintedLantern.tsx'
import { PipWelcome } from './chrome/PipWelcome.tsx'
import type { ChildSave } from './profile.ts'
import { restoredStoryPages } from './rewards.ts'
import './supporting.css'

type KeepersBookPagesProps = {
  pack: ContentPack
  child: ChildSave
  onBack: () => void
}

export function KeepersBookPages({ pack, child, onBack }: KeepersBookPagesProps) {
  const pageIds = restoredStoryPages(child.progress)

  return (
    <section className="panel supporting-page keepers-page" aria-labelledby="book-pages-heading" data-testid="keepers-book-pages">
      <p className="supporting-kicker">Keeper’s Book</p>
      <h1 id="book-pages-heading">{child.nickname}’s restored pages</h1>
      <div className="keepers-spread">
        <PipWelcome caption="Each restored page brings a lantern back." />
        <div className="keepers-story-page">
          <p>
            A page comes back when the reading is understood. Stars and creatures decorate that work.
            They do not restore a page by themselves.
          </p>
          <p className="story-rule" aria-hidden="true">
            ❦
          </p>
          <p className="story-chip">
            {pageIds.length} {pageIds.length === 1 ? 'page' : 'pages'} restored
          </p>
        </div>
      </div>
      {pageIds.length === 0 ? (
        <p className="empty-note" data-testid="no-restored-pages">
          No Keeper’s Book pages are restored yet. Finish a Meaning Check after reading a page.
        </p>
      ) : (
        <ul className="restored-cards" data-testid="restored-page-list">
          {pageIds.map((storyId) => (
            <li key={storyId}>
              <PaintedLantern className="restored-lantern" />
              {storyById(pack, storyId)?.title ?? storyId}
            </li>
          ))}
        </ul>
      )}
      <div className="actions supporting-actions">
        <button className="primary" type="button" onClick={onBack}>
          Back to the map
        </button>
      </div>
    </section>
  )
}
