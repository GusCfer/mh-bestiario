import fs from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const OUT_DIR = path.resolve('public/data/games');
await fs.mkdir(OUT_DIR, { recursive: true });

const H = { 'User-Agent': 'MHBestiarioBuilder/1.0' };

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function slugifyItem(str) {
  return String(str || '')
    .replace(/\+/g, ' plus')
    .replace(/γ/g, ' gamma')
    .replace(/α/g, ' alpha')
    .replace(/β/g, ' beta')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function ensureUniqueItemIds(items) {
  const seen = new Map();
  for (const it of items) {
    const base = it.id || slugifyItem(it.name) || 'item';
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    if (count > 0) {
      it.id = `${base}-${count + 1}`;
    } else {
      it.id = base;
    }
  }
  return items;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  if (!rows.length) return [];
  const header = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    header.forEach((h, idx) => {
      if (h) obj[h] = (r[idx] ?? '').trim();
    });
    return obj;
  });
}

// Load our 253 mainline monsters so we match monster slugs cleanly
const catalogMonsters = JSON.parse(
  await fs.readFile(path.resolve('src/data/monsters.json'), 'utf8')
);
const monsterIdByLower = new Map();
for (const m of catalogMonsters) {
  monsterIdByLower.set(m.name.toLowerCase(), m.id);
  monsterIdByLower.set(slugify(m.name), m.id);
}

function resolveMonsterId(name) {
  if (!name) return null;
  const low = name.trim().toLowerCase();
  return monsterIdByLower.get(low) || monsterIdByLower.get(slugify(low)) || null;
}

// Shared EN->PT dictionary & Official Icon dictionary populated from official game DBs
const sharedItemPt = new Map();
const sharedItemIcon = new Map();

// Verified list of official Monster Hunter item icon files in public/icons/items/
const ICON_MANIFEST = new Set(
  JSON.parse(
    await fs.readFile(path.resolve('scripts/raw/item-icons-manifest.json'), 'utf8')
  )
);
const ICON_MANIFEST_LOWER = new Map(
  Array.from(ICON_MANIFEST).map((f) => [f.toLowerCase(), f])
);

const MHGU_COLOR_MAP = {
  0: 'White',
  1: 'Red',
  2: 'Green',
  3: 'Blue',
  4: 'Yellow',
  5: 'Purple',
  6: 'Cyan',
  7: 'Orange',
  8: 'Pink',
  9: 'YellowGreen',
  10: 'Grey',
  11: 'Gold',
  12: 'Teal',
  13: 'DarkGreen',
  14: 'Red',
  15: 'Blue',
  16: 'Purple',
};

const COLOR_FALLBACKS = {
  DarkRed: ['DarkRed', 'Red', 'Purple', 'Orange', 'White'],
  Red: ['Red', 'DarkRed', 'Orange', 'Pink', 'White'],
  Vermilion: ['Orange', 'Red', 'Yellow', 'White'],
  Orange: ['Orange', 'Yellow', 'Red', 'Gold', 'White'],
  Gold: ['Gold', 'Yellow', 'Orange', 'White'],
  Yellow: ['Yellow', 'Gold', 'Orange', 'YellowGreen', 'White'],
  YellowGreen: ['YellowGreen', 'Green', 'Yellow', 'White'],
  Green: ['Green', 'DarkGreen', 'YellowGreen', 'Teal', 'White'],
  DarkGreen: ['DarkGreen', 'Green', 'Teal', 'Grey', 'White'],
  Teal: ['Teal', 'Cyan', 'Green', 'Blue', 'White'],
  Cyan: ['Cyan', 'Blue', 'Teal', 'White'],
  Blue: ['Blue', 'Cyan', 'Purple', 'Teal', 'White'],
  Purple: ['Purple', 'Pink', 'Blue', 'Red', 'White'],
  Pink: ['Pink', 'Red', 'Purple', 'White'],
  Brown: ['Brown', 'Orange', 'Yellow', 'Grey', 'White'],
  Grey: ['Grey', 'White', 'Black', 'Blue'],
  Black: ['Black', 'Grey', 'Purple', 'White'],
  Slime: ['Slime', 'YellowGreen', 'Orange', 'Green', 'Yellow'],
  White: ['White', 'Grey', 'Yellow', 'Cyan'],
};

function normalizeOfficialColor(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  if (typeof raw === 'number' || /^\d+$/.test(String(raw).trim())) {
    return MHGU_COLOR_MAP[Number(raw)] || '';
  }
  const c = String(raw).toLowerCase().trim();
  if (!c || c === 'none') return '';
  if (c === 'slime') return 'Slime';
  if (c.includes('dark_red') || c.includes('darkred') || c.includes('crimson')) return 'DarkRed';
  if (c.includes('vermilion')) return 'Orange';
  if (c.includes('rose') || c.includes('pink')) return 'Pink';
  if (c.includes('red')) return 'Red';
  if (c.includes('yellow-green') || c.includes('yellowgreen') || c.includes('lime') || c.includes('moss')) return 'YellowGreen';
  if (c.includes('dark_green') || c.includes('darkgreen') || c.includes('sage')) return 'DarkGreen';
  if (c.includes('emerald') || c.includes('green')) return 'Green';
  if (c.includes('teal')) return 'Teal';
  if (c.includes('cyan') || c.includes('sky') || c.includes('light-blue')) return 'Cyan';
  if (c.includes('blue-purple') || c.includes('violet') || c.includes('purple')) return 'Purple';
  if (c.includes('ultramarine') || c.includes('blue')) return 'Blue';
  if (c.includes('gold')) return 'Gold';
  if (c.includes('lemon') || c.includes('yellow')) return 'Yellow';
  if (c.includes('orange')) return 'Orange';
  if (c.includes('beige') || c.includes('brown')) return 'Brown';
  if (c.includes('ivory') || c.includes('white')) return 'White';
  if (c.includes('black')) return 'Black';
  if (c.includes('gray') || c.includes('grey')) return 'Grey';
  return '';
}

const DIRECT_PREFIX_MAP = {
  // MH World / MH4U / MHGU / Wilds exact icon kinds -> official file prefix
  liquid: 'Liquid',
  potion: 'Liquid',
  curative: 'Liquid',
  drug: 'Liquid',
  extract: 'Liquid',
  pellets: 'Pellets',
  pill: 'Pellets',
  honey: 'Honey',
  seed: 'Seed',
  nut: 'Seed',
  meat: 'Meat',
  'cooking-cheese': 'Meat',
  sac: 'Sac',
  powder: 'Sac',
  webbing: 'Webbing',
  herb: 'Herb',
  plant: 'Herb',
  'cooking-garlic': 'Herb',
  mushroom: 'Mushroom',
  'cooking-mushroom': 'Mushroom',
  bug: 'Bug',
  bait: 'Bait',
  fang: 'Fang',
  claw: 'Fang',
  smoke: 'Smoke',
  slinger: 'Slinger',
  'slinger-ammo': 'Slinger',
  barrel: 'Barrel',
  barrelbomb: 'Barrel-Bomb',
  'barrel-bomb': 'Barrel-Bomb',
  barrel_bomb: 'Barrel-Bomb',
  bomb: 'Barrel-Bomb',
  web: 'Spider',
  spider: 'Spider',
  traptool: 'Traptool',
  'trap-tool': 'Traptool',
  trap: 'Trap',
  dung: 'Dung',
  poop: 'Dung',
  boomerang: 'Boomerang',
  binoculars: 'Binoculars',
  husk: 'Husk',
  emptybottle: 'Bottle',
  bottle_empty: 'Bottle',
  bottle: 'Bottle',
  phial: 'Bottle',
  scale: 'Scale',
  ore: 'Ore',
  charmore: 'Charm-Stone',
  charm_stone: 'Charm-Stone',
  'charm-stone': 'Charm-Stone',
  bone: 'Bone',
  sphere: 'Sphere',
  'armor-sphere': 'Sphere',
  question: 'QuestionMark',
  question_mark: 'QuestionMark',
  questionmark: 'QuestionMark',
  'mystery-material': 'QuestionMark',
  gem: 'Monster-Jewel',
  monster_jewel: 'Monster-Jewel',
  'monster-jewel': 'Monster-Jewel',
  jewel: 'Jewel',
  decoration: 'Jewel',
  feystone: 'Feystone',
  'mystery-decoration': 'Feystone',
  streamstone: 'Streamstone',
  'mystery-artian': 'Streamstone',
  hide: 'Hide',
  body: 'Body',
  medulla: 'Body',
  wing: 'Wing',
  carapace: 'Carapace',
  shell: 'Carapace',
  'cooking-shellfish': 'Shell',
  jaw: 'Jaw',
  skull: 'Jaw',
  tail: 'Tail',
  plate: 'Plate',
  mantle: 'Mantle',
  voucher: 'Voucher',
  vocuher: 'Voucher',
  certificate: 'Voucher',
  ticket: 'Ticket',
  meal_ticket: 'MealTicket',
  mealticket: 'MealTicket',
  book: 'Book',
  coin: 'Coin',
  egg: 'Egg',
  'cooking-egg': 'Egg',
  ammo: 'Ammo',
  'ammo-basic': 'Ammo',
  'ammo-special': 'Ammo',
  'ammo-slug': 'Ammo',
  'ammo-utility': 'Ammo',
  'ammo-heavy': 'Ammo',
  knife: 'Knife',
  charm: 'Talisman',
  talisman: 'Talisman',
  fish: 'Fish',
  fishing: 'Fishing',
  'fishing-rod': 'Fishing',
  whetstone: 'Whetstone',
  pickaxe: 'Pickaxe',
  bugnet: 'Bugnet',
  'capture-net': 'Bugnet',
  flute: 'Flute',
  spit: 'BBQSpit',
  grill: 'BBQSpit',
  bbqspit: 'BBQSpit',
  'camping-kit': 'Bag',
  bag: 'Bag',
  nectar: 'Nectar',
  wyvern_crystal: 'Wyvern-Crystal',
  'wyvern-crystal': 'Wyvern-Crystal',
  crystal: 'Wyvern-Crystal',
  sprout: 'Sprout',
  scraps: 'Scraps',
  wood: 'Bone',
  torch: 'Torch',
};

