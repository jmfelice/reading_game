import { useEffect, useMemo, useState } from 'react'
import {
  CHALLENGE_TYPE_LABELS,
  challengeById,
  storyById,
  storyWordsOnPage,
  type ChallengeRecord,
  type ContentPack,
  type QuestionRecord,
  type StoryRecord,
} from '../content.ts'
import type { ChildSave, Grade } from '../profile.ts'
import {
  allQuestionsCorrect,
  glowReadBodyText,
  isCorrectChoice,
  minutesFromMs,
  minimumRereadMs,
  missedWordCount,
  passageWordCount,
  scoreGlowRead,
  scoreQuestions,
  scoreTrail,
  type AnswerMap,
  type ChallengePlayDetails,
} from '../scoring.ts'
import { speakText, stopSpeaking } from '../speech.ts'
import { PassageView } from './PassageView.tsx'
import { QuestionChoices } from './QuestionChoices.tsx'

function earlyReader(grade: Grade): boolean {
  return grade === 'K' || grade === '1'
}

function pageAutoListens(
  challenge: ChallengeRecord,
  grade: Grade,
  story?: StoryRecord,
): boolean {
  const listens =
    challenge.challengeType === 'page-read' ||
    challenge.challengeType === 'glow-read' ||
    challenge.challengeType === 'review-gate' ||
    challenge.challengeType === 'library-page'
  if (!listens) {
    return false
  }

  return grade === 'K' || story?.readAloud === 'required'
}

