/**
 * Genera WAV atmosfera TEMATICHE distinte (16-bit PCM mono).
 * - ZERO rumore bianco nei BGM (niente airrape)
 * - Scale, BPM, ritmi e timbri diversi per tema
 * - Sezioni A/B con variazione (non loop piatto)
 * Uso: node scripts/generateSlotAudio.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const slotsRoot = path.join(root, 'public', 'audio', 'slots')
const miniRoot = path.join(root, 'public', 'audio', 'minigames')
const SR = 22050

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

/** Temi musicali distinti: scala, BPM, pattern ritmico, timbri */
const THEMES = {
  egypt: {
    bpm: 80,
    // pentatonica minore-ish
    scale: [110, 123.47, 146.83, 164.81, 196, 220, 246.94, 293.66],
    bass: [55, 61.74, 73.42, 82.41],
    padWave: 'saw',
    leadWave: 'sine',
    drum: 'soft',
    melodyA: [0, 2, 4, 2, 3, 4, 5, 4, 2, 0, 1, 2, 4, 3, 2, 0],
    melodyB: [4, 5, 7, 5, 4, 2, 4, 5, 7, 5, 4, 3, 2, 1, 0, 2],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [0, 2, 4],
      [2, 4, 6],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 4],
    ],
  },
  jungle: {
    bpm: 110,
    scale: [98, 110, 130.81, 146.83, 174.61, 196, 220, 261.63],
    bass: [49, 55, 65.41, 73.42],
    padWave: 'tri',
    leadWave: 'tri',
    drum: 'tribal',
    melodyA: [0, 0, 2, 4, 3, 2, 4, 5, 4, 2, 0, 2, 5, 4, 2, 0],
    melodyB: [4, 5, 7, 5, 7, 5, 4, 2, 4, 5, 4, 2, 3, 2, 0, 2],
    chordsA: [
      [0, 2, 4],
      [0, 3, 5],
      [1, 3, 5],
      [0, 2, 4],
    ],
    chordsB: [
      [2, 4, 6],
      [3, 5, 7],
      [1, 4, 6],
      [0, 2, 5],
    ],
  },
  ocean: {
    bpm: 70,
    scale: [82.41, 98, 123.47, 146.83, 164.81, 196, 246.94, 293.66],
    bass: [41.2, 49, 61.74, 73.42],
    padWave: 'sine',
    leadWave: 'sine',
    drum: 'soft',
    melodyA: [0, 2, 3, 5, 4, 3, 2, 4, 5, 7, 5, 4, 3, 2, 1, 0],
    melodyB: [5, 4, 2, 4, 5, 7, 5, 3, 2, 0, 2, 3, 5, 4, 2, 0],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 3, 5],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 4],
    ],
  },
  nordic: {
    bpm: 90,
    scale: [73.42, 87.31, 98, 110, 130.81, 146.83, 174.61, 196],
    bass: [36.71, 43.65, 49, 55],
    padWave: 'saw',
    leadWave: 'saw',
    drum: 'war',
    melodyA: [0, 1, 2, 0, 3, 2, 4, 3, 2, 0, 2, 4, 5, 4, 2, 0],
    melodyB: [4, 5, 7, 5, 4, 2, 0, 2, 4, 5, 4, 3, 2, 1, 0, 2],
    chordsA: [
      [0, 2, 4],
      [0, 1, 4],
      [1, 3, 5],
      [0, 2, 4],
    ],
    chordsB: [
      [2, 4, 6],
      [3, 5, 7],
      [1, 3, 5],
      [0, 2, 5],
    ],
  },
  space: {
    bpm: 120,
    scale: [55, 65.41, 82.41, 110, 130.81, 164.81, 220, 329.63],
    bass: [27.5, 32.7, 41.2, 55],
    padWave: 'sine',
    leadWave: 'square',
    drum: 'electro',
    melodyA: [0, 3, 5, 7, 5, 3, 4, 5, 7, 5, 3, 0, 2, 3, 5, 3],
    melodyB: [7, 5, 3, 5, 7, 5, 4, 2, 3, 5, 7, 5, 3, 2, 0, 3],
    chordsA: [
      [0, 3, 5],
      [1, 4, 6],
      [0, 2, 5],
      [2, 4, 7],
    ],
    chordsB: [
      [3, 5, 7],
      [1, 3, 6],
      [0, 4, 7],
      [0, 3, 5],
    ],
  },
  western: {
    bpm: 100,
    scale: [130.81, 146.83, 164.81, 196, 220, 246.94, 293.66, 329.63],
    bass: [65.41, 73.42, 82.41, 98],
    padWave: 'tri',
    leadWave: 'tri',
    drum: 'frontier',
    melodyA: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 0, 2],
    melodyB: [4, 5, 7, 5, 4, 2, 4, 0, 2, 4, 5, 4, 2, 1, 0, 2],
    chordsA: [
      [0, 2, 4],
      [3, 5, 7],
      [1, 3, 5],
      [0, 2, 4],
    ],
    chordsB: [
      [4, 5, 7],
      [2, 4, 6],
      [0, 3, 5],
      [0, 2, 4],
    ],
  },
  circus: {
    bpm: 128,
    scale: [160, 180, 202, 240, 270, 320, 360, 404],
    bass: [80, 90, 101, 120],
    padWave: 'square',
    leadWave: 'square',
    drum: 'electro',
    melodyA: [0, 2, 4, 5, 4, 2, 3, 4, 5, 7, 5, 4, 2, 0, 2, 4],
    melodyB: [5, 4, 2, 4, 5, 7, 5, 3, 2, 4, 5, 4, 2, 0, 2, 0],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 2, 4],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 5],
    ],
  },
  ember: {
    bpm: 95,
    scale: [90, 101, 113.5, 135, 151, 180, 202, 240],
    bass: [45, 50.5, 56.75, 67.5],
    padWave: 'saw',
    leadWave: 'tri',
    drum: 'war',
    melodyA: [0, 2, 3, 5, 4, 3, 2, 0, 2, 4, 5, 7, 5, 4, 2, 0],
    melodyB: [5, 7, 5, 4, 2, 4, 5, 3, 2, 0, 2, 4, 5, 4, 2, 0],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [0, 2, 5],
      [2, 4, 6],
    ],
    chordsB: [
      [3, 5, 7],
      [1, 4, 6],
      [0, 3, 5],
      [0, 2, 4],
    ],
  },
  mystic: {
    bpm: 85,
    scale: [140, 157, 176, 210, 235, 280, 314, 352],
    bass: [70, 78.5, 88, 105],
    padWave: 'sine',
    leadWave: 'sine',
    drum: 'soft',
    melodyA: [0, 2, 4, 5, 7, 5, 4, 2, 3, 4, 5, 4, 2, 0, 2, 4],
    melodyB: [5, 4, 2, 4, 5, 7, 5, 3, 4, 2, 0, 2, 4, 5, 4, 2],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 3, 5],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 4],
    ],
  },
  neon: {
    bpm: 125,
    scale: [100, 112, 133, 150, 178, 200, 224, 267],
    bass: [50, 56, 66.5, 75],
    padWave: 'square',
    leadWave: 'square',
    drum: 'electro',
    melodyA: [0, 3, 5, 7, 5, 3, 4, 5, 7, 5, 3, 0, 2, 5, 7, 5],
    melodyB: [7, 5, 3, 0, 3, 5, 7, 5, 4, 2, 3, 5, 7, 5, 3, 0],
    chordsA: [
      [0, 3, 5],
      [1, 4, 6],
      [0, 2, 5],
      [2, 4, 7],
    ],
    chordsB: [
      [3, 5, 7],
      [1, 3, 6],
      [0, 4, 7],
      [0, 3, 5],
    ],
  },
  country: {
    bpm: 130,
    scale: [146.83, 164.81, 185, 220, 246.94, 277.18, 329.63, 369.99],
    bass: [73.42, 82.41, 92.5, 110],
    padWave: 'tri',
    leadWave: 'tri',
    drum: 'frontier',
    melodyA: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 3, 4],
    melodyB: [4, 5, 7, 5, 4, 2, 0, 2, 4, 5, 4, 2, 0, 2, 4, 0],
    chordsA: [
      [0, 2, 4],
      [3, 5, 7],
      [1, 3, 5],
      [0, 2, 4],
    ],
    chordsB: [
      [4, 5, 7],
      [2, 4, 6],
      [0, 3, 5],
      [0, 2, 4],
    ],
  },
  crystal: {
    bpm: 100,
    scale: [174.61, 196, 220, 261.63, 293.66, 329.63, 392, 440],
    bass: [87.31, 98, 110, 130.81],
    padWave: 'sine',
    leadWave: 'sine',
    drum: 'soft',
    melodyA: [0, 2, 4, 5, 7, 5, 4, 2, 4, 5, 7, 5, 4, 2, 0, 2],
    melodyB: [5, 7, 5, 4, 2, 4, 5, 3, 2, 0, 2, 4, 5, 7, 5, 4],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 3, 5],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 4],
    ],
  },
  plinko: {
    bpm: 105,
    scale: [130.81, 146.83, 164.81, 196, 220, 261.63, 293.66, 329.63],
    bass: [65.41, 73.42, 82.41, 98],
    padWave: 'tri',
    leadWave: 'sine',
    drum: 'electro',
    melodyA: [0, 2, 4, 5, 4, 2, 3, 5, 7, 5, 4, 2, 0, 2, 4, 0],
    melodyB: [4, 5, 7, 5, 3, 2, 0, 2, 4, 5, 4, 2, 3, 2, 0, 2],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 2, 4],
    ],
    chordsB: [
      [3, 5, 7],
      [1, 4, 6],
      [0, 3, 5],
      [0, 2, 5],
    ],
  },
  aviator: {
    bpm: 115,
    scale: [82.41, 98, 123.47, 164.81, 196, 246.94, 329.63, 392],
    bass: [41.2, 49, 61.74, 82.41],
    padWave: 'sine',
    leadWave: 'saw',
    drum: 'electro',
    melodyA: [0, 2, 4, 5, 7, 5, 4, 2, 3, 5, 7, 5, 4, 2, 0, 3],
    melodyB: [5, 7, 5, 4, 2, 0, 2, 4, 5, 7, 5, 3, 2, 4, 5, 7],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [0, 3, 5],
      [2, 4, 6],
    ],
    chordsB: [
      [3, 5, 7],
      [1, 4, 6],
      [0, 2, 5],
      [0, 3, 5],
    ],
  },
  default: {
    bpm: 96,
    scale: [120, 135, 151, 180, 202, 240, 270, 302],
    bass: [60, 67.5, 75.5, 90],
    padWave: 'sine',
    leadWave: 'tri',
    drum: 'soft',
    melodyA: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 0, 2],
    melodyB: [4, 5, 7, 5, 4, 2, 3, 4, 5, 4, 2, 0, 2, 4, 5, 4],
    chordsA: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 2, 4],
    ],
    chordsB: [
      [3, 5, 7],
      [2, 4, 6],
      [1, 3, 5],
      [0, 2, 4],
    ],
  },
}

