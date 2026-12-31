import type { AnimatorFormState } from './form'

export const DEFAULT_DIALOGUE =
  "For real!? You're treating me to poutine!?"

export const DEFAULT_CHARACTER_ID = 'ryuji'
export const DEFAULT_BACKGROUND_CHOICE = 'preset:montreal'
export const DEFAULT_BACKGROUND_PRESET = 'montreal'
export const DEFAULT_HOLD_SECONDS = 4
export const DEFAULT_DOWNLOAD_NAME = 'p5r-dialogue.mp4'

export const INITIAL_FORM_STATE: AnimatorFormState = {
  characterId: DEFAULT_CHARACTER_ID,
  variantId: '',
  portraitUploadUrl: null,
  backgroundChoice: DEFAULT_BACKGROUND_CHOICE,
  backgroundUploadUrl: null,
  // Filled from the selected character's defaults in preset-defaults.json.
  name: '',
  highlightIndices: '',
  dialogue: DEFAULT_DIALOGUE,
  holdSeconds: DEFAULT_HOLD_SECONDS,
}
