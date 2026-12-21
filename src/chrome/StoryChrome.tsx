import { AccessibilityBar, CaptionStrip } from '../AccessibilityBar.tsx'
import type { ChildSave } from '../profile.ts'
import { ChildChip } from './ChildChip.tsx'
import { HomeButton } from './HomeButton.tsx'
import { LanternMeter } from './LanternMeter.tsx'
import { SpeakerButton } from './SpeakerButton.tsx'
import { StarCount } from './StarCount.tsx'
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
}

export function StoryChrome({
  layout,
  child = null,
  title = 'Lantern Isles',
  onHome,
  homeLabel = 'Home',
  onSpeak,
}: StoryChromeProps) {
  const stars = child?.progress.rewards.stars ?? 0
  const lanterns = child?.progress.lanternsLit.length ?? 0

  return (
    <div className={`story-chrome story-chrome-${layout}`} data-testid="story-chrome" data-layout={layout}>
      <header className="story-chrome-bar">
        <div className="story-chrome-left">
          {onHome ? <HomeButton onHome={onHome} label={homeLabel} /> : null}
          {child && layout === 'map' ? <ChildChip child={child} /> : null}
          {layout === 'story' ? (
            <div className="story-stars" data-testid="chrome-stars" aria-label={`${Math.min(stars, 3)} story stars`}>
              {[0, 1, 2].map((index) => (
                <span key={index} className={index < Math.min(stars, 3) ? 'star-on' : 'star-off'} aria-hidden="true">
                  ★
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <TitleBanner title={title} />

        <div className="story-chrome-right">
          {child && layout !== 'family' ? (
            <LanternMeter litCount={lanterns} stars={layout === 'map' ? stars : undefined} compact={layout === 'story'} />
          ) : null}
          {onSpeak ? <SpeakerButton onSpeak={onSpeak} /> : null}
          {child && layout === 'story' ? <StarCount count={stars} /> : null}
          <AccessibilityBar compact />
        </div>
      </header>
      <CaptionStrip />
    </div>
  )
}
