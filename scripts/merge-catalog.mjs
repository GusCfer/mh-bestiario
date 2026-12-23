import fs from 'node:fs/promises';
import path from 'node:path';

const RAW_DIR = path.resolve('scripts/raw');
const OUT_FILE = path.resolve('src/data/monsters.json');

const SPECIES_PT = {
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

const PART_TRANSLATIONS = [
  ['head', 'Cabeça', 'Head'],
  ['face', 'Rosto', 'Face'],
  ['horn', 'Chifres', 'Horns'],
  ['crown', 'Crista', 'Crest'],
  ['crest', 'Crista', 'Crest'],
  ['mouth', 'Boca', 'Mouth'],
  ['neck', 'Pescoço', 'Neck'],
  ['throat', 'Garganta', 'Throat'],
  ['chest', 'Peito', 'Chest'],
  ['belly', 'Ventre', 'Belly'],
  ['abdomen', 'Abdômen', 'Abdomen'],
  ['torso', 'Tronco', 'Torso'],
  ['body', 'Corpo', 'Body'],
  ['back', 'Costas', 'Back'],
  ['wing', 'Asas', 'Wings'],
  ['foreleg', 'Patas Dianteiras', 'Forelegs'],
  ['front-leg', 'Patas Dianteiras', 'Forelegs'],
  ['arm', 'Braços', 'Arms'],
  ['claw', 'Garras', 'Claws'],
  ['hind-leg', 'Patas Traseiras', 'Hind Legs'],
  ['back-leg', 'Patas Traseiras', 'Hind Legs'],
  ['leg', 'Pernas', 'Legs'],
  ['tail-tip', 'Ponta da Cauda', 'Tail Tip'],
  ['tail', 'Cauda', 'Tail'],
  ['tentacle', 'Tentáculos', 'Tentacles'],
  ['mantle', 'Manto', 'Mantle'],
  ['shell', 'Carapaça', 'Shell'],
  ['fin', 'Barbatana', 'Fin'],
  ['petal', 'Pétalas', 'Petals'],
  ['tongue', 'Língua', 'Tongue'],
  ['hide', 'Couro', 'Hide'],
  ['ridge', 'Dorso', 'Ridge'],
];

function translatePartName(rawPart) {
  const clean = String(rawPart || '')
    .toLowerCase()
    .replace(/^(left|right)-/, '')
    .replace(/-wear$|-broken$|-wound$/, '');
  for (const [key, pt, en] of PART_TRANSLATIONS) {
    if (clean.includes(key)) return { pt, en };
  }
  const fallback = clean
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
  return { pt: fallback, en: fallback };
}

function multToStars(val) {
  if (typeof val !== 'number' || val <= 0.15) return 0;
  if (val >= 0.5) return 3;
  if (val >= 0.35) return 2;
  return 1;
}

function buildWildsHitzones(wildsMonster) {
  const parts = wildsMonster?.parts || [];
  if (!parts.length) return null;
  const byLabel = new Map();

  for (const p of parts) {
    const mult = p.multipliers || {};
    const slash = multToStars(mult.slash);
    const blunt = multToStars(mult.blunt);
    const pierce = multToStars(mult.pierce);
    if (slash === 0 && blunt === 0 && pierce === 0) continue;

    const { pt, en } = translatePartName(p.name || p.part || p.kind);
    const isTail = (p.name || p.part || '').toLowerCase().includes('tail');
    const breakable = Boolean(p.health && p.health > 0);
    const score = slash + blunt + pierce;

    const prev = byLabel.get(pt);
    if (!prev || score > prev._score) {
      byLabel.set(pt, {
        part: pt,
        partEn: en,
        slash,
        blunt,
        pierce,
        breakable: prev ? prev.breakable || breakable : breakable,
        severable:
          isTail &&
          wildsMonster.species !== 'fanged-beast' &&
          wildsMonster.species !== 'amphibian',
        _score: score,
      });
    }
  }

  const list = Array.from(byLabel.values())
    .sort((a, b) => b._score - a._score)
    .slice(0, 5)
    .map(({ _score, ...rest }) => rest);

  return list.length ? { exact: true, parts: list } : null;
}

function buildSpeciesHitzones(speciesEn) {
  const profiles = {
    'Elder Dragon': [
      { part: 'Cabeça / Chifres', partEn: 'Head / Horns', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Asas', partEn: 'Wings', slash: 2, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Patas Dianteiras', partEn: 'Forelegs', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
    'Flying Wyvern': [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Asas', partEn: 'Wings', slash: 2, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Pernas', partEn: 'Legs', slash: 2, blunt: 2, pierce: 2, breakable: false, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
    'Brute Wyvern': [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 2, breakable: true, severable: false },
      { part: 'Tronco / Peito', partEn: 'Chest / Torso', slash: 2, blunt: 2, pierce: 3, breakable: false, severable: false },
      { part: 'Pernas', partEn: 'Legs', slash: 2, blunt: 2, pierce: 2, breakable: false, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
    Leviathan: [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Peito / Dorso', partEn: 'Chest / Back', slash: 2, blunt: 3, pierce: 2, breakable: true, severable: false },
      { part: 'Patas Dianteiras', partEn: 'Forelegs', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
    'Fanged Wyvern': [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Costas / Dorso', partEn: 'Back / Ridge', slash: 2, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Patas Dianteiras', partEn: 'Forelegs', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
    'Fanged Beast': [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Braços', partEn: 'Arms', slash: 2, blunt: 3, pierce: 2, breakable: true, severable: false },
      { part: 'Tronco / Traseira', partEn: 'Torso / Rear', slash: 3, blunt: 2, pierce: 2, breakable: false, severable: false },
    ],
    'Bird Wyvern': [
      { part: 'Cabeça / Crista', partEn: 'Head / Crest', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Asas / Braços', partEn: 'Wings / Arms', slash: 2, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 2, blunt: 2, pierce: 2, breakable: false, severable: false },
    ],
    Carapaceon: [
      { part: 'Cabeça / Rosto', partEn: 'Head / Face', slash: 3, blunt: 3, pierce: 3, breakable: false, severable: false },
      { part: 'Carapaça', partEn: 'Shell', slash: 1, blunt: 3, pierce: 2, breakable: true, severable: false },
      { part: 'Garras', partEn: 'Claws', slash: 2, blunt: 3, pierce: 2, breakable: true, severable: false },
    ],
    Amphibian: [
      { part: 'Cabeça / Mandíbula', partEn: 'Head / Jaw', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Patas Dianteiras', partEn: 'Forelegs', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
      { part: 'Cauda / Traseira', partEn: 'Tail / Rear', slash: 3, blunt: 3, pierce: 2, breakable: false, severable: false },
    ],
    Temnoceran: [
      { part: 'Cabeça / Quelíceras', partEn: 'Head / Chelicerae', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Abdômen', partEn: 'Abdomen', slash: 3, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Garras', partEn: 'Claws', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
    ],
    'Piscine Wyvern': [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Barbatana Dorsal', partEn: 'Dorsal Fin', slash: 2, blunt: 2, pierce: 3, breakable: true, severable: false },
      { part: 'Pernas', partEn: 'Legs', slash: 2, blunt: 3, pierce: 2, breakable: false, severable: false },
      { part: 'Cauda', partEn: 'Tail', slash: 2, blunt: 2, pierce: 2, breakable: false, severable: false },
    ],
    Cephalopod: [
      { part: 'Cabeça / Manto', partEn: 'Head / Mantle', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Tentáculos', partEn: 'Tentacles', slash: 3, blunt: 2, pierce: 2, breakable: true, severable: true },
    ],
  };

  return {
    exact: false,
    parts: profiles[speciesEn] || [
      { part: 'Cabeça', partEn: 'Head', slash: 3, blunt: 3, pierce: 3, breakable: true, severable: false },
      { part: 'Tronco', partEn: 'Torso', slash: 2, blunt: 2, pierce: 2, breakable: false, severable: false },
      { part: 'Membros', partEn: 'Limbs', slash: 2, blunt: 2, pierce: 2, breakable: true, severable: false },
    ],
  };
}

const rawMonsters = JSON.parse(
  await fs.readFile(path.join(RAW_DIR, 'raw-monsters.json'), 'utf8')
);

let crimsonByName = new Map();
let mhwByName = new Map();
let wildsByName = new Map();

try {
  const cRes = await fetch(
    'https://raw.githubusercontent.com/CrimsonNynja/monster-hunter-DB/master/monsters.json'
  );
  if (cRes.ok) {
    const cJson = await cRes.json();
    for (const m of cJson.monsters || []) {
      if (m.isLarge) crimsonByName.set(m.name.trim().toLowerCase(), m);
    }
  }
} catch {}

try {
  const mRes = await fetch(
    'https://mhw-db.com/monsters?q=%7B%22type%22%3A%22large%22%7D'
  );
  if (mRes.ok) {
    const mJson = await mRes.json();
    for (const m of mJson || []) {
      mhwByName.set(m.name.trim().toLowerCase(), m);
    }
  }
} catch {}

try {
  const wRes = await fetch('https://wilds.mhdb.io/en/monsters');
  if (wRes.ok) {
    const wJson = await wRes.json();
    for (const m of wJson || []) {
      wildsByName.set(m.name.trim().toLowerCase(), m);
    }
  }
} catch {}

const ptMap = {};
for (let i = 1; i <= 4; i++) {
  const chunkPath = path.join(RAW_DIR, `pt-${i}.json`);
  try {
    const content = JSON.parse(await fs.readFile(chunkPath, 'utf8'));
    Object.assign(ptMap, content);
    console.log(`Loaded pt-${i}.json: ${Object.keys(content).length} entries`);
  } catch (e) {
    console.warn(`Warning: could not read pt-${i}.json:`, e.message);
  }
}

const VALID_ELEMENTS = ['fire', 'water', 'thunder', 'ice', 'dragon'];

// Load per-game quest stars from public/data/games/*.json if available
const GAME_JSON_FILES = {
  'Monster Hunter Wilds': 'wilds.json',
  'Monster Hunter World': 'world.json',
  'Monster Hunter Rise': 'rise.json',
  'Monster Hunter Generations Ultimate': 'mhgu.json',
  'Monster Hunter 4 Ultimate': 'mh4u.json',
  'Monster Hunter Portable 3rd': 'mhp3rd.json',
};
const questStarsByGame = {};
for (const [gName, fname] of Object.entries(GAME_JSON_FILES)) {
  try {
    const d = JSON.parse(
      await fs.readFile(path.resolve('public/data/games', fname), 'utf8')
    );
    questStarsByGame[gName] = d.monsters || {};
  } catch {}
}

const WILDS_STARS = {
  'zoh-shia': 8,
  arkveld: 8,
  'guardian-arkveld': 7,
  'jin-dahaad': 7,
  'gore-magala': 7,
  'rey-dau': 7,
  'uth-duna': 7,
  'nu-udra': 7,
  'omega-planetes': 8,
  'guardian-rathalos': 6,
  'guardian-ebony-odogaron': 6,
  'guardian-fulgur-anjanath': 6,
  'guardian-doshaguma': 6,
  rathalos: 6,
  gravios: 6,
  'xu-wu': 6,
  seregios: 6,
  lagiacrus: 6,
  mizutsune: 6,
  blangonga: 5,
  ajarakan: 5,
  doshaguma: 5,
  hirabami: 5,
  rathian: 5,
  'nerscylla': 5,
  balahara: 4,
  rompopolo: 4,
  'lala-barina': 4,
  'yian-kut-ku': 4,
  gypceros: 4,
  congalala: 4,
  quematrice: 3,
  chatacabra: 3,
};

function deriveQuestStar(gameName, monsterId, quests, speciesEn) {
  if (gameName === 'Monster Hunter Wilds') {
    return WILDS_STARS[monsterId] || 5;
  }
  if (!Array.isArray(quests) || quests.length === 0) return null;
  const lrNums = [];
  const hrNums = [];
  const mrNums = [];
  for (const q of quests) {
    const matches = [...String(q.stars || '').matchAll(/(\d+)/g)].map((x) =>
      parseInt(x[1], 10)
    );
    const val = matches.length ? matches[matches.length - 1] : NaN;
    if (val < 1 || val > 10) continue;
    const rk = (q.rank || '').toUpperCase();
    if (rk.includes('LR')) lrNums.push(val);
    else if (rk.includes('HR')) hrNums.push(val);
    else if (rk.includes('MR') || rk.includes('G')) mrNums.push(val);
    else lrNums.push(val);
  }
  if (lrNums.length) {
    // Use median-high LR star so Rathalos gets 5★ (not 1★ from wandering in an egg quest) and Great Jagras gets 2★
    lrNums.sort((a, b) => a - b);
    return lrNums[Math.floor(lrNums.length * 0.65)];
  }
  if (hrNums.length) {
    hrNums.sort((a, b) => a - b);
    return hrNums[Math.floor(hrNums.length * 0.5)];
  }
  if (mrNums.length) {
    // MHW Iceborne MR 1★–6★ maps cleanly to high threat (6★–9★) for endgame monsters
    const mStar = Math.max(...mrNums);
    return speciesEn === 'Elder Dragon' ? Math.min(9, mStar + 3) : Math.min(8, mStar + 2);
  }
  return null;
}

// All 40 canonical large monsters of Monster Hunter Portable 3rd
const MHP3RD_MONSTERS = new Set([
  'great jaggi',
  'great baggi',
  'great wroggi',
  'arzuros',
  'lagombi',
  'volvidon',
  'bulldrome',
  'qurupeco',
  'crimson qurupeco',
  'royal ludroth',
  'purple ludroth',
  'barroth',
  'jade barroth',
  'rathian',
  'gold rathian',
  'rathalos',
  'silver rathalos',
  'gigginox',
  'baleful gigginox',
  'barioth',
  'sand barioth',
  'nargacuga',
  'green nargacuga',
  'tigrex',
  'brute tigrex',
  'diablos',
  'black diablos',
  'uragaan',
  'steel uragaan',
  'agnaktor',
  'glacial agnaktor',
  'duramboros',
  'nibelsnarf',
  'zinogre',
  'deviljho',
  'jhen mohran',
  'akantor',
  'ukanlos',
  'amatsu',
  'alatreon',
]);

const finalCatalog = rawMonsters.map((m) => {
  const loc = ptMap[m.id] || {};
  const key = m.name.toLowerCase();
  const mhw = mhwByName.get(key);
  const crimson = crimsonByName.get(key);
  const wilds = wildsByName.get(key);

  const elementWeaknesses = { ...(m.elementWeaknesses || {}) };
  if (mhw?.weaknesses?.length) {
    for (const w of mhw.weaknesses) {
      const el = w.element.toLowerCase();
      if (VALID_ELEMENTS.includes(el)) {
        elementWeaknesses[el] = Math.max(elementWeaknesses[el] || 0, w.stars);
      }
    }
  } else {
    const maxVal = Math.max(0, ...Object.values(elementWeaknesses));
    if (maxVal === 1) {
      for (const k of Object.keys(elementWeaknesses)) {
        elementWeaknesses[k] = 3;
      }
    } else if (maxVal === 2) {
      for (const k of Object.keys(elementWeaknesses)) {
        if (elementWeaknesses[k] === 2) elementWeaknesses[k] = 3;
      }
    }
    if (crimson?.weakness?.length) {
      crimson.weakness.forEach((rawW, idx) => {
        const el = rawW.toLowerCase();
        if (VALID_ELEMENTS.includes(el)) {
          const targetStars = idx === 0 ? 3 : 2;
          elementWeaknesses[el] = Math.max(
            elementWeaknesses[el] || 0,
            targetStars
          );
        }
      });
    }
  }

  const statusWeaknesses = { ...(m.statusWeaknesses || {}) };
  if (mhw?.weaknesses?.length) {
    for (const w of mhw.weaknesses) {
      const st = w.element.toLowerCase();
      if (!VALID_ELEMENTS.includes(st)) {
        statusWeaknesses[st] = Math.max(statusWeaknesses[st] || 0, w.stars);
      }
    }
  }

  const hitzones =
    buildWildsHitzones(wilds) || buildSpeciesHitzones(m.speciesEn);

  const habitatsEn =
    wilds?.locations?.length
      ? wilds.locations.map((l) => l.name)
      : mhw?.locations?.length
        ? mhw.locations.map((l) => l.name)
        : [];

  const summaryEn =
    wilds?.description ||
    m.enSummary ||
    mhw?.description ||
    m.enLore?.slice(0, 280) ||
    '';

  const loreEn = m.enLore || summaryEn;
  const tipsEn = wilds?.tips || '';

  const gamesList = [...(m.games || [])];
  if (
    MHP3RD_MONSTERS.has(key) &&
    !gamesList.includes('Monster Hunter Portable 3rd')
  ) {
    const mh3uIdx = gamesList.indexOf('Monster Hunter 3 Ultimate');
    if (mh3uIdx >= 0) {
      gamesList.splice(mh3uIdx + 1, 0, 'Monster Hunter Portable 3rd');
    } else {
      gamesList.push('Monster Hunter Portable 3rd');
    }
  }

  // Compute star rating per game (1★ to 10★) from CrimsonNynja per-game danger, quest stars, or monster danger
  const starsByGame = {};
  const crimsonGames = crimson?.games || [];
  const speciesDefaultStar =
    m.speciesEn === 'Elder Dragon'
      ? 7
      : m.speciesEn === 'Bird Wyvern'
        ? 3
        : m.speciesEn === 'Amphibian' || m.speciesEn === 'Carapaceon'
          ? 4
          : 5;

  for (const g of gamesList) {
    const cg = crimsonGames.find((x) => x.game === g);
    const parsedDanger = cg?.danger ? parseInt(cg.danger, 10) : NaN;
    if (!Number.isNaN(parsedDanger) && parsedDanger > 0) {
      starsByGame[g] = parsedDanger;
    } else {
      const qStar = deriveQuestStar(g, m.id, questStarsByGame[g]?.[m.id]?.quests, m.speciesEn);
      if (qStar) {
        starsByGame[g] = qStar;
      } else if (m.danger) {
        starsByGame[g] = m.danger;
      } else {
        starsByGame[g] = speciesDefaultStar;
      }
    }
  }

  return {
    id: m.id,
    name: m.name,
    titlePt: loc.title || '',
    speciesEn: m.speciesEn,
    speciesPt: SPECIES_PT[m.speciesEn] || m.speciesEn,
    elementsEn: m.elementsEn || [],
    ailmentsEn: m.ailmentsEn || [],
    elementWeaknesses,
    statusWeaknesses,
    resistances: m.resistances || [],
    hitzones,
    danger: m.danger || Math.max(...Object.values(starsByGame), speciesDefaultStar),
    starsByGame,
    games: gamesList,
    habitatsPt:
      Array.isArray(loc.habitats) && loc.habitats.length > 0
        ? loc.habitats
        : m.habitats || [],
    habitatsEn,
    size: m.size || null,
    iconUrl: m.iconUrl || '',
    renderUrl: m.renderUrl || m.iconUrl || '',
    originalRenderUrl: m.originalRenderUrl || m.renderUrl || '',
    summaryPt: loc.summary || m.ptDescription || m.enSummary || '',
    lorePt: loc.lore || m.enLore || loc.summary || m.enSummary || '',
    tipsPt: loc.tips || m.ptTips || '',
    summaryEn,
    loreEn,
    tipsEn,
  };
});

await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
await fs.writeFile(OUT_FILE, JSON.stringify(finalCatalog, null, 2), 'utf8');

const enCount = finalCatalog.filter((m) => Boolean(m.summaryEn)).length;
console.log(
  `Merged ${finalCatalog.length} monsters into src/data/monsters.json (${enCount} with EN summary/lore)`
);
