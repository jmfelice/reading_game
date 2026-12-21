import { useEffect } from 'react'
import { keepersBookOpening } from './story.ts'
import { AvatarPortrait } from './chrome/AvatarPortrait.tsx'
import { avatarById, type ChildSave } from './profile.ts'
import { speakText, stopSpeaking } from './speech.ts'

type KeepersBookProps = {
  child: ChildSave
  onContinue: () => void
}

export function KeepersBook({ child, onContinue }: KeepersBookProps) {
  const avatar = avatarById(child.avatar)
  const pages = keepersBookOpening(child.nickname)
  const early = child.grade === 'K' || child.grade === '1'

  const spokenOpening = pages.join(' ')

  useEffect(() => {
    if (early) {
      speakText(spokenOpening)
    }
    return () => stopSpeaking()
  }, [early, spokenOpening])

  return (
    <section className="panel book-panel" aria-labelledby="book-heading" data-testid="keepers-book">
      <p className="eyebrow">Keeper’s Book</p>
      <h1 id="book-heading">
        <span className="home-avatar portrait-inline">
          <AvatarPortrait avatar={child.avatar} size={42} title={avatar.label} />
        </span>
        A page for {child.nickname}
      </h1>
      <div className="book-page">
        {pages.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <div className="actions">
        {early ? (
          <button className="secondary" type="button" onClick={() => speakText(spokenOpening)}>
            Hear Pip
          </button>
        ) : null}
        <button className="primary" type="button" onClick={onContinue}>
          Open the map
        </button>
      </div>
    </section>
  )
}
