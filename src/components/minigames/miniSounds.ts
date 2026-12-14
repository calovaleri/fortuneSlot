/** Suoni minigiochi disabilitati — restano solo helper UI non audio. */

export function miniClick() {}

export function miniBet() {}

export function miniPeg() {}

export function miniWin() {}

export function miniBigWin() {}

export function miniLose() {}

export function miniCrash() {}

export function miniTick() {}

export function haptic(_pattern: number | number[] = 18) {}

export function screenShake(el: HTMLElement | null, ms = 420) {
  if (!el) return
  el.classList.remove('mg-shake')
  void el.offsetWidth
  el.classList.add('mg-shake')
  window.setTimeout(() => el.classList.remove('mg-shake'), ms)
}

export function playOutcome(_mult: number, _won: boolean) {}