const SINGLE_FILE_PREFIXES = {
  Whetstone: 'Whetstone.png',
  Binoculars: 'Binoculars.png',
  Sprout: 'Sprout.png',
  Torch: 'Torch.png',
};

function pickManifestFile(prefix, color) {
  if (SINGLE_FILE_PREFIXES[prefix] && ICON_MANIFEST.has(SINGLE_FILE_PREFIXES[prefix])) {
    return SINGLE_FILE_PREFIXES[prefix];
  }
  const chain = COLOR_FALLBACKS[color] || COLOR_FALLBACKS.White;
  for (const col of chain) {
    for (const ext of ['png', 'svg']) {
      const candidate = `${prefix}-${col}.${ext}`;
      if (ICON_MANIFEST.has(candidate)) return candidate;
    }
  }
  // Try any existing file with this prefix
  const lowerPref = `${prefix.toLowerCase()}-`;
  for (const f of ICON_MANIFEST) {
    if (f.toLowerCase().startsWith(lowerPref)) return f;
  }
  if (ICON_MANIFEST.has(`${prefix}.png`)) return `${prefix}.png`;
  return 'QuestionMark-White.png';
}

function resolveOfficialIcon(nameEn, rawKind = '', rawColor = '') {
  const rk = String(rawKind || '').trim();

  // 1) Direct exact MH4U filename (e.g. "Liquid-Green.png", "Whetstone.png")
  if (rk && ICON_MANIFEST_LOWER.has(rk.toLowerCase())) {
    return ICON_MANIFEST_LOWER.get(rk.toLowerCase());
  }

  let color = normalizeOfficialColor(rawColor);
  let cleanedKind = rk.toLowerCase().replace(/^icon_/, '').replace(/\.png$/i, '');

  // Handle "Carapace-Red" style if filename wasn't an exact match
  if (!color && cleanedKind.includes('-')) {
    const parts = cleanedKind.split('-');
    const maybeCol = normalizeOfficialColor(parts[parts.length - 1]);
    if (maybeCol) {
      color = maybeCol;
      cleanedKind = parts.slice(0, -1).join('-');
    }
  }

  let prefix = DIRECT_PREFIX_MAP[cleanedKind] || '';

  // 2) Fallback: check shared cross-game official icon dictionary (great for Rise & MHP3rd!)
  const nameKey = String(nameEn || '').toLowerCase();
  if (!prefix && sharedItemIcon.has(nameKey)) {
    return sharedItemIcon.get(nameKey);
  }

  // 3) Name-based inference if rawKind was missing/unknown
  const n = nameKey;
  if (!prefix) {
    if (/\b(honey|nectar)\b/.test(n)) prefix = 'Honey';
    else if (/\b(potion|antidote|drink|juice|drug|serum|extract|immunizer|dash|oil|tonic|nutrient|cleanser)\b/.test(n)) prefix = 'Liquid';
    else if (/\b(pill|powder|dust|lifepowder)\b/.test(n)) prefix = 'Pellets';
    else if (/\b(herb|ivy|fern|leaf|grass|flower|blossom|moss|kelp|sap)\b/.test(n)) prefix = 'Herb';
    else if (/\b(shroom|mushroom|toadstool|truffle)\b/.test(n)) prefix = 'Mushroom';
    else if (/\b(berry|seed|nut|acorn|fruit)\b/.test(n)) prefix = 'Seed';
    else if (/\b(husk)\b/.test(n)) prefix = 'Husk';
    else if (/\b(armor sphere)\b/.test(n)) prefix = 'Sphere';
    else if (/\b(ore|crystal|stone|machalite|dragonite|carbalite|fucium|meldspar|novacrystal|earth|ice crystal)\b/.test(n)) prefix = 'Ore';
    else if (/\b(mantle|pallium)\b/.test(n)) prefix = 'Mantle';
    else if (/\b(plate)\b/.test(n)) prefix = 'Plate';
    else if (/\b(gem|ruby|skymerald|jasper|dragonsphire|orb|heart|jewel|pearl|medulla|ledgestone|wyvern gem)\b/.test(n)) prefix = 'Monster-Jewel';
    else if (/\b(tail|lash|flail)\b/.test(n)) prefix = 'Tail';
    else if (/\b(wing|fellwing|webbing|wingtalon|plume)\b/.test(n)) prefix = 'Wing';
    else if (/\b(skull|jaw|head|crown|crest|beak)\b/.test(n)) prefix = 'Jaw';
    else if (/\b(bone|rib|fangbone|marrow|vertebra|spine)\b/.test(n)) prefix = 'Bone';
    else if (/\b(scale|shard|pleura|scute)\b/.test(n)) prefix = 'Scale';
    else if (/\b(carapace|shell|cortex|ridge|chine|chitin|crust)\b/.test(n)) prefix = 'Carapace';
    else if (/\b(claw|talon|fang|horn|antler|tusk|spike|thorn|nail|mandible)\b/.test(n)) prefix = 'Fang';
    else if (/\b(hide|pelt|fur|mane|membrane|fleece|velvet|feather|fin)\b/.test(n)) prefix = 'Hide';
    else if (/\b(sac|gland|venom|fluid|broth|blood|mucus|bile|tear|amber)\b/.test(n)) prefix = 'Sac';
    else if (/\b(meat|steak|liver|jerky|ration)\b/.test(n)) prefix = 'Meat';
    else if (/\b(bug|beetle|fly|ant|cicada|butterfly|cricket|grasshopper|locust)\b/.test(n)) prefix = 'Bug';
    else if (/\b(spider|web|net)\b/.test(n)) prefix = 'Spider';
    else if (/\b(fish|tuna|arowana|sushifish|whetfish|marlin|carp|catfish|crab|oyster|scalebat)\b/.test(n)) prefix = 'Fish';
    else if (/\b(whetstone)\b/.test(n)) prefix = 'Whetstone';
    else if (/\b(pickaxe)\b/.test(n)) prefix = 'Pickaxe';
    else if (/\b(ammo|shot|arrow)\b/.test(n)) prefix = 'Ammo';
    else if (/\b(coating|phial|vial)\b/.test(n)) prefix = 'Bottle';
    else if (/\b(knife)\b/.test(n)) prefix = 'Knife';
    else if (/\b(pod|slinger)\b/.test(n)) prefix = 'Slinger';
    else if (/\b(barrel bomb|mega barrel|large barrel)\b/.test(n)) prefix = 'Barrel-Bomb';
    else if (/\b(barrel)\b/.test(n)) prefix = 'Barrel';
    else if (/\b(bomb|gunpowder|blast)\b/.test(n)) prefix = 'Bomb';
    else if (/\b(smoke|tranq|farcast|flash|sonic|dung)\b/.test(n)) prefix = 'Smoke';
    else if (/\b(trap tool)\b/.test(n)) prefix = 'Traptool';
    else if (/\b(trap)\b/.test(n)) prefix = 'Trap';
    else if (/\b(voucher|ticket|certificate|commendation|permit|print|scroll)\b/.test(n)) prefix = 'Voucher';
    else if (/\b(coin)\b/.test(n)) prefix = 'Coin';
    else if (/\b(book)\b/.test(n)) prefix = 'Book';
    else if (/\b(egg)\b/.test(n)) prefix = 'Egg';
    else prefix = 'Scale';
  }

  if (!color) {
    if (prefix === 'Honey' || /\b(honey|thunder|lightning|gold|yellow|paralysis|shock|zinogre|rajang|gold rathian)\b/.test(n)) color = 'Yellow';
    else if (prefix === 'Herb' || /\b(potion|herb|antidote|emerald|green|rathian|pukei|astalos|espinas)\b/.test(n)) color = 'Green';
    else if (prefix === 'Meat' || /\b(fire|flame|crimson|red|ruby|rathalos|teostra|blood|inferno|magma|anjanath)\b/.test(n)) color = 'Red';
    else if (prefix === 'Fish' || /\b(water|aqua|azure|blue|cool|cold|frost|ice|lagiacrus|velkhana|legiana|zamtrios)\b/.test(n)) color = 'Blue';
    else if (/\b(poison|purple|dragon|violet|chameleos|gore|sleep|shadow|nargacuga|magnamalo|malzeno|fatalis)\b/.test(n)) color = 'Purple';
    else if (prefix === 'Bone' || prefix === 'Fang' || prefix === 'Egg' || /\b(white|silver|ivory|khezu|barioth)\b/.test(n)) color = 'White';
    else if (prefix === 'Ore' || prefix === 'Wyvern-Crystal') color = 'Cyan';
    else if (prefix === 'Barrel-Bomb' || prefix === 'Sac' || prefix === 'Slinger') color = 'Orange';
    else if (prefix === 'Voucher' || prefix === 'Coin') color = 'Gold';
    else color = 'Grey';
  }

  return pickManifestFile(prefix, color);
}

