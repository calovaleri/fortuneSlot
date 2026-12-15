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

/** Click meccanici ritmati (simboli che passano). */
function tickBuffer(ac: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ac.sampleRate * 0.085))
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    const t = i / ac.sampleRate
    const env = Math.exp(-t * 95)
    const click = Math.sin(2 * Math.PI * (2400 - t * 9000) * t) * env
    const grit = (Math.random() * 2 - 1) * env * 0.35
    data[i] = (click + grit) * 0.9
  }
  return buffer
}

function makeNoiseLayer(
  ac: AudioContext,
  master: GainNode,
  opts: { freq: number; q: number; gain: number; rate?: number },
) {
  const source = ac.createBufferSource()
  source.buffer = noiseBuffer(ac, 0.45)
  source.loop = true
  if (opts.rate) source.playbackRate.value = opts.rate

  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = opts.freq
  band.Q.value = opts.q

  const gain = ac.createGain()
  gain.gain.value = opts.gain

  source.connect(band)
  band.connect(gain)
  gain.connect(master)
  source.start()
  return { source, band }
}

/** Avvia (o riparte) il rumore dei rulli in loop — whir meccanico + tick. */
export function playReelStart(enabled: boolean) {
  if (!enabled) return
  stopReelLoop()
  const ac = ctx()
  if (!ac) return

  const master = ac.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(0.22, ac.currentTime + 0.05)
  master.connect(ac.destination)

  // Whir principale (aria + meccanica)
  const whir = makeNoiseLayer(ac, master, { freq: 780, q: 1.1, gain: 0.55, rate: 1.05 })
  // Corpo medio-basso dei rulli
  const body = makeNoiseLayer(ac, master, { freq: 210, q: 0.85, gain: 0.4, rate: 0.92 })
  // Sibilo acuto leggero
  const hiss = makeNoiseLayer(ac, master, { freq: 2400, q: 0.55, gain: 0.12, rate: 1.2 })

  // Modulazione velocità/tono (rulli non perfettamente costanti)
  const wobble = ac.createOscillator()
  wobble.type = 'sine'
  wobble.frequency.value = 6.2
  const wobbleDepth = ac.createGain()
  wobbleDepth.gain.value = 90
  wobble.connect(wobbleDepth)
  wobbleDepth.connect(whir.band.frequency)
  const wobbleBody = ac.createGain()
  wobbleBody.gain.value = 28
  wobble.connect(wobbleBody)
  wobbleBody.connect(body.band.frequency)
  wobble.start()

  // Motore / ronzio basso
  const motor = ac.createOscillator()
  motor.type = 'sawtooth'
  motor.frequency.value = 52
  const motorFilter = ac.createBiquadFilter()
  motorFilter.type = 'lowpass'
  motorFilter.frequency.value = 140
  const motorGain = ac.createGain()
  motorGain.gain.value = 0.028
  motor.connect(motorFilter)
  motorFilter.connect(motorGain)
  motorGain.connect(master)
  motor.start()

  // Secondo rullo leggermente sfasato
  const motor2 = ac.createOscillator()
  motor2.type = 'triangle'
  motor2.frequency.value = 67
  const motor2Gain = ac.createGain()
  motor2Gain.gain.value = 0.016
  motor2.connect(motor2Gain)
  motor2Gain.connect(master)
  motor2.start()

  // Tick ritmici dei simboli
  const ticks = ac.createBufferSource()
  ticks.buffer = tickBuffer(ac)
  ticks.loop = true
  ticks.playbackRate.value = 1.35
  const tickFilter = ac.createBiquadFilter()
  tickFilter.type = 'highpass'
  tickFilter.frequency.value = 900
  const tickGain = ac.createGain()
  tickGain.gain.value = 0.14
  // Pulse del volume dei tick
  const tickLfo = ac.createOscillator()
  tickLfo.type = 'sine'
  tickLfo.frequency.value = 11
  const tickLfoGain = ac.createGain()
  tickLfoGain.gain.value = 0.05
  tickLfo.connect(tickLfoGain)
  tickLfoGain.connect(tickGain.gain)
  ticks.connect(tickFilter)
  tickFilter.connect(tickGain)
  tickGain.connect(master)
  ticks.start()
  tickLfo.start()

  // Accelera leggermente i tick nei primi ms
  ticks.playbackRate.setValueAtTime(1.05, ac.currentTime)
  ticks.playbackRate.linearRampToValueAtTime(1.45, ac.currentTime + 0.25)
  whir.source.playbackRate.setValueAtTime(0.95, ac.currentTime)
  whir.source.playbackRate.linearRampToValueAtTime(1.08, ac.currentTime + 0.2)

  const nodesToStop = [
    whir.source,
    body.source,
    hiss.source,
    wobble,
    motor,
    motor2,
    ticks,
    tickLfo,
  ]

  reelStop = () => {
    try {
      const now = ac.currentTime
      // Rallenta un attimo prima di spegnere
      try {
        ticks.playbackRate.cancelScheduledValues(now)
        ticks.playbackRate.setValueAtTime(ticks.playbackRate.value, now)
        ticks.playbackRate.linearRampToValueAtTime(0.7, now + 0.12)
        whir.source.playbackRate.linearRampToValueAtTime(0.85, now + 0.12)
      } catch {
        // ignore
      }
      master.gain.cancelScheduledValues(now)
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now)
      master.gain.linearRampToValueAtTime(0.0001, now + 0.14)
      window.setTimeout(() => {
        for (const node of nodesToStop) {
          try {
            node.stop()
          } catch {
            // already stopped
          }
          try {
            node.disconnect()
          } catch {
            // ignore
          }
        }
        try {
          master.disconnect()
        } catch {
          // ignore
        }
      }, 160)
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
