/**
 * Colonne sonore ORIGINALI per ogni slot (60–90s) + signature special.
 * Solo public/audio/slots — non tocca i minigiochi.
 * Uso: node scripts/generateSlotSoundtracks.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outRoot = path.join(__dirname, '..', 'public', 'audio', 'slots')
const SR = 16000 // bilancia qualità/peso per BGM lunghe

/** [slotId, theme, motifSeed] — seed differenzia slot dello stesso tema */
const SLOTS = [
  ['book-of-toro', 'egypt', 0],
  ['book-of-pharaoh', 'egypt', 1],
  ['book-of-mines', 'egypt', 2],
  ['book-of-spice', 'egypt', 3],
  ['book-of-jungle', 'jungle', 0],
  ['book-of-forest', 'jungle', 1],
  ['book-of-jade', 'jungle', 2],
  ['book-of-sakura', 'mystic', 0],
  ['book-of-cathedral', 'mystic', 1],
  ['book-of-ocean', 'ocean', 0],
  ['book-of-pirates', 'ocean', 1],
  ['book-of-mirage', 'ocean', 2],
  ['book-of-vikings', 'nordic', 0],
  ['book-of-ice', 'nordic', 1],
  ['book-of-wolves', 'nordic', 2],
  ['book-of-cosmos', 'space', 0],
  ['book-of-mars', 'space', 1],
  ['book-of-mirrors', 'space', 2],
  ['book-of-vegas', 'neon', 0],
  ['book-of-west', 'western', 0],
  ['book-of-station', 'western', 1],
  ['book-of-copper', 'western', 2],
  ['book-of-circus', 'circus', 0],
  ['book-of-olympus', 'ember', 0],
  ['book-of-dragon', 'ember', 1],
]

/**
 * Identità tematiche: scala, BPM, timbri, motif di 8 gradi, signature special.
 */