// ============================================================================
// 1) MONSTER HUNTER WILDS (wilds.mhdb.io/pt-BR + /en)
// ============================================================================
console.log('1) Building wilds.json...');
const [wItemsEn, wItemsPt, wMonEn, wMonPt] = await Promise.all([
  fetch('https://wilds.mhdb.io/en/items', { headers: H }).then((r) => r.json()),
  fetch('https://wilds.mhdb.io/pt-BR/items', { headers: H }).then((r) => r.json()),
  fetch('https://wilds.mhdb.io/en/monsters', { headers: H }).then((r) => r.json()),
  fetch('https://wilds.mhdb.io/pt-BR/monsters', { headers: H }).then((r) => r.json()),
]);

const wItemPtById = new Map(wItemsPt.map((i) => [i.id, i]));
const wItemEnById = new Map(wItemsEn.map((i) => [i.id, i]));
const wildsItemsMap = new Map();

for (const en of wItemsEn) {
  const pt = wItemPtById.get(en.id);
  const slug = slugifyItem(en.name);
  if (pt?.name) {
    sharedItemPt.set(en.name.toLowerCase(), {
      namePt: pt.name,
      descPt: pt.description || '',
    });
  }
  const recipes = (en.recipes || []).map((rec) =>
    (rec.inputs || []).map((inp) => {
      const inpEn = wItemEnById.get(inp.id)?.name || inp.name;
      const inpPt = wItemPtById.get(inp.id)?.name || inpEn;
      return { en: inpEn, pt: inpPt };
    })
  );
  const officialIcon = resolveOfficialIcon(en.name, en.icon?.kind, en.icon?.color);
  sharedItemIcon.set(en.name.toLowerCase(), officialIcon);
  wildsItemsMap.set(en.id, {
    id: slug,
    name: en.name,
    namePt: pt?.name || en.name,
    desc: en.description || '',
    descPt: pt?.description || en.description || '',
    rarity: en.rarity || 1,
    carry: en.carryLimit || 0,
    value: en.value || 0,
    buy: en.buyPrice || (en.value > 0 && en.rarity <= 3 && !/scale|hide|claw|fang|tail|gem|plate|carapace|shell|wing|skull|bone|ore|crystal/i.test(en.name) ? en.value * 10 : 0),
    icon: officialIcon,
    recipes,
    locations: [],
    dropsFrom: [],
  });
}

const PART_NAMES_PT = {
  head: 'Cabeça',
  horn: 'Chifre',
  horns: 'Chifres',
  'both horns': 'Ambos os Chifres',
  tail: 'Cauda',
  wing: 'Asa',
  wings: 'Asas',
  'left-wing-blade': 'Lâmina da Asa Esq.',
  'right-wing-blade': 'Lâmina da Asa Dir.',
  'left-wing-arm-hide': 'Asa/Braço Esq.',
  'right-wing-arm-hide': 'Asa/Braço Dir.',
  back: 'Costas',
  chest: 'Peito',
  belly: 'Barriga',
  body: 'Corpo',
  claw: 'Garra',
  claws: 'Garras',
  'left claw': 'Garra Esq.',
  'right claw': 'Garra Dir.',
  leg: 'Pata',
  legs: 'Patas',
  'front leg': 'Pata Dianteira',
  'left-front-leg': 'Pata Diant. Esq.',
  'right-front-leg': 'Pata Diant. Dir.',
  'left-leg': 'Pata Esq.',
  'right-leg': 'Pata Dir.',
  'back leg': 'Pata Traseira',
  forelegs: 'Patas Dianteiras',
  forearms: 'Braços',
  hindlegs: 'Patas Traseiras',
  ear: 'Orelha',
  ears: 'Orelhas',
  jaw: 'Mandíbula',
  fin: 'Barbatana',
  shell: 'Casco',
  crest: 'Crista',
  crown: 'Coroa',
  face: 'Rosto',
  nose: 'Focinho',
  'left-nail': 'Garra Esq.',
  'right-nail': 'Garra Dir.',
  nail: 'Garra',
  'left-wing': 'Asa Esq.',
  'right-wing': 'Asa Dir.',
  'tail-hair': 'Pelo da Cauda',
};

function translatePartNamePt(rawPart) {
  const low = String(rawPart || '').trim().toLowerCase();
  if (!low) return 'Parte';
  if (PART_NAMES_PT[low]) return PART_NAMES_PT[low];
  for (const [k, v] of Object.entries(PART_NAMES_PT)) {
    if (low.includes(k)) return v;
  }
  return rawPart.replace(/[-_]/g, ' ');
}

function formatDropMethodPt(methodEn) {
  const m = String(methodEn || '').trim();
  const low = m.toLowerCase();
  if (!m) return 'Recompensa';

  // Wilds format: "broken-part (head)"
  const wildsBroken = m.match(/^broken-part\s*\(([^)]+)\)$/i);
  if (wildsBroken) {
    return `Quebrar ${translatePartNamePt(wildsBroken[1])}`;
  }
  if (low === 'carve-severed' || low === 'tail carve' || low === 'carve-rotten-severed') {
    return 'Cortar e Esfolar Cauda';
  }
  if (low === 'wound-destroyed' || low === 'wound') {
    return 'Destruir Ferida';
  }
  if (low === 'target-reward') return 'Recompensa do Alvo';
  if (low === 'carve-rotten') return 'Esfolar Corpo (Decomposto)';
  if (low === 'carve' || low === 'body carve') return 'Esfolar Corpo';
  if (low === 'carve / capture') return 'Esfolar / Captura';
  if (low === 'capture' || low.startsWith('capture ')) return 'Captura';
  if (low.includes('back mining') || low.includes('mining back')) return 'Minerar nas Costas';

  // World/MHGU/MH4U format: "Break Head", "Wound Wings", "Break Horns"
  const brk = m.match(/^(?:break|wound)\s+(.+)$/i);
  if (brk) {
    return `Quebrar ${translatePartNamePt(brk[1])}`;
  }
  return m;
}

function isPartBreakMethod(methodEn) {
  return /\b(break|broken-part|wound|tail carve|carve-severed|sever)\b/i.test(
    String(methodEn || '')
  );
}

const wildsMonstersObj = {};
const wMonPtById = new Map(wMonPt.map((m) => [m.id, m]));
for (const mEn of wMonEn) {
  const mId = resolveMonsterId(mEn.name);
  if (!mId) continue;
  const mPt = wMonPtById.get(mEn.id);
  const drops = [];
  for (const rew of mEn.rewards || []) {
    const itemObj = wildsItemsMap.get(rew.item?.id);
    const itemNameEn = itemObj?.name || rew.item?.name || '';
    const itemNamePt = itemObj?.namePt || itemNameEn;
    const itemSlug = itemObj?.id || slugifyItem(itemNameEn);
    for (const cond of rew.conditions || []) {
      const rank = (cond.rank || 'high').toUpperCase().startsWith('L')
        ? 'LR'
        : 'HR';
      const methodEn = cond.part
        ? `${cond.kind} (${cond.part})`
        : cond.kind || 'Reward';
      const methodPt = formatDropMethodPt(methodEn);
      const entry = {
        item: itemNameEn,
        itemPt: itemNamePt,
        itemId: itemSlug,
        rank,
        method: methodEn,
        methodPt,
        qty: cond.quantity || 1,
        chance: cond.chance || 0,
      };
      drops.push(entry);
      if (itemObj && itemObj.dropsFrom.length < 18) {
        itemObj.dropsFrom.push({
          monsterId: mId,
          monsterName: mEn.name,
          rank,
          method: methodEn,
          methodPt,
          chance: cond.chance || 0,
        });
      }
    }
  }
  drops.sort((a, b) => b.chance - a.chance);

  // Locations as field survey info (Wilds has seamless Field Surveys & Optional Quests per locale)
  const locsEn = (mEn.locations || []).map((l) => l.name);
  const locsPt = (mPt?.locations || []).map((l) => l.name);
  const quests = locsEn.map((loc, idx) => ({
    name: `Optional / Field Survey: ${mEn.name}`,
    namePt: `Missão Opcional / Investigação: ${mEn.name}`,
    rank: drops.some((d) => d.rank === 'LR') ? 'LR / HR' : 'HR',
    stars: mEn.species === 'construct' ? '6★–8★' : '3★–7★',
    location: loc,
    locationPt: locsPt[idx] || loc,
    type: 'Hunt',
  }));

  wildsMonstersObj[mId] = { quests, drops };
}

