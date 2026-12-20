import { storyById, type ContentPack } from './content.ts'
import type { ChildSave } from './profile.ts'
import { restoredStoryPages } from './rewards.ts'

type KeepersBookPagesProps = {
  pack: ContentPack
  child: ChildSave
  onBack: () => void
}

export function KeepersBookPages({ pack, child, onBack }: KeepersBookPagesProps) {
  const pageIds = restoredStoryPages(child.progress)

  return (
    <section className="panel" aria-labelledby="book-pages-heading" data-testid="keepers-book-pages">
      <p className="eyebrow">Keeper’s Book</p>
      <h1 id="book-pages-heading">{child.nickname}’s restored pages</h1>
      <p className="lede">
        A page comes back when the reading is understood. Stars and creatures decorate that work.
        They do not restore a page by themselves.
      </p>
      {pageIds.length === 0 ? (
        <p className="empty-note" data-testid="no-restored-pages">
          No Keeper’s Book pages are restored yet. Finish a Meaning Check after reading a page.
        </p>
      ) : (
        <ul className="restored-list" data-testid="restored-page-list">
          {pageIds.map((storyId) => (
            <li key={storyId}>{storyById(pack, storyId)?.title ?? storyId}</li>
          ))}
        </ul>
      )}
      <div className="actions">
        <button className="primary" type="button" onClick={onBack}>
          Back to the map
        </button>
      </div>
    </section>
  )
}
