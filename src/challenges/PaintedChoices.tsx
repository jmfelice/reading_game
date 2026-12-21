import { useReadingSpeak } from '../chrome/useReadingSpeak.ts'
import type { ChoiceRecord } from '../content.ts'
import { paintedCardArt } from './readingArt.ts'

const TONES = ['beach', 'forest', 'cave'] as const

function toneFor(choice: ChoiceRecord, index: number): (typeof TONES)[number] | 'plain' {
  const key = `${choice.pictureHint ?? ''} ${choice.label}`.toLowerCase()
  if (key.includes('beach') || key.includes('sand') || key.includes('shore')) {
    return 'beach'
  }
  if (key.includes('forest')) {
    return 'forest'
  }
  if (key.includes('cave')) {
    return 'cave'
  }
  return TONES[index] ?? 'plain'
}

type PaintedChoicesProps = {
  prompt: string
  choices: ChoiceRecord[]
  selectedId: string | null
  onSpeak?: () => void
  onChoose: (choiceId: string) => void
}

export function PaintedChoices({
  prompt,
  choices,
  selectedId,
  onSpeak,
  onChoose,
}: PaintedChoicesProps) {
  useReadingSpeak(() => {
    onSpeak?.()
  }, Boolean(onSpeak))

  return (
    <div className="question-block" data-testid="question-block">
      <h2 className="reading-question">{prompt}</h2>
      <div
        className={choices.length <= 2 ? 'painted-choices two-up' : 'painted-choices'}
        data-testid="painted-choices"
      >
        {choices.map((choice, index) => {
          const art = paintedCardArt(choice.pictureHint, choice.label)
          const tone = toneFor(choice, index)
          return (
            <button
              key={choice.id}
              className={[
                'painted-card',
                `tone-${tone}`,
                selectedId === choice.id ? 'selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              type="button"
              data-testid={`choice-${choice.id}`}
              onClick={() => onChoose(choice.id)}
            >
              <span className="painted-card-banner">{choice.label}</span>
              {art ? (
                <img src={art} alt="" />
              ) : (
                <span className="painted-card-word">{choice.label}</span>
              )}
              <span className="painted-card-foot">
                <span aria-hidden="true">{tone === 'forest' ? '🌿' : '◎'}</span>
                {choice.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
