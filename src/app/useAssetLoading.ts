import { useCallback, useEffect, useState } from 'react'
import { AssetStore, createAssetStore } from '../assets/AssetStore'
import { resolveBackgroundPreset } from '../domain/buildRenderSpec'
import type { AnimatorFormState } from '../domain/form'

export interface AssetLoadingController {
  store: AssetStore | null
  error: string
}

let assetStorePromise: Promise<AssetStore> | null = null

function getAssetStore(): Promise<AssetStore> {
  if (!assetStorePromise) {
    assetStorePromise = createAssetStore().catch((cause) => {
      assetStorePromise = null
      throw cause
    })
  }
  return assetStorePromise
}

export function useAssetLoading(form: AnimatorFormState): AssetLoadingController {
  const [store, setStore] = useState<AssetStore | null>(null)
  const [error, setError] = useState('')

  const reportError = useCallback((cause: unknown) => {
    setError(cause instanceof Error ? cause.message : String(cause))
  }, [])

  const trackLoad = useCallback(
    (task: Promise<unknown>) => {
      task.then(
        () => setError(''),
        reportError,
      )
    },
    [reportError],
  )

  useEffect(() => {
    let cancelled = false
    getAssetStore()
      .then((created) => {
        if (cancelled) return
        setError('')
        setStore(created)
      })
      .catch((cause) => {
        if (!cancelled) reportError(cause)
      })
    return () => {
      cancelled = true
    }
  }, [reportError])

  useEffect(() => {
    if (!store || form.portraitUploadUrl || !form.variantId) return
    trackLoad(store.ensureVariant(form.characterId, form.variantId))
  }, [store, form.characterId, form.variantId, form.portraitUploadUrl, trackLoad])

  useEffect(() => {
    if (!store) return
    trackLoad(store.setPortraitUpload(form.portraitUploadUrl))
  }, [store, form.portraitUploadUrl, trackLoad])

  useEffect(() => {
    if (!store || form.backgroundChoice === 'green') return
    const name = resolveBackgroundPreset(form.backgroundChoice, store.backgroundManifest)
    trackLoad(store.ensureBackground(name))
  }, [store, form.backgroundChoice, trackLoad])

  useEffect(() => {
    if (!store) return
    trackLoad(store.setBackgroundUpload(form.backgroundUploadUrl))
  }, [store, form.backgroundUploadUrl, trackLoad])

  return { store, error }
}
