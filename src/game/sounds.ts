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
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = Math.min(4200, freq * 4)
  osc.type = type
  osc.frequency.value = freq
  const t0 = audio.currentTime + when
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), t0 + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(filter)
  filter.connect(gain)
  gain.connect(audio.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.03)
}

/** Click distintivo sul pulsante GIRA — senza rumore bianco */
export function playSpinClick(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  tone(audio, 520, 0.035, 'triangle', 0.04)
  tone(audio, 780, 0.04, 'sine', 0.025, 0.02)
}

/**
 * Loop rotazione rulli: tick tonali soft (NO white noise / airrape).
 * Preferire Howler spin.wav quando disponibile; questo è solo fallback.
 */
export function playReelStart(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  stopReelLoop()

  const master = audio.createGain()
  master.gain.value = 0.028
  master.connect(audio.destination)

  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1400
  filter.Q.value = 0.7
  filter.connect(master)

  let alive = true
  let timer: number | null = null

  const tick = () => {
    if (!alive) return
    const osc = audio.createOscillator()
    const g = audio.createGain()
    osc.type = 'triangle'
    osc.frequency.value = 180 + Math.random() * 40
    const t0 = audio.currentTime
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(0.9, t0 + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07)
    osc.connect(g)
    g.connect(filter)
    osc.start(t0)
    osc.stop(t0 + 0.09)
    timer = window.setTimeout(tick, 95)
  }
  tick()

  reelLoop = {
    stop: () => {
      alive = false
      if (timer != null) window.clearTimeout(timer)
      timer = null
      try {
        master.gain.setValueAtTime(0, audio.currentTime)
        filter.disconnect()
        master.disconnect()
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
  tone(audio, base, 0.08, 'triangle', 0.055)
  tone(audio, base * 1.6, 0.055, 'sine', 0.022, 0.015)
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

/** Monete che cadono — toni puri, senza noise burst */
export function playCoinDrop(enabled: boolean, durationMs = 700) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const clinks = Math.max(5, Math.round(durationMs / 85))
  for (let i = 0; i < clinks; i += 1) {
    const when = (i / clinks) * (durationMs / 1000)
    const freq = 1400 + ((i * 173) % 900) + (i % 3) * 120
    tone(audio, freq, 0.05, 'sine', 0.025, when)
    tone(audio, freq * 1.35, 0.04, 'triangle', 0.015, when + 0.01)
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
