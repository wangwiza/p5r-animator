import { useCallback, useEffect, useRef, useState } from 'react'
import { characterSelectionPatch, defaultCharacter } from '../domain/characterDefaults'
import { INITIAL_FORM_STATE } from '../domain/defaults'
import type { AnimatorFormState } from '../domain/form'
import { useAssetLoading } from './useAssetLoading'

export function useAnimator() {
  const [form, setForm] = useState<AnimatorFormState>(INITIAL_FORM_STATE)
  const appliedStoreRef = useRef(false)

  const updateForm = useCallback((patch: Partial<AnimatorFormState>) => {
    setForm((current) => ({ ...current, ...patch }))
  }, [])

  const loading = useAssetLoading(form)
  const { store } = loading

  useEffect(() => {
    if (!store || appliedStoreRef.current) return

    const character = defaultCharacter(store.presetManifest)
    if (!character) return

    appliedStoreRef.current = true
    setForm((current) => ({ ...current, ...characterSelectionPatch(character) }))
  }, [store])

  return {
    form,
    updateForm,
    ...loading,
  }
}
