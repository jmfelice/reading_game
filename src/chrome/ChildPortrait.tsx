import type { ChildSave } from '../profile.ts'
import { childPortraitSrc } from './paint.ts'

type ChildPortraitProps = {
  child: Pick<ChildSave, 'id' | 'nickname'>
  size?: number
}

export function ChildPortrait({ child, size = 72 }: ChildPortraitProps) {
  return (
    <img
      className="child-portrait painted-portrait"
      src={childPortraitSrc(child)}
      width={size}
      height={size}
      alt={`${child.nickname}'s portrait`}
    />
  )
}