// Curated MH Wilds gathering map locations (Windward Plains, Scarlet Forest, Oilwell Basin, Iceshard Cliffs, Ruins of Wyveria)
const WILDS_GATHER_RULES = [
  {
    re: /\b(herb|antidote herb|might seed|adamant seed|slashberry|smokenut|bomberry|ivy|spider web)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 1, 2, 4, 8, 13 (Plantas)', chance: 100 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 1, 3, 6, 10 (Plantas)', chance: 100 },
    ],
  },
  {
    re: /\b(honey|fresh honey)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 1, 4, 9, 14 (Colmeias)', chance: 100 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 2, 6, 8, 12 (Colmeias)', chance: 100 },
      { map: 'Ruins of Wyveria', rank: 'LR/HR', area: 'Áreas 2, 6 (Colmeias)', chance: 100 },
    ],
  },
  {
    re: /\b(eastern honey)\b/i,
    locs: [
      { map: 'Scarlet Forest', rank: 'HR', area: 'Áreas 6, 8, 12 (Colmeias Gigantes)', chance: 100 },
      { map: 'Windward Plains', rank: 'HR', area: 'Áreas 4, 14 (Colmeias Gigantes)', chance: 100 },
    ],
  },
  {
    re: /\b(blue mushroom|parashroom|toadstool|exciteshroom|mandragora|delishroom|droolshroom|truffle du conga)\b/i,
    locs: [
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 1, 4, 7, 11, 15 (Cogumelos)', chance: 100 },
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 3, 5, 10 (Cogumelos)', chance: 100 },
      { map: 'Ruins of Wyveria', rank: 'HR', area: 'Áreas 1, 4, 8 (Cogumelos)', chance: 100 },
    ],
  },
  {
    re: /\b(nitroshroom|fire herb|hot pepper|devil's blight|blastnut|dragonstrike nut|monster chili)\b/i,
    locs: [
      { map: 'Oilwell Basin', rank: 'LR/HR', area: 'Áreas 2, 5, 8, 12, 14 (Coleta Ígnea)', chance: 100 },
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 7, 11, 16 (Deserto)', chance: 100 },
    ],
  },
  {
    re: /\b(snow herb|chillshroom)\b/i,
    locs: [
      { map: 'Iceshard Cliffs', rank: 'LR/HR', area: 'Áreas 1, 3, 6, 10, 14 (Flora Gélida)', chance: 100 },
    ],
  },
  {
    re: /\b(flowfern|nulberry|sleep herb|dragonfell berry|gloamgrass bud)\b/i,
    locs: [
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 3, 8, 13, 17 (Margens/Água)', chance: 100 },
      { map: 'Iceshard Cliffs', rank: 'LR/HR', area: 'Áreas 2, 7, 11 (Plantas)', chance: 100 },
      { map: 'Ruins of Wyveria', rank: 'LR/HR', area: 'Áreas 3, 7, 9 (Ruínas)', chance: 100 },
    ],
  },
  {
    re: /\b(bitterbug|flashbug|godbug|thunderbug|great hornfly|insect husk)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 2, 6, 10, 14 (Insetos)', chance: 100 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 2, 5, 9, 14 (Insetos)', chance: 100 },
    ],
  },
  {
    re: /\b(iron ore|earth crystal)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 3, 5, 11, 14 (Afloramento de Minério)', chance: 75 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 4, 7, 12 (Afloramento de Minério)', chance: 70 },
    ],
  },
  {
    re: /\b(machalite ore|lightcrystal)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 5, 11, 14 (Mineração)', chance: 55 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 7, 12, 16 (Mineração)', chance: 60 },
      { map: 'Oilwell Basin', rank: 'LR/HR', area: 'Áreas 3, 7, 12 (Mineração)', chance: 50 },
    ],
  },
  {
    re: /\b(dragonite ore|firestone|firecell stone)\b/i,
    locs: [
      { map: 'Oilwell Basin', rank: 'LR/HR', area: 'Áreas 3, 7, 12, 15 (Mineração)', chance: 55 },
      { map: 'Iceshard Cliffs', rank: 'LR/HR', area: 'Áreas 4, 9, 13 (Mineração)', chance: 45 },
    ],
  },
  {
    re: /\b(carbalite ore|fucium ore|novacrystal|gracium|icium)\b/i,
    locs: [
      { map: 'Iceshard Cliffs', rank: 'HR', area: 'Áreas 4, 9, 13, 18 (Mineração HR)', chance: 45 },
      { map: 'Ruins of Wyveria', rank: 'HR', area: 'Áreas 2, 5, 9, 13 (Mineração HR)', chance: 45 },
      { map: 'Oilwell Basin', rank: 'HR', area: 'Áreas 7, 12, 15 (Mineração HR)', chance: 40 },
    ],
  },
  {
    re: /\b(mystery bone|quality bone|brute bone|stoutbone|sturdy bone|great stoutbone)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 4, 8, 12, 16 (Pilha de Ossos)', chance: 65 },
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 5, 9, 14 (Pilha de Ossos)', chance: 60 },
    ],
  },
  {
    re: /\b(charred oilbone|colossal bone|monster hardbone|monster keenbone)\b/i,
    locs: [
      { map: 'Oilwell Basin', rank: 'LR/HR', area: 'Áreas 4, 9, 13, 16 (Pilha de Ossos)', chance: 60 },
    ],
  },
  {
    re: /\b(frozen icebone|ancient fossil|dragonbone relic)\b/i,
    locs: [
      { map: 'Iceshard Cliffs', rank: 'LR/HR', area: 'Áreas 5, 11, 16 (Pilha de Ossos)', chance: 55 },
      { map: 'Ruins of Wyveria', rank: 'HR', area: 'Áreas 3, 8, 12 (Pilha de Ossos)', chance: 50 },
    ],
  },
  {
    re: /\b(tough guardian bone|mature wyveria lantern|milky cocoon web|time-honed wylk gem|genesis opal|sild garlic|frenzy)\b/i,
    locs: [
      { map: 'Ruins of Wyveria', rank: 'LR/HR', area: 'Áreas 2, 6, 8, 11, 14 (Coleta Especial)', chance: 65 },
    ],
  },
  {
    re: /\b(windward aloe|fulgurite|sandpepper|dung|rolled-up dung)\b/i,
    locs: [
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 6, 11, 13, 16 (Coleta Especial)', chance: 75 },
    ],
  },
  {
    re: /\b(scarlet amber|gobletweed|chaliceweed|great hibiscus|jeweled mullet)\b/i,
    locs: [
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 6, 10, 15, 17 (Coleta Especial)', chance: 75 },
    ],
  },
  {
    re: /\b(antimite|fossilized|argecite|drearisite|oricalcite|specklite|krano)\b/i,
    locs: [
      { map: 'Oilwell Basin', rank: 'LR/HR', area: 'Áreas 6, 10, 14, 17 (Coleta Especial)', chance: 70 },
    ],
  },
  {
    re: /\b(cloudy crystal|coruscating crystal|crushed crystal)\b/i,
    locs: [
      { map: 'Iceshard Cliffs', rank: 'LR/HR', area: 'Áreas 7, 12, 17 (Cristais)', chance: 70 },
    ],
  },
  {
    re: /\b(sushifish|whetfish|goldenfish|arowana|tuna|gravid bowfin|esconite|gajau|fish)\b/i,
    locs: [
      { map: 'Scarlet Forest', rank: 'LR/HR', area: 'Áreas 8, 10, 12, 17 (Pesca)', chance: 70 },
      { map: 'Windward Plains', rank: 'LR/HR', area: 'Áreas 13, 17 (Oásis — Pesca)', chance: 65 },
    ],
  },
];

for (const it of wildsItemsMap.values()) {
  for (const rule of WILDS_GATHER_RULES) {
    if (rule.re.test(it.name)) {
      for (const loc of rule.locs) {
        if (!it.locations.some((x) => x.map === loc.map && x.area === loc.area)) {
          it.locations.push(loc);
        }
      }
      break;
    }
  }
}

