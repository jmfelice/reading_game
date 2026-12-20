import { useState, type FormEvent } from 'react'
import { gateAnswerMatches, type GateChallenge } from './parentGate.ts'

type ParentGateProps = {
  challenge: GateChallenge
  onCancel: () => void
  onPassed: () => void
}

export function ParentGate({ challenge, onCancel, onPassed }: ParentGateProps) {
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!gateAnswerMatches(challenge, answer)) {
      setError('That number did not match. A grown-up can try again.')
      return
    }

    onPassed()
  }

  return (
    <section className="panel" aria-labelledby="gate-heading" data-testid="parent-gate">
      <p className="eyebrow">Grown-up check</p>
      <h1 id="gate-heading">Family reading</h1>
      <p className="lede">
        This view is for a grown-up. Type the number that matches this word.
      </p>
      <p className="gate-word" data-testid="parent-gate-word">
        {challenge.word}
      </p>
      <form className="create-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Type the number</span>
          <input
            name="parent-gate-answer"
            data-testid="parent-gate-answer"
            value={answer}
            autoComplete="off"
            inputMode="text"
            onChange={(event) => setAnswer(event.target.value)}
          />
        </label>
        {error ? (
          <p className="form-error" role="alert" data-testid="parent-gate-error">
            {error}
          </p>
        ) : null}
        <div className="actions">
          <button className="primary" type="submit" data-testid="parent-gate-submit">
            Open family reading
          </button>
          <button className="secondary" type="button" onClick={onCancel}>
            Back
          </button>
        </div>
      </form>
    </section>
  )
}