function sampleWave(kind, phase) {
  if (kind === 'saw') return ((phase % (Math.PI * 2)) / Math.PI) - 1
  if (kind === 'square') return Math.sin(phase) >= 0 ? 0.7 : -0.7
  if (kind === 'tri') {
    const t = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    return t < Math.PI ? -1 + (2 * t) / Math.PI : 3 - (2 * t) / Math.PI
  }
  return Math.sin(phase)
}

function writeWav(filePath, samples) {
  const dataSize = samples.length * 2
  const buffer = Buffer.alloc(44 + dataSize)
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20)
  buffer.writeUInt16LE(1, 22)
  buffer.writeUInt32LE(SR, 24)
  buffer.writeUInt32LE(SR * 2, 28)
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

function mixNormalize(...parts) {
  const len = Math.max(...parts.map((p) => p.length))
  const out = new Float32Array(len)
  for (const p of parts) {
    for (let i = 0; i < p.length; i += 1) out[i] += p[i]
  }
  // soft lowpass (1-pole) to kill harsh highs / whistle
  let prev = 0
  const a = 0.18
  for (let i = 0; i < len; i += 1) {
    prev = prev + a * (out[i] - prev)
    out[i] = prev
  }
  let peak = 0.001
  for (let i = 0; i < len; i += 1) peak = Math.max(peak, Math.abs(out[i]))
  const g = 0.72 / peak
  for (let i = 0; i < len; i += 1) out[i] *= g
  // gentle fade in/out edges for seamless loop
  const fade = Math.floor(SR * 0.08)
  for (let i = 0; i < fade; i += 1) {
    const e = i / fade
    out[i] *= e
    out[len - 1 - i] *= e
  }
  return out
}

