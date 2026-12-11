/** Shared gemstone letters for every Book-style room */
export const LETTER_ART: Record<string, string> = {
  '10': '/symbols/letters/letter-10.jpg',
  J: '/symbols/letters/letter-j.jpg',
  Q: '/symbols/letters/letter-q.jpg',
  K: '/symbols/letters/letter-k.jpg',
  A: '/symbols/letters/letter-a.jpg',
}

/** Per-theme illustrated symbols (no emoji) */
export const THEME_ART: Record<string, Record<string, string>> = {
  'book-of-toro': {
    mummy: '/symbols/toro/toro-mummy.jpg',
    wild: '/symbols/toro/toro-wild.jpg',
    toro: '/symbols/toro/toro-pharaoh-bull.jpg',
    book: '/symbols/toro/toro-scatter-book.jpg',
  },
  'book-of-jungle': {
    monkey: '/symbols/jungle/jungle-monkey.jpg',
    tiger: '/symbols/jungle/jungle-tiger.jpg',
    idol: '/symbols/jungle/jungle-idol.jpg',
    book: '/symbols/jungle/jungle-book.jpg',
  },
  'book-of-pharaoh': {
    explorer: '/symbols/egypt/egypt-explorer.jpg',
    scarab: '/symbols/egypt/egypt-scarab.jpg',
    pharaoh: '/symbols/egypt/egypt-pharaoh.jpg',
    book: '/symbols/egypt/egypt-book.jpg',
  },
  'book-of-vikings': {
    warrior: '/symbols/viking/viking-warrior.jpg',
    raven: '/symbols/viking/viking-raven.jpg',
    rune: '/symbols/viking/viking-rune.jpg',
    book: '/symbols/viking/viking-book.jpg',
  },
  'book-of-west': {
    cowboy: '/symbols/west/west-cowboy.jpg',
    badge: '/symbols/west/west-badge.jpg',
    skull: '/symbols/west/west-skull.jpg',
    book: '/symbols/west/west-book.jpg',
  },
  'book-of-ocean': {
    king: '/symbols/ocean/ocean-king.jpg',
    pearl: '/symbols/ocean/ocean-pearl.jpg',
    shark: '/symbols/ocean/ocean-shark.jpg',
    book: '/symbols/ocean/ocean-book.jpg',
  },
  'book-of-circus': {
    lion: '/symbols/circus/circus-lion.jpg',
    master: '/symbols/circus/circus-master.jpg',
    ticket: '/symbols/circus/circus-ticket.jpg',
    book: '/symbols/circus/circus-book.jpg',
  },
  'book-of-sakura': {
    dragon: '/symbols/sakura/sakura-dragon.jpg',
    samurai: '/symbols/sakura/sakura-samurai.jpg',
    flower: '/symbols/sakura/sakura-flower.jpg',
    book: '/symbols/sakura/sakura-book.jpg',
  },
  'book-of-mines': {
    miner: '/symbols/mines/mines-miner.jpg',
    diamond: '/symbols/mines/mines-diamond.jpg',
    dynamite: '/symbols/mines/mines-dynamite.jpg',
    book: '/symbols/mines/mines-book.jpg',
  },
  'book-of-vegas': {
    star: '/symbols/vegas/vegas-star.jpg',
    seven: '/symbols/vegas/vegas-seven.jpg',
    dice: '/symbols/vegas/vegas-dice.jpg',
    book: '/symbols/vegas/vegas-book.jpg',
  },
  'book-of-forest': {
    witch: '/symbols/forest/forest-witch.jpg',
    owl: '/symbols/forest/forest-owl.jpg',
    crystal: '/symbols/forest/forest-crystal.jpg',
    book: '/symbols/forest/forest-book.jpg',
  },
  'book-of-olympus': {
    zeus: '/symbols/olympus/olympus-zeus.jpg',
    eagle: '/symbols/olympus/olympus-eagle.jpg',
    bolt: '/symbols/olympus/olympus-bolt.jpg',
    book: '/symbols/olympus/olympus-book.jpg',
  },
  'book-of-cosmos': {
    alien: '/symbols/cosmos/cosmos-alien.jpg',
    astro: '/symbols/cosmos/cosmos-astro.jpg',
    planet: '/symbols/cosmos/cosmos-planet.jpg',
    book: '/symbols/cosmos/cosmos-book.jpg',
  },
  'book-of-pirates': {
    captain: '/symbols/pirate/pirate-captain.jpg',
    parrot: '/symbols/pirate/pirate-parrot.jpg',
    skull: '/symbols/pirate/pirate-skull.jpg',
    book: '/symbols/pirate/pirate-book.jpg',
  },
  'book-of-ice': {
    queen: '/symbols/ice/ice-queen.jpg',
    wolf: '/symbols/ice/ice-wolf.jpg',
    crystal: '/symbols/ice/ice-crystal.jpg',
    book: '/symbols/ice/ice-book.jpg',
  },
}

export function resolveArt(themeId: string, symbolId: string): string | null {
  if (LETTER_ART[symbolId]) return LETTER_ART[symbolId]
  return THEME_ART[themeId]?.[symbolId] ?? null
}
