import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { ChildPortrait } from './chrome/ChildPortrait.tsx'
import { LanternLogo } from './chrome/LanternLogo.tsx'
import { PipWelcome } from './chrome/PipWelcome.tsx'
import { SAFETY_NOTE } from './familyExport.ts'
import { avatarById, GRADE_LABELS, type ChildSave } from './profile.ts'
import './supporting.css'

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
    <section className="panel supporting-page picker-page" aria-labelledby="picker-heading">
      <header className="supporting-brand">
        <LanternLogo />
        <div className="supporting-brand-copy">
          <p className="supporting-tagline">Read · Explore · Grow</p>
          <p className="supporting-kicker">Lantern Isles</p>
        </div>
      </header>
      <h1 id="picker-heading">Who is reading?</h1>
      <p className="lede">
        Tap your picture. Each child keeps a separate save on this device.
      </p>

      <div className="picker-pip">
        <PipWelcome caption="Pip is waiting by the water." />
      </div>

      {childrenSaves.length === 0 ? (
        <div className="picker-empty">
          <LanternLogo size={64} />
          <p className="empty-note">A grown-up can add the first child to start.</p>
        </div>
      ) : (
        <ul className="profile-list">
          {childrenSaves.map((child) => {
            const avatar = avatarById(child.avatar)
            const stars = child.progress.rewards.stars
            return (
              <li key={child.id}>
                <button
                  className="profile-card"
                  type="button"
                  data-testid={`pick-child-${child.nickname}`}
                  onClick={() => onPickChild(child.id)}
                >
                  <ChildPortrait child={child} size={78} />
                  <span className="profile-copy">
                    <strong>{child.nickname}</strong>
                    <span>{GRADE_LABELS[child.grade]}</span>
                    <span className="profile-stars">
                      ★ {stars} {stars === 1 ? 'star' : 'stars'}
                    </span>
                  </span>
                  <AvatarPortrait avatar={child.avatar} size={44} title={avatar.label} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="actions supporting-actions">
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
