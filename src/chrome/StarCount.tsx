type StarCountProps = {
  count: number
}

export function StarCount({ count }: StarCountProps) {
  return (
    <div className="star-count-chip" data-testid="chrome-star-count" aria-label={`${count} stars`}>
      <span className="star-count-shell" aria-hidden="true">
        ★
      </span>
      <strong>{count}</strong>
    </div>
  )
}
