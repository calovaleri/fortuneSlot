/**
 * Audio rulli professionale (Web Audio):
 * - spin loop = layer motore + nastro (rumore rosa filtrato + LFO)
 * - reel stop = impulso + thud + risonanza + pan stereo
 * Mai rumore bianco puro in uscita.
 */

const REEL_PANS = [-0.6, -0.3, 0, 0.3, 0.6] as const

let audioCtx: AudioContext | null = null
let pinkBuf: AudioBuffer | null = null
let spinCleanup: (() => void) | null = null
let spinMaster: GainNode | null = null

function rand(min: number, max: number) {
  return min + Math.random() * (max - min)
}

export function getReelAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!audioCtx) audioCtx = new AC()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

/** Rumore rosa (Voss-McCartney) — mai bianco grezzo verso destination. */
function getPinkBuffer(ac: AudioContext): AudioBuffer {
  if (pinkBuf && pinkBuf.sampleRate === ac.sampleRate) return pinkBuf
  const seconds = 1.4
  const length = Math.floor(ac.sampleRate * seconds)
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
  pinkBuf = buffer
  return buffer
}

function connectSafeChain(ac: AudioContext, from: AudioNode, to: AudioNode) {
  const lp = ac.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 3800
  lp.Q.value = 0.5
  from.connect(lp)
  lp.connect(to)
  return lp
}

type LayerHandles = {
  source: AudioBufferSourceNode
  lfos: OscillatorNode[]
}

function makeMotorLayer(
  ac: AudioContext,
  dest: AudioNode,
  pitch: number,
): LayerHandles {
  const source = ac.createBufferSource()
  source.buffer = getPinkBuffer(ac)
  source.loop = true
  source.playbackRate.value = 0.82 * pitch

  const bp = ac.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 260 * pitch
  bp.Q.value = 1.4

  const gain = ac.createGain()
  gain.gain.value = 0.42

  const lfo = ac.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.value = rand(2.1, 3.4)
  const lfoDepth = ac.createGain()
  lfoDepth.gain.value = 48 * pitch
  lfo.connect(lfoDepth)
  lfoDepth.connect(bp.frequency)

  const ampLfo = ac.createOscillator()
  ampLfo.type = 'sine'
  ampLfo.frequency.value = rand(2.4, 3.8)
  const ampDepth = ac.createGain()
  ampDepth.gain.value = 0.06
  ampLfo.connect(ampDepth)
  ampDepth.connect(gain.gain)

  source.connect(bp)
  connectSafeChain(ac, bp, gain)
  gain.connect(dest)
  source.start()
  lfo.start()
  ampLfo.start()

  return { source, lfos: [lfo, ampLfo] }
}

function makeBeltLayer(
  ac: AudioContext,
  dest: AudioNode,
  pitch: number,
): LayerHandles {
  const source = ac.createBufferSource()
  source.buffer = getPinkBuffer(ac)
  source.loop = true
  source.playbackRate.value = 1.05 * pitch

  const bp = ac.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 620 * pitch
  bp.Q.value = 1.8

  const hp = ac.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 180

  const gain = ac.createGain()
  gain.gain.value = 0.28

  const lfo = ac.createOscillator()
  lfo.type = 'triangle'
  lfo.frequency.value = rand(2.8, 4.2)
  const lfoDepth = ac.createGain()
  lfoDepth.gain.value = 95 * pitch
  lfo.connect(lfoDepth)
  lfoDepth.connect(bp.frequency)

  const tickLfo = ac.createOscillator()
  tickLfo.type = 'sine'
  tickLfo.frequency.value = rand(8.5, 11.5)
  const tickDepth = ac.createGain()
  tickDepth.gain.value = 0.05
  tickLfo.connect(tickDepth)
  tickDepth.connect(gain.gain)

  source.connect(bp)
  bp.connect(hp)
  connectSafeChain(ac, hp, gain)
  gain.connect(dest)
  source.start()
  lfo.start()
  tickLfo.start()

  return { source, lfos: [lfo, tickLfo] }
}

