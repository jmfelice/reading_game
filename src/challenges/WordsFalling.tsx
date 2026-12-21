import { useEffect, useMemo, useState } from 'react'
import type { StoryRecord } from '../content.ts'
import { useReadingSpeak } from '../chrome/useReadingSpeak.ts'
import { speakText } from '../speech.ts'
import { ReadingFrame } from './ReadingFrame.tsx'
import { StoryPage } from './StoryPage.tsx'

type WordsFallingProps = {
  story?: StoryRecord
  pageCount: number
  gradeSpeak: boolean
  onCaught: () => void
}

function pageWords(story?: StoryRecord): string[] {
  const fromVocab = story?.vocabulary.map((item) => item.word) ?? []
  if (fromVocab.length > 0) {
    return fromVocab.slice(0, 4)
  }

  return (story?.passageText ?? '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 4)
}

export function WordsFalling({ story, pageCount, gradeSpeak, onCaught }: WordsFallingProps) {
  const words = useMemo(() => pageWords(story), [story])
  const [index, setIndex] = useState(0)
  const [meaningReady, setMeaningReady] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const target = words[index] ?? words[0] ?? 'map'
  const meaning = story?.vocabulary.find((item) => item.word === target)?.kidMeaning
    ?? `${target} is a story word.`
  const meaningChoices = useMemo(() => {
    const others = (story?.vocabulary ?? [])
      .filter((item) => item.word !== target)
      .map((item) => item.kidMeaning)
    const fallback = [
      'A path is a way to walk from one place to another.',
      'Sand is the tiny grains on a beach.',
      'Finds means to see something and pick it up or notice it.',
    ].filter((text) => text !== meaning)
    const wrong = [...others, ...fallback].filter((text, index, list) => list.indexOf(text) === index).slice(0, 2)
    while (wrong.length < 2) {
      wrong.push(wrong.length === 0 ? 'A lantern is a lamp that gives light.' : 'A shell is a hard cover from the sea.')
    }
    const choices = [
      { id: 'meaning-right', label: meaning, correct: true },
      { id: 'meaning-wrong-a', label: wrong[0] ?? '', correct: false },
      { id: 'meaning-wrong-b', label: wrong[1] ?? '', correct: false },
    ]
    const shift = index % choices.length
    return [...choices.slice(shift), ...choices.slice(0, shift)]
  }, [index, meaning, story, target])
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useReadingSpeak(() => {
    speakText(target)
  }, Boolean(target))

  useEffect(() => {
    if (gradeSpeak) {
      speakText(target)
    }
  }, [gradeSpeak, target])

  function tapWord(word: string) {
    if (meaningReady) {
      return
    }

    if (word !== target) {
      setFeedback('Try that word again.')
      return
    }

    setFeedback('You read the word.')
    setMeaningReady(true)
  }

  function chooseMeaning(correct: boolean) {
    if (!correct) {
      setFeedback('Look at the word again.')
      return
    }

    if (index + 1 >= words.length) {
      onCaught()
      return
    }

    setIndex((current) => current + 1)
    setMeaningReady(false)
    setFeedback(null)
  }

  return (
    <div data-testid="words-falling">
      <ReadingFrame
        form="words-falling"
        left={
          <StoryPage
            story={story}
            pageCount={pageCount}
            overlay={
              reduced ? null : (
                <>
                  {words.map((word, wordIndex) => (
                    <button
                      key={word}
                      className="falling-word"
                      type="button"
                      data-testid={`falling-${word}`}
                      style={{
                        top: '8%',
                        left: `${10 + wordIndex * 20}%`,
                        animationDelay: `${wordIndex * 0.7}s`,
                      }}
                      onClick={() => tapWord(word)}
                    >
                      {word}
                    </button>
                  ))}
                </>
              )
            }
          >
            {reduced ? (
              <div className="falling-still-row">
                {words.map((word) => (
                  <button
                    key={word}
                    className="falling-word"
                    type="button"
                    data-testid={`falling-${word}`}
                    onClick={() => tapWord(word)}
                  >
                    {word}
                  </button>
                ))}
              </div>
            ) : (
              <p>Read the falling word.</p>
            )}
          </StoryPage>
        }
        right={
          <>
            <h2 className="reading-question">
              {meaningReady ? `What is ${target}?` : `Tap the word ${target}.`}
            </h2>
            {meaningReady ? (
              <div className="painted-choices">
                {meaningChoices.map((choice) => (
                  <button
                    key={choice.id}
                    className="painted-card tone-plain"
                    type="button"
                    data-testid={choice.correct ? 'falling-meaning-right' : `falling-${choice.id}`}
                    onClick={() => chooseMeaning(choice.correct)}
                  >
                    <span className="painted-card-banner">meaning</span>
                    <span className="painted-card-word">{choice.label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="reading-status">Read the slow falling word, then tap it.</p>
            )}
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
