/**
 * API suoni slot.
 * Rulli → reelAudio (motore+nastro, stop thud/pan).
 * Vincita → monete. Altro → no-op.
 */

import {
  playReelStopSound,
  startSpinLoop,
  stopSpinLoop,
} from './reelAudio'

let audioCtx: AudioContext | null = null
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

export function playReelStart(enabled: boolean) {
  if (!enabled) return
  startSpinLoop(true)
}

export function stopReelLoop() {
  stopSpinLoop(0.08)
}

export function playReelStop(enabled: boolean, reelIndex = 0) {
  playReelStopSound(enabled, reelIndex)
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
