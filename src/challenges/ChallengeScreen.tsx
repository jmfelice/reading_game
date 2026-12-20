import { useEffect, useMemo, useState } from 'react'
import {
  CHALLENGE_TYPE_LABELS,
  challengeById,
  storyById,
  type ChallengeRecord,
  type ContentPack,
  type QuestionRecord,
  type StoryRecord,
} from '../content.ts'
import type { ChildSave } from '../profile.ts'
import {
  allQuestionsCorrect,
  isCorrectChoice,
  minutesFromMs,
  passageWordCount,
  rereadAccuracy,
  scoreQuestions,
  scoreTrail,
  wordsCorrectPerMinute,
  type AnswerMap,
  type ChallengePlayDetails,
} from '../scoring.ts'
import { speakText, stopSpeaking } from '../speech.ts'
import { PassageView } from './PassageView.tsx'
import { QuestionChoices } from './QuestionChoices.tsx'

type ChallengeScreenProps = {
  pack: ContentPack
  child: ChildSave
  challengeId: string
  onLeave: () => void
  onFinish: (details: ChallengePlayDetails) => void
  onMiss: (details: ChallengePlayDetails) => void
}

function SpeakButton({ text, label }: { text: string; label: string }) {
  return (
    <button className="secondary" type="button" data-testid="speak-prompt" onClick={() => speakText(text)}>
      {label}
    </button>
  )
}

function useElapsed() {
  const [startedAt] = useState(() => Date.now())
  return () => minutesFromMs(Date.now() - startedAt)
}

function jobLine(challenge: ChallengeRecord): string {
  if (challenge.challengeType === 'sound-trail') {
    return challenge.prompt
  }
  if (challenge.challengeType === 'page-read') {
    return challenge.prompt
  }
  if (challenge.challengeType === 'glow-read') {
    return 'Read this page again with a smooth voice.'
  }
  if (challenge.challengeType === 'word-chest') {
    return 'Find the word that fits.'
  }
  if (challenge.challengeType === 'meaning-check') {
    return challenge.prompt
  }
  if (challenge.challengeType === 'review-gate') {
    return 'Read the new short page and answer the mixed questions.'
  }
  return 'Read this free page if you want.'
}