function addTone(buf, t0, dur, freq, amp, wave = 'sine') {
  const n0 = Math.floor(t0 * SR)
  const n = Math.floor(dur * SR)
  for (let i = 0; i < n; i += 1) {
    const idx = n0 + i
    if (idx >= buf.length) break
    const t = i / SR
    const attack = Math.min(1, t * 40)
    const release = Math.min(1, ((n - i) / SR) * 18)
    const env = attack * release
    buf[idx] += sampleWave(wave, 2 * Math.PI * freq * (t0 + t)) * amp * env
  }
}

function addPad(buf, t0, dur, freqs, amp, wave) {
  for (const f of freqs) {
    addTone(buf, t0, dur, f, amp / freqs.length, wave)
  }
}

function percussion(buf, t0, kind, amp) {
  if (kind === 'soft') {
    addTone(buf, t0, 0.05, 90, amp * 0.35, 'sine')
    addTone(buf, t0, 0.03, 180, amp * 0.15, 'tri')
    return
  }
  if (kind === 'tribal') {
    addTone(buf, t0, 0.07, 70, amp * 0.45, 'sine')
    addTone(buf, t0, 0.04, 140, amp * 0.2, 'tri')
    addTone(buf, t0 + 0.18, 0.04, 220, amp * 0.18, 'tri')
    return
  }
  if (kind === 'war') {
    addTone(buf, t0, 0.1, 55, amp * 0.5, 'sine')
    addTone(buf, t0, 0.06, 110, amp * 0.22, 'saw')
    return
  }
  if (kind === 'electro') {
    addTone(buf, t0, 0.045, 60, amp * 0.4, 'sine')
    addTone(buf, t0, 0.025, 900, amp * 0.08, 'square')
    return
  }
  // frontier
  addTone(buf, t0, 0.05, 80, amp * 0.35, 'sine')
  addTone(buf, t0 + 0.25, 0.03, 200, amp * 0.12, 'tri')
}