function SpokenQuestion({
  question,
  grade,
  selectedId,
  onChoose,
}: {
  question: QuestionRecord
  grade: Grade
  selectedId: string | null
  onChoose: (choiceId: string) => void
}) {
  useEffect(() => {
    if (earlyReader(grade)) {
      speakText(question.spokenPrompt ?? question.prompt)
    }
  }, [grade, question])

  return (
    <QuestionChoices
      prompt={question.prompt}
      choices={question.choices}
      pictureChoices={question.responseType === 'picture-choice'}
      selectedId={selectedId}
      onSpeak={() => speakText(question.spokenPrompt ?? question.prompt)}
      onChoose={onChoose}
    />
  )
}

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
  return challenge.spokenPrompt ?? challenge.prompt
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

  useEffect(() => {
    if (challenge && earlyReader(child.grade) && !pageAutoListens(challenge, child.grade, story)) {
      speakText(challenge.spokenPrompt ?? challenge.prompt)
    }
    return () => stopSpeaking()
  }, [challenge, child.grade, story])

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
        <SoundTrailPlay challenge={challenge} grade={child.grade} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'page-read' ? (
        <PageReadPlay
          challenge={challenge}
          story={story}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'glow-read' ? (
        <GlowReadPlay challenge={challenge} story={story} grade={child.grade} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'word-chest' ? (
        <WordChestPlay challenge={challenge} story={story} grade={child.grade} onFinish={onFinish} />
      ) : null}
      {challenge.challengeType === 'meaning-check' ? (
        <MeaningCheckPlay
          challenge={challenge}
          story={story}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'review-gate' ? (
        <ReviewGatePlay
          challenge={challenge}
          story={story}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'library-page' ? (
        <LibraryPagePlay challenge={challenge} story={story} grade={child.grade} onFinish={onFinish} />
      ) : null}
    </section>
  )
}

function SoundTrailPlay({
  challenge,
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  grade: Grade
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

  useEffect(() => {
    if (item && earlyReader(grade)) {
      speakText(`${item.task} ${item.target}`)
    }
  }, [grade, item])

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
        onSpeak={() => speakText(`${item.task} ${item.target}`)}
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
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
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
      wordsMet: [...storyWordsOnPage(story), ...wordsMet],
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
          listenAlong={earlyReader(grade) || story?.readAloud === 'required'}
          autoListen={grade === 'K' || story?.readAloud === 'required'}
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
          pairedText={story?.pairedText}
          highlightWords={false}
          tappableVocabulary={false}
        />
      <SpokenQuestion
        question={question}
        grade={grade}
        selectedId={answers[question.id] ?? null}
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
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const passage =
    challenge.payload.passageSource === 'twin-passage' && challenge.payload.twinPassage
      ? challenge.payload.twinPassage
      : [story?.passageText ?? '', story?.pairedText ?? ''].filter(Boolean).join(' ')
  const displayPassage = glowReadBodyText(passage, story?.heading)
  const totalWords = passageWordCount(displayPassage)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [canFinish, setCanFinish] = useState(false)
  const [missed, setMissed] = useState<number[]>([])

  useEffect(() => {
    if (startedAt === null) {
      return
    }

    const waitMs = Math.max(minimumRereadMs(totalWords) - (Date.now() - startedAt), 0)
    const timer = window.setTimeout(() => setCanFinish(true), waitMs)
    return () => window.clearTimeout(timer)
  }, [startedAt, totalWords])

  return (
    <div data-testid="glow-read">
      <p className="lede">
        {grade === 'K'
          ? 'Listen and follow the page again. A timer stays quiet. Speed is not a race, and it does not open the next lantern.'
          : 'Read for a clear voice. Tap any word that felt bumpy. A timer stays quiet. Speed is not a race, and it does not open the next lantern.'}
      </p>
      <PassageView
        story={story}
        text={passage}
        highlightWords={grade === 'K'}
        tappableVocabulary={false}
        listenAlong={earlyReader(grade)}
        autoListen={grade === 'K'}
        speakerLabel={grade === 'K' ? 'Listen to the page' : 'Listen'}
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
          onClick={() => {
            setCanFinish(false)
            setStartedAt(Date.now())
          }}
        >
          Start the reread
        </button>
      ) : canFinish ? (
        <button
          className="primary"
          type="button"
          data-testid="finish-reread"
          onClick={() => {
            const elapsedMs = Date.now() - startedAt
            const wordsCorrect = Math.max(totalWords - missedWordCount(displayPassage, missed), 0)
            const scored = scoreGlowRead(wordsCorrect, totalWords, elapsedMs)
            onFinish({
              minutesRead: minutesFromMs(scored.elapsedMs),
              skillIds: challenge.skillIds,
              glowRead: {
                challengeId: challenge.id,
                wordsCorrectPerMinute: scored.wordsCorrectPerMinute,
                accuracy: scored.accuracy,
              },
            })
          }}
        >
          I finished the reread
        </button>
      ) : (
        <p className="status" data-testid="reread-in-progress" role="status">
          Keep reading the page. The finish button appears when the reread has had time.
        </p>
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
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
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
      <SpokenQuestion
        question={question}
        grade={grade}
        selectedId={answers[question.id] ?? null}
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
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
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
          listenAlong={earlyReader(grade)}
          speakerLabel={earlyReader(grade) ? 'Listen to the page' : 'Listen'}
        />
      ) : null}
      <SpokenQuestion
        question={question}
        grade={grade}
        selectedId={answers[question.id] ?? null}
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
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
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
        <p className="lede">
          {earlyReader(grade) ? 'Listen and follow the new page.' : 'Read this new page before the questions.'}
        </p>
        <PassageView
          text={pageText}
          highlightWords
          tappableVocabulary={false}
          listenAlong={earlyReader(grade)}
          autoListen={grade === 'K'}
          speakerLabel={earlyReader(grade) ? 'Listen to the page' : 'Listen'}
        />
        <button
          className="primary"
          type="button"
          data-testid="followed-gate-page"
          onClick={() => setFollowed(true)}
        >
          {earlyReader(grade) ? 'I followed the page' : 'I read the new page'}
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
      <SpokenQuestion
        question={question}
        grade={grade}
        selectedId={answers[question.id] ?? null}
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
            creatureId: null,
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
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  grade: Grade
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
        listenAlong={earlyReader(grade)}
        autoListen={grade === 'K'}
        speakerLabel={earlyReader(grade) ? 'Listen to the page' : 'Listen'}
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
