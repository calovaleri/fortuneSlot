import type { SlotSymbol, SlotTheme } from './types'

/**
 * Payouts = moltiplicatori della puntata_per_linea per 3 / 4 / 5.
 * Lettere: pagano da 3+ (moltiplicatori bassi → tante micro-vincite).
 * Target distribuzione: ~70% <2x, rare MEGA.
 */
function letters(): SlotSymbol[] {
  return [
    { id: '10', label: '10', glyph: '10', kind: 'letter', weight: 34, payouts: [0.2, 0.5, 1.0] },
    { id: 'J', label: 'J', glyph: 'J', kind: 'letter', weight: 32, payouts: [0.2, 0.55, 1.1] },
    { id: 'Q', label: 'Q', glyph: 'Q', kind: 'letter', weight: 30, payouts: [0.25, 0.6, 1.2] },
    { id: 'K', label: 'K', glyph: 'K', kind: 'letter', weight: 28, payouts: [0.3, 0.7, 1.4] },
    { id: 'A', label: 'A', glyph: 'A', kind: 'letter', weight: 26, payouts: [0.35, 0.8, 1.6] },
  ]
}

function bookSymbol(label: string): SlotSymbol {
  return {
    id: 'book',
    label,
    glyph: 'BOOK',
    kind: 'book',
    weight: 2,
    /** Scatter × puntata totale per 3 / 4 / 5 */
    payouts: [2, 8, 40],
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'mummy', label: 'Mummy', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'toro', label: 'Toro', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-jungle',
    name: 'Cuore di Smeraldo',
    tagline: 'Dove la giungla custodisce idoli viventi',
    ambience: 'Foresta di smeraldi',
    bookLabel: 'Libro Giungla',
    accent: '#3dd68c',
    accentSoft: '#b8f5d0',
    panel: '#071a12',
    glow: 'rgba(61,214,140,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(61,214,140,0.28), transparent 48%), linear-gradient(165deg,#03140c,#0a2418 50%,#120a08)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'monkey', label: 'Monkey', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'tiger', label: 'Tiger', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'idol', label: 'Idol', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'explorer', label: 'Explorer', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'scarab', label: 'Scarab', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'pharaoh', label: 'Pharaoh', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'raven', label: 'Raven', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'rune', label: 'Rune', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'warrior', label: 'Warrior', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'badge', label: 'Badge', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'skull', label: 'Skull', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'cowboy', label: 'Cowboy', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'pearl', label: 'Pearl', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'shark', label: 'Shark', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'king', label: 'King', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'ticket', label: 'Ticket', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'lion', label: 'Lion', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'master', label: 'Master', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'flower', label: 'Sakura', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'samurai', label: 'Samurai', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'dragon', label: 'Dragon', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'dynamite', label: 'Dynamite', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'diamond', label: 'Diamond', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'miner', label: 'Miner', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'dice', label: 'Dice', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'seven', label: 'Seven', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'star', label: 'Star', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'crystal', label: 'Crystal', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'owl', label: 'Owl', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'witch', label: 'Witch', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'bolt', label: 'Bolt', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'eagle', label: 'Eagle', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'zeus', label: 'Zeus', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'planet', label: 'Planet', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'astro', label: 'Astro', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'alien', label: 'Alien', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'parrot', label: 'Parrot', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'skull', label: 'Skull', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'captain', label: 'Captain', weight: 6, payouts: [2, 8, 20] },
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
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'crystal', label: 'Ice', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'wolf', label: 'Wolf', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'queen', label: 'Queen', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-dragon',
    name: 'Drago Cremisi',
    tagline: 'Fiamme imperiali sui tetti di porcellana',
    ambience: 'Palazzo di fuoco',
    bookLabel: 'Libro Drago',
    accent: '#ff3b3b',
    accentSoft: '#ffb4a2',
    panel: '#1a0808',
    glow: 'rgba(255,59,59,0.55)',
    backdrop:
      'radial-gradient(ellipse at 60% 10%, rgba(220,40,40,0.35), transparent 45%), linear-gradient(165deg,#120404,#2a0c0c 55%,#1a0806)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'lantern', label: 'Lantern', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'seal', label: 'Seal', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'boss', label: 'Dragon', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-wolves',
    name: 'Valle dei Lupi',
    tagline: 'Ululati sotto la luna d’argento',
    ambience: 'Notte alpina',
    bookLabel: 'Libro Branco',
    accent: '#b8c5d6',
    accentSoft: '#e8eef6',
    panel: '#0e1218',
    glow: 'rgba(184,197,214,0.5)',
    backdrop:
      'radial-gradient(ellipse at 40% 0%, rgba(160,180,210,0.28), transparent 50%), linear-gradient(170deg,#080a10,#161c24 55%,#0c1014)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'claw', label: 'Claw', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'moon', label: 'Moon', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'alpha', label: 'Alpha', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-copper',
    name: 'Città di Rame',
    tagline: 'Ingranaggi, vapore e orologi viventi',
    ambience: 'Steampunk dorato',
    bookLabel: 'Libro Rame',
    accent: '#c47a3a',
    accentSoft: '#f0c89a',
    panel: '#16100a',
    glow: 'rgba(196,122,58,0.5)',
    backdrop:
      'radial-gradient(ellipse at 70% 20%, rgba(180,100,40,0.3), transparent 45%), linear-gradient(160deg,#100a06,#24180e 55%,#120c08)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'valve', label: 'Valve', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'gear', label: 'Gear', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'inventor', label: 'Inventor', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-mirage',
    name: 'Isola del Miraggio',
    tagline: 'Lagune turchesi e idoli di sole',
    ambience: 'Tramonto tropicale',
    bookLabel: 'Libro Miraggio',
    accent: '#2ec4b6',
    accentSoft: '#9ef0e6',
    panel: '#071816',
    glow: 'rgba(46,196,182,0.5)',
    backdrop:
      'radial-gradient(ellipse at 30% 70%, rgba(20,140,150,0.35), transparent 50%), linear-gradient(165deg,#041014,#0e2420 55%,#1a1408)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'drink', label: 'Drink', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'sun', label: 'Sun', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'goddess', label: 'Goddess', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-cathedral',
    name: 'Cattedrale d’Ombra',
    tagline: 'Vetrate, campane e santi di pietra',
    ambience: 'Gotico lunare',
    bookLabel: 'Libro Gotico',
    accent: '#c9b8ff',
    accentSoft: '#eee6ff',
    panel: '#100e18',
    glow: 'rgba(201,184,255,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(120,100,200,0.28), transparent 45%), linear-gradient(180deg,#080610,#16121e 55%,#0c0a12)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'bell', label: 'Bell', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'rose', label: 'Rose', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'saint', label: 'Saint', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-mars',
    name: 'Orizzonte di Marte',
    tagline: 'Polvere rossa e cristalli alieni',
    ambience: 'Pianeta rosso',
    bookLabel: 'Libro Marte',
    accent: '#e85d4c',
    accentSoft: '#ffc2b8',
    panel: '#160c0a',
    glow: 'rgba(232,93,76,0.5)',
    backdrop:
      'radial-gradient(ellipse at 80% 30%, rgba(200,60,40,0.32), transparent 45%), linear-gradient(165deg,#100806,#241410 55%,#0c0a08)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'crystal', label: 'Crystal', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'rover', label: 'Rover', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'explorer', label: 'Explorer', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-spice',
    name: 'Mercato delle Spezie',
    tagline: 'Zafferano, cannella e lanterne d’ambra',
    ambience: 'Souk dorato',
    bookLabel: 'Libro Spezie',
    accent: '#e09a3a',
    accentSoft: '#ffe0a8',
    panel: '#161008',
    glow: 'rgba(224,154,58,0.5)',
    backdrop:
      'radial-gradient(ellipse at 20% 40%, rgba(200,120,30,0.3), transparent 45%), linear-gradient(160deg,#120c06,#24180c 55%,#140e08)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'cinnamon', label: 'Cinnamon', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'jar', label: 'Jar', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'merchant', label: 'Merchant', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-mirrors',
    name: 'Grotta degli Specchi',
    tagline: 'Riflessi infiniti e maschere d’argento',
    ambience: 'Cristalli riflessi',
    bookLabel: 'Libro Specchio',
    accent: '#a0c4ff',
    accentSoft: '#e0ecff',
    panel: '#0c1018',
    glow: 'rgba(160,196,255,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 50%, rgba(100,140,220,0.28), transparent 50%), linear-gradient(170deg,#060810,#121820 55%,#0a0c12)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'prism', label: 'Prism', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'glass', label: 'Glass', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'mask', label: 'Mask', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-station',
    name: 'Stazione Fantasma',
    tagline: 'Orari perduti e treni di vapore',
    ambience: 'Binari notturni',
    bookLabel: 'Libro Binario',
    accent: '#d4a373',
    accentSoft: '#f0d8b8',
    panel: '#14100c',
    glow: 'rgba(212,163,115,0.5)',
    backdrop:
      'radial-gradient(ellipse at 70% 80%, rgba(180,120,60,0.25), transparent 45%), linear-gradient(165deg,#0a0a0c,#1a1410 55%,#100c0a)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'watch', label: 'Watch', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'train', label: 'Train', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'conductor', label: 'Conductor', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
  theme({
    id: 'book-of-jade',
    name: 'Giardino di Giada',
    tagline: 'Fenici di smeraldo e sigilli imperiali',
    ambience: 'Giardino celeste',
    bookLabel: 'Libro Giada',
    accent: '#3d9b7a',
    accentSoft: '#a8e6cf',
    panel: '#0a1612',
    glow: 'rgba(61,155,122,0.5)',
    backdrop:
      'radial-gradient(ellipse at 40% 20%, rgba(40,140,100,0.32), transparent 45%), linear-gradient(160deg,#06120e,#102018 55%,#0a1410)',
    highs: [
      { id: 'wild', label: 'Wild', weight: 3, payouts: [5, 15, 50] },
      { id: 'seal', label: 'Seal', weight: 14, payouts: [0.7, 2.5, 8] },
      { id: 'phoenix', label: 'Phoenix', weight: 10, payouts: [1.0, 4, 12] },
      { id: 'emperor', label: 'Emperor', weight: 6, payouts: [2, 8, 20] },
    ],
  }),
]

export function getTheme(id: string): SlotTheme | undefined {
  return SLOT_THEMES.find((t) => t.id === id)
}
