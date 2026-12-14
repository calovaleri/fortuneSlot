/** Suoni disabilitati ovunque — stub API per non rompere i call site. */

export function playSpinClick(_enabled: boolean) {}

export function playReelStart(_enabled: boolean) {}

export function stopReelLoop() {}

export function playReelStop(_enabled: boolean, _reelIndex = 0) {}

export function playWinChime(_enabled: boolean, _tier = 1) {}

export function playCoinDrop(_enabled: boolean, _ms = 800) {}

export function playBigWinFanfare(_enabled: boolean) {}

export function playFanfare(_enabled: boolean) {}

export function vibrateWin(_tier: 'small' | 'medium' | 'mega' = 'small') {}
