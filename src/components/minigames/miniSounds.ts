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
  beep(620, 0.035, 'square', 0.03)
}

export function miniBet() {
  beep(440, 0.06, 'triangle', 0.04)
  beep(660, 0.08, 'sine', 0.03, 0.05)
}

export function miniPeg() {
  beep(980 + Math.random() * 120, 0.025, 'square', 0.018)
}

export function miniWin() {
  beep(523, 0.1, 'sine', 0.04)
  beep(659, 0.12, 'sine', 0.035, 0.08)
  beep(784, 0.16, 'triangle', 0.03, 0.16)
}

export function miniBigWin() {
  beep(392, 0.12, 'sine', 0.045)
  beep(523, 0.12, 'sine', 0.04, 0.08)
  beep(659, 0.14, 'triangle', 0.04, 0.16)
  beep(784, 0.18, 'sine', 0.035, 0.26)
  beep(1046, 0.22, 'triangle', 0.03, 0.36)
}

export function miniLose() {
  beep(180, 0.22, 'sawtooth', 0.03)
  beep(120, 0.28, 'triangle', 0.025, 0.1)
}

export function miniCrash() {
  beep(220, 0.08, 'sawtooth', 0.05)
  beep(140, 0.2, 'square', 0.04, 0.06)
  beep(80, 0.35, 'triangle', 0.035, 0.14)
}

export function miniTick() {
  beep(880, 0.03, 'square', 0.02)
}

export function haptic(pattern: number | number[] = 18) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern)
    }
  } catch {
    // ignore
  }
}

export function screenShake(el: HTMLElement | null, ms = 420) {
  if (!el) return
  el.classList.remove('mg-shake')
  // reflow to restart animation
  void el.offsetWidth
  el.classList.add('mg-shake')
  window.setTimeout(() => el.classList.remove('mg-shake'), ms)
}

export function playOutcome(mult: number, won: boolean) {
  if (!won) {
    miniLose()
    haptic([30, 40, 30])
    return
  }
  if (mult >= 5) {
    miniBigWin()
    haptic([20, 30, 20, 30, 40])
  } else {
    miniWin()
    haptic(25)
  }
}
