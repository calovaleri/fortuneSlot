/**
 * Generatore colonne sonore placeholder multi-traccia (Web Audio / OfflineAudioContext).
 * Solo slot — sostituibile in futuro con .mp3 reali in public/audio/slots/.
 */

import { SLOT_AUDIO_PROFILE, type SlotAudioProfile } from '../game/slotAudioProfiles'

export type ThemeKey =
  | 'egizio'
  | 'giungla'
  | 'marino'
  | 'norreno'
  | 'western'
  | 'spazio'
  | 'chicken'
  | 'neon'
  | 'ember'
  | 'mystic'
  | 'default'

export type ThemeConfig = {
  key: ThemeKey
  bpm: number
  /** Frequenze Hz della scala (ottava di lavoro) */
  scale: number[]
  bass: number[]
  atmosphere: string
  /** Motivo melodico (indici scala) — originale per tema */
  motifA: number[]
  motifB: number[]
  instruments: string[]
  special: 'toro' | 'jaguar' | 'siren' | 'horn' | 'whip' | 'laser' | 'rooster' | 'chime'
}

export const themeConfigs: Record<ThemeKey, ThemeConfig> = {
  egizio: {
    key: 'egizio',
    bpm: 80,
    // D minor pentatonic
    scale: [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392],
    bass: [73.42, 87.31, 98, 110],
    atmosphere: 'Maestosa, misteriosa',
    motifA: [0, 2, 4, 2, 3, 4, 5, 4, 2, 0, 1, 2, 4, 3, 2, 0],
    motifB: [4, 5, 7, 5, 4, 2, 0, 2, 4, 5, 4, 3, 2, 1, 0, 2],
    instruments: ['ney', 'tamburo antico', 'campana dorata', 'basso'],
    special: 'toro',
  },
  giungla: {
    key: 'giungla',
    bpm: 110,
    scale: [220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440],
    bass: [110, 123.47, 130.81, 146.83],
    atmosphere: 'Avventurosa',
    motifA: [0, 0, 2, 4, 5, 4, 2, 3, 4, 5, 7, 5, 4, 2, 0, 2],
    motifB: [5, 7, 5, 4, 2, 4, 5, 3, 2, 0, 2, 4, 5, 7, 5, 4],
    instruments: ['flauto andino', 'percussioni tribali', 'maracas', 'basso'],
    special: 'jaguar',
  },
  marino: {
    key: 'marino',
    bpm: 70,
    // C lydian-ish
    scale: [130.81, 146.83, 164.81, 185, 196, 220, 246.94, 277.18],
    bass: [65.41, 73.42, 82.41, 92.5],
    atmosphere: 'Fluttuante, magica',
    motifA: [0, 2, 3, 4, 6, 4, 3, 2, 4, 6, 7, 6, 4, 2, 0, 2],
    motifB: [4, 6, 7, 6, 4, 3, 2, 0, 2, 4, 6, 4, 3, 2, 1, 0],
    instruments: ['pad etereo', 'campana subacquea', 'arpeggi', 'basso'],
    special: 'siren',
  },
  norreno: {
    key: 'norreno',
    bpm: 90,
    // E phrygian
    scale: [164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63],
    bass: [41.2, 55, 82.41, 98],
    atmosphere: 'Epica, fredda',
    motifA: [0, 1, 0, 2, 3, 2, 1, 0, 3, 4, 5, 4, 2, 1, 0, 1],
    motifB: [5, 4, 3, 1, 0, 1, 3, 4, 5, 7, 5, 4, 3, 1, 0, 2],
    instruments: ['corno vichingo', 'tamburo da guerra', 'archi gravi', 'basso'],
    special: 'horn',
  },
  western: {
    key: 'western',
    bpm: 100,
    // G mixolydian
    scale: [196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392],
    bass: [98, 110, 123.47, 146.83],
    atmosphere: 'Frontiera',
    motifA: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 3, 4],
    motifB: [4, 5, 7, 5, 4, 2, 0, 2, 4, 5, 4, 2, 0, 2, 4, 0],
    instruments: ['chitarra western', 'armonica', 'frusta', 'basso'],
    special: 'whip',
  },
  spazio: {
    key: 'spazio',
    bpm: 120,
    // D dorian
    scale: [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66],
    bass: [36.71, 48.99, 73.42, 98],
    atmosphere: 'Sci-fi',
    motifA: [0, 3, 5, 7, 5, 3, 4, 5, 7, 5, 3, 0, 2, 5, 7, 5],
    motifB: [7, 5, 3, 0, 3, 5, 7, 5, 4, 2, 3, 5, 7, 5, 3, 0],
    instruments: ['synth spaziale', 'arpeggiatore', 'basso profondo'],
    special: 'laser',
  },
  chicken: {
    key: 'chicken',
    bpm: 130,
    scale: [196, 220, 246.94, 261.63, 293.66, 329.63, 369.99, 392],
    bass: [98, 110, 123.47, 146.83],
    atmosphere: 'Allegra, tesa',
    motifA: [0, 4, 2, 5, 7, 5, 4, 2, 0, 2, 4, 7, 5, 4, 2, 0],
    motifB: [7, 5, 4, 2, 5, 7, 4, 0, 2, 4, 5, 7, 5, 2, 4, 0],
    instruments: ['banjo', 'fisarmonica', 'ritmo'],
    special: 'rooster',
  },
  neon: {
    key: 'neon',
    bpm: 125,
    scale: [110, 123.47, 146.83, 164.81, 196, 220, 246.94, 293.66],
    bass: [55, 61.74, 73.42, 82.41],
    atmosphere: 'Neon casino',
    motifA: [0, 3, 5, 7, 5, 3, 4, 5, 7, 5, 3, 0, 2, 5, 7, 5],
    motifB: [7, 5, 3, 0, 3, 5, 7, 5, 4, 2, 3, 5, 7, 5, 3, 0],
    instruments: ['synth spaziale', 'arpeggiatore', 'basso'],
    special: 'laser',
  },
  ember: {
    key: 'ember',
    bpm: 95,
    scale: [155.56, 174.61, 196, 233.08, 261.63, 311.13, 349.23, 392],
    bass: [77.78, 87.31, 98, 116.54],
    atmosphere: 'Mitica, ardente',
    motifA: [0, 2, 3, 5, 4, 3, 2, 0, 2, 4, 5, 7, 5, 4, 2, 0],
    motifB: [5, 7, 5, 4, 2, 4, 5, 3, 2, 0, 2, 4, 5, 4, 2, 0],
    instruments: ['corno vichingo', 'tamburo da guerra', 'basso'],
    special: 'horn',
  },
  mystic: {
    key: 'mystic',
    bpm: 85,
    scale: [174.61, 196, 220, 261.63, 293.66, 329.63, 392, 440],
    bass: [87.31, 98, 110, 130.81],
    atmosphere: 'Mistica',
    motifA: [0, 2, 4, 5, 7, 5, 4, 2, 3, 4, 5, 4, 2, 0, 2, 4],
    motifB: [5, 4, 2, 4, 5, 7, 5, 3, 4, 2, 0, 2, 4, 5, 4, 2],
    instruments: ['pad etereo', 'campana dorata', 'basso'],
    special: 'chime',
  },
  default: {
    key: 'default',
    bpm: 96,
    scale: [130.81, 146.83, 164.81, 196, 220, 246.94, 293.66, 329.63],
    bass: [65.41, 73.42, 82.41, 98],
    atmosphere: 'Neutra',
    motifA: [0, 2, 4, 5, 4, 2, 0, 2, 4, 5, 7, 5, 4, 2, 0, 2],
    motifB: [4, 5, 7, 5, 4, 2, 3, 4, 5, 4, 2, 0, 2, 4, 5, 4],
    instruments: ['pad etereo', 'basso'],
    special: 'chime',
  },
}

