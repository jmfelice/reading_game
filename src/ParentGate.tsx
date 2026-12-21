import { useState, type FormEvent } from 'react'
import { LanternLogo } from './chrome/LanternLogo.tsx'
import { gateAnswerMatches, type GateChallenge } from './parentGate.ts'
import './supporting.css'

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
    <section className="panel supporting-page gate-page" aria-labelledby="gate-heading" data-testid="parent-gate">
      <header className="supporting-brand">
        <LanternLogo />
        <div className="supporting-brand-copy">
          <p className="supporting-tagline">Read · Explore · Grow</p>
          <p className="supporting-kicker">Grown-up check</p>
        </div>
      </header>
      <h1 id="gate-heading">Family reading</h1>
      <p className="lede">
        This view is for a grown-up. Type the number that matches this word.
      </p>
      <div className="gate-plaque">
        <LanternLogo size={84} />
        <p className="gate-lock">Lantern locked</p>
        <p className="gate-word" data-testid="parent-gate-word">
          {challenge.word}
        </p>
      </div>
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
        <div className="actions supporting-actions">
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
