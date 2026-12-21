import { useEffect, useMemo, useState } from 'react'
import {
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
  tokenizePassage,
  type AnswerMap,
  type ChallengePlayDetails,
} from '../scoring.ts'
import { speakText, stopSpeaking } from '../speech.ts'
import { PassageView } from './PassageView.tsx'
import { PaintedChoices } from './PaintedChoices.tsx'
import { ReadingFrame } from './ReadingFrame.tsx'
import { StoryPage } from './StoryPage.tsx'
import { WordsFalling } from './WordsFalling.tsx'
import { ReadAnotherWay } from './ReadAnotherWay.tsx'
import { MockupStoryLine } from './MockupStoryLine.tsx'
import { FORM_LABELS, isFoxMapStory, islandPageCount } from './readingArt.ts'
import './reading-activity.css'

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
    <PaintedChoices
      prompt={question.prompt}
      choices={question.choices}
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

function useElapsed() {
  const [startedAt] = useState(() => Date.now())
  return () => minutesFromMs(Date.now() - startedAt)
}

function featuredPassage(story: StoryRecord | undefined, fallback: string): string {
  if (story?.id === 'story-2-p1-map-in-sand') {
    return 'The fox finds a map in the sand.'
  }

  return story?.sentences[0] ?? fallback
}

function normalizeLine(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)
}

function findWordLines(story: StoryRecord | undefined): string[] {
  if (!story) {
    return []
  }

  const lines = story.sentences.filter((sentence) => sentence !== story.heading)
  if (story.pairedText) {
    lines.push(...splitSentences(story.pairedText))
  }

  return lines.length > 0 ? lines : splitSentences(story.passageText)
}

