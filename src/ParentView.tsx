import { useState } from 'react'
import type { ContentPack } from './content.ts'
import { exportFilename, childProgressExport, SAFETY_NOTE } from './familyExport.ts'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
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
  onDeleteChild: (childId: string) => Promise<void>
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

function downloadChildProgress(child: ChildSave) {
  const payload = childProgressExport(child)
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = exportFilename(child.nickname)
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function ParentView({ pack, childrenSaves, onClose, onDeleteChild }: ParentViewProps) {
  const reports = familyReports(pack, childrenSaves)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [exportNote, setExportNote] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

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
      <p className="safety-note" data-testid="safety-note">
        {SAFETY_NOTE}
      </p>
      {exportNote ? (
        <p className="status" role="status" data-testid="export-note">
          {exportNote}
        </p>
      ) : null}
      {deleteError ? (
        <p className="form-error" role="alert" data-testid="delete-error">
          {deleteError}
        </p>
      ) : null}

      {reports.length === 0 ? (
        <p className="empty-note">Add a child to see family reading notes.</p>
      ) : (
        <div className="parent-grid">
          {reports.map((report) => {
            const child = childrenSaves.find((item) => item.id === report.childId)
            const avatar = child ? avatarById(child.avatar) : null
            const confirming = pendingDeleteId === report.childId
            return (
              <article
                key={report.childId}
                className="parent-card"
                data-testid={`parent-child-${report.nickname}`}
              >
                <header>
                  <h2>
                    {child ? (
                      <span className="portrait-inline">
                        <AvatarPortrait avatar={child.avatar} size={36} title={avatar?.label} />
                      </span>
                    ) : null}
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
                {child ? (
                  <div className="parent-card-actions">
                    <button
                      className="primary"
                      type="button"
                      data-testid={`export-child-${report.nickname}`}
                      onClick={() => {
                        downloadChildProgress(child)
                        setExportNote(`Saved ${report.nickname}'s progress as a file on this device.`)
                      }}
                    >
                      Export {report.nickname}
                    </button>
                    {confirming ? (
                      <div className="delete-confirm" data-testid={`delete-confirm-${report.nickname}`}>
                        <p>
                          Delete {report.nickname}'s save from this device? The other children will
                          stay.
                        </p>
                        <div className="actions">
                          <button
                            className="primary"
                            type="button"
                            data-testid={`confirm-delete-${report.nickname}`}
                            onClick={() => {
                              setDeleteError(null)
                              void onDeleteChild(child.id)
                                .then(() => {
                                  setPendingDeleteId(null)
                                  setExportNote(null)
                                })
                                .catch((error: unknown) => {
                                  setDeleteError(
                                    error instanceof Error
                                      ? error.message
                                      : `Could not delete ${report.nickname}.`,
                                  )
                                })
                            }}
                          >
                            Yes, delete {report.nickname}
                          </button>
                          <button
                            className="secondary"
                            type="button"
                            data-testid={`cancel-delete-${report.nickname}`}
                            onClick={() => setPendingDeleteId(null)}
                          >
                            Keep {report.nickname}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="secondary parent-delete"
                        type="button"
                        data-testid={`delete-child-${report.nickname}`}
                        onClick={() => {
                          setPendingDeleteId(report.childId)
                          setDeleteError(null)
                        }}
                      >
                        Delete {report.nickname}
                      </button>
                    )}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
