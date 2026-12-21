import type { AvatarId } from '../profile.ts'
import { AVATAR_PAINT } from './paint.ts'

type AvatarPortraitProps = {
  avatar: AvatarId
  size?: number
  title?: string
}

export function AvatarPortrait({ avatar, size = 56, title }: AvatarPortraitProps) {
  return (
    <img
      className="avatar-portrait painted-portrait"
      src={AVATAR_PAINT[avatar]}
      width={size}
      height={size}
      alt={title ?? ''}
      aria-hidden={title ? undefined : true}
    />
  )
}
