import type { SlotSymbol, SlotTheme } from './types'

function letters(): SlotSymbol[] {
  return [
    { id: '10', label: '10', glyph: '10', kind: 'letter', weight: 28, payouts: [5, 15, 50] },
    { id: 'J', label: 'J', glyph: 'J', kind: 'letter', weight: 26, payouts: [5, 15, 50] },
    { id: 'Q', label: 'Q', glyph: 'Q', kind: 'letter', weight: 24, payouts: [5, 20, 60] },
    { id: 'K', label: 'K', glyph: 'K', kind: 'letter', weight: 22, payouts: [5, 25, 75] },
    { id: 'A', label: 'A', glyph: 'A', kind: 'letter', weight: 20, payouts: [10, 30, 100] },
  ]
}

function bookSymbol(label: string): SlotSymbol {
  return {
    id: 'book',
    label,
    glyph: 'BOOK',
    kind: 'book',
    weight: 7,
    payouts: [20, 200, 2000],
  }
}

function theme(
  partial: Omit<SlotTheme, 'symbols'> & { highs: Omit<SlotSymbol, 'kind' | 'glyph'>[] },
): SlotTheme {
  const { highs, bookLabel, ...rest } = partial
  return {
    ...rest,
    bookLabel,
    symbols: [
      ...letters(),
      ...highs.map((s) => ({ ...s, glyph: s.label, kind: 'theme' as const })),
      bookSymbol(bookLabel),
    ],
  }
}

