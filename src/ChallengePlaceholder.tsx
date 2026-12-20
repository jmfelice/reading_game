import {
  CHALLENGE_TYPE_LABELS,
  challengeById,
  storyById,
  type ContentPack,
} from './content.ts'
import type { ChildSave } from './profile.ts'

type ChallengePlaceholderProps = {
  pack: ContentPack
  child: ChildSave
  challengeId: string
  onLeave: () => void
  onFinish: () => void
  onMiss: () => void
}

export function ChallengePlaceholder({
  pack,
  child,
  challengeId,
  onLeave,
  onFinish,
  onMiss,
}: ChallengePlaceholderProps) {
  const challenge = challengeById(pack, challengeId)
  const story = challenge ? storyById(pack, challenge.storyId) : undefined

  if (!challenge) {
    return (
      <section className="panel" data-testid="challenge-screen">
        <p>That challenge is missing from the content pack.</p>
        <button className="primary" type="button" onClick={onLeave}>
          Back to the map
        </button>
      </section>
    )
  }

  const needsPassChoice =
    challenge.passCondition === 'comprehension' &&
    (challenge.challengeType === 'meaning-check' ||
      challenge.challengeType === 'review-gate' ||
      challenge.challengeType === 'page-read')

  return (
    <section
      className="panel challenge-panel"
      aria-labelledby="challenge-heading"
      data-testid="challenge-screen"
      data-challenge-id={challenge.id}
    >
      <p className="eyebrow">{CHALLENGE_TYPE_LABELS[challenge.challengeType]}</p>
      <h1 id="challenge-heading">{challenge.prompt}</h1>
      <p className="lede">
        {child.nickname}, this is a placeholder for the full challenge. Finish it to light
        the node and return to the same map spot.
      </p>
      {story ? (
        <div className="book-page">
          <p>
            <strong>{story.title}</strong>
          </p>
          <p>{story.pageBeat}</p>
          {story.passageText ? <p>{story.passageText}</p> : null}
        </div>
      ) : null}

      <div className="actions">
        <button className="primary" type="button" data-testid="finish-challenge" onClick={onFinish}>
          Finish this challenge
        </button>
        {needsPassChoice ? (
          <button className="secondary" type="button" data-testid="miss-challenge" onClick={onMiss}>
            Not yet
          </button>
        ) : null}
        <button className="secondary" type="button" data-testid="leave-challenge" onClick={onLeave}>
          Back to the map
        </button>
      </div>
    </section>
  )
}