const THEMES = {
  egypt: {
    bpm: 80,
    // D minor pentatonic (ney / liuto)
    scale: [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25],
    bass: [73.42, 87.31, 98, 110],
    pad: 'saw',
    lead: 'sine',
    drum: 'ritual',
    motif: [0, 2, 4, 2, 3, 4, 5, 4],
    motifB: [4, 5, 7, 5, 4, 2, 0, 2],
    special: 'gong',
  },
  jungle: {
    bpm: 110,
    scale: [220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25],
    bass: [110, 123.47, 130.81, 146.83],
    pad: 'tri',
    lead: 'tri',
    drum: 'tribal',
    motif: [0, 0, 2, 4, 5, 4, 2, 3],
    motifB: [5, 7, 5, 4, 2, 4, 5, 3],
    special: 'jaguar',
  },
  ocean: {
    bpm: 70,
    scale: [130.81, 146.83, 164.81, 185, 196, 220, 246.94, 277.18, 329.63, 369.99],
    bass: [65.41, 73.42, 82.41, 92.5],
    pad: 'sine',
    lead: 'sine',
    drum: 'soft',
    motif: [0, 2, 3, 4, 6, 4, 3, 2],
    motifB: [4, 6, 7, 6, 4, 3, 2, 0],
    special: 'siren',
  },
  nordic: {
    bpm: 90,
    scale: [164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392],
    bass: [41.2, 55, 82.41, 98],
    pad: 'saw',
    lead: 'saw',
    drum: 'war',
    motif: [0, 1, 0, 2, 3, 2, 1, 0],
    motifB: [5, 4, 3, 1, 0, 1, 3, 4],
    special: 'horn',
  },
  space: {
    bpm: 120,
    scale: [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 392],
    bass: [36.71, 48.99, 73.42, 98],
    pad: 'sine',
    lead: 'square',
    drum: 'electro',
    motif: [0, 3, 5, 7, 5, 3, 4, 5],
    motifB: [7, 5, 3, 0, 3, 5, 7, 5],
    special: 'laser',
  },
  western: {
    bpm: 100,
    scale: [196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440, 493.88],
    bass: [98, 110, 123.47, 146.83],
    pad: 'tri',
    lead: 'tri',
    drum: 'frontier',
    motif: [0, 2, 4, 5, 4, 2, 0, 2],
    motifB: [4, 5, 7, 5, 4, 2, 0, 2],
    special: 'whip',
  },
  circus: {
    bpm: 128,
    scale: [160, 180, 202, 240, 270, 320, 360, 404, 480, 540],
    bass: [80, 90, 101, 120],
    pad: 'square',
    lead: 'square',
    drum: 'electro',
    motif: [0, 2, 4, 5, 4, 2, 3, 4],
    motifB: [5, 4, 2, 4, 5, 7, 5, 3],
    special: 'fanfare',
  },
  ember: {
    bpm: 95,
    scale: [155.56, 174.61, 196, 233.08, 261.63, 311.13, 349.23, 392, 466.16, 523.25],
    bass: [77.78, 87.31, 98, 116.54],
    pad: 'saw',
    lead: 'tri',
    drum: 'war',
    motif: [0, 2, 3, 5, 4, 3, 2, 0],
    motifB: [5, 7, 5, 4, 2, 4, 5, 3],
    special: 'thunder',
  },
  mystic: {
    bpm: 85,
    scale: [174.61, 196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33],
    bass: [87.31, 98, 110, 130.81],
    pad: 'sine',
    lead: 'sine',
    drum: 'soft',
    motif: [0, 2, 4, 5, 7, 5, 4, 2],
    motifB: [5, 4, 2, 4, 5, 7, 5, 3],
    special: 'chime',
  },
  neon: {
    bpm: 125,
    scale: [110, 123.47, 146.83, 164.81, 196, 220, 246.94, 293.66, 329.63, 392],
    bass: [55, 61.74, 73.42, 82.41],
    pad: 'square',
    lead: 'square',
    drum: 'electro',
    motif: [0, 3, 5, 7, 5, 3, 4, 5],
    motifB: [7, 5, 3, 0, 3, 5, 7, 5],
    special: 'laser',
  },
  default: {
    bpm: 96,
    scale: [130.81, 146.83, 164.81, 196, 220, 246.94, 293.66, 329.63, 392, 440],
    bass: [65.41, 73.42, 82.41, 98],
    pad: 'sine',
    lead: 'tri',
    drum: 'soft',
    motif: [0, 2, 4, 5, 4, 2, 0, 2],
    motifB: [4, 5, 7, 5, 4, 2, 3, 4],
    special: 'chime',
  },
}

function wave(kind, phase) {
  if (kind === 'saw') return ((phase % (Math.PI * 2)) / Math.PI) - 1
  if (kind === 'square') return Math.sin(phase) >= 0 ? 0.65 : -0.65
  if (kind === 'tri') {
    const t = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    return t < Math.PI ? -1 + (2 * t) / Math.PI : 3 - (2 * t) / Math.PI
  }
  return Math.sin(phase)
}

function writeWav(filePath, samples) {
  const n = samples.length
  const buf = Buffer.alloc(44 + n * 2)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + n * 2, 4)
  buf.write('WAVE', 8)
  buf.write('fmt ', 12)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20)
  buf.writeUInt16LE(1, 22)
  buf.writeUInt32LE(SR, 24)
  buf.writeUInt32LE(SR * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    buf.writeInt16LE((s * 32767) | 0, 44 + i * 2)
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, buf)
}

function finish(buf) {
  // lowpass 1-pole
  let prev = 0
  const a = 0.22
  for (let i = 0; i < buf.length; i += 1) {
    prev += a * (buf[i] - prev)
    buf[i] = prev
  }
  let peak = 0.001
  for (let i = 0; i < buf.length; i += 1) peak = Math.max(peak, Math.abs(buf[i]))
  const g = 0.7 / peak
  for (let i = 0; i < buf.length; i += 1) buf[i] *= g
  const fade = Math.floor(SR * 0.12)
  for (let i = 0; i < fade; i += 1) {
    const e = i / fade
    buf[i] *= e
    buf[buf.length - 1 - i] *= e
  }
  return buf
}

