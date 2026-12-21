import { useReadingSpeak } from '../chrome/useReadingSpeak.ts'
import type { ChoiceRecord } from '../content.ts'

const PICTURE_GLYPHS: Record<string, string> = {
  mat: '🟫',
  sun: '☀️',
  top: '🎩',
  hat: '🎩',
  'fox-on-mat': '🦊🟫',
  'fox-on-hill': '🦊⛰️',
  fox: '🦊',
  rug: '🟫',
  pin: '📌',
  map: '🗺️',
  pan: '🍳',
  mop: '🧹',
  bug: '🐛',
  bag: '👜',
  log: '🪵',
  fish: '🐟',
  hut: '🛖',
  lid: '⭕',
  pot: '🍲',
  lad: '👦',
  dam: '💧',
  rain: '🌧️',
  ran: '🏃',
  run: '🏃',
  ship: '🚢',
  sip: '🥤',
  shop: '🏪',
  sand: '🏖️',
  'beach-sand': '🏖️',
  beach: '🏖️',
  forest: '🌲',
  cave: '🕳️',
  cloud: '☁️',
  water: '💧',
  note: '📝',
  shore: '🏖️',
  lamp: '🪔',
  wick: '🕯️',
  fog: '🌫️',
  voice: '🗣️',
  lantern: '🏮',
}

function pictureForHint(hint: string | null): string {
  if (!hint) {
    return '🖼️'
  }

  return PICTURE_GLYPHS[hint] ?? '🖼️'
}

type QuestionChoicesProps = {
  prompt: string
  spokenPrompt?: string | null
  choices: ChoiceRecord[]
  pictureChoices?: boolean
  selectedId: string | null
  onSpeak?: () => void
  onChoose: (choiceId: string) => void
}

export function QuestionChoices({
  prompt,
  spokenPrompt,
  choices,
  pictureChoices = false,
  selectedId,
  onSpeak,
  onChoose,
}: QuestionChoicesProps) {
  useReadingSpeak(() => {
    onSpeak?.()
  }, Boolean(onSpeak))

  return (
    <div className="question-block" data-testid="question-block">
      <h2>{prompt}</h2>
      {onSpeak ? (
        <button className="secondary" type="button" data-testid="speak-question" onClick={onSpeak}>
          Hear the question
        </button>
      ) : null}
      {spokenPrompt && !onSpeak ? <p className="quiet-note">{spokenPrompt}</p> : null}
      <div className={pictureChoices ? 'choice-grid picture-choices' : 'choice-grid answer-choices'}>
        {choices.map((choice) => (
          <button
            key={choice.id}
            className={selectedId === choice.id ? 'choice selected' : 'choice'}
            type="button"
            data-testid={`choice-${choice.id}`}
            onClick={() => onChoose(choice.id)}
          >
            {pictureChoices ? (
              <span className="picture-glyph" aria-hidden="true">
                {pictureForHint(choice.pictureHint)}
              </span>
            ) : null}
            <span>{choice.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