const PROFILE_TO_THEME: Record<SlotAudioProfile, ThemeKey> = {
  egypt: 'egizio',
  jungle: 'giungla',
  ocean: 'marino',
  nordic: 'norreno',
  western: 'western',
  space: 'spazio',
  country: 'chicken',
  neon: 'neon',
  ember: 'ember',
  mystic: 'mystic',
  circus: 'neon',
  crystal: 'mystic',
  plinko: 'default',
  aviator: 'spazio',
  default: 'default',
}

const SR = 22050
const cache = new Map<string, AudioBuffer>()

export function slotIdToTheme(slotId: string): ThemeKey {
  const profile = SLOT_AUDIO_PROFILE[slotId] ?? 'default'
  return PROFILE_TO_THEME[profile] ?? 'default'
}

function resolveTheme(theme: string): ThemeConfig {
  const key = (theme in themeConfigs ? theme : slotIdToTheme(theme)) as ThemeKey
  return themeConfigs[key] ?? themeConfigs.default
}

function adsr(
  gain: AudioParam,
  t0: number,
  dur: number,
  peak: number,
  a = 0.02,
  d = 0.08,
  s = 0.55,
  r = 0.2,
) {
  const safe = Math.max(0.0001, peak)
  gain.setValueAtTime(0.0001, t0)
  gain.linearRampToValueAtTime(safe, t0 + a)
  gain.linearRampToValueAtTime(safe * s, t0 + a + d)
  const releaseAt = Math.max(t0 + a + d, t0 + dur - r)
  gain.setValueAtTime(safe * s, releaseAt)
  gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
}

