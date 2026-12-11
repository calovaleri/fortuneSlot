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

function bookSymbol(label: string, glyph = '📖'): SlotSymbol {
  return {
    id: 'book',
    label,
    glyph,
    kind: 'book',
    weight: 7,
    payouts: [20, 200, 2000],
  }
}

function theme(
  partial: Omit<SlotTheme, 'symbols'> & { highs: Omit<SlotSymbol, 'kind'>[] },
): SlotTheme {
  const { highs, bookLabel, ...rest } = partial
  return {
    ...rest,
    bookLabel,
    symbols: [
      ...letters(),
      ...highs.map((s) => ({ ...s, kind: 'theme' as const })),
      bookSymbol(bookLabel),
    ],
  }
}

export const SLOT_THEMES: SlotTheme[] = [
  theme({
    id: 'book-of-toro',
    name: 'Book of Toro',
    tagline: 'Il libro del toro: scatter, wild e simboli che si espandono',
    ambience: 'Arena dorata, polvere e ruggito',
    bookLabel: 'Libro Toro',
    accent: '#e2a43a',
    accentSoft: '#ffe2a8',
    panel: '#1a1208',
    glow: 'rgba(226,164,58,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(226,164,58,0.35), transparent 45%), linear-gradient(165deg,#120a04,#2a1808 55%,#1a0c08)',
    highs: [
      { id: 'cape', label: 'Cappa', glyph: '🧧', weight: 14, payouts: [15, 75, 200] },
      { id: 'horn', label: 'Corna', glyph: '📯', weight: 12, payouts: [20, 100, 300] },
      { id: 'arena', label: 'Arena', glyph: '🏟️', weight: 10, payouts: [25, 125, 400] },
      { id: 'matador', label: 'Matador', glyph: '🕺', weight: 8, payouts: [40, 200, 600] },
      { id: 'toro', label: 'Toro', glyph: '🐂', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-jungle',
    name: 'Book of Jungle',
    tagline: 'Idoli nella giungla, free spin espandenti',
    ambience: 'Tamburi e liane',
    bookLabel: 'Libro Giungla',
    accent: '#6bcf6b',
    accentSoft: '#c8f5c8',
    panel: '#0d1f12',
    glow: 'rgba(107,207,107,0.5)',
    backdrop:
      'radial-gradient(ellipse at 30% 20%, rgba(50,120,40,0.35), transparent 50%), linear-gradient(160deg,#061208,#102616 55%,#1a1208)',
    highs: [
      { id: 'monkey', label: 'Scimmia', glyph: '🐒', weight: 14, payouts: [15, 75, 200] },
      { id: 'tiger', label: 'Tigre', glyph: '🐅', weight: 12, payouts: [20, 100, 300] },
      { id: 'croc', label: 'Coccodrillo', glyph: '🐊', weight: 10, payouts: [25, 125, 400] },
      { id: 'idol', label: 'Idolo', glyph: '🗿', weight: 8, payouts: [40, 200, 600] },
      { id: 'totem', label: 'Totem', glyph: '🛕', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-pharaoh',
    name: 'Book of Pharaoh',
    tagline: 'Stile Book of Ra: piramidi e geroglifici',
    ambience: 'Sabbia e oro antico',
    bookLabel: 'Libro Ra',
    accent: '#d4a017',
    accentSoft: '#ffe29a',
    panel: '#1a1408',
    glow: 'rgba(212,160,23,0.55)',
    backdrop:
      'radial-gradient(ellipse at 70% 10%, rgba(212,160,23,0.3), transparent 45%), linear-gradient(165deg,#120e06,#2a1c0a 60%,#0c0a06)',
    highs: [
      { id: 'scarab', label: 'Scarabeo', glyph: '🪲', weight: 14, payouts: [15, 75, 200] },
      { id: 'ankh', label: 'Ankh', glyph: '☥', weight: 12, payouts: [20, 100, 300] },
      { id: 'eye', label: 'Occhio Ra', glyph: '👁️', weight: 10, payouts: [25, 125, 400] },
      { id: 'statue', label: 'Statua', glyph: '🗿', weight: 8, payouts: [40, 200, 600] },
      { id: 'pharaoh', label: 'Faraone', glyph: '🔱', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-vikings',
    name: 'Book of Vikings',
    tagline: 'Rune che si espandono tra i fiordi',
    ambience: 'Venti del nord',
    bookLabel: 'Libro Runico',
    accent: '#8eb6d9',
    accentSoft: '#d9ecff',
    panel: '#0c141c',
    glow: 'rgba(142,182,217,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(140,180,220,0.28), transparent 50%), linear-gradient(170deg,#070b10,#14202c 55%,#1a1210)',
    highs: [
      { id: 'raven', label: 'Corvo', glyph: '🐦‍⬛', weight: 14, payouts: [15, 75, 200] },
      { id: 'axe', label: 'Ascia', glyph: '🪓', weight: 12, payouts: [20, 100, 300] },
      { id: 'rune', label: 'Runa', glyph: 'ᚱ', weight: 10, payouts: [25, 125, 400] },
      { id: 'helm', label: 'Elmo', glyph: '🪖', weight: 8, payouts: [40, 200, 600] },
      { id: 'ship', label: 'Drakkar', glyph: '🚢', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-west',
    name: 'Book of West',
    tagline: 'Duelli, pepite e free spin nel deserto',
    ambience: 'Tramonto sul Far West',
    bookLabel: 'Libro West',
    accent: '#e09a3e',
    accentSoft: '#ffd7a8',
    panel: '#1c120a',
    glow: 'rgba(224,154,62,0.5)',
    backdrop:
      'radial-gradient(ellipse at 80% 30%, rgba(200,90,40,0.3), transparent 45%), linear-gradient(160deg,#140c06,#2a1810 55%,#1a0e08)',
    highs: [
      { id: 'cactus', label: 'Cactus', glyph: '🌵', weight: 14, payouts: [15, 75, 200] },
      { id: 'hat', label: 'Cappello', glyph: '🤠', weight: 12, payouts: [20, 100, 300] },
      { id: 'badge', label: 'Sceriffo', glyph: '⭐', weight: 10, payouts: [25, 125, 400] },
      { id: 'gold', label: 'Pepita', glyph: '🪙', weight: 8, payouts: [40, 200, 600] },
      { id: 'wagon', label: 'Carro', glyph: '🛞', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-ocean',
    name: 'Book of Ocean',
    tagline: 'Perle espandenti negli abissi',
    ambience: 'Blu profondo',
    bookLabel: 'Libro Mare',
    accent: '#3ec6d4',
    accentSoft: '#b8f4fa',
    panel: '#071820',
    glow: 'rgba(62,198,212,0.5)',
    backdrop:
      'radial-gradient(ellipse at 40% 80%, rgba(20,100,140,0.4), transparent 50%), linear-gradient(180deg,#031018,#0a2430 60%,#061018)',
    highs: [
      { id: 'shell', label: 'Conchiglia', glyph: '🐚', weight: 14, payouts: [15, 75, 200] },
      { id: 'fish', label: 'Pesce', glyph: '🐠', weight: 12, payouts: [20, 100, 300] },
      { id: 'anchor', label: 'Ancora', glyph: '⚓', weight: 10, payouts: [25, 125, 400] },
      { id: 'pearl', label: 'Perla', glyph: '🫧', weight: 8, payouts: [40, 200, 600] },
      { id: 'chest', label: 'Tesoro', glyph: '🧰', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-circus',
    name: 'Book of Circus',
    tagline: 'Numeri da circo e libri magici',
    ambience: 'Tenda rossa',
    bookLabel: 'Libro Circo',
    accent: '#ff5c5c',
    accentSoft: '#ffc7c7',
    panel: '#1a0c10',
    glow: 'rgba(255,92,92,0.5)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(255,80,80,0.28), transparent 45%), linear-gradient(165deg,#12060a,#2a1018 55%,#18080c)',
    highs: [
      { id: 'ticket', label: 'Biglietto', glyph: '🎟️', weight: 14, payouts: [15, 75, 200] },
      { id: 'drum', label: 'Tamburo', glyph: '🥁', weight: 12, payouts: [20, 100, 300] },
      { id: 'lion', label: 'Leone', glyph: '🦁', weight: 10, payouts: [25, 125, 400] },
      { id: 'fire', label: 'Fiamma', glyph: '🔥', weight: 8, payouts: [40, 200, 600] },
      { id: 'tent', label: 'Circo', glyph: '🎪', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-sakura',
    name: 'Book of Sakura',
    tagline: 'Petali, lame e libri sakura',
    ambience: 'Ciliegi al vento',
    bookLabel: 'Libro Sakura',
    accent: '#f0a0c0',
    accentSoft: '#ffe0ee',
    panel: '#180e16',
    glow: 'rgba(240,160,192,0.5)',
    backdrop:
      'radial-gradient(ellipse at 20% 30%, rgba(220,100,140,0.3), transparent 45%), linear-gradient(160deg,#10080e,#24141e 55%,#120a10)',
    highs: [
      { id: 'fan', label: 'Ventaglio', glyph: '🪭', weight: 14, payouts: [15, 75, 200] },
      { id: 'lantern', label: 'Lanterna', glyph: '🏮', weight: 12, payouts: [20, 100, 300] },
      { id: 'sakura', label: 'Sakura', glyph: '🌸', weight: 10, payouts: [25, 125, 400] },
      { id: 'katana', label: 'Katana', glyph: '🗡️', weight: 8, payouts: [40, 200, 600] },
      { id: 'dragon', label: 'Drago', glyph: '🐉', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-mines',
    name: 'Book of Mines',
    tagline: 'Gemme che riempiono i rulli',
    ambience: 'Gallerie dorate',
    bookLabel: 'Libro Miniera',
    accent: '#e2b84a',
    accentSoft: '#f6df9a',
    panel: '#16110a',
    glow: 'rgba(226,184,74,0.5)',
    backdrop:
      'radial-gradient(ellipse at 60% 70%, rgba(180,120,20,0.3), transparent 50%), linear-gradient(170deg,#0c0a06,#1e160c 55%,#120e08)',
    highs: [
      { id: 'pick', label: 'Piccone', glyph: '⛏️', weight: 14, payouts: [15, 75, 200] },
      { id: 'cart', label: 'Carrello', glyph: '🛒', weight: 12, payouts: [20, 100, 300] },
      { id: 'gem', label: 'Gemma', glyph: '💎', weight: 10, payouts: [25, 125, 400] },
      { id: 'dynamite', label: 'Dinamite', glyph: '🧨', weight: 8, payouts: [40, 200, 600] },
      { id: 'nugget', label: 'Pepita XXL', glyph: '🟨', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-vegas',
    name: 'Book of Vegas',
    tagline: 'Neon, chip e jackpot da libro',
    ambience: 'Strip di mezzanotte',
    bookLabel: 'Libro Vegas',
    accent: '#2ee6a6',
    accentSoft: '#9ff7d4',
    panel: '#071a16',
    glow: 'rgba(46,230,166,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(40,200,160,0.25), transparent 40%), radial-gradient(ellipse at 90% 80%, rgba(200,40,80,0.22), transparent 40%), linear-gradient(160deg,#050a0c,#0c1a18 55%,#140810)',
    highs: [
      { id: 'dice', label: 'Dadi', glyph: '🎲', weight: 14, payouts: [15, 75, 200] },
      { id: 'chip', label: 'Chip', glyph: '🃏', weight: 12, payouts: [20, 100, 300] },
      { id: 'neon', label: 'Neon', glyph: '💡', weight: 10, payouts: [25, 125, 400] },
      { id: 'cocktail', label: 'Cocktail', glyph: '🍸', weight: 8, payouts: [40, 200, 600] },
      { id: 'seven', label: 'Seven', glyph: '7️⃣', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-forest',
    name: 'Book of Forest',
    tagline: 'Magia che si espande tra i funghi',
    ambience: 'Lucciole nella notte',
    bookLabel: 'Libro Magico',
    accent: '#9b7ede',
    accentSoft: '#ddd0ff',
    panel: '#120e1c',
    glow: 'rgba(155,126,222,0.5)',
    backdrop:
      'radial-gradient(ellipse at 30% 40%, rgba(100,70,180,0.3), transparent 50%), linear-gradient(165deg,#0a0812,#181228 55%,#0e1010)',
    highs: [
      { id: 'mushroom', label: 'Fungo', glyph: '🍄', weight: 14, payouts: [15, 75, 200] },
      { id: 'owl', label: 'Gufo', glyph: '🦉', weight: 12, payouts: [20, 100, 300] },
      { id: 'crystal', label: 'Cristallo', glyph: '🔮', weight: 10, payouts: [25, 125, 400] },
      { id: 'potion', label: 'Pozione', glyph: '🧪', weight: 8, payouts: [40, 200, 600] },
      { id: 'moon', label: 'Luna', glyph: '🌙', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-olympus',
    name: 'Book of Olympus',
    tagline: 'Fulmini espandenti sull’Olimpo',
    ambience: 'Nuvole dorate',
    bookLabel: 'Libro Olimpo',
    accent: '#f0c75e',
    accentSoft: '#fff1c2',
    panel: '#16120a',
    glow: 'rgba(240,199,94,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 0%, rgba(240,200,100,0.3), transparent 45%), linear-gradient(170deg,#100c06,#221c10 55%,#0e1018)',
    highs: [
      { id: 'column', label: 'Colonna', glyph: '🏛️', weight: 14, payouts: [15, 75, 200] },
      { id: 'grape', label: 'Uva', glyph: '🍇', weight: 12, payouts: [20, 100, 300] },
      { id: 'eagle', label: 'Aquila', glyph: '🦅', weight: 10, payouts: [25, 125, 400] },
      { id: 'bolt', label: 'Fulmine', glyph: '⚡', weight: 8, payouts: [40, 200, 600] },
      { id: 'ambrosia', label: 'Anfora', glyph: '🏺', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-cosmos',
    name: 'Book of Cosmos',
    tagline: 'Pianeti e libri stellari',
    ambience: 'Silenzio galattico',
    bookLabel: 'Libro Cosmo',
    accent: '#7eb6ff',
    accentSoft: '#d7e8ff',
    panel: '#0b1020',
    glow: 'rgba(126,182,255,0.55)',
    backdrop:
      'radial-gradient(ellipse at 70% 20%, rgba(80,120,220,0.32), transparent 45%), linear-gradient(180deg,#050814,#0c1428 60%,#100818)',
    highs: [
      { id: 'planet', label: 'Pianeta', glyph: '🪐', weight: 14, payouts: [15, 75, 200] },
      { id: 'rocket', label: 'Razzo', glyph: '🚀', weight: 12, payouts: [20, 100, 300] },
      { id: 'comet', label: 'Cometa', glyph: '☄️', weight: 10, payouts: [25, 125, 400] },
      { id: 'alien', label: 'Alieno', glyph: '👽', weight: 8, payouts: [40, 200, 600] },
      { id: 'blackhole', label: 'Buco nero', glyph: '🕳️', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-pirates',
    name: 'Book of Pirates',
    tagline: 'Il libro del tesoro dei Caraibi',
    ambience: 'Onde e banane di rum',
    bookLabel: 'Libro Pirata',
    accent: '#c45c2a',
    accentSoft: '#ffc9a8',
    panel: '#16100c',
    glow: 'rgba(196,92,42,0.5)',
    backdrop:
      'radial-gradient(ellipse at 20% 80%, rgba(20,80,120,0.35), transparent 45%), linear-gradient(165deg,#0a1014,#1a140e 55%,#120c08)',
    highs: [
      { id: 'compass', label: 'Bussola', glyph: '🧭', weight: 14, payouts: [15, 75, 200] },
      { id: 'parrot', label: 'Pappagallo', glyph: '🦜', weight: 12, payouts: [20, 100, 300] },
      { id: 'rum', label: 'Rum', glyph: '🍾', weight: 10, payouts: [25, 125, 400] },
      { id: 'skull', label: 'Teschio', glyph: '☠️', weight: 8, payouts: [40, 200, 600] },
      { id: 'booty', label: 'Forziere', glyph: '🏴‍☠️', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
  theme({
    id: 'book-of-ice',
    name: 'Book of Ice',
    tagline: 'Aurore e simboli di ghiaccio espandenti',
    ambience: 'Vento bianco',
    bookLabel: 'Libro Ghiaccio',
    accent: '#9fd8ff',
    accentSoft: '#e8f6ff',
    panel: '#0c141c',
    glow: 'rgba(159,216,255,0.55)',
    backdrop:
      'radial-gradient(ellipse at 50% 10%, rgba(160,210,255,0.3), transparent 45%), linear-gradient(180deg,#081018,#122028 55%,#0c1018)',
    highs: [
      { id: 'flake', label: 'Fiocco', glyph: '❄️', weight: 14, payouts: [15, 75, 200] },
      { id: 'wolf', label: 'Lupo', glyph: '🐺', weight: 12, payouts: [20, 100, 300] },
      { id: 'ice', label: 'Cristallo', glyph: '🧊', weight: 10, payouts: [25, 125, 400] },
      { id: 'bear', label: 'Orso', glyph: '🐻‍❄️', weight: 8, payouts: [40, 200, 600] },
      { id: 'aurora', label: 'Aurora', glyph: '✨', weight: 6, payouts: [50, 300, 1000] },
    ],
  }),
]

export function getTheme(id: string): SlotTheme | undefined {
  return SLOT_THEMES.find((t) => t.id === id)
}
