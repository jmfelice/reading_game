import avatarBoat from '../assets/paint/avatar-boat.jpg'
import avatarFox from '../assets/paint/avatar-fox.jpg'
import avatarLantern from '../assets/paint/avatar-lantern.jpg'
import avatarOwl from '../assets/paint/avatar-owl.jpg'
import avatarShell from '../assets/paint/avatar-shell.jpg'
import avatarStar from '../assets/paint/avatar-star.jpg'
import childPortraitA from '../assets/paint/child-family-portrait-a.jpg'
import childPortraitB from '../assets/paint/child-family-portrait-b.jpg'
import creatureMossly from '../assets/paint/creature-mossly.jpg'
import lanternBadge from '../assets/paint/lantern-badge.jpg'
import leoPortrait from '../assets/paint/leo-family-portrait.jpg'
import mayaPortrait from '../assets/paint/maya-family-portrait.jpg'
import parchmentTexture from '../assets/paint/parchment-texture.jpg'
import pipScene from '../assets/paint/pip-scene.jpg'
import seaBackdrop from '../assets/paint/sea-backdrop.jpg'
import type { AvatarId, ChildSave } from '../profile.ts'

export const PAINT = {
  seaBackdrop,
  parchmentTexture,
  pipScene,
  lanternBadge,
  creatureMossly,
  mayaPortrait,
  leoPortrait,
  childPortraitA,
  childPortraitB,
} as const

export const AVATAR_PAINT: Record<AvatarId, string> = {
  fox: avatarFox,
  lantern: avatarLantern,
  shell: avatarShell,
  star: avatarStar,
  boat: avatarBoat,
  owl: avatarOwl,
}

export function childPortraitSrc(child: Pick<ChildSave, 'id' | 'nickname'>): string {
  const name = child.nickname.trim().toLowerCase()
  if (name === 'maya') {
    return PAINT.mayaPortrait
  }
  if (name === 'leo') {
    return PAINT.leoPortrait
  }

  let hash = 0
  for (const char of child.id) {
    hash = (hash + char.charCodeAt(0)) % 2
  }
  return hash === 0 ? PAINT.childPortraitA : PAINT.childPortraitB
}

export function creaturePaintSrc(creatureId: string): string | null {
  if (creatureId === 'mossly') {
    return PAINT.creatureMossly
  }
  return null
}
