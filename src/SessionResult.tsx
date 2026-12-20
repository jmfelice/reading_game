type SessionResultProps = {
  message: string
  retryLabel: string | null
  onContinue: () => void
  onRetry: (() => void) | null
}

export function SessionResult({
  message,
  retryLabel,
  onContinue,
  onRetry,
}: SessionResultProps) {
  return (
    <section className="panel" aria-labelledby="result-heading" data-testid="challenge-result">
      <p className="eyebrow">Back to the lanterns</p>
      <h1 id="result-heading">Challenge result</h1>
      <p className="lede">{message}</p>
      <div className="actions">
        <button className="primary" type="button" data-testid="return-to-map" onClick={onContinue}>
          Return to the map
        </button>
        {onRetry && retryLabel ? (
          <button className="secondary" type="button" onClick={onRetry}>
            {retryLabel}
          </button>
        ) : null}
      </div>
    </section>
  )
}