function buildBgm(themeName) {
  const th = THEMES[themeName] || THEMES.default
  const beat = 60 / th.bpm
  // 8 barre (A A B A) ≈ 15–25s a seconda del BPM — variazioni senza file enormi
  const bars = 8
  const beatsPerBar = 4
  const totalBeats = bars * beatsPerBar
  const duration = totalBeats * beat
  const buf = new Float32Array(Math.floor(duration * SR))

  for (let bar = 0; bar < bars; bar += 1) {
    const sectionB = bar >= 4 && bar < 6
    const chords = sectionB ? th.chordsB : th.chordsA
    const melody = sectionB ? th.melodyB : th.melodyA
    const chord = chords[bar % chords.length]
    const tBar = bar * beatsPerBar * beat
    const freqs = chord.map((i) => th.scale[i % th.scale.length])
    const bassF = th.bass[chord[0] % th.bass.length]

    // pad layer
    addPad(buf, tBar, beatsPerBar * beat * 0.98, freqs, sectionB ? 0.22 : 0.16, th.padWave)
    // bass
    addTone(buf, tBar, beatsPerBar * beat * 0.95, bassF, 0.2, 'tri')
    addTone(buf, tBar, beatsPerBar * beat * 0.95, bassF * 2, 0.06, 'sine')

    // drums per beat
    for (let b = 0; b < beatsPerBar; b += 1) {
      const t = tBar + b * beat
      if (b === 0 || b === 2) percussion(buf, t, th.drum, 0.35)
      else if (th.drum === 'tribal' || th.drum === 'electro') percussion(buf, t, th.drum, 0.18)
    }

    // melody: 4 notes per bar from pattern
    for (let n = 0; n < 4; n += 1) {
      const mi = (bar * 4 + n) % melody.length
      const note = th.scale[melody[mi] % th.scale.length]
      const t = tBar + n * beat
      const intens = sectionB ? 0.14 : 0.1
      addTone(buf, t, beat * 0.85, note, intens, th.leadWave)
      if (sectionB) addTone(buf, t, beat * 0.7, note * 2, intens * 0.35, 'sine')
    }
  }

  return mixNormalize(buf)
}

