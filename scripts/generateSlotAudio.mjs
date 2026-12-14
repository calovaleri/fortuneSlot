/**
 * Genera WAV placeholder tematici per ogni slot (16-bit PCM mono).
 * Uso: node scripts/generateSlotAudio.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outRoot = path.join(root, 'public', 'audio', 'slots')

const SLOTS = [
  ['book-of-toro', 'egypt'],
  ['book-of-jungle', 'jungle'],
  ['book-of-pharaoh', 'egypt'],
  ['book-of-vikings', 'nordic'],
  ['book-of-west', 'western'],
  ['book-of-ocean', 'ocean'],
  ['book-of-circus', 'circus'],
  ['book-of-sakura', 'mystic'],
  ['book-of-mines', 'egypt'],
  ['book-of-vegas', 'neon'],
  ['book-of-forest', 'jungle'],
  ['book-of-olympus', 'ember'],
  ['book-of-cosmos', 'space'],
  ['book-of-pirates', 'ocean'],
  ['book-of-ice', 'nordic'],
  ['book-of-dragon', 'ember'],
  ['book-of-wolves', 'nordic'],
  ['book-of-copper', 'western'],
  ['book-of-mirage', 'ocean'],
  ['book-of-cathedral', 'mystic'],
  ['book-of-mars', 'space'],
  ['book-of-spice', 'egypt'],
  ['book-of-mirrors', 'space'],
  ['book-of-station', 'western'],
  ['book-of-jade', 'jungle'],
]

const PROFILE = {
  egypt: { base: 110, bright: 440, noise: 0.18, wave: 'saw' },
  jungle: { base: 98, bright: 392, noise: 0.22, wave: 'tri' },
  ocean: { base: 82, bright: 330, noise: 0.35, wave: 'sine' },
  nordic: { base: 73, bright: 220, noise: 0.12, wave: 'saw' },
  space: { base: 55, bright: 660, noise: 0.08, wave: 'sine' },
  western: { base: 130, bright: 523, noise: 0.15, wave: 'tri' },
  circus: { base: 160, bright: 700, noise: 0.1, wave: 'square' },
  ember: { base: 90, bright: 480, noise: 0.2, wave: 'saw' },
  mystic: { base: 140, bright: 560, noise: 0.16, wave: 'sine' },
  neon: { base: 100, bright: 880, noise: 0.05, wave: 'square' },
  default: { base: 120, bright: 480, noise: 0.15, wave: 'sine' },
}

function sampleWave(kind, phase) {
  if (kind === 'saw') return ((phase % (Math.PI * 2)) / Math.PI) - 1
  if (kind === 'square') return Math.sin(phase) >= 0 ? 1 : -1
  if (kind === 'tri') {
    const t = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    return t < Math.PI ? -1 + (2 * t) / Math.PI : 3 - (2 * t) / Math.PI
  }
  return Math.sin(phase)
}

function writeWav(filePath, samples, sampleRate = 22050) {
  const dataSize = samples.length * 2
  const buffer = Buffer.alloc(44 + dataSize)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(sampleRate, 24)
  buffer.writeUInt32LE(sampleRate * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    buffer.writeInt16LE((s * 32767) | 0, 44 + i * 2)
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, buffer)
}

function tone(seconds, freq, opts, sampleRate = 22050) {
  const n = Math.floor(seconds * sampleRate)
  const out = new Float32Array(n)
  const wave = opts.wave || 'sine'
  const amp = opts.amp ?? 0.25
  const noise = opts.noise ?? 0
  for (let i = 0; i < n; i += 1) {
    const t = i / sampleRate
    const env = Math.min(1, t * 12) * Math.max(0, 1 - t / seconds)
    const phase = 2 * Math.PI * freq * t
    let v = sampleWave(wave, phase) * amp * env
    if (noise) v += (Math.random() * 2 - 1) * noise * env
    out[i] = v
  }
  return out
}

function mix(...parts) {
  const len = Math.max(...parts.map((p) => p.length))
  const out = new Float32Array(len)
  for (const p of parts) {
    for (let i = 0; i < p.length; i += 1) out[i] += p[i]
  }
  let peak = 0.001
  for (let i = 0; i < len; i += 1) peak = Math.max(peak, Math.abs(out[i]))
  const g = 0.9 / peak
  for (let i = 0; i < len; i += 1) out[i] *= g
  return out
}

function buildSet(profileName) {
  const p = PROFILE[profileName] || PROFILE.default
  return {
    bgm: mix(
      tone(4.5, p.base, { wave: p.wave, amp: 0.18, noise: p.noise * 0.4 }),
      tone(4.5, p.base * 1.5, { wave: 'sine', amp: 0.1 }),
      tone(4.5, p.bright / 4, { wave: 'tri', amp: 0.08 }),
    ),
    spin: mix(
      tone(1.2, p.base * 2, { wave: p.wave, amp: 0.12, noise: p.noise }),
      tone(1.2, p.bright / 2, { wave: 'sine', amp: 0.08, noise: 0.05 }),
    ),
    'reel-stop': tone(0.12, p.bright, { wave: 'square', amp: 0.28, noise: 0.04 }),
    'win-small': mix(
      tone(0.35, p.bright, { wave: 'sine', amp: 0.28 }),
      tone(0.35, p.bright * 1.25, { wave: 'tri', amp: 0.18 }),
    ),
    'win-big': mix(
      tone(1.1, p.base * 2, { wave: p.wave, amp: 0.22 }),
      tone(1.1, p.bright, { wave: 'sine', amp: 0.25 }),
      tone(1.1, p.bright * 1.5, { wave: 'tri', amp: 0.15 }),
    ),
    'win-mega': mix(
      tone(1.8, p.base, { wave: p.wave, amp: 0.25, noise: p.noise * 0.3 }),
      tone(1.8, p.bright, { wave: 'sine', amp: 0.28 }),
      tone(1.8, p.bright * 2, { wave: 'tri', amp: 0.16 }),
      tone(1.8, p.bright * 0.5, { wave: 'saw', amp: 0.1 }),
    ),
    click: tone(0.05, p.bright * 1.1, { wave: 'square', amp: 0.22 }),
  }
}

function writeSet(dir, set) {
  for (const [name, samples] of Object.entries(set)) {
    writeWav(path.join(dir, `${name}.wav`), samples)
  }
}

fs.mkdirSync(outRoot, { recursive: true })
writeSet(path.join(outRoot, '_shared'), buildSet('default'))

for (const [slotId, profile] of SLOTS) {
  const dir = path.join(outRoot, slotId)
  writeSet(dir, buildSet(profile))
  console.log('audio', slotId, profile)
}

console.log('Done →', outRoot)
