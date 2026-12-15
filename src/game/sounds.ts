/**
 * Unici suoni attivi sulle slot:
 * - loop rulli (rumore filtrato + LFO, mai bianco puro)
 * - impulso decay al reel-stop
 * - monete su giro vincente
 */

let audioCtx: AudioContext | null = null
let reelStop: (() => void) | null = null
let coinTimer = 0
let sharedPink: AudioBuffer | null = null

function ctx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

/** Rumore rosa (non bianco) — Voss-McCartney semplificato. */
function pinkNoiseBuffer(ac: AudioContext, seconds = 1.2): AudioBuffer {
  if (sharedPink && sharedPink.sampleRate === ac.sampleRate) return sharedPink
  const length = Math.max(1, Math.floor(ac.sampleRate * seconds))
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
    b6 = white * 0.115926
    data[i] = pink * 0.11
  }
  sharedPink = buffer
  return buffer
}

type NoiseLayer = {
  source: AudioBufferSourceNode
  band: BiquadFilterNode
  gain: GainNode
}

function makeFilteredNoiseLayer(
  ac: AudioContext,
  dest: AudioNode,
  opts: {
    freq: number
    q: number
    gain: number
    rate: number
    lfoRate: number
    lfoDepth: number
    gainLfoRate?: number
    gainLfoDepth?: number
  },
): NoiseLayer & { lfos: OscillatorNode[] } {
  const source = ac.createBufferSource()
  source.buffer = pinkNoiseBuffer(ac)
  source.loop = true
  source.playbackRate.value = opts.rate

  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = opts.freq
  band.Q.value = opts.q

  // Mai rumore grezzo: lowpass di sicurezza dopo il bandpass
  const safe = ac.createBiquadFilter()
  safe.type = 'lowpass'
  safe.frequency.value = Math.min(4200, opts.freq * 3.2)
  safe.Q.value = 0.5

  const gain = ac.createGain()
  gain.gain.value = opts.gain

  const lfos: OscillatorNode[] = []

  const freqLfo = ac.createOscillator()
  freqLfo.type = 'sine'
  freqLfo.frequency.value = opts.lfoRate
  const freqDepth = ac.createGain()
  freqDepth.gain.value = opts.lfoDepth
  freqLfo.connect(freqDepth)
  freqDepth.connect(band.frequency)
  freqLfo.start()
  lfos.push(freqLfo)

  if (opts.gainLfoRate && opts.gainLfoDepth) {
    const gLfo = ac.createOscillator()
    gLfo.type = 'sine'
    gLfo.frequency.value = opts.gainLfoRate
    const gDepth = ac.createGain()
    gDepth.gain.value = opts.gainLfoDepth
    gLfo.connect(gDepth)
    gDepth.connect(gain.gain)
    gLfo.start()
    lfos.push(gLfo)
  }

  source.connect(band)
  band.connect(safe)
  safe.connect(gain)
  gain.connect(dest)
  source.start()

  return { source, band, gain, lfos }
}

/** Loop rulli: solo rumore filtrato + LFO, pitch/volume casuali per spin. */
export function playReelStart(enabled: boolean) {
  if (!enabled) return
  stopReelLoop()
  const ac = ctx()
  if (!ac) return

  const pitch = rand(0.9, 1.12)
  const vol = rand(0.15, 0.24)
  const tickPace = rand(9.5, 13.5)

  const master = ac.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.06)
  master.connect(ac.destination)

  // Tre bande di rumore rosa filtrato (corpo / whir / frizione), modulate da LFO
  const body = makeFilteredNoiseLayer(ac, master, {
    freq: 190 * pitch,
    q: 1.05,
    gain: 0.48,
    rate: 0.88 * pitch,
    lfoRate: rand(4.5, 6.8),
    lfoDepth: 34 * pitch,
    gainLfoRate: rand(2.2, 3.4),
    gainLfoDepth: 0.07,
  })
  const whir = makeFilteredNoiseLayer(ac, master, {
    freq: 720 * pitch,
    q: 1.35,
    gain: 0.38,
    rate: 1.02 * pitch,
    lfoRate: rand(5.8, 8.2),
    lfoDepth: 110 * pitch,
    gainLfoRate: rand(3.5, 5.2),
    gainLfoDepth: 0.06,
  })
  const grit = makeFilteredNoiseLayer(ac, master, {
    freq: 1650 * pitch,
    q: 0.9,
    gain: 0.1,
    rate: 1.15 * pitch,
    lfoRate: rand(7, 11),
    lfoDepth: 160 * pitch,
    gainLfoRate: rand(6, 9),
    gainLfoDepth: 0.035,
  })

  // Impulsi meccanici: burst di rumore filtrato in loop (non oscillatore tonale)
  const tickSrc = ac.createBufferSource()
  tickSrc.buffer = impulseGrainBuffer(ac)
  tickSrc.loop = true
  tickSrc.playbackRate.value = 1.05 * pitch

  const tickBp = ac.createBiquadFilter()
  tickBp.type = 'bandpass'
  tickBp.frequency.value = 1100 * pitch
  tickBp.Q.value = 2.4

  const tickHp = ac.createBiquadFilter()
  tickHp.type = 'highpass'
  tickHp.frequency.value = 650

  const tickGain = ac.createGain()
  tickGain.gain.value = 0.11

  const tickLfo = ac.createOscillator()
  tickLfo.type = 'sine'
  tickLfo.frequency.value = tickPace
  const tickLfoDepth = ac.createGain()
  tickLfoDepth.gain.value = 0.045
  tickLfo.connect(tickLfoDepth)
  tickLfoDepth.connect(tickGain.gain)

  const tickRateLfo = ac.createOscillator()
  tickRateLfo.type = 'triangle'
  tickRateLfo.frequency.value = rand(0.35, 0.7)
  const tickRateDepth = ac.createGain()
  tickRateDepth.gain.value = 0.08 * pitch
  tickRateLfo.connect(tickRateDepth)
  tickRateDepth.connect(tickSrc.playbackRate)

  tickSrc.connect(tickBp)
  tickBp.connect(tickHp)
  tickHp.connect(tickGain)
  tickGain.connect(master)
  tickSrc.start()
  tickLfo.start()
  tickRateLfo.start()

  // Spin-up
  const now = ac.currentTime
  whir.source.playbackRate.setValueAtTime(0.92 * pitch, now)
  whir.source.playbackRate.linearRampToValueAtTime(1.08 * pitch, now + 0.22)
  tickSrc.playbackRate.setValueAtTime(0.95 * pitch, now)
  tickSrc.playbackRate.linearRampToValueAtTime(1.2 * pitch, now + 0.28)

  const lfos = [...body.lfos, ...whir.lfos, ...grit.lfos, tickLfo, tickRateLfo]
  const sources = [body.source, whir.source, grit.source, tickSrc]

  reelStop = () => {
    try {
      const t = ac.currentTime
      try {
        whir.source.playbackRate.cancelScheduledValues(t)
        whir.source.playbackRate.setValueAtTime(whir.source.playbackRate.value, t)
        whir.source.playbackRate.linearRampToValueAtTime(0.82 * pitch, t + 0.14)
        tickSrc.playbackRate.linearRampToValueAtTime(0.7 * pitch, t + 0.14)
      } catch {
        // ignore
      }
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t)
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
      window.setTimeout(() => {
        for (const node of [...sources, ...lfos]) {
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
      }, 180)
    } catch {
      // ignore
    }
  }
}