/** Avvia loop rotazione (motore + nastro). Volume ~0.5, pitch ±5%, vol ±10%. */
export function startSpinLoop(enabled = true) {
  if (!enabled) return
  stopSpinLoop(0.05)
  const ac = getReelAudioContext()
  if (!ac) return

  const pitch = rand(0.95, 1.05)
  const vol = 0.5 * rand(0.9, 1.1)

  const master = ac.createGain()
  const now = ac.currentTime
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.05)
  master.connect(ac.destination)
  spinMaster = master

  const motor = makeMotorLayer(ac, master, pitch)
  const belt = makeBeltLayer(ac, master, pitch)

  // Leggero spin-up del nastro
  belt.source.playbackRate.setValueAtTime(0.96 * pitch, now)
  belt.source.playbackRate.linearRampToValueAtTime(1.08 * pitch, now + 0.22)

  spinCleanup = () => {
    const t = ac.currentTime
    try {
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t)
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
    } catch {
      // ignore
    }
    window.setTimeout(() => {
      for (const layer of [motor, belt]) {
        try {
          layer.source.stop()
        } catch {
          // ignore
        }
        for (const lfo of layer.lfos) {
          try {
            lfo.stop()
          } catch {
            // ignore
          }
          try {
            lfo.disconnect()
          } catch {
            // ignore
          }
        }
        try {
          layer.source.disconnect()
        } catch {
          // ignore
        }
      }
      try {
        master.disconnect()
      } catch {
        // ignore
      }
      if (spinMaster === master) spinMaster = null
    }, 100)
  }
}

export function stopSpinLoop(fadeSec = 0.08) {
  if (!spinCleanup) return
  const ac = audioCtx
  const cleanup = spinCleanup
  spinCleanup = null
  const fade = Math.max(0.05, fadeSec)
  if (ac && spinMaster) {
    const t = ac.currentTime
    try {
      spinMaster.gain.cancelScheduledValues(t)
      spinMaster.gain.setValueAtTime(Math.max(0.0001, spinMaster.gain.value), t)
      spinMaster.gain.exponentialRampToValueAtTime(0.0001, t + fade)
    } catch {
      // ignore
    }
    window.setTimeout(() => cleanup(), Math.ceil(fade * 1000) + 20)
    return
  }
  cleanup()
}

/**
 * Stop rullo: impulso filtrato + thud basso + tono con decay + pan stereo.
 * Volume ~0.7, pitch/volume ±8%.
 */
export function playReelStopSound(enabled: boolean, reelIndex = 0) {
  if (!enabled) return
  const ac = getReelAudioContext()
  if (!ac) return

  const t = ac.currentTime
  const pitch = rand(0.92, 1.08)
  const vol = 0.7 * rand(0.92, 1.08)
  const pan = REEL_PANS[Math.max(0, Math.min(REEL_PANS.length - 1, reelIndex))] ?? 0

  const panner = ac.createStereoPanner()
  panner.pan.value = pan
  panner.connect(ac.destination)

  // --- Impulso click/clack (rumore rosa filtrato, 10-20ms) ---
  {
    const src = ac.createBufferSource()
    src.buffer = getPinkBuffer(ac)
    src.playbackRate.value = rand(1.6, 2.4) * pitch

    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = rand(500, 1200) * pitch
    bp.Q.value = rand(2.2, 3.2)

    const hp = ac.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 280

    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol * 0.85, t + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.05, 0.09))

    src.connect(bp)
    bp.connect(hp)
    hp.connect(g)
    g.connect(panner)
    src.start(t)
    src.stop(t + 0.12)
  }

  // --- Thud basso (60-100 Hz) ---
  {
    const osc = ac.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(rand(62, 95) * pitch, t)
    osc.frequency.exponentialRampToValueAtTime(40 * pitch, t + 0.1)

    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol * 0.55, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + rand(0.09, 0.13))

    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 180
    lp.Q.value = 1.2

    osc.connect(lp)
    lp.connect(g)
    g.connect(panner)
    osc.start(t)
    osc.stop(t + 0.15)
  }

  // --- Risonanza / body (150-300 Hz decay 80-120ms) ---
  {
    const osc = ac.createOscillator()
    osc.type = 'triangle'
    const f0 = rand(160, 280) * pitch * (1 + reelIndex * 0.02)
    osc.frequency.setValueAtTime(f0, t)
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + 0.1)

    const bp = ac.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = f0
    bp.Q.value = rand(2.2, 3.0)

    const g = ac.createGain()
    const decay = rand(0.08, 0.12)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay)

    osc.connect(bp)
    bp.connect(g)
    g.connect(panner)
    osc.start(t)
    osc.stop(t + decay + 0.02)
  }
}

/** Ferma tutto (unmount). */
export function disposeReelAudio() {
  stopSpinLoop(0.04)
}