function addTone(buf, t0, dur, freq, amp, kind = 'sine') {
  const n0 = Math.floor(t0 * SR)
  const n = Math.floor(dur * SR)
  for (let i = 0; i < n; i += 1) {
    const idx = n0 + i
    if (idx < 0 || idx >= buf.length) continue
    const t = i / SR
    const atk = Math.min(1, t * 35)
    const rel = Math.min(1, ((n - i) / SR) * 14)
    buf[idx] += wave(kind, 2 * Math.PI * freq * (t0 + t)) * amp * atk * rel
  }
}

function addPad(buf, t0, dur, freqs, amp, kind) {
  for (const f of freqs) addTone(buf, t0, dur, f, amp / freqs.length, kind)
}

function drum(buf, t0, kind, amp) {
  if (kind === 'ritual') {
    addTone(buf, t0, 0.09, 70, amp * 0.45, 'sine')
    addTone(buf, t0, 0.05, 140, amp * 0.18, 'tri')
    return
  }
  if (kind === 'tribal') {
    addTone(buf, t0, 0.07, 65, amp * 0.4, 'sine')
    addTone(buf, t0 + 0.16, 0.04, 210, amp * 0.16, 'tri')
    return
  }
  if (kind === 'war') {
    addTone(buf, t0, 0.11, 50, amp * 0.5, 'sine')
    addTone(buf, t0, 0.06, 100, amp * 0.2, 'saw')
    return
  }
  if (kind === 'electro') {
    addTone(buf, t0, 0.04, 55, amp * 0.42, 'sine')
    addTone(buf, t0, 0.02, 880, amp * 0.07, 'square')
    return
  }
  if (kind === 'frontier') {
    addTone(buf, t0, 0.05, 78, amp * 0.35, 'sine')
    addTone(buf, t0 + 0.22, 0.03, 190, amp * 0.12, 'tri')
    return
  }
  addTone(buf, t0, 0.05, 90, amp * 0.3, 'sine')
}

function rotate(arr, seed) {
  const k = seed % arr.length
  return arr.slice(k).concat(arr.slice(0, k))
}

function shiftMotif(motif, seed) {
  return motif.map((d) => (d + seed) % 8)
}

/** Forma: Intro(2) A(6) Avar(6) B(6) Bridge(4) A2(6) Coda(4) = 34 barre */
function buildSoundtrack(themeName, seed) {
  const th = THEMES[themeName] || THEMES.default
  const beat = 60 / th.bpm
  const barSec = beat * 4
  const bars = 34
  const duration = bars * barSec
  const buf = new Float32Array(Math.floor(duration * SR))
  const motifA = shiftMotif(th.motif, seed)
  const motifB = shiftMotif(th.motifB, seed + 2)
  const bass = rotate(th.bass, seed)

  const sectionOf = (bar) => {
    if (bar < 2) return 'intro'
    if (bar < 8) return 'A'
    if (bar < 14) return 'Avar'
    if (bar < 20) return 'B'
    if (bar < 24) return 'bridge'
    if (bar < 30) return 'A2'
    return 'coda'
  }

  for (let bar = 0; bar < bars; bar += 1) {
    const sec = sectionOf(bar)
    const tBar = bar * barSec
    const rootIdx = (bar + seed) % 4
    const chordDeg = [
      [0, 2, 4],
      [1, 3, 5],
      [0, 3, 5],
      [2, 4, 7],
    ][rootIdx]
    const chordFreqs = chordDeg.map((d) => th.scale[d % th.scale.length])
    const bassF = bass[rootIdx % bass.length]

    const padAmp =
      sec === 'intro' ? 0.1 : sec === 'bridge' ? 0.12 : sec === 'B' ? 0.2 : sec === 'coda' ? 0.14 : 0.17
    addPad(buf, tBar, barSec * 0.98, chordFreqs, padAmp, th.pad)
    addTone(buf, tBar, barSec * 0.95, bassF, 0.18, 'tri')
    if (sec === 'B' || sec === 'A2') addTone(buf, tBar, barSec * 0.9, bassF * 2, 0.05, 'sine')

    // drums
    for (let b = 0; b < 4; b += 1) {
      const t = tBar + b * beat
      if (sec === 'intro' && b !== 0) continue
      if (b === 0 || b === 2) drum(buf, t, th.drum, sec === 'B' ? 0.42 : 0.3)
      else if (th.drum === 'tribal' || th.drum === 'electro') drum(buf, t, th.drum, 0.16)
    }

    // melody motif
    const motif = sec === 'B' || sec === 'bridge' ? motifB : motifA
    const notesPerBar = sec === 'bridge' ? 8 : 4
    const noteLen = barSec / notesPerBar
    const leadAmp =
      sec === 'intro' ? 0.06 : sec === 'coda' ? 0.1 : sec === 'B' ? 0.16 : 0.12
    for (let n = 0; n < notesPerBar; n += 1) {
      const mi = (bar * notesPerBar + n) % motif.length
      const deg = motif[mi]
      const freq = th.scale[(deg + (sec === 'Avar' ? 2 : 0)) % th.scale.length]
      const t = tBar + n * noteLen
      addTone(buf, t, noteLen * 0.88, freq, leadAmp, th.lead)
      if (sec === 'B') addTone(buf, t, noteLen * 0.7, freq * 2, leadAmp * 0.28, 'sine')
      if (sec === 'A2' && n % 2 === 0) {
        addTone(buf, t, noteLen * 0.6, th.scale[(deg + 4) % th.scale.length], leadAmp * 0.35, 'tri')
      }
    }

    // counter-melody on Avar / bridge
    if (sec === 'Avar' || sec === 'bridge') {
      for (let n = 0; n < 4; n += 1) {
        const deg = motifB[(n + seed) % motifB.length]
        const freq = th.scale[(deg + 3) % th.scale.length]
        addTone(buf, tBar + n * beat + beat * 0.5, beat * 0.4, freq, 0.07, 'sine')
      }
    }
  }

  return finish(buf)
}