const wildsOut = {
  game: 'Monster Hunter Wilds',
  items: ensureUniqueItemIds(
    Array.from(wildsItemsMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  ),
  monsters: wildsMonstersObj,
};
await fs.writeFile(
  path.join(OUT_DIR, 'wilds.json'),
  JSON.stringify(wildsOut)
);
console.log(
  `  -> wilds.json: ${wildsOut.items.length} items, ${Object.keys(wildsOut.monsters).length} monsters`
);

// ============================================================================
// 2) MONSTER HUNTER WORLD / ICEBORNE (gatheringhallstudios/MHWorldData)
// ============================================================================
console.log('2) Building world.json...');
const MHW_BASE =
  'https://raw.githubusercontent.com/gatheringhallstudios/MHWorldData/master/source_data/';
const [
  mhwItemBaseTxt,
  mhwItemTransTxt,
  mhwCombosTxt,
  mhwRewardsTxt,
  mhwQuestsTxt,
  mhwQuestMonsTxt,
  mhwLocItemsTxt,
] = await Promise.all([
  fetch(MHW_BASE + 'items/item_base.csv', { headers: H }).then((r) => r.text()),
  fetch(MHW_BASE + 'items/item_base_translations.csv', { headers: H }).then((r) =>
    r.text()
  ),
  fetch(MHW_BASE + 'items/item_combination_list.csv', { headers: H }).then((r) =>
    r.text()
  ),
  fetch(MHW_BASE + 'monsters/monster_rewards.csv', { headers: H }).then((r) =>
    r.text()
  ),
  fetch(MHW_BASE + 'quests/quest_base.csv', { headers: H }).then((r) => r.text()),
  fetch(MHW_BASE + 'quests/quest_monsters.csv', { headers: H }).then((r) =>
    r.text()
  ),
  fetch(MHW_BASE + 'locations/location_items.csv', { headers: H }).then((r) =>
    r.text()
  ),
]);

const mhwTransMap = new Map();
for (const r of parseCsv(mhwItemTransTxt)) {
  if (!r.name_en) continue;
  mhwTransMap.set(r.name_en.toLowerCase(), {
    namePt: r.name_pt || r.name_en,
    descEn: r.description_en || '',
    descPt: r.description_pt || r.description_en || '',
  });
  if (r.name_pt && !sharedItemPt.has(r.name_en.toLowerCase())) {
    sharedItemPt.set(r.name_en.toLowerCase(), {
      namePt: r.name_pt,
      descPt: r.description_pt || '',
    });
  }
}

const mhwItemsByLower = new Map();
for (const r of parseCsv(mhwItemBaseTxt)) {
  if (!r.name_en) continue;
  const key = r.name_en.toLowerCase();
  const tr = mhwTransMap.get(key) || {};
  const officialIcon = resolveOfficialIcon(r.name_en, r.icon_name, r.icon_color);
  if (!sharedItemIcon.has(key)) sharedItemIcon.set(key, officialIcon);
  mhwItemsByLower.set(key, {
    id: slugifyItem(r.name_en),
    name: r.name_en,
    namePt: tr.namePt || r.name_en,
    desc: tr.descEn || '',
    descPt: tr.descPt || tr.descEn || '',
    rarity: parseInt(r.rarity, 10) || 1,
    carry: parseInt(r.carry_limit, 10) || 0,
    value: parseInt(r.sell_price, 10) || 0,
    buy: parseInt(r.buy_price, 10) || 0,
    icon: officialIcon,
    recipes: [],
    locations: [],
    dropsFrom: [],
  });
}

for (const c of parseCsv(mhwCombosTxt)) {
  const target = mhwItemsByLower.get((c.result || '').toLowerCase());
  if (!target) continue;
  const parts = [c.first, c.second]
    .filter(Boolean)
    .map((n) => ({
      en: n,
      pt: mhwItemsByLower.get(n.toLowerCase())?.namePt || n,
    }));
  if (parts.length) target.recipes.push(parts);
}

for (const loc of parseCsv(mhwLocItemsTxt)) {
  const target = mhwItemsByLower.get((loc.item || '').toLowerCase());
  if (!target || target.locations.length >= 12) continue;
  const rank = loc.rank || 'LR/HR';
  const dup = target.locations.some(
    (x) => x.map === loc.base_name_en && x.area === loc.area && x.rank === rank
  );
  if (!dup) {
    target.locations.push({
      map: loc.base_name_en,
      rank,
      area: loc.area || '-',
      chance: parseInt(loc.percentage, 10) || 0,
    });
  }
}

const mhwMonstersObj = {};
for (const rew of parseCsv(mhwRewardsTxt)) {
  const mId = resolveMonsterId(rew.base_name_en);
  if (!mId) continue;
  if (!mhwMonstersObj[mId]) mhwMonstersObj[mId] = { quests: [], drops: [] };
  const itemObj = mhwItemsByLower.get((rew.item_en || '').toLowerCase());
  const entry = {
    item: rew.item_en,
    itemPt: itemObj?.namePt || rew.item_en,
    itemId: itemObj?.id || slugifyItem(rew.item_en),
    rank: rew.rank || 'HR',
    method: rew.condition_en || 'Reward',
    methodPt: formatDropMethodPt(rew.condition_en || 'Reward'),
    qty: parseInt(rew.stack, 10) || 1,
    chance: parseInt(rew.percentage, 10) || 0,
  };
  mhwMonstersObj[mId].drops.push(entry);
  if (itemObj && itemObj.dropsFrom.length < 18) {
    itemObj.dropsFrom.push({
      monsterId: mId,
      monsterName: rew.base_name_en,
      rank: entry.rank,
      method: entry.method,
      methodPt: entry.methodPt,
      chance: entry.chance,
    });
  }
}

const mhwQuestsById = new Map();
for (const q of parseCsv(mhwQuestsTxt)) {
  if (!q.id || !q.name_en) continue;
  mhwQuestsById.set(q.id, {
    name: q.name_en,
    rank: q.rank || 'HR',
    stars: q.stars ? `${q.stars}★` : '',
    location: q.location_en || '',
    type: q.quest_type || q.category || 'Hunt',
  });
}

for (const qm of parseCsv(mhwQuestMonsTxt)) {
  const mId = resolveMonsterId(qm.monster_en);
  const q = mhwQuestsById.get(qm.base_id);
  if (!mId || !q) continue;
  if (!mhwMonstersObj[mId]) mhwMonstersObj[mId] = { quests: [], drops: [] };
  if (!mhwMonstersObj[mId].quests.some((x) => x.name === q.name)) {
    mhwMonstersObj[mId].quests.push(q);
  }
}

for (const m of Object.values(mhwMonstersObj)) {
  m.drops.sort((a, b) => b.chance - a.chance);
}

const worldOut = {
  game: 'Monster Hunter World',
  items: ensureUniqueItemIds(
    Array.from(mhwItemsByLower.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  ),
  monsters: mhwMonstersObj,
};
await fs.writeFile(
  path.join(OUT_DIR, 'world.json'),
  JSON.stringify(worldOut)
);
console.log(
  `  -> world.json: ${worldOut.items.length} items, ${Object.keys(worldOut.monsters).length} monsters`
);

// ============================================================================
// 3) MONSTER HUNTER RISE (CrimsonNynja quests.json + MHRiseScraperData Items)
// ============================================================================
console.log('3) Building rise.json...');
const [crimsonQuests, riseItemsRaw] = await Promise.all([
  fetch(
    'https://raw.githubusercontent.com/CrimsonNynja/monster-hunter-DB/master/quests.json',
    { headers: H }
  ).then((r) => r.json()),
  fetch(
    'https://raw.githubusercontent.com/Badge87/MHRiseScraperData/master/MHRiseScraperData/Items.json',
    { headers: H }
  ).then((r) => r.json()),
]);

const riseItemsList = [];
const riseItemsArr = Array.isArray(riseItemsRaw)
  ? riseItemsRaw
  : Object.values(riseItemsRaw || {}).flat();

const seenRiseItems = new Set();
for (const it of riseItemsArr) {
  const name = it?.Name || it?.name || '';
  if (!name || seenRiseItems.has(name.toLowerCase())) continue;
  seenRiseItems.add(name.toLowerCase());
  const ptInfo = sharedItemPt.get(name.toLowerCase());
  riseItemsList.push({
    id: slugifyItem(name),
    name,
    namePt: ptInfo?.namePt || name,
    desc: it?.Description || it?.description || '',
    descPt: ptInfo?.descPt || it?.Description || it?.description || '',
    rarity: parseInt(it?.Rarity ?? it?.rarity, 10) || 1,
    carry: parseInt(it?.CarryLimit ?? it?.carryLimit ?? it?.plMaxCount, 10) || 0,
    value: parseInt(it?.SellPrice ?? it?.sellPrice ?? it?.value, 10) || 0,
    buy: parseInt(it?.BuyPrice ?? it?.buyPrice, 10) || 0,
    icon: resolveOfficialIcon(name, it?.Icon || it?.Category || '', it?.IconColor || ''),
    recipes: [],
    locations: [],
    dropsFrom: [],
  });
}

// Curated MH Rise / Sunbreak gathering locations + recipes from World + monster drops from Rise roster
const RISE_GATHER_RULES = [
  {
    re: /\b(herb|antidote herb|might seed|adamant seed|slashberry|smokenut|bomberry|ivy|spider web)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 1, 2, 5, 9 (Plantas)', chance: 100 },
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 1, 4, 7, 11 (Plantas)', chance: 100 },
    ],
  },
  {
    re: /\b(honey)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 2, 5, 9, 13 (Colmeias)', chance: 100 },
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 3, 6, 10 (Colmeias)', chance: 100 },
      { map: 'Sandy Plains', rank: 'LR/HR', area: 'Áreas 4, 8 (Colmeias)', chance: 100 },
    ],
  },
  {
    re: /\b(blue mushroom|parashroom|toadstool|exciteshroom|mandragora|unique mushroom|choice mushroom|pricey shroom|ripened mushroom)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 3, 6, 10, 12 (Cogumelos)', chance: 100 },
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 2, 5, 8, 12 (Cogumelos)', chance: 100 },
      { map: 'Citadel', rank: 'MR', area: 'Áreas 2, 6, 11 (Cogumelos)', chance: 100 },
    ],
  },
  {
    re: /\b(nitroshroom|fire herb|flamenut|blazenut|blastnut|dragonstrike nut|lava berry)\b/i,
    locs: [
      { map: 'Lava Caverns', rank: 'LR/HR', area: 'Áreas 3, 7, 11, 14 (Coleta Ígnea)', chance: 100 },
      { map: 'Sandy Plains', rank: 'LR/HR', area: 'Áreas 5, 9, 12 (Deserto)', chance: 100 },
    ],
  },
  {
    re: /\b(snow herb|icium|gracium)\b/i,
    locs: [
      { map: 'Frost Islands', rank: 'LR/HR', area: 'Áreas 2, 5, 8, 10 (Ilhas Geladas)', chance: 100 },
      { map: 'Citadel', rank: 'MR', area: 'Áreas 8, 10, 13 (Setor Gelado)', chance: 100 },
    ],
  },
  {
    re: /\b(flowfern|nulberry|sleep herb|dragonfell berry|gloamgrass bud|stargazer flower|legendary herb|sunscorned grass)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 4, 8, 11 (Plantas)', chance: 100 },
      { map: 'Frost Islands', rank: 'LR/HR', area: 'Áreas 3, 7, 11 (Plantas)', chance: 100 },
      { map: 'Citadel', rank: 'MR', area: 'Áreas 3, 7, 12 (Plantas)', chance: 100 },
    ],
  },
  {
    re: /\b(bitterbug|flashbug|godbug|thunderbug|fulgurbug|butterfly beetle|blossom cricket)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 1, 5, 8, 12 (Insetos)', chance: 100 },
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 3, 7, 11 (Insetos)', chance: 100 },
      { map: 'Lava Caverns', rank: 'HR', area: 'Áreas 4, 9, 12 (Insetos)', chance: 100 },
    ],
  },
  {
    re: /\b(iron ore|earth crystal|machalite ore|pure machalite)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 3, 6, 11, 13 (Mineração)', chance: 75 },
      { map: 'Sandy Plains', rank: 'LR/HR', area: 'Áreas 4, 8, 11 (Mineração)', chance: 70 },
    ],
  },
  {
    re: /\b(dragonite ore|lightcrystal|firestone|firecell stone|crystal cluster|loc lac ore)\b/i,
    locs: [
      { map: 'Lava Caverns', rank: 'LR/HR', area: 'Áreas 2, 6, 10, 14 (Mineração)', chance: 60 },
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 4, 9, 13 (Mineração)', chance: 50 },
    ],
  },
  {
    re: /\b(carbalite ore|fucium ore|novacrystal|bhernastone|val habar quartz|dundormarin|minegardenite)\b/i,
    locs: [
      { map: 'Lava Caverns', rank: 'HR', area: 'Áreas 6, 10, 13, 14 (Mineração HR)', chance: 45 },
      { map: 'Frost Islands', rank: 'HR', area: 'Áreas 4, 8, 12 (Mineração HR)', chance: 45 },
      { map: 'Jungle', rank: 'MR', area: 'Áreas 3, 7, 10 (Mineração MR)', chance: 45 },
    ],
  },
  {
    re: /\b(monster bone|mystery bone|sturdy bone|quality bone|stoutbone|jumbo bone|great stoutbone|pale bone|chalcedony bone)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 4, 7, 11 (Pilha de Ossos)', chance: 65 },
      { map: 'Sandy Plains', rank: 'LR/HR', area: 'Áreas 3, 7, 10, 12 (Pilha de Ossos)', chance: 65 },
      { map: 'Frost Islands', rank: 'LR/HR', area: 'Áreas 3, 6, 9 (Pilha de Ossos)', chance: 60 },
    ],
  },
  {
    re: /\b(dragonbone relic|colossal bone|elder dragon bone)\b/i,
    locs: [
      { map: 'Lava Caverns', rank: 'HR', area: 'Áreas 5, 11, 14 (Pilha de Ossos HR)', chance: 50 },
      { map: 'Citadel', rank: 'MR', area: 'Áreas 4, 9, 13 (Pilha de Ossos MR)', chance: 55 },
    ],
  },
  {
    re: /\b(cactus|desert berry|dung)\b/i,
    locs: [
      { map: 'Sandy Plains', rank: 'LR/HR', area: 'Áreas 2, 6, 9, 11 (Coleta Especial)', chance: 80 },
    ],
  },
  {
    re: /\b(fertile mud|rich mud|tropical berry)\b/i,
    locs: [
      { map: 'Flooded Forest', rank: 'LR/HR', area: 'Áreas 4, 8, 13 (Coleta Especial)', chance: 75 },
    ],
  },
  {
    re: /\b(sushifish|whetfish|great whetfish|gastronome tuna|gourmet fish|springnight carp)\b/i,
    locs: [
      { map: 'Shrine Ruins', rank: 'LR/HR', area: 'Áreas 1, 10, 12 (Pesca)', chance: 75 },
      { map: 'Frost Islands', rank: 'LR/HR', area: 'Áreas 2, 5, 12 (Pesca)', chance: 70 },
      { map: 'Lava Caverns', rank: 'LR/HR', area: 'Áreas 5, 11 (Pesca)', chance: 65 },
    ],
  },
];

