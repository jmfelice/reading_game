import type { ChoiceRecord } from '../content.ts'

const PICTURE_HINTS: Record<string, string> = {
  mat: 'mat',
  sun: 'sun',
  top: 'top',
  'fox-on-mat': 'fox on a mat',
  'fox-on-hill': 'fox on a hill',
  fox: 'fox',
  'beach-sand': 'beach',
  beach: 'beach',
  forest: 'forest',
  cave: 'cave',
}

function pictureForHint(hint: string | null): string {
  if (!hint) {
    return 'picture'
  }

  return PICTURE_HINTS[hint] ?? hint.replace(/-/g, ' ')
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
  return (
    <div className="question-block" data-testid="question-block">
      <h2>{prompt}</h2>
      {onSpeak ? (
        <button className="secondary" type="button" onClick={onSpeak}>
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
            {pictureChoices &&
            pictureForHint(choice.pictureHint).toLowerCase() !== choice.label.toLowerCase() ? (
              <span className="picture-hint">{pictureForHint(choice.pictureHint)}</span>
            ) : null}
            <span>{choice.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
