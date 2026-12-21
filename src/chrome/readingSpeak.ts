type ReadingSpeak = () => void

const stack: { id: number; speak: ReadingSpeak }[] = []
let nextId = 1

export function pushReadingSpeak(speak: ReadingSpeak): number {
  const id = nextId
  nextId += 1
  stack.push({ id, speak })
  return id
}

export function popReadingSpeak(id: number) {
  const index = stack.findIndex((item) => item.id === id)
  if (index >= 0) {
    stack.splice(index, 1)
  }
}

export function speakCurrentReading(): boolean {
  const current = stack.at(-1)
  if (!current) {
    return false
  }

  current.speak()
  return true
}