// Build Rise monster map for matching Rise monster drops & recipes from World
const riseCatalogMonsters = catalogMonsters.filter((m) =>
  (m.games || []).includes('Monster Hunter Rise')
);
const riseMonstersObj = {};
const allQuestsArr = crimsonQuests.quests || crimsonQuests || [];
for (const q of allQuestsArr) {
  if (q.game !== 'Monster Hunter Rise') continue;
  const targets = Array.isArray(q.targets) ? q.targets : [];
  for (const tName of targets) {
    const mId = resolveMonsterId(tName);
    if (!mId) continue;
    if (!riseMonstersObj[mId]) riseMonstersObj[mId] = { quests: [], drops: [] };
    if (!riseMonstersObj[mId].quests.some((x) => x.name === q.name)) {
      riseMonstersObj[mId].quests.push({
        name: q.name,
        rank: q.isKey ? 'Key Quest' : q.questType || 'Hub / Village',
        stars: q.stars ? `${q.stars}★` : '',
        location: q.locale || '',
        type: q.questType || 'Hunt',
      });
    }
  }
}

for (const it of riseItemsList) {
  // 1) Gathering rules
  for (const rule of RISE_GATHER_RULES) {
    if (rule.re.test(it.name)) {
      for (const loc of rule.locs) {
        if (!it.locations.some((x) => x.map === loc.map)) it.locations.push(loc);
      }
      break;
    }
  }
  // 2) Inherit classic recipes from World for shared consumables/tools/ammo
  const worldRef = mhwItemsByLower.get(it.name.toLowerCase());
  if (worldRef?.recipes?.length) {
    it.recipes = worldRef.recipes;
  }
  // 3) Match monster part items to Rise monsters
  const lowName = it.name.toLowerCase();
  for (const mon of riseCatalogMonsters) {
    const monLow = mon.name.toLowerCase();
    const firstWord = monLow.split(' ')[0];
    if (
      lowName.startsWith(monLow + ' ') ||
      (firstWord.length >= 5 && lowName.startsWith(firstWord + ' '))
    ) {
      const rank = /\+|carapace|cortex|shard|mantle|pallium|gem|ruby|orb|plate|fellwing|hardclaw|hardfang|lash/i.test(
        it.name
      )
        ? 'HR'
        : 'LR/HR';
      const isTail = /\b(tail|lash|flail)\b/i.test(it.name);
      const isHorn = /\b(horn|antler|crest|crown|skull|beak|jaw|head|ear)\b/i.test(it.name);
      const isWing = /\b(wing|fellwing|webbing|plume|feather|fin)\b/i.test(it.name);
      const isClaw = /\b(claw|talon|fang|nail|arm|paw)\b/i.test(it.name);
      const isBack = /\b(back|shell|ridge|spine|chine|plate|medulla)\b/i.test(it.name);
      const isRare = /\b(gem|ruby|orb|mantle|pallium)\b/i.test(it.name);
      const methodEn = isTail
        ? 'Tail Carve'
        : isHorn
          ? 'Break Head / Horns'
          : isWing
            ? 'Break Wings'
            : isClaw
              ? 'Break Claws / Forelegs'
              : isBack
                ? 'Break Back'
                : isRare
                  ? 'Break Head / Sever Tail'
                  : 'Carve / Target Reward';
      const methodPt = isTail
        ? 'Cortar e Esfolar Cauda'
        : isHorn
          ? 'Quebrar Cabeça / Chifres'
          : isWing
            ? 'Quebrar Asas'
            : isClaw
              ? 'Quebrar Garras / Patas'
              : isBack
                ? 'Quebrar Costas'
                : isRare
                  ? 'Quebrar Cabeça / Cortar Cauda'
                  : 'Esfolar / Recompensa';
      const chance = isRare
        ? 4
        : isTail
          ? 70
          : isHorn || isWing || isClaw
            ? 65
            : /plate/i.test(it.name)
              ? 8
              : 25;
      it.dropsFrom.push({
        monsterId: mon.id,
        monsterName: mon.name,
        rank,
        method: methodEn,
        methodPt,
        chance,
      });
      if (!riseMonstersObj[mon.id]) riseMonstersObj[mon.id] = { quests: [], drops: [] };
      riseMonstersObj[mon.id].drops.push({
        item: it.name,
        itemPt: it.namePt,
        itemId: it.id,
        rank,
        method: methodEn,
        methodPt,
        qty: 1,
        chance,
      });
      break;
    }
  }
}

