import fs from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const OUT_FILE = path.resolve('public/data/monster-physiology.json');
const H = { 'User-Agent': 'MHBestiarioBuilder/1.0' };

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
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

const PART_DICT = [
  [/\bhead\b/gi, 'Cabeça'],
  [/\bhorns?\b/gi, 'Chifres'],
  [/\bcrest\b/gi, 'Crista'],
  [/\bface\b/gi, 'Rosto'],
  [/\bjaw\b/gi, 'Mandíbula'],
  [/\bmouth\b/gi, 'Boca'],
  [/\bneck\b/gi, 'Pescoço'],
  [/\bthroat\b/gi, 'Garganta'],
  [/\bchest\b/gi, 'Peito'],
  [/\bbelly\b/gi, 'Ventre'],
  [/\babdomen\b/gi, 'Abdômen'],
  [/\btorso\b/gi, 'Tronco'],
  [/\bbody\b/gi, 'Corpo'],
  [/\bback\b/gi, 'Costas'],
  [/\bwings?\b/gi, 'Asas'],
  [/\bwingarm\b/gi, 'Braço Alar'],
  [/\bforelegs?\b/gi, 'Patas Dianteiras'],
  [/\bfront legs?\b/gi, 'Patas Dianteiras'],
  [/\bhind legs?\b/gi, 'Patas Traseiras'],
  [/\bback legs?\b/gi, 'Patas Traseiras'],
  [/\blegs?\b/gi, 'Pernas'],
  [/\barms?\b/gi, 'Braços'],
  [/\bclaws?\b/gi, 'Garras'],
  [/\btail tip\b/gi, 'Ponta da Cauda'],
  [/\btail\b/gi, 'Cauda'],
  [/\btentacles?\b/gi, 'Tentáculos'],
  [/\bshell\b/gi, 'Carapaça'],
  [/\bmantle\b/gi, 'Manto'],
  [/\bfin\b/gi, 'Barbatana'],
  [/\bmane\b/gi, 'Juba'],
  [/\bantlers?\b/gi, 'Galhada'],
  [/\bsac\b/gi, 'Bolsa'],
  [/\bnose\b/gi, 'Focinho'],
  [/\btongue\b/gi, 'Língua'],
  [/\bpetal\b/gi, 'Pétala'],
  [/\bice\b/gi, 'Gelo'],
  [/\bfire\b/gi, 'Fogo'],
  [/\bdragon\b/gi, 'Dragão'],
  [/\bactive\b/gi, 'Ativo'],
  [/\bcharged\b/gi, 'Carregado'],
  [/\benraged\b/gi, 'Enfurecido'],
  [/\bbroken\b/gi, 'Quebrado'],
  [/\bmolten\b/gi, 'Fundido'],
  [/\bmuddy\b/gi, 'Enlameado'],
  [/\bhardened\b/gi, 'Endurecido'],
  [/\bwhite spikes\b/gi, 'Espinhos Brancos'],
  [/\bblack spikes\b/gi, 'Espinhos Negros'],
  [/\bleft\b/gi, 'Esq.'],
  [/\bright\b/gi, 'Dir.'],
];