/** Grain di impulso meccanico (rumore con envelope, non tono). */
function impulseGrainBuffer(ac: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ac.sampleRate * 0.07))
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  let pink = 0
  for (let i = 0; i < length; i += 1) {
    const t = i / ac.sampleRate
    const env = Math.exp(-t * 70)
    const white = Math.random() * 2 - 1
    pink = pink * 0.97 + white * 0.03
    data[i] = pink * env * 1.6
  }
  return buffer
}

export function stopReelLoop() {
  if (!reelStop) return
  const stop = reelStop
  reelStop = null
  stop()
}

/**
 * Stop rullo: impulso breve di rumore filtrato + decay esponenziale (niente bip).
 */
export function playReelStop(enabled: boolean, reelIndex = 0) {
  if (!enabled) return
  const ac = ctx()
  if (!ac) return

  const t = ac.currentTime
  const pitch = rand(0.92, 1.1) * (1 + reelIndex * 0.035)
  const vol = rand(0.14, 0.22)

  const src = ac.createBufferSource()
  src.buffer = pinkNoiseBuffer(ac, 0.4)
  src.playbackRate.value = rand(1.4, 2.1) * pitch

  const bp = ac.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = (780 + reelIndex * 95) * pitch
  bp.Q.value = rand(3.2, 5.5)

  const hp = ac.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 400

  const lp = ac.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 3200

  const gain = ac.createGain()
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.05, 0.09))

  src.connect(bp)
  bp.connect(hp)
  hp.connect(lp)
  lp.connect(gain)
  gain.connect(ac.destination)

  src.start(t)
  src.stop(t + 0.12)
}

/** Tintinnio monete breve su vincita. */
export function playCoinDrop(enabled: boolean, ms = 700) {
  if (!enabled) return
  const ac = ctx()
  if (!ac) return
  window.clearTimeout(coinTimer)

  const count = Math.max(4, Math.min(10, Math.round(ms / 90)))
  const now = ac.currentTime
  const baseVol = rand(0.09, 0.13)

  for (let i = 0; i < count; i += 1) {
    const t = now + i * 0.07
    const src = ac.createBufferSource()
    src.buffer = pinkNoiseBuffer(ac, 0.35)
    src.playbackRate.value = rand(2.4, 3.6)

    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2200 + (i % 4) * 280 + rand(-60, 60)
    bp.Q.value = 8

    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 1400

    const gain = ac.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(baseVol, t + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)

    src.connect(bp)
    bp.connect(hp)
    hp.connect(gain)
    gain.connect(ac.destination)
    src.start(t)
    src.stop(t + 0.11)
  }

  coinTimer = window.setTimeout(() => {
    coinTimer = 0
  }, ms + 200)
}

export function playSpinClick(_enabled: boolean) {}

export function playWinChime(enabled: boolean, _tier = 1) {
  playCoinDrop(enabled, 650)
}

export function playBigWinFanfare(_enabled: boolean) {}

export function playFanfare(_enabled: boolean) {}

export function vibrateWin(_tier: 'small' | 'medium' | 'mega' = 'small') {}
