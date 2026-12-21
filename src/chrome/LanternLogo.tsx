import { PAINT } from './paint.ts'

type LanternLogoProps = {
  size?: number
}

export function LanternLogo({ size = 72 }: LanternLogoProps) {
  return (
    <img
      className="lantern-logo painted-lantern"
      src={PAINT.lanternBadge}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  )
}
