export type GateChallenge = {
  digits: number
  word: string
}

const GATE_WORDS: GateChallenge[] = [
  { digits: 4, word: 'four' },
  { digits: 5, word: 'five' },
  { digits: 6, word: 'six' },
  { digits: 7, word: 'seven' },
  { digits: 8, word: 'eight' },
  { digits: 9, word: 'nine' },
  { digits: 10, word: 'ten' },
  { digits: 11, word: 'eleven' },
  { digits: 12, word: 'twelve' },
]

export function makeGateChallenge(random = Math.random): GateChallenge {
  const index = Math.min(Math.floor(random() * GATE_WORDS.length), GATE_WORDS.length - 1)
  return GATE_WORDS[index] ?? GATE_WORDS[0]!
}

export function gateAnswerMatches(challenge: GateChallenge, raw: string): boolean {
  const answer = raw.trim().toLowerCase()
  if (!answer) {
    return false
  }

  if (answer === challenge.word) {
    return true
  }

  const asNumber = Number(answer)
  return Number.isInteger(asNumber) && asNumber === challenge.digits
}
