import type { ReactNode } from 'react'
import type { StoryRecord } from '../content.ts'
import { storyPageArt } from './readingArt.ts'

type StoryPageProps = {
  story?: StoryRecord
  pageCount: number
  artSrc?: string
  overlay?: ReactNode
  children: ReactNode
}

export function StoryPage({ story, pageCount, artSrc, overlay, children }: StoryPageProps) {
  const pageNumber = story?.pageNumber ?? 1
  const total = Math.max(pageCount, pageNumber)

  return (
    <article className="reading-page" data-testid="story-page">
      <div className="falling-stage">
        <img
          className="reading-page-art"
          src={artSrc ?? storyPageArt(story)}
          alt={story?.title ? `${story.title} picture` : 'Story picture'}
        />
        {overlay}
      </div>
      <div className="reading-page-line">{children}</div>
      <div className="reading-flourish" aria-hidden="true">
        <span>🐚</span>
      </div>
      <div className="reading-page-footer">
        <p className="reading-page-badge" data-testid="story-page-badge">
          ★ Story Page {pageNumber} of {total}
        </p>
      </div>
    </article>
  )
}
