/** Suoni sintetici (Web Audio) — usati da casino reale e Demo Hall */

let ctx: AudioContext | null = null
let reelLoop: { stop: () => void } | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(
  audio: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType,
  gainValue: number,
  when = 0,
) {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t0 = audio.currentTime + when
  gain.gain.setValueAtTime(gainValue, t0)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
}

function noiseBurst(
  audio: AudioContext,
  duration: number,
  gainValue: number,
  when = 0,
  filterFreq = 2500,
) {
  const length = Math.max(1, Math.floor(audio.sampleRate * duration))
  const buffer = audio.createBuffer(1, length, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length)
  }
  const source = audio.createBufferSource()
  source.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = filterFreq
  filter.Q.value = 1.2
  const gain = audio.createGain()
  const t0 = audio.currentTime + when
  gain.gain.setValueAtTime(gainValue, t0)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(audio.destination)
  source.start(t0)
}

/** Click distintivo sul pulsante GIRA */
export function playSpinClick(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  tone(audio, 520, 0.035, 'square', 0.045)
  tone(audio, 780, 0.04, 'triangle', 0.03, 0.02)
  noiseBurst(audio, 0.03, 0.04, 0, 1800)
}

/** Avvio spin: click + loop continuo di rotazione */
export function playReelStart(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  stopReelLoop()

  const bufferSize = 2 * audio.sampleRate
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.18
  }
  const noise = audio.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 820
  filter.Q.value = 0.9
  const gain = audio.createGain()
  gain.gain.value = 0.055
  const lfo = audio.createOscillator()
  const lfoGain = audio.createGain()
  lfo.frequency.value = 16
  lfoGain.gain.value = 140
  lfo.connect(lfoGain)
  lfoGain.connect(filter.frequency)
  noise.connect(filter)
  filter.connect(gain)
  gain.connect(audio.destination)
  noise.start()
  lfo.start()

  reelLoop = {
    stop: () => {
      try {
        noise.stop()
        lfo.stop()
      } catch {
        // ignore
      }
    },
  }
}

/** Stop singolo rullo */
export function playReelStop(enabled: boolean, reelIndex: number) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const base = 160 + reelIndex * 40
  tone(audio, base, 0.08, 'triangle', 0.06)
  tone(audio, base * 1.6, 0.055, 'square', 0.025, 0.015)
  noiseBurst(audio, 0.04, 0.035, 0, 900 + reelIndex * 80)
}

export function stopReelLoop() {
  if (reelLoop) {
    reelLoop.stop()
    reelLoop = null
  }
}

export function playWinChime(enabled: boolean, tier: number) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const notes = [523, 659, 784, 1046]
  const count = Math.min(notes.length, 1 + Math.floor(tier / 2))
  for (let i = 0; i < count; i += 1) {
    tone(audio, notes[i], 0.18 + tier * 0.02, 'sine', 0.04 + tier * 0.008, i * 0.08)
  }
}

/** Monete che cadono — sincronizzate col count-up VINCITA */
export function playCoinDrop(enabled: boolean, durationMs = 700) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const clinks = Math.max(5, Math.round(durationMs / 85))
  for (let i = 0; i < clinks; i += 1) {
    const when = (i / clinks) * (durationMs / 1000)
    const freq = 1400 + ((i * 173) % 900) + (i % 3) * 120
    tone(audio, freq, 0.05, 'square', 0.028, when)
    tone(audio, freq * 1.35, 0.04, 'triangle', 0.018, when + 0.01)
    noiseBurst(audio, 0.035, 0.03, when, 3200)
  }
}

/** Fanfara / applausi BIG WIN */
export function playBigWinFanfare(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const fanfare = [392, 523, 659, 784, 988]
  fanfare.forEach((freq, i) => {
    tone(audio, freq, 0.2, 'triangle', 0.05, i * 0.08)
    tone(audio, freq * 2, 0.14, 'sine', 0.02, i * 0.08 + 0.03)
  })
  // Applausi sintetici (raffiche di rumore)
  for (let i = 0; i < 10; i += 1) {
    noiseBurst(audio, 0.12, 0.028 + (i % 3) * 0.006, 0.35 + i * 0.07, 1800 + (i % 4) * 400)
  }
}

/** Fanfara MEGA WIN — più lunga e drammatica */
export function playFanfare(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const seq = [262, 330, 392, 523, 659, 784, 1046]
  seq.forEach((freq, i) => {
    tone(audio, freq, 0.22, 'triangle', 0.05, i * 0.09)
    tone(audio, freq * 2, 0.16, 'sine', 0.02, i * 0.09 + 0.04)
  })
  tone(audio, 1318, 0.55, 'sine', 0.045, 0.7)
  for (let i = 0; i < 14; i += 1) {
    noiseBurst(audio, 0.14, 0.032, 0.55 + i * 0.08, 1600 + (i % 5) * 350)
  }
}

/** Vibrazione mobile su vincita (se supportata) */
export function vibrateWin(kind: 'small' | 'medium' | 'mega') {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    if (kind === 'small') navigator.vibrate(45)
    else if (kind === 'medium') navigator.vibrate([55, 35, 90])
    else navigator.vibrate([70, 40, 70, 40, 110, 50, 180])
  } catch {
    // ignore unsupported / blocked
  }
}