function buildSpecial(themeName, seed) {
  const th = THEMES[themeName] || THEMES.default
  const kind = th.special
  const buf = new Float32Array(Math.floor(2.2 * SR))
  const root = th.scale[seed % th.scale.length]
  if (kind === 'gong') {
    addTone(buf, 0, 1.8, root * 0.5, 0.35, 'sine')
    addTone(buf, 0.05, 1.5, root, 0.28, 'tri')
    addTone(buf, 0.1, 1.2, root * 1.5, 0.15, 'sine')
    addTone(buf, 0.35, 0.5, root * 0.25, 0.4, 'saw') // ruggito sintetico grave
  } else if (kind === 'jaguar') {
    addTone(buf, 0, 0.35, 90, 0.4, 'saw')
    addTone(buf, 0.15, 0.45, 70, 0.35, 'saw')
    addTone(buf, 0.5, 1.2, root, 0.22, 'tri')
    addTone(buf, 0.7, 0.9, root * 1.25, 0.15, 'sine')
  } else if (kind === 'siren') {
    for (let i = 0; i < 6; i += 1) {
      addTone(buf, i * 0.22, 0.55, root * (1 + i * 0.08), 0.18, 'sine')
    }
    addTone(buf, 0.4, 1.4, root * 2, 0.12, 'sine')
  } else if (kind === 'horn') {
    addTone(buf, 0, 0.9, root * 0.5, 0.4, 'saw')
    addTone(buf, 0.15, 0.8, root, 0.28, 'saw')
    addTone(buf, 0.9, 0.6, 55, 0.45, 'sine')
  } else if (kind === 'whip') {
    addTone(buf, 0, 0.08, 1200, 0.25, 'square')
    addTone(buf, 0.05, 0.12, 400, 0.3, 'saw')
    addTone(buf, 0.25, 1.2, root, 0.2, 'tri')
    addTone(buf, 0.4, 1.0, root * 1.5, 0.12, 'sine')
  } else if (kind === 'laser') {
    for (let i = 0; i < 10; i += 1) {
      addTone(buf, i * 0.08, 0.12, 200 + i * 80, 0.15, 'square')
    }
    addTone(buf, 0.9, 1.0, root, 0.22, 'sine')
  } else if (kind === 'thunder') {
    addTone(buf, 0, 0.8, 45, 0.5, 'saw')
    addTone(buf, 0.2, 1.2, 60, 0.35, 'sine')
    addTone(buf, 0.5, 1.0, root, 0.18, 'tri')
  } else if (kind === 'fanfare') {
    ;[0, 2, 4, 7].forEach((d, i) => {
      addTone(buf, i * 0.14, 0.5, th.scale[d], 0.25, 'square')
    })
  } else {
    // chime
    ;[0, 2, 4, 5].forEach((d, i) => {
      addTone(buf, i * 0.12, 0.7, th.scale[d] * 2, 0.2, 'sine')
    })
  }
  return finish(buf)
}

