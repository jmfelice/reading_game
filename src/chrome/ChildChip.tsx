import { avatarById, type ChildSave } from '../profile.ts'
import { AvatarPortrait } from './AvatarPortrait.tsx'

type ChildChipProps = {
  child: ChildSave
}

export function ChildChip({ child }: ChildChipProps) {
  const avatar = avatarById(child.avatar)
  const stars = child.progress.rewards.stars

  return (
    <div className="child-chip" data-testid="child-chip">
      <span className="child-chip-portrait">
        <AvatarPortrait avatar={child.avatar} size={52} title={`${child.nickname}, ${avatar.label}`} />
      </span>
      <span className="child-chip-copy">
        <strong>{child.nickname}</strong>
        <span className="child-chip-stars" data-testid="child-chip-stars">
          <span aria-hidden="true">★</span> {stars}
        </span>
      </span>
    </div>
  )
}