/** Ney — seno + soft noise breath + vibrato */
function playNey(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const lfo = ctx.createOscillator()
  const lfoG = ctx.createGain()
  const g = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  osc.type = 'sine'
  osc.frequency.value = freq
  lfo.frequency.value = 5.2
  lfoG.gain.value = freq * 0.012
  lfo.connect(lfoG)
  lfoG.connect(osc.frequency)
  filter.type = 'lowpass'
  filter.frequency.value = freq * 3.5
  filter.Q.value = 0.8
  adsr(g.gain, t0, dur, amp, 0.05, 0.12, 0.65, 0.25)
  osc.connect(filter)
  filter.connect(g)
  g.connect(dest)
  osc.start(t0)
  lfo.start(t0)
  osc.stop(t0 + dur + 0.05)
  lfo.stop(t0 + dur + 0.05)

  // breath (filtered noise, short)
  const nLen = Math.max(1, Math.floor(ctx.sampleRate * Math.min(0.08, dur * 0.2)))
  const noiseBuf = ctx.createBuffer(1, nLen, ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < nLen; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / nLen)
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const nf = ctx.createBiquadFilter()
  nf.type = 'bandpass'
  nf.frequency.value = freq * 2
  nf.Q.value = 0.6
  const ng = ctx.createGain()
  ng.gain.value = amp * 0.08
  src.connect(nf)
  nf.connect(ng)
  ng.connect(dest)
  src.start(t0)
}

/** Flauto andino — triangolare + vibrato */
function playAndeanFlute(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const lfo = ctx.createOscillator()
  const lfoG = ctx.createGain()
  const g = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.value = freq
  lfo.frequency.value = 4.5
  lfoG.gain.value = 6
  lfo.connect(lfoG)
  lfoG.connect(osc.frequency)
  adsr(g.gain, t0, dur, amp, 0.03, 0.1, 0.6, 0.2)
  osc.connect(g)
  g.connect(dest)
  osc.start(t0)
  lfo.start(t0)
  osc.stop(t0 + dur + 0.04)
  lfo.stop(t0 + dur + 0.04)
}

/** Pad etereo — due seni detunati + LPF */
function playEtherealPad(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freqs: number[],
  t0: number,
  dur: number,
  amp: number,
) {
  const master = ctx.createGain()
  master.gain.value = amp
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1200
  filter.Q.value = 0.5
  master.connect(filter)
  filter.connect(dest)
  adsr(master.gain, t0, dur, amp, 0.25, 0.3, 0.7, 0.4)
  for (const f of freqs) {
    for (const det of [1, 1.003]) {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f * det
      const g = ctx.createGain()
      g.gain.value = 1 / (freqs.length * 2)
      osc.connect(g)
      g.connect(master)
      osc.start(t0)
      osc.stop(t0 + dur + 0.05)
    }
  }
}

