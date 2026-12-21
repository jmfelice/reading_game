import { AccessibilityBar, CaptionStrip } from '../AccessibilityBar.tsx'
import type { ChildSave } from '../profile.ts'
import { ChildChip } from './ChildChip.tsx'
import { HomeButton } from './HomeButton.tsx'
import { LanternIcon } from './LanternIcon.tsx'
import { LanternMeter } from './LanternMeter.tsx'
import { ReadingLanternBar } from './ReadingLanternBar.tsx'
import { SpeakerButton } from './SpeakerButton.tsx'
import { TitleBanner } from './TitleBanner.tsx'
import './chrome.css'

export type ChromeLayout = 'picker' | 'map' | 'story' | 'family'

type StoryChromeProps = {
  layout: ChromeLayout
  child?: ChildSave | null
  title?: string
  onHome?: () => void
  homeLabel?: string
  onSpeak?: () => void
  readingStars?: number
}

function shellCount(child: ChildSave | null): number {
  if (!child) {
    return 0
  }

  return child.progress.rewards.stars * 25 + child.progress.pagesRestored.length * 10
}

export function StoryChrome({
  layout,
  child = null,
  title = 'Lantern Isles',
  onHome,
  homeLabel = 'Home',
  onSpeak,
  readingStars = 0,
}: StoryChromeProps) {
  const stars = child?.progress.rewards.stars ?? 0
  const lanterns = child?.progress.lanternsLit.length ?? 0
  const sessionStars = Math.max(0, Math.min(readingStars, 3))
  const shells = shellCount(child)

  return (
    <div className={`story-chrome story-chrome-${layout}`} data-testid="story-chrome" data-layout={layout}>
      <header className="story-chrome-bar">
        <div className="story-chrome-left">
          {onHome ? <HomeButton onHome={onHome} label={homeLabel} /> : null}
          {child && layout === 'map' ? <ChildChip child={child} /> : null}
          {layout === 'story' ? (
            <div className="reading-title">
              <TitleBanner title={title} />
              <LanternIcon className="reading-title-lantern" glowing />
            </div>
          ) : null}
        </div>

        {layout === 'story' ? (
          <div className="story-chrome-center">
            <div className="story-stars" data-testid="chrome-stars" aria-label={`${sessionStars} story stars`}>
              {[0, 1, 2].map((index) => (
                <span key={index} className={index < sessionStars ? 'star-on' : 'star-off'} aria-hidden="true">
                  ★
                </span>
              ))}
            </div>
            {child ? <ReadingLanternBar litCount={lanterns} /> : null}
          </div>
        ) : (
          <TitleBanner title={title} />
        )}

        <div className="story-chrome-right">
          {child && layout === 'map' ? <LanternMeter litCount={lanterns} stars={stars} /> : null}
          {onSpeak ? <SpeakerButton onSpeak={onSpeak} /> : null}
          {layout === 'story' ? (
            <div className="shell-count-chip" data-testid="chrome-shells" aria-label={`${shells} shells`}>
              <span aria-hidden="true">🐚</span>
              <strong>{shells}</strong>
            </div>
          ) : null}
          <AccessibilityBar compact />
        </div>
      </header>
      <CaptionStrip />
    </div>
  )
}