function shortFx(themeName, seed, type) {
  const th = THEMES[themeName] || THEMES.default
  const root = th.scale[seed % th.scale.length]
  const bright = th.scale[Math.min(6, th.scale.length - 1)]
  if (type === 'spin') {
    const buf = new Float32Array(Math.floor(1.3 * SR))
    for (let i = 0; i < 10; i += 1) {
      addTone(buf, i * 0.12, 0.1, root * 2 + (i % 4) * 15, 0.1, th.lead)
    }
    return finish(buf)
  }
  if (type === 'reel-stop') {
    const buf = new Float32Array(Math.floor(0.12 * SR))
    addTone(buf, 0, 0.1, bright, 0.35, 'tri')
    return finish(buf)
  }
  if (type === 'click') {
    const buf = new Float32Array(Math.floor(0.05 * SR))
    addTone(buf, 0, 0.045, bright * 1.1, 0.28, 'tri')
    return finish(buf)
  }
  if (type === 'win-small') {
    const buf = new Float32Array(Math.floor(0.45 * SR))
    addTone(buf, 0, 0.35, bright, 0.28, 'sine')
    addTone(buf, 0.06, 0.3, bright * 1.25, 0.16, 'tri')
    return finish(buf)
  }
  if (type === 'win-big') {
    const buf = new Float32Array(Math.floor(1.3 * SR))
    th.motif.forEach((d, i) => {
      addTone(buf, i * 0.12, 0.4, th.scale[d % th.scale.length], 0.22, th.lead)
    })
    return finish(buf)
  }
  if (type === 'win-mega') {
    const buf = new Float32Array(Math.floor(2.1 * SR))
    th.scale.slice(0, 8).forEach((f, i) => {
      addTone(buf, i * 0.14, 0.5, f, 0.18, 'sine')
      addTone(buf, i * 0.14, 0.4, f * 2, 0.08, 'tri')
    })
    return finish(buf)
  }
  // game-over
  const buf = new Float32Array(Math.floor(0.7 * SR))
  addTone(buf, 0, 0.45, root * 0.75, 0.25, 'tri')
  addTone(buf, 0.12, 0.5, root * 0.5, 0.2, 'sine')
  return finish(buf)
}

function writeSet(dir, theme, seed) {
  const files = {
    bgm: buildSoundtrack(theme, seed),
    special: buildSpecial(theme, seed),
    spin: shortFx(theme, seed, 'spin'),
    'reel-stop': shortFx(theme, seed, 'reel-stop'),
    'win-small': shortFx(theme, seed, 'win-small'),
    'win-big': shortFx(theme, seed, 'win-big'),
    'win-mega': shortFx(theme, seed, 'win-mega'),
    click: shortFx(theme, seed, 'click'),
    'game-over': shortFx(theme, seed, 'game-over'),
  }
  for (const [name, samples] of Object.entries(files)) {
    writeWav(path.join(dir, `${name}.wav`), samples)
  }
}

fs.mkdirSync(outRoot, { recursive: true })
writeSet(path.join(outRoot, '_shared'), 'default', 0)

for (const [id, theme, seed] of SLOTS) {
  writeSet(path.join(outRoot, id), theme, seed)
  const dur = (THEMES[theme].bpm ? (34 * 4 * 60) / THEMES[theme].bpm : 0).toFixed(1)
  console.log('slot', id, theme, `seed=${seed}`, `bgm≈${dur}s`)
}

console.log('Done →', outRoot)
