import type { ReactNode } from 'react'
import './reading-activity.css'

type ReadingFrameProps = {
  form: string
  left: ReactNode
  right: ReactNode
}

export function ReadingFrame({ form, left, right }: ReadingFrameProps) {
  return (
    <div className="reading-activity" data-testid="reading-activity" data-form={form}>
      {left}
      <aside className="reading-card" data-testid="reading-card">
        <div className="reading-card-ornament" aria-hidden="true">
          <span className="reading-card-shell">🐚</span>
        </div>
        {right}
      </aside>
    </div>
  )
}