function shortTone(seconds, freq, wave, amp) {
  const n = Math.floor(seconds * SR)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i += 1) {
    const t = i / SR
    const env = Math.min(1, t * 30) * Math.max(0, 1 - t / seconds)
    out[i] = sampleWave(wave, 2 * Math.PI * freq * t) * amp * env
  }
  return mixNormalize(out)
}

function buildSet(themeName) {
  const th = THEMES[themeName] || THEMES.default
  const root = th.scale[0]
  const bright = th.scale[Math.min(5, th.scale.length - 1)]

  // spin: soft tonal pulse, NO noise
  const spinBuf = new Float32Array(Math.floor(1.2 * SR))
  for (let i = 0; i < 8; i += 1) {
    addTone(spinBuf, i * 0.14, 0.1, root * 2 + (i % 3) * 12, 0.12, 'tri')
  }

  return {
    bgm: buildBgm(themeName),
    spin: mixNormalize(spinBuf),
    'reel-stop': shortTone(0.1, bright, 'tri', 0.35),
    'win-small': mixNormalize(
      (() => {
        const b = new Float32Array(Math.floor(0.4 * SR))
        addTone(b, 0, 0.35, bright, 0.28, 'sine')
        addTone(b, 0.05, 0.3, bright * 1.25, 0.16, 'tri')
        return b
      })(),
    ),
    'win-big': mixNormalize(
      (() => {
        const b = new Float32Array(Math.floor(1.2 * SR))
        ;[0, 2, 4, 5].forEach((si, i) => {
          addTone(b, i * 0.12, 0.35, th.scale[si], 0.22, th.leadWave)
        })
        return b
      })(),
    ),
    'win-mega': mixNormalize(
      (() => {
        const b = new Float32Array(Math.floor(2.0 * SR))
        th.scale.forEach((f, i) => {
          addTone(b, i * 0.14, 0.45, f, 0.18, 'sine')
          addTone(b, i * 0.14, 0.35, f * 2, 0.08, 'tri')
        })
        return b
      })(),
    ),
    click: shortTone(0.045, bright * 1.1, 'tri', 0.28),
    'game-over': mixNormalize(
      (() => {
        const b = new Float32Array(Math.floor(0.7 * SR))
        addTone(b, 0, 0.45, root * 0.75, 0.25, 'tri')
        addTone(b, 0.12, 0.5, root * 0.5, 0.2, 'sine')
        return b
      })(),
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
  console.log('slot', slotId, profile, `bpm=${(THEMES[profile] || THEMES.default).bpm}`)
}

for (const [id, profile] of MINIGAMES) {
  writeSet(path.join(miniRoot, id), buildSet(profile))
  console.log('minigame', id, profile, `bpm=${(THEMES[profile] || THEMES.default).bpm}`)
}

console.log('Done — zero noise BGM, distinct themes')
