import { DEFAULT_CHARACTER_ID } from './defaults'
import type { AnimatorFormState } from './form'
import { formatHighlightIndices, parseHighlightIndices } from './highlights'
import type { PresetCharacter, PresetManifest } from './types'

export function defaultCharacter(manifest: PresetManifest): PresetCharacter | null {
  return manifest[DEFAULT_CHARACTER_ID] ?? Object.values(manifest)[0] ?? null
}

function defaultHighlightString(character: PresetCharacter): string {
  return formatHighlightIndices(
    parseHighlightIndices(character.defaultHighlightIndices, character.defaultSpeakerName),
  )
}

export function characterSelectionPatch(
  character: PresetCharacter | null,
): Partial<AnimatorFormState> {
  if (!character) return {}

  return {
    characterId: character.id,
    variantId: character.defaultVariantId,
    name: character.defaultSpeakerName,
    highlightIndices: defaultHighlightString(character),
  }
}

export function nameDefaultsPatch(character: PresetCharacter | null): Partial<AnimatorFormState> {
  if (!character) return {}

  return {
    name: character.defaultSpeakerName,
    highlightIndices: defaultHighlightString(character),
  }
}
