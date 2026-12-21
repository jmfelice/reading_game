import childA from '../assets/family/child-a.jpg'
import childB from '../assets/family/child-b.jpg'
import leoPortrait from '../assets/family/leo.jpg'
import mayaPortrait from '../assets/family/maya.jpg'

type FamilyPortraitProps = {
  nickname: string
  childId: string
  size?: number
}

type PortraitKind = 'maya' | 'leo' | 'child-a' | 'child-b'

const PORTRAITS: Record<PortraitKind, string> = {
  maya: mayaPortrait,
  leo: leoPortrait,
  'child-a': childA,
  'child-b': childB,
}

function portraitKind(nickname: string, childId: string): PortraitKind {
  const name = nickname.trim().toLowerCase()
  if (name === 'maya') {
    return 'maya'
  }
  if (name === 'leo') {
    return 'leo'
  }

  let hash = 0
  for (const char of `${nickname}:${childId}`) {
    hash = (hash + char.charCodeAt(0) * 17) % 997
  }
  return hash % 2 === 0 ? 'child-a' : 'child-b'
}

export function FamilyPortrait({ nickname, childId, size = 72 }: FamilyPortraitProps) {
  const kind = portraitKind(nickname, childId)

  return (
    <img
      className="family-child-portrait"
      src={PORTRAITS[kind]}
      width={size}
      height={size}
      alt={`${nickname} portrait`}
      data-testid={`family-portrait-${nickname}`}
      data-portrait={kind}
    />
  )
}
