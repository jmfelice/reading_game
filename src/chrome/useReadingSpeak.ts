import { useEffect, useRef } from 'react'
import { popReadingSpeak, pushReadingSpeak } from './readingSpeak.ts'

export function useReadingSpeak(speak: () => void, enabled = true) {
  const speakRef = useRef(speak)

  useEffect(() => {
    speakRef.current = speak
  }, [speak])

  useEffect(() => {
    if (!enabled) {
      return
    }

    const id = pushReadingSpeak(() => {
      speakRef.current()
    })
    return () => popReadingSpeak(id)
  }, [enabled])
}
