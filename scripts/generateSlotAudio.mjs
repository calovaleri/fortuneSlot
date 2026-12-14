/**
 * Genera WAV atmosfera tematici per slot + minigiochi (16-bit PCM mono).
 * BGM: loop ~14s con progressione di accordi (colonna sonora sintetica).
 * Uso: node scripts/generateSlotAudio.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const slotsRoot = path.join(root, 'public', 'audio', 'slots')
const miniRoot = path.join(root, 'public', 'audio', 'minigames')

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

const MINIGAMES = [
  ['cristallo-del-destino', 'crystal'],
  ['caduta-doro', 'plinko'],
  ['strada-del-gallo', 'country'],
  ['ali-doro', 'aviator'],
]

/** Accordi (Hz) e carattere per profilo */
const PROFILE = {
  egypt: {
    wave: 'saw',
    noise: 0.12,
    chords: [
      [110, 138.59, 164.81],
      [98, 123.47, 146.83],
      [130.81, 164.81, 196],
      [110, 146.83, 174.61],
    ],
    melody: [220, 246.94, 261.63, 293.66, 329.63, 293.66, 261.63, 246.94],
  },
  jungle: {
    wave: 'tri',
    noise: 0.18,
    chords: [
      [98, 123.47, 146.83],
      [87.31, 110, 130.81],
      [110, 138.59, 164.81],
      [98, 130.81, 155.56],
    ],
    melody: [196, 220, 246.94, 261.63, 293.66, 261.63, 246.94, 220],
  },
  ocean: {
    wave: 'sine',
    noise: 0.28,
    chords: [
      [82.41, 103.83, 123.47],
      [87.31, 110, 130.81],
      [92.5, 116.54, 138.59],
      [82.41, 110, 130.81],
    ],
    melody: [164.81, 196, 220, 246.94, 261.63, 246.94, 220, 196],
  },
  nordic: {
    wave: 'saw',
    noise: 0.1,
    chords: [
      [73.42, 92.5, 110],
      [82.41, 103.83, 123.47],
      [65.41, 82.41, 98],
      [73.42, 98, 116.54],
    ],
    melody: [146.83, 164.81, 174.61, 196, 220, 196, 174.61, 164.81],
  },
  space: {
    wave: 'sine',
    noise: 0.06,
    chords: [
      [55, 82.41, 110],
      [61.74, 92.5, 123.47],
      [65.41, 98, 130.81],
      [55, 87.31, 116.54],
    ],
    melody: [220, 277.18, 329.63, 369.99, 440, 369.99, 329.63, 277.18],
  },
  western: {
    wave: 'tri',
    noise: 0.12,
    chords: [
      [130.81, 164.81, 196],
      [146.83, 185, 220],
      [123.47, 155.56, 185],
      [130.81, 174.61, 207.65],
    ],
    melody: [261.63, 293.66, 329.63, 349.23, 392, 349.23, 329.63, 293.66],
  },
  circus: {
    wave: 'square',
    noise: 0.05,
    chords: [
      [160, 200, 240],
      [180, 220, 270],
      [140, 180, 210],
      [160, 210, 250],
    ],
    melody: [320, 360, 400, 450, 500, 450, 400, 360],
  },
  ember: {
    wave: 'saw',
    noise: 0.15,
    chords: [
      [90, 113.5, 135],
      [100, 126, 150],
      [80, 100, 120],
      [90, 120, 143],
    ],
    melody: [180, 202, 240, 270, 300, 270, 240, 202],
  },
  mystic: {
    wave: 'sine',
    noise: 0.1,
    chords: [
      [140, 176, 210],
      [156, 196, 233],
      [124, 156, 186],
      [140, 186, 221],
    ],
    melody: [280, 312, 350, 392, 440, 392, 350, 312],
  },
  neon: {
    wave: 'square',
    noise: 0.04,
    chords: [
      [100, 150, 200],
      [112, 168, 224],
      [88, 132, 176],
      [100, 160, 210],
    ],
    melody: [400, 450, 500, 560, 630, 560, 500, 450],
  },
  country: {
    wave: 'tri',
    noise: 0.08,
    chords: [
      [146.83, 185, 220],
      [164.81, 207.65, 246.94],
      [130.81, 164.81, 196],
      [146.83, 196, 233.08],
    ],
    melody: [293.66, 329.63, 349.23, 392, 440, 392, 349.23, 329.63],
  },
  crystal: {
    wave: 'sine',
    noise: 0.05,
    chords: [
      [174.61, 220, 261.63],
      [196, 246.94, 293.66],
      [155.56, 196, 233.08],
      [174.61, 233.08, 277.18],
    ],
    melody: [523.25, 587.33, 659.25, 698.46, 783.99, 698.46, 659.25, 587.33],
  },
  plinko: {
    wave: 'tri',
    noise: 0.07,
    chords: [
      [130.81, 164.81, 196],
      [146.83, 185, 220],
      [116.54, 146.83, 174.61],
      [130.81, 174.61, 207.65],
    ],
    melody: [261.63, 329.63, 392, 523.25, 392, 329.63, 261.63, 196],
  },
  aviator: {
    wave: 'sine',
    noise: 0.09,
    chords: [
      [82.41, 123.47, 164.81],
      [92.5, 138.59, 185],
      [73.42, 110, 146.83],
      [82.41, 130.81, 174.61],
    ],
    melody: [220, 277.18, 329.63, 440, 523.25, 440, 329.63, 277.18],
  },
  default: {
    wave: 'sine',
    noise: 0.1,
    chords: [
      [120, 151, 180],
      [135, 170, 202],
      [108, 136, 162],
      [120, 160, 190],
    ],
    melody: [240, 270, 300, 340, 380, 340, 300, 270],
  },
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
    const attack = Math.min(1, t * (opts.attack ?? 12))
    const release = Math.max(0, 1 - Math.max(0, t - seconds * 0.7) / (seconds * 0.3 + 0.001))
    const env = attack * release
    const phase = 2 * Math.PI * freq * t
    let v = sampleWave(wave, phase) * amp * env
    if (noise) v += (Math.random() * 2 - 1) * noise * env
    out[i] = v
  }
  return out
}

