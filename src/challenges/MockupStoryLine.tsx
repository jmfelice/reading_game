import { kidMeaningForWord, type StoryRecord } from '../content.ts'
import { useReadingSpeak } from '../chrome/useReadingSpeak.ts'
import { speakText } from '../speech.ts'

const LINE = 'The fox finds a map in the sand.'

type MockupStoryLineProps = {
  story?: StoryRecord
  onWordTap?: (word: string) => void
  glowMap?: boolean
}

export function MockupStoryLine({ story, onWordTap, glowMap = true }: MockupStoryLineProps) {
  useReadingSpeak(() => {
    speakText(LINE)
  }, true)

  function tap(word: string) {
    onWordTap?.(word)
    if (word === 'map') {
      const meaning = kidMeaningForWord(story, 'map') ?? 'A map is a drawing that shows a place.'
      speakText(`map. ${meaning}`)
    }
  }

  return (
    <p className="mockup-story-line" data-testid="passage-text">
      <span className="mockup-story-row">
        <button className="passage-word" type="button" onClick={() => tap('the')}>
          The
        </button>
        <button className="passage-word" type="button" onClick={() => tap('fox')}>
          fox
        </button>
        <button className="passage-word" type="button" onClick={() => tap('finds')}>
          finds
        </button>
        <button className="passage-word" type="button" onClick={() => tap('a')}>
          a
        </button>
        <button
          className={glowMap ? 'passage-word glow mockup-map-word' : 'passage-word mockup-map-word'}
          type="button"
          data-testid="vocab-map"
          onClick={() => tap('map')}
        >
          map
        </button>
      </span>
      <span className="mockup-story-row mockup-story-keep">
        <button className="passage-word" type="button" onClick={() => tap('in')}>
          in
        </button>
        <button className="passage-word" type="button" onClick={() => tap('the')}>
          the
        </button>
        <button className="passage-word" type="button" onClick={() => tap('sand')}>
          sand.
        </button>
      </span>
    </p>
  )
}

