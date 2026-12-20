import type { ContentPack } from './content.ts'
import { avatarById, type ChildSave } from './profile.ts'
import {
  familyReports,
  PRACTICE_DISCLAIMER,
  type PracticeBar,
} from './parentProgress.ts'

type ParentViewProps = {
  pack: ContentPack
  childrenSaves: ChildSave[]
  onClose: () => void
}

function PracticeMeter({
  bar,
  testId,
  emptyLabel = 'Not yet',
}: {
  bar: PracticeBar
  testId: string
  emptyLabel?: string
}) {
  const width = bar.percent === null ? 0 : Math.round(bar.percent * 100)

  return (
    <div className="practice-meter" data-testid={testId}>
      <div className="practice-meter-label">
        <strong>{bar.label}</strong>
        <span>{bar.percent === null ? emptyLabel : `${width}% practice strength`}</span>
      </div>
      <div className="practice-track" aria-hidden="true">
        <span style={{ width: `${width}%` }} />
      </div>
      <p>{bar.note}</p>
    </div>
  )
}

export function ParentView({ pack, childrenSaves, onClose }: ParentViewProps) {
  const reports = familyReports(pack, childrenSaves)

  return (
    <section className="map-shell parent-view" aria-labelledby="parent-heading" data-testid="parent-view">
      <header className="map-header">
        <div>
          <p className="eyebrow">Grown-up view</p>
          <h1 id="parent-heading">Family reading</h1>
          <p className="lede map-lede">
            Each child keeps a separate save on this device.
          </p>
        </div>
        <button className="secondary" type="button" data-testid="close-parent-view" onClick={onClose}>
          Back
        </button>
      </header>

      <p className="pip-line" data-testid="parent-disclaimer">
        {PRACTICE_DISCLAIMER}
      </p>

      {reports.length === 0 ? (
        <p className="empty-note">Add a child to see family reading notes.</p>
      ) : (
        <div className="parent-grid">
          {reports.map((report) => {
            const child = childrenSaves.find((item) => item.id === report.childId)
            const avatar = child ? avatarById(child.avatar) : null
            return (
              <article
                key={report.childId}
                className="parent-card"
                data-testid={`parent-child-${report.nickname}`}
              >
                <header>
                  <h2>
                    {avatar ? <span aria-hidden="true">{avatar.glyph} </span> : null}
                    {report.nickname}
                  </h2>
                  <p>
                    {report.gradeLabel} · {report.chapterLabel}
                  </p>
                  <p>
                    {report.pagesRestored} {report.pagesRestored === 1 ? 'page' : 'pages'} restored ·{' '}
                    {report.lanternsLit} {report.lanternsLit === 1 ? 'lantern' : 'lanterns'} ·{' '}
                    {report.stars} {report.stars === 1 ? 'star' : 'stars'}
                  </p>
                </header>
                <PracticeMeter bar={report.comprehension} testId={`parent-comprehension-${report.nickname}`} />
                <PracticeMeter bar={report.readingSpeed} testId={`parent-speed-${report.nickname}`} />
                <PracticeMeter
                  bar={report.vocabulary}
                  testId={`parent-vocabulary-${report.nickname}`}
                  emptyLabel={report.wordsMet.length > 0 ? 'Words met' : 'Not yet'}
                />
                {report.wordsMet.length > 0 ? (
                  <p data-testid={`parent-words-${report.nickname}`}>
                    Story words met: {report.wordsMet.join(', ')}
                  </p>
                ) : null}
                <section>
                  <h3>Virginia skills practiced this week</h3>
                  {report.skillsThisWeek.length === 0 ? (
                    <p data-testid={`parent-skills-${report.nickname}`}>
                      No Virginia reading skills are recorded for {report.nickname} this week.
                    </p>
                  ) : (
                    <ul data-testid={`parent-skills-${report.nickname}`}>
                      {report.skillsThisWeek.map((skill) => (
                        <li key={skill.skillId}>
                          {skill.title}
                          <span>
                            {' '}
                            · {skill.solCode} · {skill.statusLabel}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
