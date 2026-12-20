import { useEffect, useState } from 'react'
import { ChildHome } from './ChildHome.tsx'
import { CreateProfile } from './CreateProfile.tsx'
import { loadContentFiles } from './loadContent.ts'
import { createChildSave, type AvatarId, type ChildSave, type Grade } from './profile.ts'
import {
  clearActiveChild,
  loadFamily,
  openChild,
  saveChild,
} from './profileStore.ts'
import { ProfilePicker } from './ProfilePicker.tsx'
import './App.css'

type Screen = 'loading' | 'pick' | 'create' | 'home'

function App() {
  const [contentCount, setContentCount] = useState<number | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [screen, setScreen] = useState<Screen>('loading')
  const [childrenSaves, setChildrenSaves] = useState<ChildSave[]>([])
  const [activeChild, setActiveChild] = useState<ChildSave | null>(null)
  const [storeError, setStoreError] = useState<string | null>(null)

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

    loadFamily()
      .then((family) => {
        if (cancelled) {
          return
        }

        setChildrenSaves(family.children)
        setScreen('pick')
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : 'Could not load child saves'
          setStoreError(message)
          setScreen('pick')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function refreshChildren() {
    const family = await loadFamily()
    setChildrenSaves(family.children)
    return family
  }

  async function handleCreate(input: {
    nickname: string
    avatar: AvatarId
    grade: Grade
  }) {
    const child = createChildSave(input)
    await saveChild(child)
    await refreshChildren()
    setScreen('pick')
  }

  async function handlePick(childId: string) {
    const opened = await openChild(childId)
    if (!opened) {
      setStoreError('That child save could not be opened.')
      return
    }

    await refreshChildren()
    setActiveChild(opened)
    setScreen('home')
  }

  function handleSwitchChild() {
    clearActiveChild()
    setActiveChild(null)
    setScreen('pick')
  }

  return (
    <main className="shell">
      {screen === 'loading' ? (
        <p className="status" role="status">
          Opening this device’s child saves…
        </p>
      ) : null}

      {screen === 'pick' ? (
        <ProfilePicker
          childrenSaves={childrenSaves}
          onAddChild={() => setScreen('create')}
          onPickChild={(childId) => {
            void handlePick(childId)
          }}
        />
      ) : null}

      {screen === 'create' ? (
        <CreateProfile
          onCancel={() => setScreen('pick')}
          onCreate={handleCreate}
        />
      ) : null}

      {screen === 'home' && activeChild ? (
        <ChildHome child={activeChild} onSwitchChild={handleSwitchChild} />
      ) : null}

      {storeError ? (
        <p className="form-error" role="alert">
          {storeError}
        </p>
      ) : null}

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
