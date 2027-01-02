import { memo, useMemo } from 'react'

const FONTS = [
  { family: "'Times New Roman', Tinos, serif", weight: 700 },
  { family: 'Fraunces, Georgia, serif', weight: 900 },
  { family: 'Poppins, sans-serif', weight: 700 },
  { family: 'Bevan, Georgia, serif', weight: 400 },
  { family: 'Jost, sans-serif', weight: 700 },
  { family: 'Arimo, Arial, sans-serif', weight: 700 },
  { family: "'Noto Sans', sans-serif", weight: 800 },
  { family: "'Noto Serif', serif", weight: 800 },
]

interface RansomChar {
  char: string
  font: (typeof FONTS)[number]
  size: number
  rotation: number
  inverted: boolean
}

interface RansomPart {
  type: 'word' | 'space'
  text: string
  chars?: RansomChar[]
}

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function isLetter(char: string): boolean {
  return char.toLowerCase() !== char.toUpperCase()
}

function buildWord(word: string, wordIndex: number, previousFont: number): {
  chars: RansomChar[]
  lastFont: number
} {
  const random = createRandom(hashString(`${wordIndex}:${word}`))
  const characters = Array.from(word)
  const letterIndexes = characters
    .map((char, index) => (isLetter(char) ? index : -1))
    .filter((index) => index >= 0)
  const invertedIndex =
    random() < 0.5 && letterIndexes.length > 0
      ? letterIndexes[Math.floor(random() * letterIndexes.length)]
      : -1

  let fontIndex = previousFont
  const chars = characters.map((char, index) => {
    let nextFont = Math.floor(random() * FONTS.length)
    if (nextFont === fontIndex) {
      nextFont = (nextFont + 1 + Math.floor(random() * (FONTS.length - 1))) % FONTS.length
    }
    fontIndex = nextFont

    const isFirst = index === 0
    let output = char
    if (isLetter(char)) {
      output = isFirst || random() >= 0.2 ? char.toUpperCase() : char.toLowerCase()
    }

    const rotate = random() < 0.5
    const direction = random() < 0.5 ? -1 : 1
    const rotation = rotate ? direction * (2 + random() * 4) : 0
    const size = isFirst ? 100 : 80 + random() * 20

    return {
      char: output,
      font: FONTS[nextFont],
      size,
      rotation,
      inverted: index === invertedIndex,
    }
  })

  return { chars, lastFont: fontIndex }
}

function buildParts(text: string): RansomPart[] {
  const tokens = text.split(/(\s+)/).filter(Boolean)
  let wordIndex = 0
  let previousFont = -1

  return tokens.map((token) => {
    if (/^\s+$/.test(token)) return { type: 'space', text: token }

    const { chars, lastFont } = buildWord(token, wordIndex, previousFont)
    previousFont = lastFont
    wordIndex += 1
    return { type: 'word', text: token, chars }
  })
}

interface RansomTextProps {
  text: string
}

function renderLayer(parts: RansomPart[], layer: 'outline' | 'box' | 'fill') {
  return parts.map((part, partIndex) =>
    part.type === 'space' ? (
      part.text
    ) : (
      <span className="ransom-word" key={partIndex}>
        {part.chars?.map((item, charIndex) => (
          <span
            className={[
              'ransom-char',
              `ransom-char--${layer}`,
              item.inverted ? 'ransom-char--inverted' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            key={charIndex}
            style={{
              fontFamily: item.font.family,
              fontWeight: item.font.weight,
              fontSize: `${item.size}%`,
              transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined,
            }}
          >
            {item.char}
          </span>
        ))}
      </span>
    ),
  )
}

export const RansomText = memo(function RansomText({ text }: RansomTextProps) {
  const parts = useMemo(() => buildParts(text), [text])

  return (
    <span className="ransom-text">
      <span className="ransom-layer ransom-layer--outline" aria-hidden="true">
        {renderLayer(parts, 'outline')}
      </span>
      <span className="ransom-layer ransom-layer--box" aria-hidden="true">
        {renderLayer(parts, 'box')}
      </span>
      <span className="ransom-layer ransom-layer--fill">{renderLayer(parts, 'fill')}</span>
    </span>
  )
})
