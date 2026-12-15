/**
 * Unici suoni attivi sulle slot:
 * - loop rulli mentre girano
 * - monete su giro vincente
 * Tutto il resto resta no-op.
 */

let audioCtx: AudioContext | null = null
let reelStop: (() => void) | null = null
let coinTimer = 0

function ctx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

function noiseBuffer(ac: AudioContext, seconds = 1): AudioBuffer {
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds))
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  return buffer
}

/** Avvia (o riparte) il rumore dei rulli in loop. */
export function playReelStart(enabled: boolean) {
  if (!enabled) return
  stopReelLoop()
  const ac = ctx()
  if (!ac) return

  const source = ac.createBufferSource()
  source.buffer = noiseBuffer(ac, 0.35)
  source.loop = true

  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 420
  band.Q.value = 0.7

  const low = ac.createBiquadFilter()
  low.type = 'lowpass'
  low.frequency.value = 900

  const rumble = ac.createOscillator()
  rumble.type = 'sawtooth'
  rumble.frequency.value = 48

  const rumbleGain = ac.createGain()
  rumbleGain.gain.value = 0.035

  const master = ac.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(0.16, ac.currentTime + 0.08)

  const wobble = ac.createOscillator()
  wobble.type = 'sine'
  wobble.frequency.value = 7.5
  const wobbleGain = ac.createGain()
  wobbleGain.gain.value = 55
  wobble.connect(wobbleGain)
  wobbleGain.connect(band.frequency)

  source.connect(band)
  band.connect(low)
  low.connect(master)
  rumble.connect(rumbleGain)
  rumbleGain.connect(master)
  master.connect(ac.destination)

  source.start()
  rumble.start()
  wobble.start()

  reelStop = () => {
    try {
      const now = ac.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(master.gain.value, now)
      master.gain.linearRampToValueAtTime(0, now + 0.06)
      window.setTimeout(() => {
        try {
          source.stop()
          rumble.stop()
          wobble.stop()
        } catch {
          // already stopped
        }
        source.disconnect()
        rumble.disconnect()
        wobble.disconnect()
        master.disconnect()
      }, 80)
    } catch {
      // ignore
    }
  }
}

export function stopReelLoop() {
  if (!reelStop) return
  const stop = reelStop
  reelStop = null
  stop()
}

/** Tintinnio monete breve su vincita. */
export function playCoinDrop(enabled: boolean, ms = 700) {
  if (!enabled) return
  const ac = ctx()
  if (!ac) return
  window.clearTimeout(coinTimer)

  const count = Math.max(4, Math.min(10, Math.round(ms / 90)))
  const now = ac.currentTime

  for (let i = 0; i < count; i += 1) {
    const t = now + i * 0.07
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    const filter = ac.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = 1800

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1800 + (i % 4) * 220 + Math.random() * 80, t)
    osc.frequency.exponentialRampToValueAtTime(900 + Math.random() * 200, t + 0.12)

    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ac.destination)
    osc.start(t)
    osc.stop(t + 0.16)
  }

  coinTimer = window.setTimeout(() => {
    coinTimer = 0
  }, ms + 200)
}

export function playSpinClick(_enabled: boolean) {}

export function playReelStop(_enabled: boolean, _reelIndex = 0) {}

export function playWinChime(enabled: boolean, _tier = 1) {
  playCoinDrop(enabled, 650)
}

export function playBigWinFanfare(_enabled: boolean) {}

export function playFanfare(_enabled: boolean) {}

export function vibrateWin(_tier: 'small' | 'medium' | 'mega' = 'small') {}
