import { useEffect } from 'react'
import { AccessibilityBar, CaptionStrip } from './AccessibilityBar.tsx'
import { storyById, type ContentPack } from './content.ts'
import type { ChildSave } from './profile.ts'
import { CreaturePortrait } from './reward/CreaturePortrait.tsx'
import {
  BookMark,
  ClockMark,
  FooterLeaf,
  GlowingLantern,
  IslesLogo,
  LockMark,
  RewardScene,
  SkillBookIcon,
  SkillChestIcon,
  SkillStarIcon,
  SproutMark,
} from './reward/RewardArt.tsx'
import {
  celebrationCopy,
  comprehensionCard,
  COMPREHENSION_STAR_TOTAL,
  creatureRowIds,
  fluencyCard,
  formatTodayMinutes,
  lanternLevel,
  minutesReadToday,
  newWordsCount,
  storiesCount,
  vocabularyCard,
} from './rewardScreen.ts'
import { creatureById, rewardLines, type EarnedRewards } from './rewards.ts'
import { smootherRereadNote } from './scoring.ts'
import { speakText, stopSpeaking } from './speech.ts'
import './reward.css'

type SessionResultProps = {
  message: string
  pack: ContentPack | null
  child: ChildSave | null
  earned: EarnedRewards | null
  challengeType: string
  islandName?: string | null
  passed: boolean
  showGlowNote?: boolean
  retryLabel: string | null
  onContinue: () => void
  onRetry: (() => void) | null
  onOpenParentView: () => void
}

