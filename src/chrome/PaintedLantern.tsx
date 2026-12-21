import { PAINT } from './paint.ts'

type PaintedLanternProps = {
  size?: number
  className?: string
}

export function PaintedLantern({ size = 42, className }: PaintedLanternProps) {
  return (
    <img
      className={className ? `painted-lantern ${className}` : 'painted-lantern'}
      src={PAINT.lanternBadge}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  )
}
