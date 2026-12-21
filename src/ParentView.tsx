import { useState } from 'react'
import type { ContentPack } from './content.ts'
import { exportFilename, childProgressExport, SAFETY_NOTE } from './familyExport.ts'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { AccessibilityBar } from './AccessibilityBar.tsx'
import { avatarById, type ChildSave } from './profile.ts'
import {
  familyReports,
  PRACTICE_DISCLAIMER,
  type PracticeBar,
} from './parentProgress.ts'
import {
  BookBadgeIcon,
  FamilyIslandScene,
  FamilyLanternLogo,
  FamilyWaveFooter,
  GearIcon,
  RefreshIcon,
  TinyLanternIcon,
  UploadIcon,
} from './family/FamilyArt.tsx'
import './family.css'

type ParentViewProps = {
  pack: ContentPack
  childrenSaves: ChildSave[]
  onSwitchChild: () => void
  onDeleteChild: (childId: string) => Promise<void>
}

function PracticeMeter({
  bar,
  testId,
  tone,
}: {
  bar: PracticeBar
  testId: string
  tone: 'teal' | 'gold'
}) {
  const width = bar.percent === null ? 0 : Math.round(bar.percent * 100)
  const valueLabel = bar.percent === null ? 'Not yet' : `${width}%`

  return (
    <div className={`family-meter family-meter-${tone}`} data-testid={testId}>
      <div className="family-meter-row">
        <span className="family-meter-label">{bar.label}</span>
        <span className="family-meter-track" aria-hidden="true">
          <span style={{ width: `${width}%` }} />
        </span>
        <span className="family-meter-value">{valueLabel}</span>
      </div>
      <p className="visually-hidden">{bar.note}</p>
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

export function ParentView({ pack, childrenSaves, onSwitchChild, onDeleteChild }: ParentViewProps) {
  const reports = familyReports(pack, childrenSaves)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [exportNote, setExportNote] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  function exportChild(child: ChildSave) {
    downloadChildProgress(child)
    setExportNote(`Saved ${child.nickname}'s progress as a file on this device.`)
    setExportOpen(false)
  }

  return (
    <section className="family-page" aria-labelledby="parent-heading" data-testid="parent-view">
      <header className="family-header">
        <div className="family-brand">
          <FamilyLanternLogo />
          <div>
            <p className="family-brand-name">Lantern Isles</p>
            <p className="family-brand-tag">Read · Explore · Grow</p>
          </div>
        </div>

        <div className="family-heading-block">
          <h1 id="parent-heading">Family reading</h1>
          <span className="family-heading-rule" aria-hidden="true" />
        </div>

        <div className="family-header-art">
          <FamilyIslandScene />
          <div className="family-header-actions">
            <button
              className="family-ghost-button"
              type="button"
              data-testid="switch-child"
              onClick={onSwitchChild}
            >
              <RefreshIcon />
              Switch child
            </button>
            <button
              className="family-ghost-button"
              type="button"
              data-testid="export-progress"
              onClick={() => {
                setSettingsOpen(false)
                setExportOpen(true)
              }}
              disabled={childrenSaves.length === 0}
            >
              <UploadIcon />
              Export progress
            </button>
            <button
              className="family-settings-button"
              type="button"
              data-testid="family-settings"
              onClick={() => {
                setExportOpen(false)
                setSettingsOpen((open) => !open)
              }}
            >
              <GearIcon />
              Settings
            </button>
          </div>
        </div>
      </header>

      <p className="family-disclaimer" data-testid="parent-disclaimer">
        {PRACTICE_DISCLAIMER}
      </p>
      {exportNote ? (
        <p className="status family-status" role="status" data-testid="export-note">
          {exportNote}
        </p>
      ) : null}
      {deleteError ? (
        <p className="form-error" role="alert" data-testid="delete-error">
          {deleteError}
        </p>
      ) : null}

      {exportOpen ? (
        <div className="family-dialog" role="dialog" aria-labelledby="export-heading" data-testid="export-dialog">
          <h2 id="export-heading">Export one child's progress</h2>
          <p>Each file holds one child's save from this device.</p>
          <div className="family-dialog-actions">
            {childrenSaves.map((child) => (
              <button
                key={child.id}
                className="family-ghost-button"
                type="button"
                data-testid={`export-child-${child.nickname}`}
                onClick={() => exportChild(child)}
              >
                Export {child.nickname}
              </button>
            ))}
            <button className="family-ghost-button" type="button" onClick={() => setExportOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {settingsOpen ? (
        <div className="family-dialog" role="dialog" aria-labelledby="settings-heading" data-testid="settings-dialog">
          <h2 id="settings-heading">Settings</h2>
          <p className="safety-note" data-testid="safety-note">
            {SAFETY_NOTE}
          </p>
          <AccessibilityBar />
          <div className="family-settings-children">
            {childrenSaves.map((child) => {
              const confirming = pendingDeleteId === child.id
              return (
                <div key={child.id} className="family-settings-child">
                  <strong>{child.nickname}</strong>
                  <button
                    className="family-ghost-button"
                    type="button"
                    data-testid={`export-child-${child.nickname}`}
                    onClick={() => exportChild(child)}
                  >
                    Export {child.nickname}
                  </button>
                  {confirming ? (
                    <div className="delete-confirm" data-testid={`delete-confirm-${child.nickname}`}>
                      <p>
                        Delete {child.nickname}'s save from this device? The other children will stay.
                      </p>
                      <div className="actions">
                        <button
                          className="primary"
                          type="button"
                          data-testid={`confirm-delete-${child.nickname}`}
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
                                    : `Could not delete ${child.nickname}.`,
                                )
                              })
                          }}
                        >
                          Yes, delete {child.nickname}
                        </button>
                        <button
                          className="secondary"
                          type="button"
                          data-testid={`cancel-delete-${child.nickname}`}
                          onClick={() => setPendingDeleteId(null)}
                        >
                          Keep {child.nickname}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      className="secondary parent-delete"
                      type="button"
                      data-testid={`delete-child-${child.nickname}`}
                      onClick={() => {
                        setPendingDeleteId(child.id)
                        setDeleteError(null)
                      }}
                    >
                      Delete {child.nickname}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <button className="family-ghost-button" type="button" onClick={() => setSettingsOpen(false)}>
            Close settings
          </button>
        </div>
      ) : null}

      {reports.length === 0 ? (
        <p className="empty-note">Add a child to see family reading notes.</p>
      ) : (
        <div className="family-grid">
          {reports.map((report) => {
            const child = childrenSaves.find((item) => item.id === report.childId)
            const avatar = child ? avatarById(child.avatar) : null
            return (
              <article
                key={report.childId}
                className="family-card"
                data-testid={`parent-child-${report.nickname}`}
              >
                <header className="family-card-head">
                  {child ? (
                    <span className="family-portrait">
                      <AvatarPortrait avatar={child.avatar} size={72} title={avatar?.label} />
                    </span>
                  ) : null}
                  <div>
                    <h2>{report.nickname}</h2>
                    <p>{report.gradeLabel}</p>
                  </div>
                  <span
                    className="family-card-star"
                    aria-label={`${report.stars} ${report.stars === 1 ? 'star' : 'stars'}`}
                  >
                    ★
                  </span>
                </header>

                <section className="family-progress">
                  <div className="family-progress-head">
                    <div>
                      <h3>Reading progress</h3>
                      <p>{report.progressHeadline}</p>
                    </div>
                    <span className="family-spark" aria-hidden="true">
                      ✦
                    </span>
                  </div>
                  <PracticeMeter
                    bar={report.comprehension}
                    testId={`parent-comprehension-${report.nickname}`}
                    tone="teal"
                  />
                  <PracticeMeter
                    bar={report.readingSpeed}
                    testId={`parent-speed-${report.nickname}`}
                    tone="gold"
                  />
                  <PracticeMeter
                    bar={report.vocabulary}
                    testId={`parent-vocabulary-${report.nickname}`}
                    tone="teal"
                  />
                  <PracticeMeter
                    bar={report.funTime}
                    testId={`parent-fun-${report.nickname}`}
                    tone="gold"
                  />
                </section>

                <section className="family-skills">
                  <h3>
                    <span className="family-skill-badge">
                      <BookBadgeIcon />
                    </span>
                    Virginia reading skills practiced this week
                  </h3>
                  <ul data-testid={`parent-skills-${report.nickname}`}>
                    {(report.gradeSkills.some((skill) => skill.practicedThisWeek)
                      ? report.gradeSkills.filter((skill) => skill.practicedThisWeek)
                      : report.gradeSkills
                    ).map((skill) => (
                      <li
                        key={skill.skillId}
                        className={skill.practicedThisWeek ? 'is-practiced' : 'is-waiting'}
                      >
                        <span className="family-skill-check" aria-hidden="true">
                          {skill.practicedThisWeek ? '✓' : ''}
                        </span>
                        <span>{skill.displayTitle}</span>
                        <span className="visually-hidden">
                          {skill.practicedThisWeek
                            ? `${skill.statusLabel}`
                            : 'not practiced this week'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <p className="family-encourage">
                  {report.encouragement} <TinyLanternIcon />
                </p>
              </article>
            )
          })}
        </div>
      )}

      <FamilyWaveFooter />
    </section>
  )
}
