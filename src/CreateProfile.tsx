import { useState, type FormEvent } from 'react'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { LanternLogo } from './chrome/LanternLogo.tsx'
import {
  AVATARS,
  GRADES,
  GRADE_LABELS,
  NICKNAME_MAX_LENGTH,
  nicknameError,
  type AvatarId,
  type Grade,
} from './profile.ts'
import './supporting.css'

type CreateProfileProps = {
  onCancel: () => void
  onCreate: (input: { nickname: string; avatar: AvatarId; grade: Grade }) => Promise<void>
}

export function CreateProfile({ onCancel, onCreate }: CreateProfileProps) {
  const [nickname, setNickname] = useState('')
  const [avatar, setAvatar] = useState<AvatarId>('fox')
  const [grade, setGrade] = useState<Grade | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nameProblem = nicknameError(nickname)
    if (nameProblem) {
      setError(nameProblem)
      return
    }

    if (!grade) {
      setError('Please choose a grade.')
      return
    }

    setSaving(true)
    setError(null)

    try {
      await onCreate({ nickname: nickname.trim(), avatar, grade })
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : 'Could not save this child.')
      setSaving(false)
    }
  }

  return (
    <section className="panel supporting-page create-page" aria-labelledby="create-heading">
      <header className="supporting-brand">
        <LanternLogo />
        <div className="supporting-brand-copy">
          <p className="supporting-tagline">Read · Explore · Grow</p>
          <p className="supporting-kicker">Grown-up setup</p>
        </div>
      </header>
      <h1 id="create-heading">Add a child</h1>
      <p className="lede">
        Use a nickname, a picture, and a grade. No email, child account, ads,
        or real full name is needed.
      </p>

      <form className="create-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Nickname</span>
          <input
            name="nickname"
            value={nickname}
            maxLength={NICKNAME_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            placeholder="Maya"
            onChange={(event) => setNickname(event.target.value)}
          />
        </label>

        <fieldset className="choice-set">
          <legend>Avatar</legend>
          <div className="choice-grid avatars">
            {AVATARS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={option.id === avatar ? 'choice selected' : 'choice'}
                aria-pressed={option.id === avatar}
                onClick={() => setAvatar(option.id)}
              >
                <AvatarPortrait avatar={option.id} size={88} title={option.label} />
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="choice-set">
          <legend>Grade</legend>
          <div className="choice-grid grades">
            {GRADES.map((option) => (
              <button
                key={option}
                type="button"
                className={option === grade ? 'choice selected' : 'choice'}
                aria-pressed={option === grade}
                onClick={() => setGrade(option)}
              >
                {GRADE_LABELS[option]}
              </button>
            ))}
          </div>
        </fieldset>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="actions supporting-actions">
          <button className="primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save child'}
          </button>
          <button className="secondary" type="button" onClick={onCancel} disabled={saving}>
            Back
          </button>
        </div>
      </form>
    </section>
  )
}