/** Campana dorata — FM inarmonica */
function playGoldenBell(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const car = ctx.createOscillator()
  const mod = ctx.createOscillator()
  const modG = ctx.createGain()
  const g = ctx.createGain()
  car.type = 'sine'
  mod.type = 'sine'
  car.frequency.value = freq
  mod.frequency.value = freq * 1.4
  modG.gain.value = freq * 2.2
  mod.connect(modG)
  modG.connect(car.frequency)
  adsr(g.gain, t0, dur, amp, 0.005, 0.15, 0.25, Math.min(1.2, dur * 0.8))
  car.connect(g)
  g.connect(dest)
  car.start(t0)
  mod.start(t0)
  car.stop(t0 + dur + 0.05)
  mod.stop(t0 + dur + 0.05)
}

/** Campana subacquea — FM lenta */
function playUnderwaterBell(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const car = ctx.createOscillator()
  const mod = ctx.createOscillator()
  const modG = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  const g = ctx.createGain()
  car.type = 'sine'
  mod.type = 'sine'
  car.frequency.value = freq
  mod.frequency.value = 1.8
  modG.gain.value = 18
  mod.connect(modG)
  modG.connect(car.frequency)
  filter.type = 'lowpass'
  filter.frequency.value = 900
  adsr(g.gain, t0, dur, amp, 0.1, 0.2, 0.4, 0.8)
  car.connect(filter)
  filter.connect(g)
  g.connect(dest)
  car.start(t0)
  mod.start(t0)
  car.stop(t0 + dur + 0.05)
  mod.stop(t0 + dur + 0.05)
}

/** Corno vichingo — saw + LPF */
function playWarHorn(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const g = ctx.createGain()
  osc.type = 'sawtooth'
  osc.frequency.value = freq
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(400, t0)
  filter.frequency.linearRampToValueAtTime(900, t0 + dur * 0.4)
  filter.Q.value = 4
  adsr(g.gain, t0, dur, amp, 0.08, 0.15, 0.7, 0.3)
  osc.connect(filter)
  filter.connect(g)
  g.connect(dest)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

/** Synth spaziale — saw + LFO filter */
function playSpaceSynth(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const lfo = ctx.createOscillator()
  const lfoG = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  const g = ctx.createGain()
  osc.type = 'sawtooth'
  osc.frequency.value = freq
  filter.type = 'lowpass'
  filter.frequency.value = 600
  filter.Q.value = 6
  lfo.frequency.value = 0.35
  lfoG.gain.value = 500
  lfo.connect(lfoG)
  lfoG.connect(filter.frequency)
  adsr(g.gain, t0, dur, amp, 0.04, 0.1, 0.55, 0.2)
  osc.connect(filter)
  filter.connect(g)
  g.connect(dest)
  osc.start(t0)
  lfo.start(t0)
  osc.stop(t0 + dur + 0.05)
  lfo.stop(t0 + dur + 0.05)
}

/** Banjo — saw + bandpass + attacco rapido */
function playBanjo(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const g = ctx.createGain()
  osc.type = 'sawtooth'
  osc.frequency.value = freq
  filter.type = 'bandpass'
  filter.frequency.value = freq * 2
  filter.Q.value = 4
  adsr(g.gain, t0, dur, amp, 0.005, 0.06, 0.2, 0.12)
  osc.connect(filter)
  filter.connect(g)
  g.connect(dest)
  osc.start(t0)
  osc.stop(t0 + dur + 0.04)
}

/** Chitarra western — burst noise + seno (Karplus-ish semplificato) */
function playWesternGuitar(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const period = Math.max(2, Math.floor(ctx.sampleRate / freq))
  const burstLen = period * 2
  const noiseBuf = ctx.createBuffer(1, burstLen, ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < burstLen; i += 1) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = noiseBuf
  const delay = ctx.createDelay(1)
  delay.delayTime.value = period / ctx.sampleRate
  const feedback = ctx.createGain()
  feedback.gain.value = 0.96
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 2500
  const g = ctx.createGain()
  adsr(g.gain, t0, dur, amp, 0.002, 0.05, 0.35, Math.min(0.6, dur * 0.7))
  src.connect(filter)
  filter.connect(delay)
  delay.connect(feedback)
  feedback.connect(delay)
  delay.connect(g)
  // body tone
  const body = ctx.createOscillator()
  body.type = 'triangle'
  body.frequency.value = freq
  const bg = ctx.createGain()
  adsr(bg.gain, t0, dur, amp * 0.35, 0.002, 0.08, 0.3, 0.4)
  body.connect(bg)
  bg.connect(dest)
  g.connect(dest)
  src.start(t0)
  body.start(t0)
  body.stop(t0 + dur + 0.05)
}

function playBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  const osc = ctx.createOscillator()
  const sub = ctx.createOscillator()
  const g = ctx.createGain()
  const filter = ctx.createBiquadFilter()
  osc.type = 'triangle'
  sub.type = 'sine'
  osc.frequency.value = freq
  sub.frequency.value = freq * 0.5
  filter.type = 'lowpass'
  filter.frequency.value = 280
  adsr(g.gain, t0, dur, amp, 0.01, 0.08, 0.6, 0.15)
  osc.connect(filter)
  sub.connect(filter)
  filter.connect(g)
  g.connect(dest)
  osc.start(t0)
  sub.start(t0)
  osc.stop(t0 + dur + 0.04)
  sub.stop(t0 + dur + 0.04)
}