export function ChallengeScreen({
  pack,
  child,
  challengeId,
  onLeave,
  onFinish,
  onMiss,
}: ChallengeScreenProps) {
  const challenge = challengeById(pack, challengeId)
  const story = challenge ? storyById(pack, challenge.storyId) : undefined

  useEffect(() => () => stopSpeaking(), [])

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

  return (
    <section
      className="panel challenge-panel"
      aria-labelledby="challenge-heading"
      data-testid="challenge-screen"
      data-challenge-id={challenge.id}
      data-challenge-type={challenge.challengeType}
    >
      <p className="eyebrow">{CHALLENGE_TYPE_LABELS[challenge.challengeType]}</p>
      <h1 id="challenge-heading">{jobLine(challenge)}</h1>
      <p className="lede">
        {child.nickname}, {challenge.spokenPrompt ?? challenge.prompt}
      </p>
      <div className="actions challenge-tools">
        <SpeakButton text={challenge.spokenPrompt ?? challenge.prompt} label="Hear the job" />
        <button className="secondary" type="button" data-testid="leave-challenge" onClick={onLeave}>
          Back to the map
        </button>
      </div>

      {challenge.challengeType === 'sound-trail' ? (
        <SoundTrailPlay challenge={challenge} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'page-read' ? (
        <PageReadPlay challenge={challenge} story={story} onFinish={onFinish} onMiss={onMiss} />
      ) : null}
      {challenge.challengeType === 'glow-read' ? (
        <GlowReadPlay challenge={challenge} story={story} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'word-chest' ? (
        <WordChestPlay challenge={challenge} story={story} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'meaning-check' ? (
        <MeaningCheckPlay challenge={challenge} story={story} onFinish={onFinish} onMiss={onMiss} />
      ) : null}
      {challenge.challengeType === 'review-gate' ? (
        <ReviewGatePlay challenge={challenge} story={story} onFinish={onFinish} onMiss={onMiss} />
      ) : null}
      {challenge.challengeType === 'library-page' ? (
        <LibraryPagePlay challenge={challenge} story={story} onFinish={onFinish} />
      ) : null}
    </section>
  )
}

function SoundTrailPlay({
  challenge,
  onFinish,
}: {
  challenge: ChallengeRecord
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const items = challenge.payload.items
  const [index, setIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({})
  const [litCount, setLitCount] = useState(0)
  const item = items[index]

  if (!item) {
    return <p className="empty-note">This trail has no words yet.</p>
  }

  function choose(choiceId: string) {
    if (!item) {
      return
    }

    setSelectedId(choiceId)
    const correct = isCorrectChoice(item.choices, choiceId)
    setFirstTry((current) =>
      current[item.id] === undefined ? { ...current, [item.id]: correct } : current,
    )

    if (!correct) {
      setFeedback('Try that sound again.')
      return
    }

    setFeedback('A small path lantern lit.')
    setLitCount((count) => count + 1)

    if (index + 1 >= items.length) {
      const score = scoreTrail(items, { ...firstTry, [item.id]: firstTry[item.id] ?? correct })
      onFinish({
        minutesRead: elapsed(),
        skillIds: challenge.skillIds,
        foundations: { correct: score.correct, total: score.total },
      })
      return
    }

    setIndex((current) => current + 1)
    setSelectedId(null)
  }

  return (
    <div data-testid="sound-trail">
      <p className="trail-progress" data-testid="trail-lanterns">
        Path lanterns: {litCount} of {items.length}
      </p>
      <QuestionChoices
        prompt={item.task}
        choices={item.choices}
        pictureChoices={item.choices.some((choice) => !!choice.pictureHint)}
        selectedId={selectedId}
        onChoose={choose}
      />
      {feedback ? (
        <p className="status" role="status">
          {feedback}
        </p>
      ) : null}
    </div>
  )
}

function followHint(story: StoryRecord | undefined, mode: string | null): string {
  if (mode === 'listen-and-follow' || story?.readAloud === 'required') {
    return 'Listen and follow the words.'
  }
  if (mode === 'read-with-support') {
    return 'Read the page. Tap Listen if a word needs help.'
  }
  return 'Read this page. Tap a glowing word for its meaning.'
}

function PageReadPlay({
  challenge,
  story,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
  onMiss: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [followed, setFollowed] = useState(false)
  const [wordsMet, setWordsMet] = useState<string[]>([])
  const [answers, setAnswers] = useState<AnswerMap>({})
  const [questionIndex, setQuestionIndex] = useState(0)
  const question = challenge.questions[questionIndex]
  const passage = story?.passageText ?? ''

  function finishWith(nextAnswers: AnswerMap) {
    const score = scoreQuestions(challenge.questions, nextAnswers)
    const details: ChallengePlayDetails = {
      minutesRead: elapsed(),
      skillIds: challenge.skillIds,
      wordsMet,
      comprehension: score,
    }
    if (allQuestionsCorrect(score)) {
      onFinish(details)
      return
    }
    onMiss(details)
  }

  if (!followed) {
    return (
      <div data-testid="page-read">
        <p className="lede">{followHint(story, challenge.payload.mode)}</p>
        <PassageView
          story={story}
          text={passage}
          pairedText={story?.pairedText}
          highlightWords={challenge.payload.highlightWords}
          tappableVocabulary={challenge.payload.tappableVocabulary}
          speakerLabel={story?.readAloud === 'required' ? 'Listen to the page' : 'Listen'}
          onWordMet={(word) => setWordsMet((current) => [...current, word])}
        />
        <button
          className="primary"
          type="button"
          data-testid="followed-page"
          onClick={() => setFollowed(true)}
        >
          I followed the page
        </button>
      </div>
    )
  }

  if (!question) {
    return (
      <button className="primary" type="button" onClick={() => finishWith(answers)}>
        Keep the page light
      </button>
    )
  }

  return (
    <div data-testid="page-read-check">
      <PassageView
        story={story}
        text={passage}
        highlightWords={false}
        tappableVocabulary={false}
      />
      <QuestionChoices
        prompt={question.prompt}
        choices={question.choices}
        pictureChoices={question.responseType === 'picture-choice'}
        selectedId={answers[question.id] ?? null}
        onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
        onChoose={(choiceId) => {
          const next = { ...answers, [question.id]: choiceId }
          setAnswers(next)
          if (questionIndex + 1 < challenge.questions.length) {
            setQuestionIndex((current) => current + 1)
            return
          }
          finishWith(next)
        }}
      />
    </div>
  )
}

function GlowReadPlay({
  challenge,
  story,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const passage =
    challenge.payload.passageSource === 'twin-passage' && challenge.payload.twinPassage
      ? challenge.payload.twinPassage
      : (story?.passageText ?? '')
  const displayPassage =
    story?.heading && passage.startsWith(story.heading)
      ? passage.slice(story.heading.length).trim()
      : passage
  const totalWords = passageWordCount(displayPassage)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [missed, setMissed] = useState<number[]>([])

  return (
    <div data-testid="glow-read">
      <p className="lede">
        Read for a clear voice. Tap any word that felt bumpy. Speed does not open the next lantern.
      </p>
      <PassageView
        story={story}
        text={passage}
        highlightWords={false}
        tappableVocabulary={false}
        markMisses={startedAt !== null}
        missedWordIndexes={missed}
        onToggleMiss={(index) =>
          setMissed((current) =>
            current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
          )
        }
      />
      {startedAt === null ? (
        <button
          className="primary"
          type="button"
          data-testid="start-reread"
          onClick={() => setStartedAt(Date.now())}
        >
          Start the reread
        </button>
      ) : (
        <button
          className="primary"
          type="button"
          data-testid="finish-reread"
          onClick={() => {
            const elapsedMs = Date.now() - startedAt
            const wordsCorrect = Math.max(totalWords - missed.length, 0)
            onFinish({
              minutesRead: minutesFromMs(elapsedMs),
              skillIds: challenge.skillIds,
              glowRead: {
                challengeId: challenge.id,
                wordsCorrectPerMinute: wordsCorrectPerMinute(wordsCorrect, elapsedMs),
                accuracy: rereadAccuracy(wordsCorrect, totalWords),
              },
            })
          }}
        >
          I finished the reread
        </button>
      )}
    </div>
  )
}

function wordForQuestion(question: QuestionRecord, chestWords: string[]): string | null {
  const haystack = `${question.prompt} ${question.choices.map((choice) => choice.label).join(' ')}`.toLowerCase()
  return chestWords.find((word) => haystack.includes(word.toLowerCase())) ?? chestWords[0] ?? null
}

function WordChestPlay({
  challenge,
  story,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const chestWords = challenge.payload.words
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const question = challenge.questions[index]

  if (!question) {
    return <p className="empty-note">This chest has no words yet.</p>
  }

  return (
    <div data-testid="word-chest">
      <p className="lede">
        Use the story words {chestWords.join(', ')}. {story?.title ? `They came from ${story.title}.` : ''}
      </p>
      <QuestionChoices
        prompt={question.prompt}
        choices={question.choices}
        selectedId={answers[question.id] ?? null}
        onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
        onChoose={(choiceId) => {
          const next = { ...answers, [question.id]: choiceId }
          setAnswers(next)
          if (index + 1 < challenge.questions.length) {
            setIndex((current) => current + 1)
            return
          }

          const recognized: string[] = []
          const shaky: string[] = []
          for (const item of challenge.questions) {
            const word = wordForQuestion(item, chestWords)
            if (!word) {
              continue
            }
            if (isCorrectChoice(item.choices, next[item.id] ?? null)) {
              recognized.push(word)
            } else {
              shaky.push(word)
            }
          }

          onFinish({
            minutesRead: elapsed(),
            skillIds: challenge.skillIds,
            wordsMet: chestWords,
            wordsRecognized: recognized,
            wordsShaky: shaky,
            comprehension: scoreQuestions(challenge.questions, next),
          })
        }}
      />
    </div>
  )
}

function MeaningCheckPlay({
  challenge,
  story,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
  onMiss: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const question = challenge.questions[index]

  const lookback = useMemo(() => story?.passageText ?? '', [story])

  if (!question) {
    return <p className="empty-note">This check has no questions yet.</p>
  }

  return (
    <div data-testid="meaning-check">
      <p className="lede">Show what the page said. You may look back.</p>
      {lookback ? (
        <PassageView
          story={story}
          text={lookback}
          pairedText={story?.pairedText}
          highlightWords={false}
          tappableVocabulary={question.responseType === 'evidence-tap'}
        />
      ) : null}
      <QuestionChoices
        prompt={question.prompt}
        choices={question.choices}
        pictureChoices={question.responseType === 'picture-choice'}
        selectedId={answers[question.id] ?? null}
        onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
        onChoose={(choiceId) => {
          const next = { ...answers, [question.id]: choiceId }
          setAnswers(next)
          if (index + 1 < challenge.questions.length) {
            setIndex((current) => current + 1)
            return
          }

          const score = scoreQuestions(challenge.questions, next)
          const details: ChallengePlayDetails = {
            minutesRead: elapsed(),
            skillIds: challenge.skillIds,
            comprehension: score,
          }
          if (allQuestionsCorrect(score)) {
            onFinish(details)
            return
          }
          onMiss(details)
        }}
      />
    </div>
  )
}

function ReviewGatePlay({
  challenge,
  story,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
  onMiss: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [followed, setFollowed] = useState(false)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const pageText = challenge.payload.newPageText ?? story?.passageText ?? ''
  const question = challenge.questions[index]

  if (!followed) {
    return (
      <div data-testid="review-gate">
        <p className="lede">Read this new page before the questions.</p>
        <PassageView
          text={pageText}
          highlightWords
          tappableVocabulary={false}
        />
        <button
          className="primary"
          type="button"
          data-testid="followed-gate-page"
          onClick={() => setFollowed(true)}
        >
          I read the new page
        </button>
      </div>
    )
  }

  if (!question) {
    return <p className="empty-note">This gate has no questions yet.</p>
  }

  return (
    <div data-testid="review-gate-questions">
      <p className="book-page">{pageText}</p>
      <QuestionChoices
        prompt={question.prompt}
        choices={question.choices}
        selectedId={answers[question.id] ?? null}
        onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
        onChoose={(choiceId) => {
          const next = { ...answers, [question.id]: choiceId }
          setAnswers(next)
          if (index + 1 < challenge.questions.length) {
            setIndex((current) => current + 1)
            return
          }

          const score = scoreQuestions(challenge.questions, next)
          const recognized = challenge.questions
            .filter((item) => item.kind === 'vocabulary' && isCorrectChoice(item.choices, next[item.id] ?? null))
            .flatMap((item) => item.choices.filter((choice) => choice.correct).map((choice) => choice.label))
          const details: ChallengePlayDetails = {
            minutesRead: elapsed(),
            skillIds: challenge.skillIds,
            wordsRecognized: recognized,
            comprehension: score,
            creatureId:
              allQuestionsCorrect(score) && challenge.payload.revealsCreature
                ? `${challenge.id}-creature`
                : null,
          }
          if (allQuestionsCorrect(score)) {
            onFinish(details)
            return
          }
          onMiss(details)
        }}
      />
    </div>
  )
}

function LibraryPagePlay({
  challenge,
  story,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [wordsMet, setWordsMet] = useState<string[]>([])

  return (
    <div data-testid="library-page">
      <p className="lede">This free page is for pleasure. It does not skip a required lantern.</p>
      <PassageView
        story={story}
        text={story?.passageText ?? ''}
        highlightWords
        tappableVocabulary
        extraGlowWords={story?.vocabulary.map((item) => item.word)}
        onWordMet={(word) => setWordsMet((current) => [...current, word])}
      />
      <button
        className="primary"
        type="button"
        data-testid="finish-library"
        onClick={() =>
          onFinish({
            minutesRead: elapsed(),
            skillIds: challenge.skillIds,
            wordsMet: [...(story?.vocabulary.map((item) => item.word) ?? []), ...wordsMet],
          })
        }
      >
        I read this free page
      </button>
    </div>
  )
}