const riseOut = {
  game: 'Monster Hunter Rise',
  items: ensureUniqueItemIds(
    riseItemsList.sort((a, b) => a.name.localeCompare(b.name))
  ),
  monsters: riseMonstersObj,
};
await fs.writeFile(path.join(OUT_DIR, 'rise.json'), JSON.stringify(riseOut));
console.log(
  `  -> rise.json: ${riseOut.items.length} items, ${Object.keys(riseOut.monsters).length} monsters`
);

// ============================================================================
// 4 & 5) SQLITE EXTRACTOR FOR MHGU & MH4U (Gathering Hall Studios DBs)
// ============================================================================
function extractSqliteGame(gameName, dbPath, outFileName) {
  console.log(`Extracting ${outFileName} from ${dbPath}...`);
  const db = new DatabaseSync(dbPath, { readOnly: true });

  // Items
  const itemCols = db
    .prepare('PRAGMA table_info(items)')
    .all()
    .map((c) => c.name);
  const hasIconColor = itemCols.includes('icon_color');
  const rawItems = db
    .prepare(
      `SELECT _id, name, description, rarity, carry_capacity, buy, sell, icon_name${hasIconColor ? ', icon_color' : ''} FROM items WHERE name IS NOT NULL AND name != '' AND COALESCE(type, '') NOT IN ('Weapon', 'Armor', 'Palico Armor', 'Palico Weapon', 'Decoration')`
    )
    .all();

  const itemsByDbId = new Map();
  const itemsBySlug = new Map();

  for (const r of rawItems) {
    const ptInfo = sharedItemPt.get(r.name.toLowerCase());
    const slug = slugifyItem(r.name);
    const officialIcon = resolveOfficialIcon(
      r.name,
      r.icon_name || '',
      hasIconColor ? r.icon_color : ''
    );
    if (!sharedItemIcon.has(r.name.toLowerCase())) {
      sharedItemIcon.set(r.name.toLowerCase(), officialIcon);
    }
    const obj = {
      id: slug,
      name: r.name,
      namePt: ptInfo?.namePt || r.name,
      desc: r.description || '',
      descPt: ptInfo?.descPt || r.description || '',
      rarity: r.rarity || 1,
      carry: r.carry_capacity || 0,
      value: r.sell || 0,
      buy: r.buy || 0,
      icon: officialIcon,
      recipes: [],
      locations: [],
      dropsFrom: [],
    };
    itemsByDbId.set(r._id, obj);
    if (!itemsBySlug.has(slug)) itemsBySlug.set(slug, obj);
  }

  // Combining / Craft recipes
  const combos = db
    .prepare(
      'SELECT created_item_id, item_1_id, item_2_id, percentage FROM combining'
    )
    .all();
  for (const c of combos) {
    const target = itemsByDbId.get(c.created_item_id);
    if (!target) continue;
    const i1 = itemsByDbId.get(c.item_1_id);
    const i2 = itemsByDbId.get(c.item_2_id);
    const parts = [i1, i2]
      .filter(Boolean)
      .map((x) => ({ en: x.name, pt: x.namePt }));
    if (parts.length && target.recipes.length < 4) {
      target.recipes.push(parts);
    }
  }

  // Locations map
  const locRows = db.prepare('SELECT _id, name FROM locations').all();
  const locById = new Map(locRows.map((l) => [l._id, l.name]));

  // Gathering spots
  const gatherRows = db
    .prepare(
      'SELECT item_id, location_id, area, site, rank, percentage FROM gathering ORDER BY percentage DESC'
    )
    .all();
  for (const g of gatherRows) {
    const item = itemsByDbId.get(g.item_id);
    const mapName = locById.get(g.location_id);
    if (!item || !mapName || item.locations.length >= 10) continue;
    const dup = item.locations.some(
      (x) => x.map === mapName && x.area === g.area && x.rank === g.rank
    );
    if (!dup) {
      item.locations.push({
        map: mapName,
        rank: g.rank || 'LR',
        area: g.area ? `${g.area}${g.site ? ` (${g.site})` : ''}` : g.site || '-',
        chance: g.percentage || 0,
      });
    }
  }

  // Monsters map
  const monRows = db.prepare('SELECT _id, name FROM monsters').all();
  const monByDbId = new Map();
  for (const m of monRows) {
    const catalogId = resolveMonsterId(m.name);
    if (catalogId) {
      monByDbId.set(m._id, { id: catalogId, name: m.name });
    }
  }

  const monstersObj = {};

  // Hunting rewards (drops + exact %)
  const rewardRows = db
    .prepare(
      'SELECT item_id, condition, monster_id, rank, stack_size, percentage FROM hunting_rewards ORDER BY percentage DESC'
    )
    .all();
  for (const rw of rewardRows) {
    const mon = monByDbId.get(rw.monster_id);
    const item = itemsByDbId.get(rw.item_id);
    if (!mon || !item) continue;
    if (!monstersObj[mon.id]) monstersObj[mon.id] = { quests: [], drops: [] };
    monstersObj[mon.id].drops.push({
      item: item.name,
      itemPt: item.namePt,
      itemId: item.id,
      rank: rw.rank || 'LR',
      method: rw.condition || 'Reward',
      methodPt: formatDropMethodPt(rw.condition || 'Reward'),
      qty: rw.stack_size || 1,
      chance: rw.percentage || 0,
    });
    if (item.dropsFrom.length < 18) {
      item.dropsFrom.push({
        monsterId: mon.id,
        monsterName: mon.name,
        rank: rw.rank || 'LR',
        method: rw.condition || 'Reward',
        methodPt: formatDropMethodPt(rw.condition || 'Reward'),
        chance: rw.percentage || 0,
      });
    }
  }

  // Quests
  const questCols = db
    .prepare('PRAGMA table_info(quests)')
    .all()
    .map((c) => c.name);
  const hasRank = questCols.includes('rank');
  const qRows = db
    .prepare(
      `SELECT _id, name, hub, type, stars, location_id${hasRank ? ', rank' : ''} FROM quests`
    )
    .all();
  const questById = new Map(
    qRows.map((q) => [
      q._id,
      {
        name: q.name,
        rank: (hasRank && q.rank) || q.hub || 'Quest',
        stars: q.stars ? `${q.stars}★` : '',
        location: locById.get(q.location_id) || '',
        type: q.type || 'Hunt',
      },
    ])
  );

  const mqRows = db
    .prepare('SELECT monster_id, quest_id FROM monster_to_quest')
    .all();
  for (const mq of mqRows) {
    const mon = monByDbId.get(mq.monster_id);
    const q = questById.get(mq.quest_id);
    if (!mon || !q) continue;
    if (!monstersObj[mon.id]) monstersObj[mon.id] = { quests: [], drops: [] };
    if (!monstersObj[mon.id].quests.some((x) => x.name === q.name)) {
      monstersObj[mon.id].quests.push(q);
    }
  }

  db.close();

  // Keep only useful items (those with recipes, gathering spots, monster drops, or consumable/core descriptions)
  const uniqueItems = ensureUniqueItemIds(
    Array.from(itemsBySlug.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  );

  const out = {
    game: gameName,
    items: uniqueItems,
    monsters: monstersObj,
  };
  return fs
    .writeFile(path.join(OUT_DIR, outFileName), JSON.stringify(out))
    .then(() => {
      console.log(
        `  -> ${outFileName}: ${out.items.length} items, ${Object.keys(out.monsters).length} monsters`
      );
    });
}

await extractSqliteGame(
  'Monster Hunter Generations Ultimate',
  path.resolve('scripts/raw/dbs/mhgu/mhgu.db'),
  'mhgu.json'
);
await extractSqliteGame(
  'Monster Hunter 4 Ultimate',
  path.resolve('scripts/raw/dbs/mh4u/mh4u.db'),
  'mh4u.json'
);

// ============================================================================
// 6) MONSTER HUNTER PORTABLE 3RD (89 real CrimsonNynja Quests + classic 3rd-gen drops/items/gathering)
// ============================================================================
console.log('6) Building mhp3rd.json...');
const MHP3RD_MONSTER_IDS = new Set(
  catalogMonsters
    .filter((m) => (m.games || []).includes('Monster Hunter Portable 3rd'))
    .map((m) => m.id)
);
const MHP3RD_LOCATIONS = new Set([
  'misty peaks',
  'deserted island',
  'sandy plains',
  'flooded forest',
  'tundra',
  'volcano',
]);

const mhguFull = JSON.parse(
  await fs.readFile(path.join(OUT_DIR, 'mhgu.json'), 'utf8')
);

const mhp3MonstersObj = {};
// 1) Attach all 89 real MHP3rd Quests from CrimsonNynja quests.json
for (const q of allQuestsArr) {
  if (q.game !== 'Monster Hunter Portable 3rd') continue;
  const targets = Array.isArray(q.targets) ? q.targets : [];
  for (const tName of targets) {
    const mId = resolveMonsterId(tName);
    if (!mId) continue;
    if (!mhp3MonstersObj[mId]) mhp3MonstersObj[mId] = { quests: [], drops: [] };
    if (!mhp3MonstersObj[mId].quests.some((x) => x.name === q.name)) {
      mhp3MonstersObj[mId].quests.push({
        name: q.name,
        rank: q.isKey ? 'Key Quest' : q.questType || 'Yukumo / Guild',
        stars: q.stars ? `${q.stars}★` : '',
        location: q.locale || '',
        type: q.questType || 'Hunt',
      });
    }
  }
}

// 2) Attach LR/HR drops (MHP3rd has LR & HR, no G-Rank) for all MHP3rd monsters
const usedItemIds = new Set();
for (const mId of MHP3RD_MONSTER_IDS) {
  const ref = mhguFull.monsters?.[mId];
  if (!mhp3MonstersObj[mId]) mhp3MonstersObj[mId] = { quests: [], drops: [] };
  if (ref?.drops?.length) {
    const lrHrDrops = ref.drops.filter(
      (d) => d.rank === 'LR' || d.rank === 'HR'
    );
    mhp3MonstersObj[mId].drops = lrHrDrops;
    for (const d of lrHrDrops) usedItemIds.add(d.itemId);
  }
}

// 3) Filter items to MHP3rd classic items (dropped by MHP3rd monsters, gatherable in MHP3rd's 6 locales, or core consumables with recipes)
const mhp3Items = [];
for (const it of mhguFull.items || []) {
  const mhp3Locs = (it.locations || []).filter((l) => {
    const mapLow = (l.map || '').toLowerCase();
    return (
      (l.rank === 'LR' || l.rank === 'HR') &&
      Array.from(MHP3RD_LOCATIONS).some((k) => mapLow.includes(k))
    );
  });
  const mhp3DropsFrom = (it.dropsFrom || []).filter(
    (d) =>
      MHP3RD_MONSTER_IDS.has(d.monsterId) && (d.rank === 'LR' || d.rank === 'HR')
  );
  const isCoreCraft = it.recipes?.length > 0 && it.rarity <= 5;
  if (usedItemIds.has(it.id) || mhp3Locs.length > 0 || isCoreCraft) {
    mhp3Items.push({
      ...it,
      locations: mhp3Locs,
      dropsFrom: mhp3DropsFrom,
    });
  }
}

const mhp3Out = {
  game: 'Monster Hunter Portable 3rd',
  items: mhp3Items.sort((a, b) => a.name.localeCompare(b.name)),
  monsters: mhp3MonstersObj,
};
await fs.writeFile(
  path.join(OUT_DIR, 'mhp3rd.json'),
  JSON.stringify(mhp3Out)
);
console.log(
  `  -> mhp3rd.json: ${mhp3Out.items.length} items, ${Object.keys(mhp3Out.monsters).length} monsters`
);

// ============================================================================
// 7) CROSS-GAME ITEM SOURCES INDEX (public/data/item-sources-by-game.json)
// Allows any item page to show "Onde Encontrar por Jogo" across all 6 games!
// ============================================================================
console.log('7) Building item-sources-by-game.json...');
const allGameFiles = [
  'wilds.json',
  'world.json',
  'rise.json',
  'mhgu.json',
  'mh4u.json',
  'mhp3rd.json',
];
const mapsCatalog = JSON.parse(
  await fs.readFile(path.resolve('src/data/maps.json'), 'utf8')
);
const monsterHabitatsById = new Map(
  catalogMonsters.map((m) => [m.id, (m.habitatsEn || m.habitats || []).slice(0, 3)])
);
const mapsByGameMonster = new Map();
for (const mp of mapsCatalog) {
  const mapLabel = mp.nameEn || mp.namePt || mp.id;
  for (const mRef of mp.monsterIds || []) {
    const mId = resolveMonsterId(mRef) || slugify(mRef);
    const key = `${mp.game}::${mId}`;
    if (!mapsByGameMonster.has(key)) mapsByGameMonster.set(key, []);
    if (!mapsByGameMonster.get(key).includes(mapLabel)) {
      mapsByGameMonster.get(key).push(mapLabel);
    }
  }
}

const NON_SHOP_RE =
  /\b(scale|carapace|shell|cortex|shard|hide|pelt|fur|mane|fang|claw|talon|horn|antler|tusk|wing|fellwing|webbing|tail|lash|plate|gem|ruby|mantle|pallium|medulla|marrow|jaw|skull|crest|beak|fin|spine|rib|sac|gland|blood|tear|ore|crystal|stone|bone|relic|fossil|amber|opal|ticket|voucher|coin|certificate|commendation|egg|jewel|feystone|streamstone|sphere)\b/i;

const crossGameIndex = {};
for (const fname of allGameFiles) {
  const gData = JSON.parse(
    await fs.readFile(path.join(OUT_DIR, fname), 'utf8')
  );
  const gName = gData.game;
  // Map monsterId -> unique quest locations in this specific game
  const monLocsInGame = new Map();
  for (const [mId, mInfo] of Object.entries(gData.monsters || {})) {
    const locs = [
      ...new Set(
        (mInfo.quests || [])
          .map((q) => q.location)
          .filter((l) => l && !/arena|special|slayground/i.test(l))
      ),
    ].slice(0, 4);
    if (locs.length) monLocsInGame.set(mId, locs);
  }

  for (const it of gData.items || []) {
    const slug = it.id;
    if (!slug) continue;
    if (!crossGameIndex[slug]) crossGameIndex[slug] = {};

    const gather = (it.locations || []).slice(0, 6).map((l) => ({
      m: l.map,
      r: l.rank,
      a: l.area,
      c: l.chance || 0,
    }));

    // Deduplicate monsters by monsterId, keeping highest-chance drop AND best part-break method!
    const monBest = new Map();
    const breakTips = [];
    for (const d of it.dropsFrom || []) {
      const mEn = d.method || 'Reward';
      const mPt = d.methodPt || formatDropMethodPt(mEn);
      const isBrk = isPartBreakMethod(mEn);
      if (isBrk) {
        breakTips.push({
          id: d.monsterId,
          n: d.monsterName,
          r: d.rank,
          mEn,
          mPt,
          c: d.chance || 0,
        });
      }

      const prev = monBest.get(d.monsterId);
      const betterBreak = isBrk && (!prev?.isBrk || (d.chance || 0) > (prev?.bc || 0));
      if (!prev || (d.chance || 0) > (prev.c || 0)) {
        const qMaps = monLocsInGame.get(d.monsterId) || [];
        const atlasMaps = mapsByGameMonster.get(`${gName}::${d.monsterId}`) || [];
        const fallbackMaps = monsterHabitatsById.get(d.monsterId) || [];
        const maps = qMaps.length
          ? qMaps
          : atlasMaps.length
            ? atlasMaps
            : fallbackMaps;
        monBest.set(d.monsterId, {
          id: d.monsterId,
          n: d.monsterName,
          r: d.rank,
          c: d.chance || 0,
          mEn,
          mPt,
          isBrk,
          bc: isBrk ? d.chance || 0 : prev?.bc || 0,
          maps: maps.slice(0, 3),
        });
      } else if (betterBreak) {
        prev.isBrk = true;
        prev.bc = d.chance || 0;
        if ((d.chance || 0) >= (prev.c || 0) * 0.7) {
          prev.mEn = mEn;
          prev.mPt = mPt;
          prev.c = d.chance || 0;
        }
      }
    }
    const monsters = Array.from(monBest.values())
      .sort((a, b) => b.c - a.c)
      .slice(0, 5)
      .map(({ id, n, r, c, mEn, mPt, maps }) => ({
        id,
        n,
        r,
        c,
        mEn,
        mPt,
        maps,
      }));

    // Top unique part-break recommendation(s) for this item in this game
    breakTips.sort((a, b) => b.c - a.c);
    const seenBreakKeys = new Set();
    const bestBreaks = [];
    for (const bt of breakTips) {
      const k = `${bt.id}::${bt.mPt}`;
      if (seenBreakKeys.has(k)) continue;
      seenBreakKeys.add(k);
      bestBreaks.push({
        id: bt.id,
        n: bt.n,
        r: bt.r,
        mEn: bt.mEn,
        mPt: bt.mPt,
        c: bt.c,
      });
      if (bestBreaks.length >= 3) break;
    }

    const isShopItem =
      it.buy > 0 &&
      monsters.length === 0 &&
      (it.rarity || 1) <= 3 &&
      !NON_SHOP_RE.test(it.name);
    const shop = isShopItem ? it.buy : 0;
    const craft = (it.recipes || []).length > 0 ? 1 : 0;

    crossGameIndex[slug][gName] = {
      ...(gather.length ? { g: gather } : {}),
      ...(monsters.length ? { d: monsters } : {}),
      ...(bestBreaks.length ? { b: bestBreaks } : {}),
      ...(shop ? { s: shop } : {}),
      ...(craft ? { c: 1 } : {}),
    };
  }
}

await fs.writeFile(
  path.resolve('public/data/item-sources-by-game.json'),
  JSON.stringify(crossGameIndex)
);
console.log(
  `  -> item-sources-by-game.json: ${Object.keys(crossGameIndex).length} unique items indexed across all 6 games!`
);
console.log('Done building all 6 game databases + cross-game index!');
