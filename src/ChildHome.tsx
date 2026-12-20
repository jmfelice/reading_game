import {
  avatarById,
  GRADE_LABELS,
  islandLabel,
  type ChildSave,
} from './profile.ts'

type ChildHomeProps = {
  child: ChildSave
  onSwitchChild: () => void
}

function formatStamp(value: string | null): string {
  if (!value) {
    return 'Not opened yet'
  }

  return new Date(value).toLocaleString()
}

export function ChildHome({ child, onSwitchChild }: ChildHomeProps) {
  const avatar = avatarById(child.avatar)
  const { progress } = child

  return (
    <section className="panel" aria-labelledby="home-heading">
      <p className="eyebrow">This child’s save</p>
      <h1 id="home-heading">
        <span className="home-avatar" aria-hidden="true">
          {avatar.glyph}
        </span>
        {child.nickname}
      </h1>
      <p className="lede">
        The map is not ready yet. {child.nickname}’s lantern, grade, and save
        are stored separately on this device.
      </p>

      <dl className="save-facts">
        <div>
          <dt>Grade</dt>
          <dd>{GRADE_LABELS[child.grade]}</dd>
        </div>
        <div>
          <dt>Starting island</dt>
          <dd>{islandLabel(progress.currentIsland)}</dd>
        </div>
        <div>
          <dt>Map place</dt>
          <dd>{progress.currentMapNode ?? 'Waiting for the map'}</dd>
        </div>
        <div>
          <dt>Unlocked challenges</dt>
          <dd>
            {progress.unlockedNodes.length === 0
              ? 'None yet'
              : progress.unlockedNodes.join(', ')}
          </dd>
        </div>
        <div>
          <dt>Challenges finished</dt>
          <dd>
            {progress.challengesCompleted.length === 0
              ? 'None yet'
              : progress.challengesCompleted.join(', ')}
          </dd>
        </div>
        <div>
          <dt>Last opened</dt>
          <dd>{formatStamp(child.lastOpenedAt)}</dd>
        </div>
      </dl>

      <div className="actions">
        <button className="primary" type="button" onClick={onSwitchChild}>
          Switch child
        </button>
      </div>
    </section>
  )
}
