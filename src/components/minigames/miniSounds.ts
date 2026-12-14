let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function beep(freq: number, dur: number, type: OscillatorType, gain = 0.04, when = 0) {
  const a = audio()
  if (!a) return
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.value = freq
  const t0 = a.currentTime + when
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(a.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

export function miniClick() {
  beep(620, 0.04, 'square', 0.035)
}

export function miniWin() {
  beep(523, 0.1, 'sine', 0.04)
  beep(659, 0.12, 'sine', 0.035, 0.08)
  beep(784, 0.16, 'triangle', 0.03, 0.16)
}

export function miniLose() {
  beep(180, 0.22, 'sawtooth', 0.03)
  beep(120, 0.28, 'triangle', 0.025, 0.1)
}

export function miniTick() {
  beep(880, 0.03, 'square', 0.02)
}