/** Percussioni — rumore filtrato (mai white noise puro in uscita) */
function playDrum(
  ctx: BaseAudioContext,
  dest: AudioNode,
  t0: number,
  kind: 'ritual' | 'tribal' | 'war' | 'soft' | 'electro' | 'frontier',
  amp: number,
) {
  const len = Math.floor(ctx.sampleRate * (kind === 'war' ? 0.18 : 0.1))
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5)
  const src = ctx.createBufferSource()
  src.buffer = buf
  const filter = ctx.createBiquadFilter()
  filter.type = kind === 'tribal' ? 'bandpass' : 'lowpass'
  filter.frequency.value =
    kind === 'ritual' ? 180 : kind === 'war' ? 120 : kind === 'electro' ? 220 : 200
  filter.Q.value = kind === 'tribal' ? 2.5 : 0.8
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, amp), t0 + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + (kind === 'war' ? 0.2 : 0.1))
  src.connect(filter)
  filter.connect(g)
  g.connect(dest)
  src.start(t0)

  // tonal thud
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = kind === 'war' ? 55 : kind === 'electro' ? 70 : 80
  const og = ctx.createGain()
  adsr(og.gain, t0, 0.12, amp * 0.7, 0.002, 0.04, 0.2, 0.08)
  osc.connect(og)
  og.connect(dest)
  osc.start(t0)
  osc.stop(t0 + 0.15)
}

function drumKindFor(theme: ThemeKey): 'ritual' | 'tribal' | 'war' | 'soft' | 'electro' | 'frontier' {
  if (theme === 'egizio') return 'ritual'
  if (theme === 'giungla' || theme === 'chicken') return 'tribal'
  if (theme === 'norreno' || theme === 'ember') return 'war'
  if (theme === 'spazio' || theme === 'neon') return 'electro'
  if (theme === 'western') return 'frontier'
  return 'soft'
}

function playLead(
  theme: ThemeKey,
  ctx: BaseAudioContext,
  dest: AudioNode,
  freq: number,
  t0: number,
  dur: number,
  amp: number,
) {
  if (theme === 'egizio') playNey(ctx, dest, freq, t0, dur, amp)
  else if (theme === 'giungla') playAndeanFlute(ctx, dest, freq, t0, dur, amp)
  else if (theme === 'marino' || theme === 'mystic') playNey(ctx, dest, freq, t0, dur, amp * 0.9)
  else if (theme === 'norreno' || theme === 'ember') playWarHorn(ctx, dest, freq, t0, dur, amp * 0.85)
  else if (theme === 'western') playWesternGuitar(ctx, dest, freq, t0, dur, amp)
  else if (theme === 'chicken') playBanjo(ctx, dest, freq, t0, dur, amp)
  else playSpaceSynth(ctx, dest, freq, t0, dur, amp)
}

