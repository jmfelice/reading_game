import {
  hydrateChildSave,
  isAvatarId,
  isGrade,
  type ChildProgress,
  type ChildSave,
} from './profile.ts'

const DB_NAME = 'lantern-isles'
const DB_VERSION = 1
const STORE_NAME = 'children'
const CHILDREN_FALLBACK_KEY = 'lantern-isles.children'
const ACTIVE_CHILD_KEY = 'lantern-isles.activeChildId'

type FamilySnapshot = {
  children: ChildSave[]
  activeChildId: string | null
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed'))
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted'))
  })
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null)
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION)

      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        }
      }

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
      request.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

function isChildSave(value: unknown): value is ChildSave {
  if (!value || typeof value !== 'object') {
    return false
  }

  const record = value as Partial<ChildSave>
  return (
    typeof record.id === 'string' &&
    typeof record.nickname === 'string' &&
    typeof record.avatar === 'string' &&
    isAvatarId(record.avatar) &&
    typeof record.grade === 'string' &&
    isGrade(record.grade) &&
    typeof record.createdAt === 'string' &&
    typeof record.updatedAt === 'string' &&
    !!record.progress &&
    typeof record.progress === 'object'
  )
}

function sortChildren(children: ChildSave[]): ChildSave[] {
  return [...children].sort((left, right) => left.createdAt.localeCompare(right.createdAt))
}

function readFallbackChildren(): ChildSave[] {
  try {
    const raw = localStorage.getItem(CHILDREN_FALLBACK_KEY)
    if (!raw) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return sortChildren(parsed.filter(isChildSave).map(hydrateChildSave))
  } catch {
    return []
  }
}

function writeFallbackChildren(children: ChildSave[]) {
  localStorage.setItem(CHILDREN_FALLBACK_KEY, JSON.stringify(children))
}

function readActiveChildId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_CHILD_KEY)
  } catch {
    return null
  }
}

function writeActiveChildId(id: string | null) {
  if (id) {
    localStorage.setItem(ACTIVE_CHILD_KEY, id)
    return
  }

  localStorage.removeItem(ACTIVE_CHILD_KEY)
}

async function readIndexedChildren(db: IDBDatabase): Promise<ChildSave[]> {
  const transaction = db.transaction(STORE_NAME, 'readonly')
  const store = transaction.objectStore(STORE_NAME)
  const records = await requestResult(store.getAll())
  await transactionDone(transaction)
  return sortChildren(records.filter(isChildSave).map(hydrateChildSave))
}

async function writeIndexedChild(db: IDBDatabase, child: ChildSave): Promise<void> {
  const transaction = db.transaction(STORE_NAME, 'readwrite')
  const store = transaction.objectStore(STORE_NAME)
  await requestResult(store.put(child))
  await transactionDone(transaction)
}

async function withDatabase<T>(
  work: (db: IDBDatabase) => Promise<T>,
  fallback: () => T | Promise<T>,
): Promise<T> {
  const db = await openDatabase()
  if (!db) {
    return fallback()
  }

  try {
    return await work(db)
  } catch {
    return fallback()
  } finally {
    db.close()
  }
}

export async function loadFamily(): Promise<FamilySnapshot> {
  const children = await withDatabase(
    (db) => readIndexedChildren(db),
    () => readFallbackChildren(),
  )
  const activeChildId = readActiveChildId()
  const activeExists = children.some((child) => child.id === activeChildId)

  return {
    children,
    activeChildId: activeExists ? activeChildId : null,
  }
}

export async function saveChild(child: ChildSave): Promise<ChildSave> {
  const next: ChildSave = {
    ...child,
    updatedAt: new Date().toISOString(),
  }

  await withDatabase(
    (db) => writeIndexedChild(db, next),
    () => {
      const children = readFallbackChildren().filter((item) => item.id !== next.id)
      writeFallbackChildren(sortChildren([...children, next]))
    },
  )

  return next
}

export async function saveChildProgress(
  childId: string,
  progress: ChildProgress,
): Promise<ChildSave | null> {
  const family = await loadFamily()
  const current = family.children.find((child) => child.id === childId)
  if (!current) {
    return null
  }

  return saveChild({
    ...current,
    progress,
  })
}

async function deleteIndexedChild(db: IDBDatabase, childId: string): Promise<void> {
  const transaction = db.transaction(STORE_NAME, 'readwrite')
  const store = transaction.objectStore(STORE_NAME)
  await requestResult(store.delete(childId))
  await transactionDone(transaction)
}

export async function deleteChild(childId: string): Promise<void> {
  const db = await openDatabase()
  if (db) {
    try {
      await deleteIndexedChild(db, childId)
    } finally {
      db.close()
    }
  }

  try {
    writeFallbackChildren(readFallbackChildren().filter((child) => child.id !== childId))
  } catch {
    // IndexedDB already dropped the child if it was open.
  }

  if (readActiveChildId() === childId) {
    writeActiveChildId(null)
  }
}

export async function openChild(childId: string): Promise<ChildSave | null> {
  const family = await loadFamily()
  const current = family.children.find((child) => child.id === childId)
  if (!current) {
    return null
  }

  writeActiveChildId(current.id)
  return saveChild({
    ...current,
    lastOpenedAt: new Date().toISOString(),
  })
}

export function clearActiveChild() {
  writeActiveChildId(null)
}
