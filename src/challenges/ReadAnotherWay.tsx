import { useState } from 'react'
import type { ChallengeRecord, QuestionRecord, StoryRecord } from '../content.ts'
import { isCorrectChoice, minutesFromMs, type ChallengePlayDetails } from '../scoring.ts'
import { speakText } from '../speech.ts'
import { PaintedChoices } from './PaintedChoices.tsx'
import { ReadingFrame } from './ReadingFrame.tsx'
import { StoryPage } from './StoryPage.tsx'

const FIXES = [
  { id: 'reread', label: 'Reread', pictureHint: null, correct: true },
  { id: 'glowing-word', label: 'Use the glowing word', pictureHint: null, correct: true },
  { id: 'chunks', label: 'Break into chunks', pictureHint: null, correct: true },
]

type ReadAnotherWayProps = {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  meaning?: QuestionRecord
  onFinish: (details: ChallengePlayDetails) => void
}

export function ReadAnotherWay({
  challenge,
  story,
  pageCount,
  meaning,
  onFinish,
}: ReadAnotherWayProps) {
  const [startedAt] = useState(() => Date.now())
  const [fixChosen, setFixChosen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const sentence = story?.sentences[1] ?? story?.sentences[0] ?? story?.passageText ?? ''
  const question = meaning

  function finish() {
    onFinish({
      minutesRead: minutesFromMs(Date.now() - startedAt),
      skillIds: challenge.skillIds,
    })
  }

  return (
    <div data-testid="read-another-way">
      <ReadingFrame
        form="read-another-way"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            <p className="reading-question">{sentence}</p>
          </StoryPage>
        }
        right={
          !fixChosen ? (
            <>
              <PaintedChoices
                prompt="This sentence is hard. Choose a fix."
                choices={FIXES}
                selectedId={null}
                onSpeak={() => speakText(sentence)}
                onChoose={() => {
                  setFixChosen(true)
                  setFeedback('Now say what the sentence means.')
                }}
              />
              {feedback ? (
                <p className="reading-status" role="status">
                  {feedback}
                </p>
              ) : null}
            </>
          ) : question ? (
            <PaintedChoices
              prompt={question.prompt}
              choices={question.choices}
              selectedId={null}
              onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
              onChoose={(choiceId) => {
                if (!isCorrectChoice(question.choices, choiceId)) {
                  setFeedback('Read the sentence another way, then try again.')
                  return
                }
                finish()
              }}
            />
          ) : (
            <button className="primary" type="button" onClick={finish}>
              I read it another way
            </button>
          )
        }
      />
    </div>
  )
}