function sustained(seconds, freqs, opts, sampleRate = 22050) {
  const n = Math.floor(seconds * sampleRate)
  const out = new Float32Array(n)
  const wave = opts.wave || 'sine'
  const amp = opts.amp ?? 0.12
  const noise = opts.noise ?? 0
  for (let i = 0; i < n; i += 1) {
    const t = i / sampleRate
    const fadeIn = Math.min(1, t * 2)
    const fadeOut = Math.min(1, (seconds - t) * 2)
    const env = fadeIn * fadeOut
    let v = 0
    for (const f of freqs) {
      v += sampleWave(wave, 2 * Math.PI * f * t) * amp
    }
    v /= Math.max(1, freqs.length * 0.7)
    if (noise) v += (Math.random() * 2 - 1) * noise * env * 0.5
    out[i] = v * env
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
  const g = 0.88 / peak
  for (let i = 0; i < len; i += 1) out[i] *= g
  return out
}

function concat(parts) {
  let len = 0
  for (const p of parts) len += p.length
  const out = new Float32Array(len)
  let o = 0
  for (const p of parts) {
    out.set(p, o)
    o += p.length
  }
  return out
}

function buildBgm(profileName) {
  const p = PROFILE[profileName] || PROFILE.default
  const bar = 3.5
  const pads = p.chords.map((chord) =>
    sustained(bar, chord, { wave: p.wave, amp: 0.14, noise: p.noise * 0.4 }),
  )
  const pad = concat(pads)
  const noteLen = (bar * 4) / p.melody.length
  const melNotes = p.melody.map((f) =>
    tone(noteLen, f, { wave: 'sine', amp: 0.09, attack: 20, noise: 0 }),
  )
  const melody = concat(melNotes)
  const bass = concat(
    p.chords.map((c) =>
      sustained(bar, [c[0] / 2], { wave: 'tri', amp: 0.16, noise: p.noise * 0.2 }),
    ),
  )
  return mix(pad, melody, bass)
}

function buildSet(profileName) {
  const p = PROFILE[profileName] || PROFILE.default
  const bright = p.melody[Math.min(4, p.melody.length - 1)]
  const base = p.chords[0][0]
  return {
    bgm: buildBgm(profileName),
    spin: mix(
      tone(1.4, base * 2, { wave: p.wave, amp: 0.12, noise: p.noise }),
      tone(1.4, bright / 2, { wave: 'sine', amp: 0.08, noise: 0.04 }),
    ),
    'reel-stop': tone(0.12, bright, { wave: 'square', amp: 0.28, noise: 0.04 }),
    'win-small': mix(
      tone(0.4, bright, { wave: 'sine', amp: 0.28 }),
      tone(0.4, bright * 1.25, { wave: 'tri', amp: 0.18 }),
    ),
    'win-big': mix(
      tone(1.2, base * 2, { wave: p.wave, amp: 0.22 }),
      tone(1.2, bright, { wave: 'sine', amp: 0.25 }),
      tone(1.2, bright * 1.5, { wave: 'tri', amp: 0.15 }),
    ),
    'win-mega': mix(
      tone(2.0, base, { wave: p.wave, amp: 0.25, noise: p.noise * 0.25 }),
      tone(2.0, bright, { wave: 'sine', amp: 0.28 }),
      tone(2.0, bright * 2, { wave: 'tri', amp: 0.16 }),
      tone(2.0, bright * 0.5, { wave: 'saw', amp: 0.1 }),
    ),
    click: tone(0.05, bright * 1.1, { wave: 'square', amp: 0.22 }),
    'game-over': mix(
      tone(0.55, base * 0.75, { wave: 'saw', amp: 0.22, noise: 0.08 }),
      tone(0.7, base * 0.5, { wave: 'tri', amp: 0.18 }),
      tone(0.35, bright * 0.4, { wave: 'square', amp: 0.12, noise: 0.1 }),
    ),
  }
}

function writeSet(dir, set) {
  for (const [name, samples] of Object.entries(set)) {
    writeWav(path.join(dir, `${name}.wav`), samples)
  }
}

fs.mkdirSync(slotsRoot, { recursive: true })
fs.mkdirSync(miniRoot, { recursive: true })
writeSet(path.join(slotsRoot, '_shared'), buildSet('default'))
writeSet(path.join(miniRoot, '_shared'), buildSet('default'))

for (const [slotId, profile] of SLOTS) {
  writeSet(path.join(slotsRoot, slotId), buildSet(profile))
  console.log('slot', slotId, profile)
}

for (const [id, profile] of MINIGAMES) {
  writeSet(path.join(miniRoot, id), buildSet(profile))
  console.log('minigame', id, profile)
}

console.log('Done →', slotsRoot, miniRoot)
