/** Suoni sintetici (Web Audio) — usati da casino reale e Demo Hall */

let ctx: AudioContext | null = null
let reelLoop: { stop: () => void } | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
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
  gain.gain.value = gainValue
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(audio.currentTime + when)
  osc.stop(audio.currentTime + when + duration + 0.02)
}

export function playReelStart(enabled: boolean) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  stopReelLoop()

  const bufferSize = 2 * audio.sampleRate
  const buffer = audio.createBuffer(1, bufferSize, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * 0.15
  }
  const noise = audio.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 900
  filter.Q.value = 0.8
  const gain = audio.createGain()
  gain.gain.value = 0.045
  const lfo = audio.createOscillator()
  const lfoGain = audio.createGain()
  lfo.frequency.value = 18
  lfoGain.gain.value = 120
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

  tone(audio, 220, 0.05, 'square', 0.03)
}

export function playReelStop(enabled: boolean, reelIndex: number) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  const base = 180 + reelIndex * 35
  tone(audio, base, 0.07, 'triangle', 0.05)
  tone(audio, base * 1.5, 0.05, 'square', 0.02, 0.02)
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

/** Fanfara MEGA WIN — non blocca il gioco */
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
