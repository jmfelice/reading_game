import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { SAFETY_NOTE } from './familyExport.ts'
import { avatarById, GRADE_LABELS, type ChildSave } from './profile.ts'

type ProfilePickerProps = {
  childrenSaves: ChildSave[]
  onAddChild: () => void
  onPickChild: (childId: string) => void
  onOpenParentView: () => void
}

export function ProfilePicker({
  childrenSaves,
  onAddChild,
  onPickChild,
  onOpenParentView,
}: ProfilePickerProps) {
  return (
    <section className="panel" aria-labelledby="picker-heading">
      <p className="eyebrow">Who is reading?</p>
      <h1 id="picker-heading">Lantern Isles</h1>
      <p className="lede">
        Tap your picture. Each child keeps a separate save on this device.
      </p>

      {childrenSaves.length === 0 ? (
        <p className="empty-note">A grown-up can add the first child to start.</p>
      ) : (
        <ul className="profile-list">
          {childrenSaves.map((child) => {
            const avatar = avatarById(child.avatar)
            return (
              <li key={child.id}>
                <button
                  className="profile-card"
                  type="button"
                  data-testid={`pick-child-${child.nickname}`}
                  onClick={() => onPickChild(child.id)}
                >
                  <AvatarPortrait avatar={child.avatar} size={52} title={avatar.label} />
                  <span className="profile-copy">
                    <strong>{child.nickname}</strong>
                    <span>{GRADE_LABELS[child.grade]}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="actions">
        <button className="primary" type="button" onClick={onAddChild}>
          Add a child
        </button>
        <button
          className="secondary"
          type="button"
          data-testid="open-parent-view"
          onClick={onOpenParentView}
        >
          Family reading
        </button>
      </div>
      <p className="safety-note" data-testid="safety-note">
        {SAFETY_NOTE}
      </p>
    </section>
  )
}
