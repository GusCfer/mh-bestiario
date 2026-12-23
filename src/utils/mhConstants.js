export const SPECIES_PT = {
  'Elder Dragon': 'Dragão Ancião',
  'Flying Wyvern': 'Serpe Alada',
  'Bird Wyvern': 'Serpe Pássaro',
  'Fanged Beast': 'Besta Presuda',
  Leviathan: 'Leviatã',
  'Brute Wyvern': 'Serpe Bruta',
  'Fanged Wyvern': 'Serpe Presuda',
  Amphibian: 'Anfíbio',
  Carapaceon: 'Carapaceão',
  Construct: 'Construto',
  Neopteron: 'Neóptero',
  'Piscine Wyvern': 'Serpe Piscina',
  Temnoceran: 'Temnocerano',
  'Snake Wyvern': 'Serpe Serpente',
  Cephalopod: 'Cefalópode',
  'Demi Elder': 'Semi-Ancião',
  Relict: 'Relíquia',
  Relicts: 'Relíquia',
  Lynian: 'Liniano',
  '???': 'Desconhecido (???)',
  Unknown: 'Desconhecido',
};

export const ELEMENTS_META = {
  fire: {
    key: 'fire',
    label: 'Fogo',
    color: '#b83227',
    bg: 'rgba(184, 50, 39, 0.14)',
    border: 'rgba(184, 50, 39, 0.42)',
    symbol: '🔥',
  },
  water: {
    key: 'water',
    label: 'Água',
    color: '#1e6b9b',
    bg: 'rgba(30, 107, 155, 0.14)',
    border: 'rgba(30, 107, 155, 0.42)',
    symbol: '💧',
  },
  thunder: {
    key: 'thunder',
    label: 'Raio',
    color: '#b07d12',
    bg: 'rgba(196, 143, 18, 0.16)',
    border: 'rgba(176, 125, 18, 0.48)',
    symbol: '⚡',
  },
  ice: {
    key: 'ice',
    label: 'Gelo',
    color: '#2e88a6',
    bg: 'rgba(46, 136, 166, 0.14)',
    border: 'rgba(46, 136, 166, 0.42)',
    symbol: '❄️',
  },
  dragon: {
    key: 'dragon',
    label: 'Dragão',
    color: '#6e2c7a',
    bg: 'rgba(110, 44, 122, 0.15)',
    border: 'rgba(110, 44, 122, 0.45)',
    symbol: '🐉',
  },
};

export const STATUS_META = {
  poison: { key: 'poison', label: 'Veneno', color: '#7a2e8a', symbol: '☠️' },
  sleep: { key: 'sleep', label: 'Sono', color: '#2b5f8f', symbol: '🌙' },
  paralysis: { key: 'paralysis', label: 'Paralisia', color: '#a87d14', symbol: '⚡' },
  blast: { key: 'blast', label: 'Explosão', color: '#b5461b', symbol: '💥' },
  blastblight: { key: 'blastblight', label: 'Explosão', color: '#b5461b', symbol: '💥' },
  stun: { key: 'stun', label: 'Atordoar', color: '#9c6e14', symbol: '💫' },
};

export const AILMENTS_PT = {
  Fireblight: 'Praga de Fogo',
  Waterblight: 'Praga de Água',
  Thunderblight: 'Praga de Raio',
  Iceblight: 'Praga de Gelo',
  Dragonblight: 'Praga de Dragão',
  Blastblight: 'Praga Explosiva',
  Blastscourge: 'Flagelo Explosivo',
  Poison: 'Veneno',
  'Deadly Poison': 'Veneno Letal',
  'Noxious Poison': 'Veneno Nóxico',
  Paralysis: 'Paralisia',
  Sleep: 'Sono',
  Stun: 'Atordoamento',
  Bleeding: 'Sangramento',
  'Defence Down': 'Defesa Reduzida',
  'Defense Down': 'Defesa Reduzida',
  Effluvium: 'Eflúvio',
  Frenzy: 'Frenesi',
  'Frenzy Virus': 'Vírus do Frenesi',
  'Hellfireblight': 'Praga de Fogo Infernal',
  Bloodblight: 'Praga Sanguínea',
  Bubbleblight: 'Praga de Bolhas',
  Muddy: 'Enlameado',
  Snowman: 'Boneco de Neve',
  Webbed: 'Enredado',
  Soiled: 'Fedor',
  Stench: 'Fedor',
  Fatigue: 'Fadiga',
  Confusion: 'Confusão',
  Windpressure: 'Pressão de Vento',
  'Wind Pressure': 'Pressão de Vento',
  Tremor: 'Tremor',
  Roar: 'Rugido',
  Mucus: 'Muco',
  Frostbite: 'Congelamento',
  'Severe Frostbite': 'Congelamento Severo',
};

export const GAMES_META = {
  'Monster Hunter Wilds': {
    short: 'MH Wilds',
    gen: '6ª Geração',
    year: 2025,
    color: '#8a5a1e',
  },
  'Monster Hunter Rise': {
    short: 'MH Rise / Sunbreak',
    gen: '5ª Geração',
    year: 2021,
    color: '#7a2e2e',
  },
  'Monster Hunter World': {
    short: 'MH World / Iceborne',
    gen: '5ª Geração',
    year: 2018,
    color: '#2b5e4a',
  },
  'Monster Hunter Generations Ultimate': {
    short: 'MHGU',
    gen: '4ª Geração',
    year: 2017,
    color: '#324d78',
  },
  'Monster Hunter 4 Ultimate': {
    short: 'MH4U',
    gen: '4ª Geração',
    year: 2014,
    color: '#5a3d73',
  },
  'Monster Hunter 3 Ultimate': {
    short: 'MH3U',
    gen: '3ª Geração',
    year: 2011,
    color: '#1f5c73',
  },
  'Monster Hunter Freedom Unite': {
    short: 'MHFU (Gerações 1–2)',
    gen: '1ª–2ª Geração',
    year: 2008,
    color: '#6b4226',
  },
};

export const GAME_LIST = Object.keys(GAMES_META);

export function translateElement(el) {
  if (!el) return '';
  const k = el.toLowerCase();
  return ELEMENTS_META[k]?.label || el;
}

export function translateAilment(ail) {
  if (!ail) return '';
  return AILMENTS_PT[ail] || ail;
}

export function translateSpecies(sp) {
  if (!sp) return 'Desconhecido';
  return SPECIES_PT[sp] || sp;
}