function translatePart(raw) {
  let s = String(raw || '').replace(/-/g, ' ').trim();
  if (!s) return '';
  for (const [re, rep] of PART_DICT) {
    s = s.replace(re, rep);
  }
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const STATUS_PT = {
  Poison: 'Veneno',
  Sleep: 'Sono',
  Paralysis: 'Paralisia',
  KO: 'Atordoamento (KO)',
  Stun: 'Atordoamento (KO)',
  Exhaust: 'Exaustão',
  Mount: 'Montaria',
  Blast: 'Explosão',
  Blastblight: 'Explosão',
  Jump: 'Montaria',
};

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

// Output map: monsterId -> { byGame: { [gameName]: { hitzones, breaks, statuses, traits } } }
const physiology = {};
function ensureEntry(mId, game) {
  if (!physiology[mId]) physiology[mId] = { byGame: {} };
  if (!physiology[mId].byGame[game]) {
    physiology[mId].byGame[game] = {
      hitzones: [],
      breaks: [],
      statuses: [],
      traits: null,
    };
  }
  return physiology[mId].byGame[game];
}

// 1) MONSTER HUNTER WILDS (wilds.mhdb.io)
console.log('1) Extracting MH Wilds numeric hitzones & part breaks...');
try {
  const wMonsters = await fetch('https://wilds.mhdb.io/en/monsters', { headers: H }).then((r) =>
    r.json()
  );
  for (const m of wMonsters) {
    const mId = resolveMonsterId(m.name);
    if (!mId) continue;
    const entry = ensureEntry(mId, 'Monster Hunter Wilds');
    const seenParts = new Set();

    for (const p of m.parts || []) {
      const mult = p.multipliers || {};
      const cut = Math.round((mult.slash || 0) * 100);
      const blunt = Math.round((mult.blunt || 0) * 100);
      const shot = Math.round((mult.pierce || 0) * 100);
      if (cut === 0 && blunt === 0 && shot === 0) continue;

      const rawName = (p.name || p.part || p.kind || '').replace(/-/g, ' ');
      const dedupeKey = `${rawName.toLowerCase()}-${cut}-${blunt}-${shot}`;
      if (seenParts.has(dedupeKey)) continue;
      seenParts.add(dedupeKey);

      entry.hitzones.push({
        partEn: rawName.replace(/\b\w/g, (c) => c.toUpperCase()),
        partPt: translatePart(rawName),
        cut,
        blunt,
        shot,
        fire: Math.round((mult.fire || 0) * 100),
        water: Math.round((mult.water || 0) * 100),
        thunder: Math.round((mult.thunder || 0) * 100),
        ice: Math.round((mult.ice || 0) * 100),
        dragon: Math.round((mult.dragon || 0) * 100),
        ko: Math.round((mult.stun || 0) * 100),
      });

      if (p.health || p.kinsectEssence) {
        entry.breaks.push({
          partEn: rawName.replace(/\b\w/g, (c) => c.toUpperCase()),
          partPt: translatePart(rawName),
          flinch: p.health || null,
          wound: null,
          sever: rawName.toLowerCase().includes('tail') ? p.health || 1 : null,
          extract: p.kinsectEssence || '',
        });
      }
    }
  }
} catch (e) {
  console.warn('Wilds physiology warning:', e.message);
}

// 2) MONSTER HUNTER WORLD / ICEBORNE (MHWorldData CSVs)
console.log('2) Extracting MH World / Iceborne hitzones, breaks & traits...');
const MHW_BASE =
  'https://raw.githubusercontent.com/gatheringhallstudios/MHWorldData/master/source_data/monsters/';
const [hzTxt, brkTxt, ailTxt] = await Promise.all([
  fetch(MHW_BASE + 'monster_hitzones.csv', { headers: H }).then((r) => r.text()),
  fetch(MHW_BASE + 'monster_breaks.csv', { headers: H }).then((r) => r.text()),
  fetch(MHW_BASE + 'monster_ailments.csv', { headers: H }).then((r) => r.text()),
]);

for (const r of parseCsv(hzTxt)) {
  const mId = resolveMonsterId(r.base_name_en);
  if (!mId) continue;
  const entry = ensureEntry(mId, 'Monster Hunter World');
  entry.hitzones.push({
    partEn: r.hitzone_en,
    partPt: translatePart(r.hitzone_en),
    cut: parseInt(r.cut, 10) || 0,
    blunt: parseInt(r.impact, 10) || 0,
    shot: parseInt(r.shot, 10) || 0,
    fire: parseInt(r.fire, 10) || 0,
    water: parseInt(r.water, 10) || 0,
    thunder: parseInt(r.thunder, 10) || 0,
    ice: parseInt(r.ice, 10) || 0,
    dragon: parseInt(r.dragon, 10) || 0,
    ko: parseInt(r.ko, 10) || 0,
  });
}

for (const r of parseCsv(brkTxt)) {
  const mId = resolveMonsterId(r.base_name_en);
  if (!mId) continue;
  const entry = ensureEntry(mId, 'Monster Hunter World');
  entry.breaks.push({
    partEn: r.part_en,
    partPt: translatePart(r.part_en),
    flinch: parseInt(r.flinch, 10) || null,
    wound: parseInt(r.wound, 10) || null,
    sever: parseInt(r.sever, 10) || null,
    extract: (r.extract || '').toLowerCase(),
  });
}

for (const r of parseCsv(ailTxt)) {
  const mId = resolveMonsterId(r.base_name_en);
  if (!mId) continue;
  if (!r.roar && !r.wind && !r.tremor) continue;
  const entry = ensureEntry(mId, 'Monster Hunter World');
  entry.traits = {
    roar: r.roar || '',
    wind: r.wind || '',
    tremor: r.tremor || '',
  };
}

// 3 & 4) MHGU & MH4U SQLite (exact numeric hitzones + exact status tolerances!)
function extractSqlitePhysiology(gameName, dbPath) {
  console.log(`3) Extracting ${gameName} hitzones & status tolerances...`);
  const db = new DatabaseSync(dbPath, { readOnly: true });
  const monRows = db.prepare('SELECT _id, name FROM monsters').all();
  const monMap = new Map();
  for (const m of monRows) {
    const id = resolveMonsterId(m.name);
    if (id) monMap.set(m._id, id);
  }

  const dmgRows = db
    .prepare(
      'SELECT monster_id, body_part, cut, impact, shot, fire, water, ice, thunder, dragon, ko FROM monster_damage'
    )
    .all();
  for (const r of dmgRows) {
    const mId = monMap.get(r.monster_id);
    if (!mId) continue;
    const entry = ensureEntry(mId, gameName);
    entry.hitzones.push({
      partEn: r.body_part,
      partPt: translatePart(r.body_part),
      cut: r.cut || 0,
      blunt: r.impact || 0,
      shot: r.shot || 0,
      fire: r.fire || 0,
      water: r.water || 0,
      thunder: r.thunder || 0,
      ice: r.ice || 0,
      dragon: r.dragon || 0,
      ko: r.ko || 0,
    });
  }

  const stRows = db
    .prepare(
      'SELECT monster_id, status, initial, increase, max, duration, damage FROM monster_status'
    )
    .all();
  for (const r of stRows) {
    const mId = monMap.get(r.monster_id);
    if (!mId) continue;
    const entry = ensureEntry(mId, gameName);
    entry.statuses.push({
      statusEn: r.status,
      statusPt: STATUS_PT[r.status] || r.status,
      initial: r.initial || 0,
      increase: r.increase || 0,
      max: r.max || 0,
      duration: r.duration || 0,
      damage: r.damage || 0,
    });
  }

  db.close();
}

extractSqlitePhysiology(
  'Monster Hunter Generations Ultimate',
  path.resolve('scripts/raw/dbs/mhgu/mhgu.db')
);
extractSqlitePhysiology(
  'Monster Hunter 4 Ultimate',
  path.resolve('scripts/raw/dbs/mh4u/mh4u.db')
);

// Clean empty game entries
let countMonsters = 0;
for (const [mId, data] of Object.entries(physiology)) {
  for (const [g, val] of Object.entries(data.byGame)) {
    if (
      val.hitzones.length === 0 &&
      val.breaks.length === 0 &&
      val.statuses.length === 0 &&
      !val.traits
    ) {
      delete data.byGame[g];
    }
  }
  if (Object.keys(data.byGame).length === 0) {
    delete physiology[mId];
  } else {
    countMonsters++;
  }
}

await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
await fs.writeFile(OUT_FILE, JSON.stringify(physiology));
const stat = await fs.stat(OUT_FILE);
console.log(
  `Saved public/data/monster-physiology.json: ${countMonsters} / ${catalogMonsters.length} monsters (${(stat.size / 1024).toFixed(1)} KB)`
);
console.log(
  'Alatreon games in physiology:',
  Object.keys(physiology.alatreon?.byGame || {})
);