function StarRow({ filled, total }: { filled: number; total: number }) {
  return (
    <span className="reward-star-row" aria-label={`${filled} of ${total} stars`}>
      {Array.from({ length: total }, (_, index) => (
        <span key={index} className={index < filled ? 'star-on' : 'star-off'} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  )
}

export function SessionResult({
  message,
  pack,
  child,
  earned,
  challengeType,
  islandName = null,
  passed,
  showGlowNote = false,
  retryLabel,
  onContinue,
  onRetry,
  onOpenParentView,
}: SessionResultProps) {
  const progress = child?.progress ?? null
  const copy = celebrationCopy(passed, challengeType, message, islandName)
  const pageTitle =
    pack && earned?.restoredPageId ? (storyById(pack, earned.restoredPageId)?.title ?? null) : null
  const lines = earned ? rewardLines(earned, pageTitle) : []
  const comprehension = progress ? comprehensionCard(progress) : null
  const fluency = progress ? fluencyCard(progress) : null
  const vocabulary = progress ? vocabularyCard(progress) : null
  const reads = progress?.readingSpeed.recentGlowReads ?? []
  const previousAccuracy = reads.length >= 2 ? (reads.at(-2)?.accuracy ?? null) : null
  const latestAccuracy = progress?.readingSpeed.latestAccuracy ?? null
  const glowNote =
    showGlowNote && latestAccuracy !== null
      ? smootherRereadNote(previousAccuracy, latestAccuracy)
      : null
  const creatureSlots = creatureRowIds(progress?.rewards.creatures ?? [])
  const early = child?.grade === 'K' || child?.grade === '1'
  const spoken = `${copy.title} ${copy.storyLine}`
  const stories = progress ? storiesCount(progress) : 0
  const words = progress ? newWordsCount(progress) : 0

  useEffect(() => {
    if (early) {
      speakText(spoken)
    }
    return () => stopSpeaking()
  }, [early, spoken])

  return (
    <section className="reward-screen" aria-labelledby="result-heading" data-testid="challenge-result">
      <RewardScene />
      <div className="reward-stage">
        <header className="reward-header">
          <IslesLogo />
          <button
            className="reward-banner"
            type="button"
            data-testid="return-to-map"
            onClick={onContinue}
          >
            <span>Keep exploring. Keep glowing.</span>
          </button>
          <div className="reward-header-right">
            <div className="reward-star-chip" data-testid="reward-star-count">
              <span aria-hidden="true">★</span>
              <strong>{progress?.rewards.stars ?? 0}</strong>
            </div>
            <div className="reward-level-chip" data-testid="reward-level">
              <span aria-hidden="true">🏮</span>
              <strong>Level {progress ? lanternLevel(progress) : 0}</strong>
            </div>
            <AccessibilityBar compact />
          </div>
        </header>
        <CaptionStrip />

        <div className={passed ? 'reward-hero' : 'reward-hero dim'}>
          <GlowingLantern />
          <h1 id="result-heading">{copy.title}</h1>
          <p className="reward-story-line" data-testid="reward-story-line">
            {copy.storyLine}
          </p>
        </div>

        {progress && comprehension && fluency && vocabulary ? (
          <div className="reward-skills" data-testid="reading-growth">
            <article className="reward-skill comprehension" data-testid="comprehension-card">
              <SkillBookIcon />
              <div>
                <h2>Comprehension</h2>
                <p data-testid="comprehension-value">{comprehension.label}</p>
                <StarRow filled={comprehension.filledStars} total={COMPREHENSION_STAR_TOTAL} />
              </div>
            </article>
            <article className="reward-skill fluency" data-testid="fluency-card">
              <SkillStarIcon />
              <div>
                <h2>Fluency</h2>
                <p>{fluency.headline}</p>
                <p data-testid="speed-value">{fluency.speed}</p>
                {fluency.missingReread ? null : (
                  <StarRow filled={fluency.filledStars} total={COMPREHENSION_STAR_TOTAL} />
                )}
                <p className="reward-speed-note">
                  Speed stays beside comprehension. It does not open the next lantern.
                </p>
              </div>
            </article>
            <article className="reward-skill vocabulary" data-testid="vocabulary-card">
              <SkillChestIcon />
              <div>
                <h2>Vocabulary</h2>
                <p>{vocabulary.headline}</p>
                <p data-testid="vocabulary-value">{vocabulary.detail}</p>
                <p className="reward-harbor">harbor</p>
              </div>
            </article>
          </div>
        ) : null}

        {glowNote ? (
          <p className="reward-glow-note" data-testid="smoother-reread-note">
            {glowNote}
          </p>
        ) : null}

        <section className="reward-creatures" aria-label="Meet the Story Creatures">
          <h2>Meet the Story Creatures</h2>
          <ul className="creature-row" data-testid="creature-row">
            {creatureSlots.map((creatureId, index) => {
              if (!creatureId) {
                return (
                  <li
                    key={`empty-${index}`}
                    className="creature-slot empty"
                    data-testid="empty-creature-slot"
                  >
                    <span className="creature-empty-mark" aria-hidden="true">
                      +
                    </span>
                    <span>More to discover!</span>
                  </li>
                )
              }

              const name = creatureId === 'pip' ? 'Pip' : (creatureById(creatureId)?.name ?? 'A story creature')
              return (
                <li key={creatureId} className="creature-slot" data-testid={`creature-${creatureId}`}>
                  <CreaturePortrait id={creatureId} name={name} />
                  <span>{name}</span>
                </li>
              )
            })}
          </ul>
        </section>

        {lines.length > 0 ? (
          <ul className="reward-earned visually-hidden" data-testid="earned-rewards">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : null}

        {onRetry && retryLabel ? (
          <button className="reward-retry" type="button" onClick={onRetry}>
            {retryLabel}
          </button>
        ) : null}

        <footer className="reward-footer">
          <FooterLeaf side="left" />
          <button
            className="reward-parent"
            type="button"
            data-testid="open-parent-view"
            onClick={onOpenParentView}
          >
            <LockMark />
            Parent
          </button>
          <p data-testid="today-minutes">
            <ClockMark />
            <span>
              {child?.nickname ?? 'This child'} today:{' '}
              {formatTodayMinutes(progress ? minutesReadToday(progress) : 0)}
            </span>
          </p>
          <p data-testid="stories-count">
            <BookMark />
            <span>
              {stories} {stories === 1 ? 'story' : 'stories'}
            </span>
          </p>
          <p data-testid="new-words-count">
            <SproutMark />
            <span>
              {words} new {words === 1 ? 'word' : 'words'}
            </span>
          </p>
          <button
            className="reward-parent"
            type="button"
            data-testid="open-parent-view-end"
            onClick={onOpenParentView}
          >
            <LockMark />
            Parent
          </button>
          <FooterLeaf side="right" />
        </footer>
      </div>
    </section>
  )
}
