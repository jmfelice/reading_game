import { useEffect, useMemo, useState } from 'react'
import { glowingWords, kidMeaningForWord, type StoryRecord } from '../content.ts'
import { tokenizePassage } from '../scoring.ts'
import { useReadingSpeak } from '../chrome/useReadingSpeak.ts'
import { clearCaption, speakPassage, speakText, stopSpeaking } from '../speech.ts'

type PassageViewProps = {
  story?: StoryRecord
  text: string
  pairedText?: string
  highlightWords: boolean
  tappableVocabulary: boolean
  extraGlowWords?: string[]
  glowWords?: string[]
  missedWordIndexes?: number[]
  markMisses?: boolean
  onToggleMiss?: (index: number) => void
  onWordMet?: (word: string) => void
  onWordTap?: (word: string) => void
  speakerLabel?: string
  listenAlong?: boolean
  autoListen?: boolean
  hideChrome?: boolean
  tapAnyWord?: boolean
  litWordIndexes?: number[]
}

export function PassageView({
  story,
  text,
  pairedText,
  highlightWords,
  tappableVocabulary,
  extraGlowWords = [],
  glowWords,
  missedWordIndexes = [],
  markMisses = false,
  onToggleMiss,
  onWordMet,
  onWordTap,
  speakerLabel = 'Listen',
  listenAlong = false,
  autoListen = false,
  hideChrome = false,
  tapAnyWord = false,
  litWordIndexes,
}: PassageViewProps) {
  const bodyText =
    story?.heading && text.startsWith(story.heading) ? text.slice(story.heading.length).trim() : text
  const tokens = useMemo(() => tokenizePassage(bodyText), [bodyText])
  const wordIndexes = tokens
    .map((token, index) => (token.isWord ? index : -1))
    .filter((index) => index >= 0)
  const glow = glowWords
    ? new Set(glowWords.map((word) => word.toLowerCase()))
    : glowingWords(story, extraGlowWords)
  const firstGlowIndex = new Map<string, number>()
  tokens.forEach((token, index) => {
    if (token.isWord && glow.has(token.word) && !firstGlowIndex.has(token.word)) {
      firstGlowIndex.set(token.word, index)
    }
  })
  const [activeWord, setActiveWord] = useState(0)
  const [meaning, setMeaning] = useState<string | null>(null)
  const currentTokenIndex = wordIndexes[Math.min(activeWord, Math.max(wordIndexes.length - 1, 0))]
  const spokenText = [story?.heading, bodyText, pairedText].filter(Boolean).join(' ')

  function startListenAlong() {
    speakPassage(spokenText, (wordIndex) => {
      setActiveWord(wordIndex)
    })
  }

  useReadingSpeak(() => {
    if (listenAlong) {
      startListenAlong()
      return
    }
    speakText(spokenText)
  }, Boolean(spokenText))

  useEffect(() => {
    if (autoListen) {
      startListenAlong()
    }
    return () => {
      stopSpeaking()
      clearCaption()
    }
    // Start listen-along once when this page opens for a pre-reader.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoListen, spokenText])

  function handleWordTap(tokenIndex: number, word: string) {
    if (markMisses) {
      onToggleMiss?.(tokenIndex)
      return
    }

    onWordTap?.(word)

    if (!tappableVocabulary || (!tapAnyWord && !glow.has(word))) {
      return
    }

    const kidMeaning = kidMeaningForWord(story, word) ?? `${word} is a story word.`
    setMeaning(kidMeaning)
    onWordMet?.(word)
    speakText(`${word}. ${kidMeaning}`)
  }

  return (
    <div className={hideChrome ? 'passage-page' : 'book-page passage-page'}>
      {!hideChrome && story ? (
        <p>
          <strong>{story.title}</strong>
        </p>
      ) : null}

      {story?.heading ? (
        <p className="passage-heading" data-testid="passage-heading">
          {story.heading}
        </p>
      ) : null}

      <p className="passage-text" data-testid="passage-text">
        {tokens.map((token, index) => {
          if (!token.isWord) {
            return <span key={`${token.text}-${index}`}>{token.text}</span>
          }

          const glowing = tappableVocabulary && glow.has(token.word)
          const highlighted =
            (highlightWords && index === currentTokenIndex) ||
            (litWordIndexes?.includes(index) ?? false)
          const missed = missedWordIndexes.includes(index)
          const className = [
            'passage-word',
            glowing ? 'glow' : '',
            highlighted ? 'lit-word' : '',
            missed ? 'missed-word' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={`${token.word}-${index}`}
              className={className}
              type="button"
              data-testid={
                glowing && firstGlowIndex.get(token.word) === index ? `vocab-${token.word}` : undefined
              }
              onClick={() => handleWordTap(index, token.word)}
            >
              {token.text}
            </button>
          )
        })}
      </p>

      {pairedText ? <p className="paired-text">{pairedText}</p> : null}

      {meaning ? (
        <p className="word-meaning" data-testid="word-meaning" role="status">
          {meaning}
        </p>
      ) : null}

      {hideChrome ? null : (
        <div className="actions passage-actions">
          <button
            className="secondary"
            type="button"
            data-testid="speak-passage"
            onClick={() => {
              if (listenAlong) {
                startListenAlong()
                return
              }
              speakText(spokenText)
            }}
          >
            {speakerLabel}
          </button>
          {highlightWords && wordIndexes.length > 0 && !listenAlong ? (
            <button
              className="secondary"
              type="button"
              data-testid="next-word"
              onClick={() => setActiveWord((current) => Math.min(current + 1, wordIndexes.length - 1))}
            >
              Next word
            </button>
          ) : null}
        </div>
      )}
    </div>
  )
}
