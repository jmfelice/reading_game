/**
 * Import point for story, challenge, and skill records.
 *
 * Those JSON files live under the repository `content/` folder, which is
 * owned separately from this app shell. Do not add records here.
 * Later game screens should call `loadContentFiles()` instead of reading
 * `content/` from UI code.
 */

import { packFromLoadedFiles } from './content.ts'

export type LoadedContentFile = {
  path: string
  data: unknown
}

const contentModules = import.meta.glob('../content/**/*.json', {
  import: 'default',
})

export async function loadContentFiles(): Promise<LoadedContentFile[]> {
  const entries = await Promise.all(
    Object.entries(contentModules).map(async ([path, load]) => ({
      path,
      data: await load(),
    })),
  )

  return entries.sort((left, right) => left.path.localeCompare(right.path))
}

export async function loadContentPack() {
  return packFromLoadedFiles(await loadContentFiles())
}
