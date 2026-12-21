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
  readingFill?: number
  readingFillMax?: number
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
  readingFill,
  readingFillMax,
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
                <svg
                  key={index}
                  className={index < sessionStars ? 'star-on' : 'star-off'}
                  viewBox="0 0 64 64"
                  width="59"
                  height="59"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M32 4.5 39.2 23l19.8 1.6-15.1 13 4.7 19.3L32 46.8 15.4 56.9l4.7-19.3-15.1-13L24.8 23z"
                    fill={index < sessionStars ? '#f0c14d' : 'none'}
                    stroke={index < sessionStars ? '#e0a423' : '#e7f2ef'}
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                </svg>
              ))}
            </div>
            {child ? (
              <ReadingLanternBar
                litCount={readingFill ?? lanterns}
                total={readingFillMax}
                label={readingFillMax ? 'Story progress' : 'Lantern progress'}
              />
            ) : null}
          </div>
        ) : (
          <TitleBanner title={title} />
        )}

        <div className="story-chrome-right">
          {child && layout === 'map' ? <LanternMeter litCount={lanterns} stars={stars} /> : null}
          {onSpeak ? <SpeakerButton onSpeak={onSpeak} /> : null}
          {layout === 'story' ? (
            <div className="shell-count-chip" data-testid="chrome-shells" aria-label={`${shells} shells`}>
              <svg className="shell-count-mark" viewBox="0 0 48 40" width="46" height="38" aria-hidden="true" focusable="false">
                <path d="M24 35c-12 0-20-8-20-16C4 10 13 4 24 4s20 6 20 15c0 8-8 16-20 16z" fill="#c9b6e4" stroke="#8d74b5" strokeWidth="1.6" />
                <path d="M24 34V8" stroke="#8d74b5" strokeWidth="1.4" />
                <path d="M24 34 12 12" stroke="#8d74b5" strokeWidth="1.3" />
                <path d="M24 34 36 12" stroke="#8d74b5" strokeWidth="1.3" />
                <path d="M24 34 7 20" stroke="#8d74b5" strokeWidth="1.2" />
                <path d="M24 34 41 20" stroke="#8d74b5" strokeWidth="1.2" />
                <ellipse cx="24" cy="34.5" rx="5" ry="2.2" fill="#efe6fb" stroke="#8d74b5" strokeWidth="1.2" />
              </svg>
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