function meaningCheckForStory(pack: ContentPack, storyId: string): ChallengeRecord | undefined {
  return pack.challenges.find(
    (challenge) => challenge.storyId === storyId && challenge.challengeType === 'meaning-check',
  )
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
  const pageCount = story ? islandPageCount(pack.stories, story.island) : 8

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

  const formName =
    challenge.challengeType === 'sound-trail'
      ? child.grade === '3' || child.grade === '4' || child.grade === '5'
        ? 'read-another-way'
        : 'pick-the-sound'
      : challenge.challengeType === 'words-falling'
        ? 'words-falling'
        : challenge.challengeType === 'word-chest'
        ? 'word-picking'
        : challenge.challengeType === 'meaning-check'
          ? 'find-a-word'
          : challenge.challengeType === 'glow-read'
            ? 'speed-reading'
            : challenge.challengeType === 'page-read'
              ? 'page-read'
              : challenge.challengeType

  return (
    <section
      className="challenge-panel reading-challenge"
      aria-labelledby="challenge-heading"
      data-testid="challenge-screen"
      data-challenge-id={challenge.id}
      data-challenge-type={challenge.challengeType}
      data-form={formName}
    >
      <h1 id="challenge-heading" className="caption-live">
        {challenge.challengeType === 'sound-trail' &&
        (child.grade === '3' || child.grade === '4' || child.grade === '5')
          ? 'Read It Another Way'
          : FORM_LABELS[challenge.challengeType]}
      </h1>

      {challenge.challengeType === 'sound-trail' &&
      (child.grade === '3' || child.grade === '4' || child.grade === '5') ? (
        <ReadAnotherWay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          meaning={challenge.questions[0]}
          onFinish={onFinish}
        />
      ) : null}
      {challenge.challengeType === 'sound-trail' &&
      child.grade !== '3' &&
      child.grade !== '4' &&
      child.grade !== '5' ? (
        <SoundTrailPlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
        />
      ) : null}
      {challenge.challengeType === 'words-falling' ? (
        <WordsFalling
          story={story}
          pageCount={pageCount}
          gradeSpeak={earlyReader(child.grade)}
          onCaught={() =>
            onFinish({
              minutesRead: 1,
              skillIds: challenge.skillIds,
              wordsMet: storyWordsOnPage(story),
            })
          }
        />
      ) : null}
      {challenge.challengeType === 'page-read' ? (
        <PageReadPlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'glow-read' ? (
        <GlowReadPlay
          pack={pack}
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          meaningPassed={child.progress.challengesCompleted.includes(
            meaningCheckForStory(pack, challenge.storyId)?.id ?? '',
          )}
          onFinish={onFinish}
        />
      ) : null}
      {challenge.challengeType === 'word-chest' ? (
        <WordChestPlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
        />
      ) : null}
      {challenge.challengeType === 'meaning-check' ? (
        <MeaningCheckPlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'review-gate' ? (
        <ReviewGatePlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
          onMiss={onMiss}
        />
      ) : null}
      {challenge.challengeType === 'library-page' ? (
        <LibraryPagePlay
          challenge={challenge}
          story={story}
          pageCount={pageCount}
          grade={child.grade}
          onFinish={onFinish}
        />
      ) : null}
    </section>
  )
}

function SoundTrailPlay({
  challenge,
  story,
  pageCount,
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  grade: Grade
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const items = challenge.payload.items
  const [index, setIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({})
  const item = items[index]

  useEffect(() => {
    if (item) {
      speakText(item.target, 'Listen, then tap the matching word.')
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
      <ReadingFrame
        form="pick-the-sound"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            <p data-testid="pick-sound-target">Listen, then tap the matching word.</p>
          </StoryPage>
        }
        right={
          <>
            <PaintedChoices
              prompt={item.task}
              choices={item.choices}
              selectedId={selectedId}
              onSpeak={() => speakText(item.target, 'Listen, then tap the matching word.')}
              onChoose={choose}
            />
            {feedback ? (
              <p className="reading-status" role="status">
                {feedback}
              </p>
            ) : null}
          </>
        }
      />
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
  pageCount,
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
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
        <ReadingFrame
          form="page-read"
          left={
            <StoryPage story={story} pageCount={pageCount}>
              <PassageView
                story={story}
                text={passage}
                pairedText={story?.pairedText}
                highlightWords={challenge.payload.highlightWords}
                tappableVocabulary={challenge.payload.tappableVocabulary}
                glowWords={story?.id === 'story-2-p1-map-in-sand' ? ['map'] : undefined}
                listenAlong={earlyReader(grade) || story?.readAloud === 'required'}
                autoListen={grade === 'K' || story?.readAloud === 'required'}
                hideChrome
                onWordMet={(word) => setWordsMet((current) => [...current, word])}
              />
            </StoryPage>
          }
          right={
            <>
              <h2 className="reading-question">{followHint(story, challenge.payload.mode)}</h2>
              <div className="reading-actions">
                <button
                  className="primary"
                  type="button"
                  data-testid="followed-page"
                  onClick={() => setFollowed(true)}
                >
                  I followed the page
                </button>
              </div>
            </>
          }
        />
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
      <ReadingFrame
        form="page-read"
        left={
            <StoryPage story={story} pageCount={pageCount}>
              {isFoxMapStory(story) ? (
                <MockupStoryLine story={story} />
              ) : (
                <PassageView
                  story={story}
                  text={featuredPassage(story, passage)}
                  highlightWords={false}
                  tappableVocabulary={false}
                  hideChrome
                />
              )}
          </StoryPage>
        }
        right={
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
        }
      />
    </div>
  )
}

function wordsIn(text: string): string[] {
  return tokenizePassage(text)
    .filter((token) => token.isWord)
    .map((token) => token.text.replace(/[^A-Za-z']/g, '') || token.text)
}

function chunkPassage(text: string, grade: Grade, sentences: string[] = []): string[] {
  const words = wordsIn(text)
  if (words.length === 0) {
    return [text]
  }

  if (grade === 'K' || grade === '1') {
    return [...words, words.join(' ')]
  }

  const lines = sentences.length > 0 ? sentences : [text]
  if (grade === '2') {
    const firstLine = lines[0] ?? text
    const first = wordsIn(firstLine)
    const sandSplit =
      first.length >= 7 && first.slice(-3).join(' ').toLowerCase() === 'in the sand'
        ? first.length - 3
        : Math.max(1, Math.ceil(first.length / 2))
    return [
      first.slice(0, sandSplit).join(' '),
      first.slice(sandSplit).join(' '),
      ...lines.slice(1),
      firstLine,
    ].filter(Boolean)
  }

  if (grade === '5') {
    return lines
  }

  const size = grade === '4' ? 5 : 3
  const chunks: string[] = []
  for (const line of lines) {
    const lineWords = wordsIn(line)
    for (let index = 0; index < lineWords.length; index += size) {
      chunks.push(lineWords.slice(index, index + size).join(' '))
    }
  }
  return chunks.length > 0 ? chunks : [text]
}

function GlowReadPlay({
  pack,
  challenge,
  story,
  pageCount,
  grade,
  meaningPassed,
  onFinish,
}: {
  pack: ContentPack
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  grade: Grade
  meaningPassed: boolean
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const passage =
    challenge.payload.passageSource === 'twin-passage' && challenge.payload.twinPassage
      ? challenge.payload.twinPassage
      : [story?.passageText ?? '', story?.pairedText ?? ''].filter(Boolean).join(' ')
  const displayPassage = glowReadBodyText(passage, story?.heading)
  const totalWords = passageWordCount(displayPassage)
  const chunks = useMemo(
    () => chunkPassage(displayPassage, grade, story?.sentences ?? []),
    [displayPassage, grade, story],
  )
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [canFinish, setCanFinish] = useState(false)
  const [chunkIndex, setChunkIndex] = useState(0)
  const [askingMeaning, setAskingMeaning] = useState(false)
  const [missed, setMissed] = useState<number[]>([])
  const meaning =
    story?.id === 'story-2-p1-map-in-sand'
      ? pack.challenges.find(
          (item) => item.storyId === story.id && item.challengeType === 'page-read',
        )?.questions[0]
      : meaningCheckForStory(pack, challenge.storyId)?.questions[0]
  const tokens = tokenizePassage(displayPassage)
  const wordTokenIndexes = tokens
    .map((token, index) => (token.isWord ? index : -1))
    .filter((index) => index >= 0)
  const litIndexes = (() => {
    if (startedAt === null) {
      return []
    }

    const safeIndex = Math.min(chunkIndex, Math.max(chunks.length - 1, 0))
    if ((grade === 'K' || grade === '1') && safeIndex < wordTokenIndexes.length) {
      return [wordTokenIndexes[safeIndex] ?? -1].filter((index) => index >= 0)
    }

    let start = 0
    for (let index = 0; index < safeIndex; index += 1) {
      start += wordsIn(chunks[index] ?? '').length
    }
    const length = wordsIn(chunks[safeIndex] ?? '').length
    if (askingMeaning) {
      return []
    }
    if (grade === '2' && safeIndex === chunks.length - 1) {
      return wordTokenIndexes.slice(0, wordsIn(story?.sentences[0] ?? displayPassage).length)
    }
    return wordTokenIndexes.slice(start, start + length)
  })()

  useEffect(() => {
    if (startedAt === null) {
      return
    }

    const waitMs = Math.max(minimumRereadMs(totalWords) - (Date.now() - startedAt), 0)
    const timer = window.setTimeout(() => setCanFinish(true), waitMs)
    return () => window.clearTimeout(timer)
  }, [startedAt, totalWords])

  if (!meaningPassed) {
    return (
      <div data-testid="glow-read">
        <ReadingFrame
          form="speed-reading"
          left={
            <StoryPage story={story} pageCount={pageCount}>
              {isFoxMapStory(story) ? (
                <MockupStoryLine story={story} />
              ) : (
                <p>{featuredPassage(story, displayPassage)}</p>
              )}
            </StoryPage>
          }
          right={
            <p className="reading-status" data-testid="speed-locked">
              Speed Reading opens after Find a Word is passed.
            </p>
          }
        />
      </div>
    )
  }

  function finishReread() {
    if (startedAt === null) {
      return
    }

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
  }

  return (
    <div data-testid="glow-read">
      <ReadingFrame
        form="speed-reading"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            <PassageView
              story={story}
              text={displayPassage}
              highlightWords={false}
              tappableVocabulary={false}
              listenAlong={earlyReader(grade)}
              autoListen={grade === 'K'}
              hideChrome
              markMisses={startedAt !== null}
              missedWordIndexes={missed}
              litWordIndexes={startedAt === null ? [] : litIndexes}
              onToggleMiss={(index) =>
                setMissed((current) =>
                  current.includes(index)
                    ? current.filter((item) => item !== index)
                    : [...current, index],
                )
              }
            />
          </StoryPage>
        }
        right={
          askingMeaning && meaning ? (
            <SpokenQuestion
              question={meaning}
              grade={grade}
              selectedId={null}
              onChoose={(choiceId) => {
                if (!isCorrectChoice(meaning.choices, choiceId)) {
                  return
                }
                finishReread()
              }}
            />
          ) : (
            <>
              <h2 className="reading-question">
                {startedAt === null ? 'Read this page again.' : 'Read this chunk.'}
              </h2>
              <p className="reading-status">
                {grade === 'K'
                  ? 'Listen and follow the page again. A timer stays quiet.'
                  : 'Read for a clear voice. A timer stays quiet. Speed is not a race.'}
              </p>
              {startedAt === null ? (
                <div className="reading-actions">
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
                </div>
              ) : (
                <div className="reading-actions">
                  {chunkIndex + 1 < chunks.length ? (
                    <button
                      className="primary"
                      type="button"
                      data-testid="next-chunk"
                      onClick={() => setChunkIndex((current) => current + 1)}
                    >
                      Next chunk
                    </button>
                  ) : canFinish ? (
                    <button
                      className="primary"
                      type="button"
                      data-testid="finish-reread"
                      onClick={() => {
                        if (meaning) {
                          setAskingMeaning(true)
                          return
                        }
                        finishReread()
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
              )}
            </>
          )
        }
      />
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
  pageCount,
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  grade: Grade
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const chestWords = challenge.payload.words
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const question = challenge.questions[index]
  const glowWord = chestWords[index] ?? chestWords[0]

  if (!question) {
    return <p className="empty-note">This chest has no words yet.</p>
  }

  return (
    <div data-testid="word-chest">
      <ReadingFrame
        form="word-picking"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            {isFoxMapStory(story) ? (
              <MockupStoryLine story={story} />
            ) : (
              <PassageView
                story={story}
                text={featuredPassage(story, story?.passageText ?? '')}
                highlightWords={false}
                tappableVocabulary
                glowWords={glowWord ? [glowWord] : undefined}
                hideChrome
              />
            )}
          </StoryPage>
        }
        right={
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
        }
      />
    </div>
  )
}

function MeaningCheckPlay({
  challenge,
  story,
  pageCount,
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  grade: Grade
  onFinish: (details: ChallengePlayDetails) => void
  onMiss: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerMap>({})
  const question = challenge.questions[index]
  const laterGrade = grade === '3' || grade === '4' || grade === '5'
  const evidenceTap = question?.responseType === 'evidence-tap'
  const pageLines = useMemo(() => findWordLines(story), [story])
  const [lineHint, setLineHint] = useState<string | null>(null)

  if (!question) {
    return <p className="empty-note">This check has no questions yet.</p>
  }

  function choose(choiceId: string) {
    if (!question) {
      return
    }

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
  }

  function tapFindWord(word: string) {
    if (!question) {
      return
    }

    if (question.responseType === 'evidence-tap') {
      const match = question.choices.find((choice) =>
        choice.label.toLowerCase().includes(word.toLowerCase()),
      )
      if (match) {
        choose(match.id)
      }
      return
    }

    if (
      story?.id === 'story-2-p1-map-in-sand' &&
      question.id === 'g2-p1-where-map' &&
      word === 'sand'
    ) {
      choose('beach')
    }
  }

  function tapFindLine(line: string) {
    if (!question || question.responseType !== 'evidence-tap') {
      return
    }

    const tapped = normalizeLine(line)
    const span = normalizeLine(question.evidenceSpan ?? '')
    const match = question.choices.find((choice) => {
      const label = normalizeLine(choice.label)
      return Boolean(label) && (tapped.includes(label) || label.includes(tapped))
    })

    if (match?.correct) {
      setLineHint(null)
      choose(match.id)
      return
    }

    if (!match && span && (tapped.includes(span) || span.includes(tapped))) {
      const right = question.choices.find((choice) => choice.correct)
      if (right) {
        setLineHint(null)
        choose(right.id)
        return
      }
    }

    setLineHint('That line does not answer the question. Tap another line.')
  }

  const showPageLines = laterGrade && pageLines.length > 0

  return (
    <div data-testid="meaning-check">
      <ReadingFrame
        form="find-a-word"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            {isFoxMapStory(story) ? (
              <MockupStoryLine story={story} glowMap={false} onWordTap={tapFindWord} />
            ) : showPageLines ? (
              <div className="find-word-lines" data-testid="find-word-lines">
                {story?.heading ? <p className="passage-heading">{story.heading}</p> : null}
                {pageLines.map((line) =>
                  evidenceTap ? (
                    <button
                      key={line}
                      className="find-word-line"
                      type="button"
                      data-testid="find-word-line"
                      onClick={() => tapFindLine(line)}
                    >
                      {line}
                    </button>
                  ) : (
                    <p key={line} className="find-word-line">
                      {line}
                    </p>
                  ),
                )}
              </div>
            ) : story?.passageText ? (
              <PassageView
                story={story}
                text={story.passageText}
                pairedText={story.pairedText || undefined}
                highlightWords={false}
                tappableVocabulary
                tapAnyWord={question.responseType === 'evidence-tap'}
                hideChrome
                listenAlong={earlyReader(grade)}
                onWordTap={tapFindWord}
              />
            ) : (
              <p>{featuredPassage(story, '')}</p>
            )}
          </StoryPage>
        }
        right={
          laterGrade && evidenceTap ? (
            <div className="question-block">
              <h2 className="reading-question">{question.prompt}</h2>
              <p className="reading-status" role="status">
                {lineHint ?? 'Tap the line on the page.'}
              </p>
            </div>
          ) : (
            <SpokenQuestion
              question={question}
              grade={grade}
              selectedId={answers[question.id] ?? null}
              onChoose={choose}
            />
          )
        }
      />
    </div>
  )
}

function ReviewGatePlay({
  challenge,
  story,
  pageCount,
  grade,
  onFinish,
  onMiss,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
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
        <ReadingFrame
          form="find-a-word"
          left={
            <StoryPage story={story} pageCount={pageCount}>
              <PassageView
                text={pageText}
                highlightWords
                tappableVocabulary={false}
                listenAlong={earlyReader(grade)}
                autoListen={grade === 'K'}
                hideChrome
              />
            </StoryPage>
          }
          right={
            <>
              <h2 className="reading-question">
                {earlyReader(grade) ? 'Listen and follow the new page.' : 'Read this new page before the questions.'}
              </h2>
              <div className="reading-actions">
                <button
                  className="primary"
                  type="button"
                  data-testid="followed-gate-page"
                  onClick={() => setFollowed(true)}
                >
                  {earlyReader(grade) ? 'I followed the page' : 'I read the new page'}
                </button>
              </div>
            </>
          }
        />
      </div>
    )
  }

  if (!question) {
    return <p className="empty-note">This gate has no questions yet.</p>
  }

  return (
    <div data-testid="review-gate-questions">
      <ReadingFrame
        form="find-a-word"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            <p className="book-page">{pageText}</p>
          </StoryPage>
        }
        right={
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
        }
      />
    </div>
  )
}

function LibraryPagePlay({
  challenge,
  story,
  pageCount,
  grade,
  onFinish,
}: {
  challenge: ChallengeRecord
  story?: StoryRecord
  pageCount: number
  grade: Grade
  onFinish: (details: ChallengePlayDetails) => void
}) {
  const elapsed = useElapsed()
  const [wordsMet, setWordsMet] = useState<string[]>([])

  return (
    <div data-testid="library-page">
      <ReadingFrame
        form="page-read"
        left={
          <StoryPage story={story} pageCount={pageCount}>
            <PassageView
              story={story}
              text={story?.passageText ?? ''}
              highlightWords
              tappableVocabulary
              extraGlowWords={story?.vocabulary.map((item) => item.word)}
              listenAlong={earlyReader(grade)}
              autoListen={grade === 'K'}
              hideChrome
              onWordMet={(word) => setWordsMet((current) => [...current, word])}
            />
          </StoryPage>
        }
        right={
          <>
            <h2 className="reading-question">This free page is for pleasure.</h2>
            <div className="reading-actions">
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
          </>
        }
      />
    </div>
  )
}
