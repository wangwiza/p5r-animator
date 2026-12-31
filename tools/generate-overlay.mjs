import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CITY_SRC = path.join(ROOT, 'assets', 'city.png')
const STARS_SRC = path.join(ROOT, 'assets', 'stars.jpg')
const OUT_DIR = path.join(ROOT, 'public', 'overlay')
const CITY_OUT = path.join(OUT_DIR, 'city-red.webp')
const STARS_OUT = path.join(OUT_DIR, 'stars.webp')

const MAX_WIDTH = 2560
const RED = [227, 6, 19]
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

  // The sky is the only blue-dominant region in city.png. Flood-fill it from the
  // image edges so stray blue-tinted pixels inside buildings stay opaque.
  const candidate = new Uint8Array(pixelCount)
  for (let p = 0; p < pixelCount; p += 1) {
    const i = p * 4
    const r = raw[i]
    const g = raw[i + 1]
    const b = raw[i + 2]
    if (b > r + 2 && g >= r && r < 90) candidate[p] = 1
  }

  const sky = new Uint8Array(pixelCount)
  const stack = new Int32Array(pixelCount)
  let stackSize = 0

  const seed = (p) => {
    if (candidate[p] && !sky[p]) {
      sky[p] = 1
      stack[stackSize] = p
      stackSize += 1
    }
  }

  for (let x = 0; x < width; x += 1) seed(x)
  for (let y = 0; y < height; y += 1) {
    seed(y * width)
    seed(y * width + width - 1)
  }

  while (stackSize > 0) {
    stackSize -= 1
    const p = stack[stackSize]
    const x = p % width
    if (x > 0) seed(p - 1)
    if (x < width - 1) seed(p + 1)
    if (p >= width) seed(p - width)
    if (p < pixelCount - width) seed(p + width)
  }

  // Expand the cutout by one pixel to remove the blue anti-aliased sky rim.
  const clear = new Uint8Array(sky)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = y * width + x
      if (!sky[p]) continue
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy
        if (ny < 0 || ny >= height) continue
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx
          if (nx < 0 || nx >= width) continue
          clear[ny * width + nx] = 1
        }
      }
    }
  }

  const output = Buffer.alloc(pixelCount * 4)
  for (let p = 0; p < pixelCount; p += 1) {
    if (clear[p]) continue
    const i = p * 4
    const luminance = Math.max(raw[i], raw[i + 1], raw[i + 2]) / 255
    output[i] = Math.round(luminance * RED[0])
    output[i + 1] = Math.round(luminance * RED[1])
    output[i + 2] = Math.round(luminance * RED[2])
    output[i + 3] = 255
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
  runMagick([
    STARS_SRC,
    '-quality',
    STARS_QUALITY,
    '-define',
    'webp:method=6',
    STARS_OUT,
  ])
  console.log(`Wrote ${path.relative(ROOT, STARS_OUT)}`)
}

mkdirSync(OUT_DIR, { recursive: true })
generateCity()
generateStars()