function normalizeBuffer(buffer: AudioBuffer, peakDb = -1) {
  const peakTarget = Math.pow(10, peakDb / 20)
  let peak = 0.0001
  for (let c = 0; c < buffer.numberOfChannels; c += 1) {
    const data = buffer.getChannelData(c)
    for (let i = 0; i < data.length; i += 1) peak = Math.max(peak, Math.abs(data[i]))
  }
  const g = peakTarget / peak
  for (let c = 0; c < buffer.numberOfChannels; c += 1) {
    const data = buffer.getChannelData(c)
    for (let i = 0; i < data.length; i += 1) data[i] *= g
  }
}

export type GenerateThemeMusicOptions = {
  duration?: number
  bpm?: number
  scale?: number[]
  instruments?: string[]
  seed?: number
}

/**
 * Composizione multi-traccia offline: lead + pad + basso + percussioni.
 * Forma: intro → A → Avar → B → bridge → A2 → coda (≥60s).
 */
export async function generateThemeMusic(
  theme: string,
  options: GenerateThemeMusicOptions = {},
): Promise<AudioBuffer> {
  const cfg = resolveTheme(theme)
  const bpm = options.bpm ?? cfg.bpm
  const scale = options.scale ?? cfg.scale
  const seed = options.seed ?? 0
  const beat = 60 / bpm
  const bar = beat * 4
  const bars = 32 // ~60–90s a seconda del BPM
  const duration = options.duration ?? bars * bar
  const cacheKey = `bgm:${cfg.key}:${bpm}:${duration.toFixed(1)}:${seed}`
  const hit = cache.get(cacheKey)
  if (hit) return hit

  const offline = new OfflineAudioContext(2, Math.ceil(SR * duration), SR)
  const master = offline.createGain()
  master.gain.value = 0.9
  const leadBus = offline.createGain()
  const padBus = offline.createGain()
  const bassBus = offline.createGain()
  const drumBus = offline.createGain()
  leadBus.gain.value = 0.55
  padBus.gain.value = 0.35
  bassBus.gain.value = 0.45
  drumBus.gain.value = 0.4
  leadBus.connect(master)
  padBus.connect(master)
  bassBus.connect(master)
  drumBus.connect(master)
  master.connect(offline.destination)

  const motifA = cfg.motifA.map((d) => (d + seed) % scale.length)
  const motifB = cfg.motifB.map((d) => (d + seed) % scale.length)
  const drum = drumKindFor(cfg.key)

  const sectionOf = (b: number) => {
    if (b < 2) return 'intro'
    if (b < 8) return 'A'
    if (b < 14) return 'Avar'
    if (b < 20) return 'B'
    if (b < 24) return 'bridge'
    if (b < 28) return 'A2'
    return 'coda'
  }

  for (let b = 0; b < bars; b += 1) {
    const tBar = b * bar
    if (tBar >= duration - 0.05) break
    const sec = sectionOf(b)
    const root = (b + seed) % 4
    const chordDeg = [
      [0, 2, 4],
      [1, 3, 5],
      [0, 3, 5],
      [2, 4, 6],
    ][root]
    const chordFreqs = chordDeg.map((d) => scale[d % scale.length])
    const bassF = cfg.bass[root % cfg.bass.length]
    const padAmp = sec === 'intro' ? 0.18 : sec === 'B' ? 0.32 : 0.25

    if (cfg.key === 'marino' || cfg.key === 'mystic' || cfg.key === 'egizio') {
      playEtherealPad(offline, padBus, chordFreqs, tBar, bar * 0.98, padAmp)
    } else {
      playEtherealPad(offline, padBus, chordFreqs, tBar, bar * 0.98, padAmp * 0.85)
    }

    // campane sparse
    if ((cfg.key === 'egizio' || cfg.key === 'marino') && b % 4 === 0) {
      const bell = cfg.key === 'marino' ? playUnderwaterBell : playGoldenBell
      bell(offline, padBus, scale[4] * 2, tBar + beat * 0.5, 1.4, 0.12)
    }

    playBass(offline, bassBus, bassF, tBar, bar * 0.92, sec === 'B' ? 0.5 : 0.38)

    for (let i = 0; i < 4; i += 1) {
      const t = tBar + i * beat
      if (sec === 'intro' && i !== 0) continue
      if (i === 0 || i === 2) playDrum(offline, drumBus, t, drum, 0.45)
      else if (drum === 'tribal' || drum === 'electro') playDrum(offline, drumBus, t, drum, 0.2)
    }

    const motif = sec === 'B' || sec === 'bridge' ? motifB : motifA
    const notes = sec === 'bridge' ? 8 : 4
    const noteLen = bar / notes
    const leadAmp = sec === 'intro' ? 0.12 : sec === 'B' ? 0.32 : sec === 'coda' ? 0.2 : 0.26
    for (let n = 0; n < notes; n += 1) {
      const deg = motif[(b * notes + n) % motif.length]
      const freq = scale[(deg + (sec === 'Avar' ? 2 : 0)) % scale.length]
      const t = tBar + n * noteLen
      if (t + 0.05 >= duration) break
      playLead(cfg.key, offline, leadBus, freq, t, noteLen * 0.88, leadAmp)
      if (sec === 'B' && n % 2 === 0) {
        playLead(cfg.key, offline, leadBus, freq * 2, t, noteLen * 0.5, leadAmp * 0.25)
      }
    }

    // arpeggio spazio / neon
    if ((cfg.key === 'spazio' || cfg.key === 'neon') && (sec === 'A' || sec === 'A2')) {
      for (let n = 0; n < 8; n += 1) {
        const f = scale[(n + root) % scale.length] * 2
        playSpaceSynth(offline, leadBus, f, tBar + n * (beat / 2), beat / 2.2, 0.08)
      }
    }
  }

  const rendered = await offline.startRendering()
  normalizeBuffer(rendered, -1)
  cache.set(cacheKey, rendered)
  return rendered
}

