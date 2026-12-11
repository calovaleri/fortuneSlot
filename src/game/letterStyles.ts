/** Palette lettere unica per ogni slot */
export type LetterPalette = {
  skin: string
  colors: Record<'10' | 'J' | 'Q' | 'K' | 'A', string>
}

export const THEME_LETTER_STYLES: Record<string, LetterPalette> = {
  'book-of-toro': {
    skin: 'carved',
    colors: { '10': '#c9a227', J: '#e85d04', Q: '#9b2226', K: '#f4d35e', A: '#ffba08' },
  },
  'book-of-jungle': {
    skin: 'leaf',
    colors: { '10': '#2d6a4f', J: '#95d5b2', Q: '#d8f3dc', K: '#52b788', A: '#b7e4c7' },
  },
  'book-of-pharaoh': {
    skin: 'lapis',
    colors: { '10': '#bc6c25', J: '#0a9396', Q: '#ee9b00', K: '#ca6702', A: '#e9d8a6' },
  },
  'book-of-vikings': {
    skin: 'rune',
    colors: { '10': '#adb5bd', J: '#4cc9f0', Q: '#4895ef', K: '#caf0f8', A: '#90e0ef' },
  },
  'book-of-west': {
    skin: 'dust',
    colors: { '10': '#bb9457', J: '#d62828', Q: '#f77f00', K: '#fcbf49', A: '#eae2b7' },
  },
  'book-of-ocean': {
    skin: 'pearl',
    colors: { '10': '#48cae4', J: '#00b4d8', Q: '#90e0ef', K: '#0077b6', A: '#caf0f8' },
  },
  'book-of-circus': {
    skin: 'show',
    colors: { '10': '#ff006e', J: '#fb5607', Q: '#ffbe0b', K: '#8338ec', A: '#ff4d6d' },
  },
  'book-of-sakura': {
    skin: 'ink',
    colors: { '10': '#ff8fa3', J: '#ffb3c1', Q: '#c9184a', K: '#ffc2d1', A: '#ff4d6d' },
  },
  'book-of-mines': {
    skin: 'gem',
    colors: { '10': '#ffd60a', J: '#4cc9f0', Q: '#7209b7', K: '#f72585', A: '#fee440' },
  },
  'book-of-vegas': {
    skin: 'neon',
    colors: { '10': '#39ff14', J: '#ff10f0', Q: '#00f5ff', K: '#ffe600', A: '#7bffb3' },
  },
  'book-of-forest': {
    skin: 'moon',
    colors: { '10': '#9d4edd', J: '#c77dff', Q: '#e0aaff', K: '#7b2cbf', A: '#f8f7ff' },
  },
  'book-of-olympus': {
    skin: 'divine',
    colors: { '10': '#ffd166', J: '#f4a261', Q: '#e9c46a', K: '#fff3b0', A: '#fefae0' },
  },
  'book-of-cosmos': {
    skin: 'void',
    colors: { '10': '#4ea8de', J: '#5e60ce', Q: '#6930c3', K: '#80ffdb', A: '#bdb2ff' },
  },
  'book-of-pirates': {
    skin: 'tide',
    colors: { '10': '#bc4749', J: '#a7c957', Q: '#f2e8cf', K: '#6a994e', A: '#dda15e' },
  },
  'book-of-ice': {
    skin: 'frost',
    colors: { '10': '#ade8f4', J: '#90e0ef', Q: '#caf0f8', K: '#48cae4', A: '#ffffff' },
  },
}

export const ENV_ART: Record<string, string> = {
  'book-of-toro': '/symbols/env/env-toro.jpg',
  'book-of-jungle': '/symbols/env/env-jungle.jpg',
  'book-of-pharaoh': '/symbols/env/env-egypt.jpg',
  'book-of-vikings': '/symbols/env/env-viking.jpg',
  'book-of-west': '/symbols/env/env-west.jpg',
  'book-of-ocean': '/symbols/env/env-ocean.jpg',
  'book-of-circus': '/symbols/env/env-circus.jpg',
  'book-of-sakura': '/symbols/env/env-sakura.jpg',
  'book-of-mines': '/symbols/env/env-mines.jpg',
  'book-of-vegas': '/symbols/env/env-vegas.jpg',
  'book-of-forest': '/symbols/env/env-forest.jpg',
  'book-of-olympus': '/symbols/env/env-olympus.jpg',
  'book-of-cosmos': '/symbols/env/env-cosmos.jpg',
  'book-of-pirates': '/symbols/env/env-pirate.jpg',
  'book-of-ice': '/symbols/env/env-ice.jpg',
}