export const SLOT_THEMES: SlotTheme[] = [
  theme({
    id: 'book-of-toro',
    name: 'El Dorado del Toro',
    tagline: 'Tra le corna d’oro del tempio antico',
    ambience: 'Arena dorata egizia',
    bookLabel: 'Libro Toro',
    accent: '#e2a43a',
    accentSoft: '#ffe2a8',
    panel: '#1a1208',
    glow: 'rgba(226,164,58,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(226,164,58,0.35), transparent 45%), linear-gradient(165deg,#120a04,#2a1808 55%,#1a0c08)',
    highs: [
      { id: 'mummy', label: 'Mummy', weight: 14, payouts: [15, 75, 200] },
      { id: 'wild', label: 'Wild', weight: 10, payouts: [25, 125, 400] },
      { id: 'toro', label: 'Toro', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-jungle',
    name: 'Cuore di Smeraldo',
    tagline: 'Dove la giungla custodisce idoli viventi',
    ambience: 'Tamburi e liane',
    bookLabel: 'Libro Giungla',
    accent: '#6bcf6b',
    accentSoft: '#c8f5c8',
    panel: '#0d1f12',
    glow: 'rgba(107,207,107,0.5)',
    backdrop:
      'radial-gradient(ellipse at 30% 20%, rgba(50,120,40,0.35), transparent 50%), linear-gradient(160deg,#061208,#102616 55%,#1a1208)',
    highs: [
      { id: 'monkey', label: 'Monkey', weight: 14, payouts: [15, 75, 200] },
      { id: 'tiger', label: 'Tiger', weight: 10, payouts: [25, 125, 400] },
      { id: 'idol', label: 'Idol', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-pharaoh',
    name: 'Occhio di Ra',
    tagline: 'Il sole nero veglia sulle tombe reali',
    ambience: 'Sabbia e oro',
    bookLabel: 'Libro Ra',
    accent: '#d4a017',
    accentSoft: '#ffe29a',
    panel: '#1a1408',
    glow: 'rgba(212,160,23,0.55)',
    backdrop:
      'radial-gradient(ellipse at 70% 10%, rgba(212,160,23,0.3), transparent 45%), linear-gradient(165deg,#120e06,#2a1c0a 60%,#0c0a06)',
    highs: [
      { id: 'explorer', label: 'Explorer', weight: 14, payouts: [15, 75, 200] },
      { id: 'scarab', label: 'Scarab', weight: 10, payouts: [25, 125, 400] },
      { id: 'pharaoh', label: 'Pharaoh', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-vikings',
    name: 'Saga dei Ghiacci',
    tagline: 'Rune che cantano tra i fiordi',
    ambience: 'Fiordi gelidi',
    bookLabel: 'Libro Runico',
    accent: '#8eb6d9',
    accentSoft: '#d9ecff',
    panel: '#0c141c',
    glow: 'rgba(142,182,217,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(140,180,220,0.28), transparent 50%), linear-gradient(170deg,#070b10,#14202c 55%,#1a1210)',
    highs: [
      { id: 'raven', label: 'Raven', weight: 14, payouts: [15, 75, 200] },
      { id: 'rune', label: 'Rune', weight: 10, payouts: [25, 125, 400] },
      { id: 'warrior', label: 'Warrior', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-west',
    name: 'Mezzogiorno Rosso',
    tagline: 'Duelli sotto un cielo di polvere e oro',
    ambience: 'Tramonto nel deserto',
    bookLabel: 'Libro West',
    accent: '#e09a3e',
    accentSoft: '#ffd7a8',
    panel: '#1c120a',
    glow: 'rgba(224,154,62,0.5)',
    backdrop:
      'radial-gradient(ellipse at 80% 30%, rgba(200,90,40,0.3), transparent 45%), linear-gradient(160deg,#140c06,#2a1810 55%,#1a0e08)',
    highs: [
      { id: 'badge', label: 'Badge', weight: 14, payouts: [15, 75, 200] },
      { id: 'skull', label: 'Skull', weight: 10, payouts: [25, 125, 400] },
      { id: 'cowboy', label: 'Cowboy', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-ocean',
    name: 'Sirena di Corallo',
    tagline: 'Perle e re sommersi negli abissi',
    ambience: 'Abissi blu',
    bookLabel: 'Libro Mare',
    accent: '#3ec6d4',
    accentSoft: '#b8f4fa',
    panel: '#071820',
    glow: 'rgba(62,198,212,0.5)',
    backdrop:
      'radial-gradient(ellipse at 40% 80%, rgba(20,100,140,0.4), transparent 50%), linear-gradient(180deg,#031018,#0a2430 60%,#061018)',
    highs: [
      { id: 'pearl', label: 'Pearl', weight: 14, payouts: [15, 75, 200] },
      { id: 'shark', label: 'Shark', weight: 10, payouts: [25, 125, 400] },
      { id: 'king', label: 'King', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-circus',
    name: 'Tenda Cremisi',
    tagline: 'Applausi, fuoco e leoni sotto il velo rosso',
    ambience: 'Fanfara rossa',
    bookLabel: 'Libro Circo',
    accent: '#ff5c5c',
    accentSoft: '#ffc7c7',
    panel: '#1a0c10',
    glow: 'rgba(255,92,92,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(255,80,80,0.28), transparent 45%), linear-gradient(165deg,#12060a,#2a1018 55%,#18080c)',
    highs: [
      { id: 'ticket', label: 'Ticket', weight: 14, payouts: [15, 75, 200] },
      { id: 'lion', label: 'Lion', weight: 10, payouts: [25, 125, 400] },
      { id: 'master', label: 'Master', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-sakura',
    name: 'Petalo di Katana',
    tagline: 'Petali e lame sotto la luna rosa',
    ambience: 'Ciliegi al vento',
    bookLabel: 'Libro Sakura',
    accent: '#f0a0c0',
    accentSoft: '#ffe0ee',
    panel: '#180e16',
    glow: 'rgba(240,160,192,0.5)',
    backdrop:
      'radial-gradient(ellipse at 20% 30%, rgba(220,100,140,0.3), transparent 45%), linear-gradient(160deg,#10080e,#24141e 55%,#120a10)',
    highs: [
      { id: 'flower', label: 'Sakura', weight: 14, payouts: [15, 75, 200] },
      { id: 'samurai', label: 'Samurai', weight: 10, payouts: [25, 125, 400] },
      { id: 'dragon', label: 'Dragon', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-mines',
    name: 'Vena Imperiale',
    tagline: 'Diamanti che battono nel buio della miniera',
    ambience: 'Gallerie dorate',
    bookLabel: 'Libro Miniera',
    accent: '#e2b84a',
    accentSoft: '#f6df9a',
    panel: '#16110a',
    glow: 'rgba(226,184,74,0.5)',
    backdrop:
      'radial-gradient(ellipse at 60% 70%, rgba(180,120,20,0.3), transparent 50%), linear-gradient(170deg,#0c0a06,#1e160c 55%,#120e08)',
    highs: [
      { id: 'dynamite', label: 'Dynamite', weight: 14, payouts: [15, 75, 200] },
      { id: 'diamond', label: 'Diamond', weight: 10, payouts: [25, 125, 400] },
      { id: 'miner', label: 'Miner', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-vegas',
    name: 'Medianotte Neon',
    tagline: 'Luci, dadi e fortuna sulla Strip',
    ambience: 'Strip di mezzanotte',
    bookLabel: 'Libro Vegas',
    accent: '#2ee6a6',
    accentSoft: '#9ff7d4',
    panel: '#071a16',
    glow: 'rgba(46,230,166,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(40,200,160,0.25), transparent 40%), radial-gradient(ellipse at 90% 80%, rgba(200,40,80,0.22), transparent 40%), linear-gradient(160deg,#050a0c,#0c1a18 55%,#140810)',
    highs: [
      { id: 'dice', label: 'Dice', weight: 14, payouts: [15, 75, 200] },
      { id: 'seven', label: 'Seven', weight: 10, payouts: [25, 125, 400] },
      { id: 'star', label: 'Star', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-forest',
    name: 'Luna delle Streghe',
    tagline: 'Cristalli e sussurri nella foresta nera',
    ambience: 'Lucciole e cristalli',
    bookLabel: 'Libro Magico',
    accent: '#9b7ede',
    accentSoft: '#ddd0ff',
    panel: '#120e1c',
    glow: 'rgba(155,126,222,0.5)',
    backdrop:
      'radial-gradient(ellipse at 30% 40%, rgba(100,70,180,0.3), transparent 50%), linear-gradient(165deg,#0a0812,#181228 55%,#0e1010)',
    highs: [
      { id: 'crystal', label: 'Crystal', weight: 14, payouts: [15, 75, 200] },
      { id: 'owl', label: 'Owl', weight: 10, payouts: [25, 125, 400] },
      { id: 'witch', label: 'Witch', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-olympus',
    name: 'Trono di Zeus',
    tagline: 'Quando il cielo spezza le nuvole d’oro',
    ambience: 'Nuvole dorate',
    bookLabel: 'Libro Olimpo',
    accent: '#f0c75e',
    accentSoft: '#fff1c2',
    panel: '#16120a',
    glow: 'rgba(240,199,94,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(240,200,100,0.3), transparent 45%), linear-gradient(170deg,#100c06,#221c10 55%,#0e1018)',
    highs: [
      { id: 'bolt', label: 'Bolt', weight: 14, payouts: [15, 75, 200] },
      { id: 'eagle', label: 'Eagle', weight: 10, payouts: [25, 125, 400] },
      { id: 'zeus', label: 'Zeus', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-cosmos',
    name: 'Nebulosa Nera',
    tagline: 'Oltre le stelle, oltre il silenzio',
    ambience: 'Silenzio galattico',
    bookLabel: 'Libro Cosmo',
    accent: '#7eb6ff',
    accentSoft: '#d7e8ff',
    panel: '#0b1020',
    glow: 'rgba(126,182,255,0.55)',
    backdrop:
      'radial-gradient(ellipse at 70% 20%, rgba(80,120,220,0.32), transparent 45%), linear-gradient(180deg,#050814,#0c1428 60%,#100818)',
    highs: [
      { id: 'planet', label: 'Planet', weight: 14, payouts: [15, 75, 200] },
      { id: 'astro', label: 'Astro', weight: 10, payouts: [25, 125, 400] },
      { id: 'alien', label: 'Alien', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-pirates',
    name: 'Marea del Kraken',
    tagline: 'Tesori e teschi sulle onde caraibiche',
    ambience: 'Onde e rum',
    bookLabel: 'Libro Pirata',
    accent: '#c45c2a',
    accentSoft: '#ffc9a8',
    panel: '#16100c',
    glow: 'rgba(196,92,42,0.5)',
    backdrop:
      'radial-gradient(ellipse at 20% 80%, rgba(20,80,120,0.35), transparent 45%), linear-gradient(165deg,#0a1014,#1a140e 55%,#120c08)',
    highs: [
      { id: 'parrot', label: 'Parrot', weight: 14, payouts: [15, 75, 200] },
      { id: 'skull', label: 'Skull', weight: 10, payouts: [25, 125, 400] },
      { id: 'captain', label: 'Captain', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-ice',
    name: 'Regina Boreale',
    tagline: 'Aurora, lupi e una corona di ghiaccio',
    ambience: 'Aurora gelida',
    bookLabel: 'Libro Ghiaccio',
    accent: '#9fd8ff',
    accentSoft: '#e8f6ff',
    panel: '#0c141c',
    glow: 'rgba(159,216,255,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 10%, rgba(160,210,255,0.3), transparent 45%), linear-gradient(180deg,#081018,#122028 55%,#0c1018)',
    highs: [
      { id: 'crystal', label: 'Ice', weight: 14, payouts: [15, 75, 200] },
      { id: 'wolf', label: 'Wolf', weight: 10, payouts: [25, 125, 400] },
      { id: 'queen', label: 'Queen', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
]

export function getTheme(id: string): SlotTheme | undefined {
  return SLOT_THEMES.find((t) => t.id === id)
}