/** Signature sound tematico */
export async function generateSpecialSound(theme: string): Promise<AudioBuffer> {
  const cfg = resolveTheme(theme)
  const cacheKey = `special:${cfg.key}`
  const hit = cache.get(cacheKey)
  if (hit) return hit

  const dur = 2.4
  const offline = new OfflineAudioContext(2, Math.ceil(SR * dur), SR)
  const dest = offline.destination
  const root = cfg.scale[0]

  if (cfg.special === 'toro') {
    playWarHorn(offline, dest, root * 0.5, 0, 0.7, 0.45)
    playWarHorn(offline, dest, root * 0.35, 0.15, 0.8, 0.35)
    playGoldenBell(offline, dest, root * 2, 0.45, 1.6, 0.35)
  } else if (cfg.special === 'jaguar') {
    playWarHorn(offline, dest, 90, 0, 0.4, 0.5)
    playWarHorn(offline, dest, 70, 0.2, 0.5, 0.4)
    playAndeanFlute(offline, dest, root * 2, 0.55, 1.3, 0.28)
  } else if (cfg.special === 'siren') {
    for (let i = 0; i < 6; i += 1) {
      playNey(offline, dest, root * (1 + i * 0.07), i * 0.2, 0.7, 0.22)
    }
    playUnderwaterBell(offline, dest, root * 2, 0.5, 1.6, 0.3)
  } else if (cfg.special === 'horn') {
    playWarHorn(offline, dest, root * 0.5, 0, 1.0, 0.5)
    playWarHorn(offline, dest, root, 0.2, 0.9, 0.35)
    playDrum(offline, dest, 0.95, 'war', 0.7)
  } else if (cfg.special === 'whip') {
    playDrum(offline, dest, 0, 'frontier', 0.6)
    playWesternGuitar(offline, dest, root * 2, 0.15, 0.15, 0.35)
    playWesternGuitar(offline, dest, root, 0.35, 1.4, 0.3)
  } else if (cfg.special === 'laser') {
    for (let i = 0; i < 10; i += 1) {
      playSpaceSynth(offline, dest, 180 + i * 70, i * 0.07, 0.12, 0.2)
    }
    playSpaceSynth(offline, dest, root, 0.9, 1.2, 0.3)
  } else if (cfg.special === 'rooster') {
    playBanjo(offline, dest, root * 2, 0, 0.15, 0.35)
    playBanjo(offline, dest, root * 2.5, 0.12, 0.12, 0.3)
    playBanjo(offline, dest, root * 3, 0.22, 0.2, 0.28)
    playBanjo(offline, dest, root, 0.5, 1.2, 0.32)
  } else {
    playGoldenBell(offline, dest, root * 2, 0, 1.8, 0.35)
    playGoldenBell(offline, dest, root * 3, 0.15, 1.5, 0.22)
  }

  const rendered = await offline.startRendering()
  normalizeBuffer(rendered, -1)
  cache.set(cacheKey, rendered)
  return rendered
}

