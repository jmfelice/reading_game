import { useEffect, useState } from 'react'
import { loadContentFiles } from './loadContent.ts'
import './App.css'

function App() {
  const [contentCount, setContentCount] = useState<number | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    loadContentFiles()
      .then((files) => {
        if (!cancelled) {
          setContentCount(files.length)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Could not load content'
          setLoadError(message)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="shell">
      <p className="eyebrow">Local play</p>
      <h1>Lantern Isles</h1>
      <p className="lede">
        The harbor lamp is lit. Profiles, the map, and reading challenges will
        arrive in later steps.
      </p>
      <p className="status" role="status">
        {loadError
          ? `Content loader error: ${loadError}`
          : contentCount === null
            ? 'Checking the content loader…'
            : `Content loader ready. ${contentCount} record file${contentCount === 1 ? '' : 's'} found.`}
      </p>
    </main>
  )
}

export default App
