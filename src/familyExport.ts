import { hydrateChildSave, type ChildSave } from './profile.ts'

export const SAFETY_NOTE =
  'Lantern Isles has no ads and no child accounts. A child uses a nickname, a picture, and a grade. Progress stays on this device.'

export type ChildProgressExport = {
  app: 'lantern-isles'
  kind: 'child-progress'
  exportedAt: string
  child: ChildSave
}

export function exportFilename(nickname: string): string {
  const safe = nickname.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'child'
  return `lantern-isles-${safe}-progress.json`
}

export function childProgressExport(
  child: ChildSave,
  exportedAt = new Date().toISOString(),
): ChildProgressExport {
  return {
    app: 'lantern-isles',
    kind: 'child-progress',
    exportedAt,
    child: hydrateChildSave(child),
  }
}

export function remainingChildren<T extends { id: string }>(children: T[], childId: string): T[] {
  return children.filter((child) => child.id !== childId)
}