export type SfxKind = 'spin' | 'reel-stop' | 'click' | 'win-small' | 'win-big' | 'win-mega' | 'game-over'

export async function generateSlotSfx(theme: string, kind: SfxKind): Promise<AudioBuffer> {
  const cfg = resolveTheme(theme)
  const cacheKey = `sfx:${cfg.key}:${kind}`
  const hit = cache.get(cacheKey)
  if (hit) return hit

  const dur =
    kind === 'spin' ? 1.2 : kind === 'win-mega' ? 2 : kind === 'win-big' ? 1.2 : kind === 'click' ? 0.06 : 0.45
  const offline = new OfflineAudioContext(2, Math.ceil(SR * dur), SR)
  const dest = offline.destination
  const root = cfg.scale[2] ?? cfg.scale[0]
  const bright = cfg.scale[5] ?? root * 2

  if (kind === 'spin') {
    for (let i = 0; i < 8; i += 1) {
      playLead(cfg.key, offline, dest, root * 2 + (i % 3) * 12, i * 0.14, 0.12, 0.15)
    }
  } else if (kind === 'reel-stop') {
    playDrum(offline, dest, 0, drumKindFor(cfg.key), 0.35)
    playLead(cfg.key, offline, dest, bright, 0, 0.1, 0.25)
  } else if (kind === 'click') {
    playBanjo(offline, dest, bright * 1.2, 0, 0.05, 0.25)
  } else if (kind === 'win-small') {
    playLead(cfg.key, offline, dest, bright, 0, 0.3, 0.28)
    playLead(cfg.key, offline, dest, bright * 1.25, 0.08, 0.28, 0.18)
  } else if (kind === 'win-big') {
    cfg.motifA.slice(0, 6).forEach((d, i) => {
      playLead(cfg.key, offline, dest, cfg.scale[d % cfg.scale.length], i * 0.12, 0.35, 0.28)
    })
  } else if (kind === 'win-mega') {
    cfg.scale.forEach((f, i) => {
      playLead(cfg.key, offline, dest, f, i * 0.14, 0.45, 0.22)
    })
  } else {
    playBass(offline, dest, root * 0.5, 0, 0.55, 0.4)
    playBass(offline, dest, root * 0.35, 0.15, 0.5, 0.3)
  }

  const rendered = await offline.startRendering()
  normalizeBuffer(rendered, -1)
  cache.set(cacheKey, rendered)
  return rendered
}

/** Encode AudioBuffer → WAV Blob (per Howler o download) */
export function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels
  const sampleRate = buffer.sampleRate
  const samples = buffer.length
  const bytesPerSample = 2
  const blockAlign = numChannels * bytesPerSample
  const dataSize = samples * blockAlign
  const ab = new ArrayBuffer(44 + dataSize)
  const view = new DataView(ab)
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i))
  }
  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)
  const channels: Float32Array[] = []
  for (let c = 0; c < numChannels; c += 1) channels.push(buffer.getChannelData(c))
  let offset = 44
  for (let i = 0; i < samples; i += 1) {
    for (let c = 0; c < numChannels; c += 1) {
      const s = Math.max(-1, Math.min(1, channels[c][i]))
      view.setInt16(offset, (s * 32767) | 0, true)
      offset += 2
    }
  }
  return new Blob([ab], { type: 'audio/wav' })
}

export function clearAudioGeneratorCache() {
  cache.clear()
}
