import type { LiveAnalysisData } from './image-pipeline.ts'
import type { MediaAsset, Side, SurfaceZoneId } from './types.ts'

export const SESSION_SCHEMA = 'handoverproof.session/v1' as const
const DB_NAME = 'handoverproof-session'
const DB_VERSION = 2
const STORE_NAME = 'slots'
const META_STORE_NAME = 'meta'

export interface StoredPhotoSlot {
  key: string
  asset: MediaAsset
  blob: Blob
  savedAt: string
}

export interface SessionVideoMeta {
  name: string
  sizeBytes: number
  type: string
}

export interface SessionManifestEntry {
  zoneId: SurfaceZoneId
  side: Side
  originalFileName: string
  avifFileName: string
  originalFormat: string
  width: number | null
  height: number | null
  originalSizeBytes: number
  normalizedSizeBytes: number | null
  sha256: string | null
  conversion: MediaAsset['conversion']
  quality?: MediaAsset['quality']
}

export interface SessionManifest {
  schema: typeof SESSION_SCHEMA
  exportedAt: string
  photoCount: number
  entries: SessionManifestEntry[]
  video: SessionVideoMeta | null
  analyses: Partial<Record<SurfaceZoneId, LiveAnalysisData>>
}

const SHA_HEX_PREFIX = /^[0-9a-f]{8,64}$/i

export function avifDownloadName(
  zoneId: SurfaceZoneId,
  side: Side,
  sha256: string | null | undefined,
): string {
  const cleanHash = typeof sha256 === 'string' && SHA_HEX_PREFIX.test(sha256)
    ? sha256.slice(0, 8).toLowerCase()
    : null
  return cleanHash ? `${zoneId}-${side}-${cleanHash}.avif` : `${zoneId}-${side}.avif`
}

export function buildSessionManifest(input: {
  assets: MediaAsset[]
  video?: SessionVideoMeta | null
  analyses?: Partial<Record<SurfaceZoneId, LiveAnalysisData>>
  exportedAt?: string
}): SessionManifest {
  const sorted = [...input.assets].sort((a, b) => {
    const z = a.zoneId.localeCompare(b.zoneId)
    return z !== 0 ? z : a.side.localeCompare(b.side)
  })

  const entries: SessionManifestEntry[] = sorted.map((asset) => ({
    zoneId: asset.zoneId,
    side: asset.side,
    originalFileName: asset.fileName,
    avifFileName: avifDownloadName(asset.zoneId, asset.side, asset.sha256),
    originalFormat: asset.originalFormat,
    width: asset.width,
    height: asset.height,
    originalSizeBytes: asset.sizeBytes,
    normalizedSizeBytes: asset.normalizedSizeBytes ?? null,
    sha256: asset.sha256 ?? null,
    conversion: asset.conversion,
    ...(asset.quality ? { quality: asset.quality } : {}),
  }))

  return {
    schema: SESSION_SCHEMA,
    exportedAt: input.exportedAt ?? new Date().toISOString(),
    photoCount: entries.length,
    entries,
    video: input.video ?? null,
    analyses: input.analyses ?? {},
  }
}

function openSessionDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' })
        }
        if (!db.objectStoreNames.contains(META_STORE_NAME)) {
          db.createObjectStore(META_STORE_NAME, { keyPath: 'key' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export async function saveStoredSlot(record: StoredPhotoSlot): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(record)
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function loadAllStoredSlots(): Promise<StoredPhotoSlot[]> {
  const db = await openSessionDb()
  if (!db) return []
  return await new Promise<StoredPhotoSlot[]>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).getAll()
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as StoredPhotoSlot[]) : []
        db.close()
        resolve(items)
      }
      req.onerror = () => { db.close(); resolve([]) }
    } catch {
      db.close()
      resolve([])
    }
  })
}

export async function deleteStoredSlot(key: string): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(key)
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function clearAllStoredSlots(): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction([STORE_NAME, META_STORE_NAME], 'readwrite')
      tx.objectStore(STORE_NAME).clear()
      tx.objectStore(META_STORE_NAME).clear()
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

interface StoredMetaRecord {
  key: string
  value: unknown
}

export async function saveStoredAnalysis(
  zoneId: SurfaceZoneId,
  data: LiveAnalysisData,
): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readwrite')
      tx.objectStore(META_STORE_NAME).put({ key: 'analysis:' + zoneId, value: data })
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function deleteStoredAnalysis(zoneId: SurfaceZoneId): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readwrite')
      tx.objectStore(META_STORE_NAME).delete('analysis:' + zoneId)
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function saveStoredVideoMeta(
  video: SessionVideoMeta | null,
): Promise<void> {
  const db = await openSessionDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readwrite')
      if (video) {
        tx.objectStore(META_STORE_NAME).put({ key: 'video', value: video })
      } else {
        tx.objectStore(META_STORE_NAME).delete('video')
      }
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => { db.close(); resolve() }
      tx.onabort = () => { db.close(); resolve() }
    } catch {
      db.close()
      resolve()
    }
  })
}

export async function loadStoredSessionMeta(): Promise<{
  analyses: Partial<Record<SurfaceZoneId, LiveAnalysisData>>
  video: SessionVideoMeta | null
}> {
  const db = await openSessionDb()
  if (!db) return { analyses: {}, video: null }
  return await new Promise((resolve) => {
    try {
      const tx = db.transaction(META_STORE_NAME, 'readonly')
      const req = tx.objectStore(META_STORE_NAME).getAll()
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as StoredMetaRecord[]) : []
        const analyses: Partial<Record<SurfaceZoneId, LiveAnalysisData>> = {}
        let video: SessionVideoMeta | null = null
        for (const item of items) {
          if (item.key === 'video' && item.value && typeof item.value === 'object') {
            video = item.value as SessionVideoMeta
          } else if (item.key.startsWith('analysis:') && item.value && typeof item.value === 'object') {
            const zoneId = item.key.slice('analysis:'.length) as SurfaceZoneId
            analyses[zoneId] = item.value as LiveAnalysisData
          }
        }
        db.close()
        resolve({ analyses, video })
      }
      req.onerror = () => { db.close(); resolve({ analyses: {}, video: null }) }
    } catch {
      db.close()
      resolve({ analyses: {}, video: null })
    }
  })
}
