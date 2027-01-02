import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CITY_SRC = path.join(ROOT, 'assets', 'city.png')
const STARS_SRC = path.join(ROOT, 'assets', 'stars.jpg')
const OUT_DIR = path.join(ROOT, 'public', 'overlay')
const CITY_OUT = path.join(OUT_DIR, 'city-red.webp')
const STARS_OUT = path.join(OUT_DIR, 'stars.webp')

const MAX_WIDTH = 1920
const RED = [227, 6, 19]
const STAR_RED = [168, 8, 8]
const CITY_QUALITY = '88'
const STARS_QUALITY = '86'

function identifySize(file) {
  const output = execFileSync('magick', ['identify', '-format', '%w %h', file], {
    encoding: 'utf8',
  })
  const [width, height] = output.trim().split(/\s+/).map(Number)
  return { width, height }
}

function runMagick(args, options = {}) {
  const result = spawnSync('magick', args, {
    maxBuffer: 64 * 1024 * 1024,
    ...options,
  })
  if (result.status !== 0) {
    throw new Error(result.stderr?.toString() || `magick failed: ${args.join(' ')}`)
  }
  return result.stdout
}

function generateCity() {
  const { width: sourceWidth, height: sourceHeight } = identifySize(CITY_SRC)
  const scale = Math.min(1, MAX_WIDTH / sourceWidth)
  const width = Math.round(sourceWidth * scale)
  const height = Math.round(sourceHeight * scale)
  const pixelCount = width * height

  const raw = runMagick([
    CITY_SRC,
    '-resize',
    `${width}x${height}!`,
    '-depth',
    '8',
    'rgba:-',
  ])
  if (raw.length !== pixelCount * 4) {
    throw new Error(`Unexpected raw image size: ${raw.length} bytes`)
  }

  const output = Buffer.alloc(pixelCount * 4)
  for (let p = 0; p < pixelCount; p += 1) {
    const i = p * 4
    const luminance = Math.max(raw[i], raw[i + 1], raw[i + 2]) / 255
    output[i] = Math.round(luminance * RED[0])
    output[i + 1] = Math.round(luminance * RED[1])
    output[i + 2] = Math.round(luminance * RED[2])
    output[i + 3] = raw[i + 3]
  }

  runMagick(
    [
      '-size',
      `${width}x${height}`,
      '-depth',
      '8',
      'rgba:-',
      '-quality',
      CITY_QUALITY,
      '-define',
      'webp:method=6',
      CITY_OUT,
    ],
    { input: output },
  )

  console.log(`Wrote ${path.relative(ROOT, CITY_OUT)} (${width}x${height})`)
}

function generateStars() {
  const crop = { x: 40, y: 300, width: 675, height: 627 }
  const { width: sourceWidth, height: sourceHeight } = identifySize(STARS_SRC)
  if (
    crop.x < 0 ||
    crop.y < 0 ||
    crop.x + crop.width > sourceWidth ||
    crop.y + crop.height > sourceHeight
  ) {
    throw new Error('Stars crop is outside the source image')
  }

  const pixelCount = crop.width * crop.height
  const raw = runMagick([
    STARS_SRC,
    '-crop',
    `${crop.width}x${crop.height}+${crop.x}+${crop.y}`,
    '+repage',
    '-depth',
    '8',
    'rgba:-',
  ])
  if (raw.length !== pixelCount * 4) {
    throw new Error(`Unexpected raw image size: ${raw.length} bytes`)
  }

  // Recolor the white star sections into the red used by the rest of the pattern.
  for (let p = 0; p < pixelCount; p += 1) {
    const i = p * 4
    const r = raw[i]
    const g = raw[i + 1]
    const b = raw[i + 2]
    if (Math.min(g, b) > 40) {
      const luminance = Math.max(r, g, b) / 255
      raw[i] = Math.round(luminance * STAR_RED[0])
      raw[i + 1] = Math.round(luminance * STAR_RED[1])
      raw[i + 2] = Math.round(luminance * STAR_RED[2])
    }
  }

  runMagick(
    [
      '-size',
      `${crop.width}x${crop.height}`,
      '-depth',
      '8',
      'rgba:-',
      '-quality',
      STARS_QUALITY,
      '-define',
      'webp:method=6',
      STARS_OUT,
    ],
    { input: raw },
  )
  console.log(`Wrote ${path.relative(ROOT, STARS_OUT)} (${crop.width}x${crop.height})`)
}

mkdirSync(OUT_DIR, { recursive: true })
generateCity()
generateStars()
