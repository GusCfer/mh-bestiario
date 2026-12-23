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

// Shared EN->PT dictionary populated from official Wilds & World PT-BR data
const sharedItemPt = new Map();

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
  const slug = slugify(en.name);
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
  wildsItemsMap.set(en.id, {
    id: slug,
    name: en.name,
    namePt: pt?.name || en.name,
    desc: en.description || '',
    descPt: pt?.description || en.description || '',
    rarity: en.rarity || 1,
    carry: en.carryLimit || 0,
    value: en.value || 0,
    recipes,
    locations: [],
    dropsFrom: [],
  });
}

const WILDS_COND_PT = {
  'target-reward': 'Recompensa do Alvo',
  carve: 'Esfolar (Carve)',
  'carve-severed': 'Esfolar Cauda',
  'broken-part': 'Quebra de Parte',
  wound: 'Ferida Destruída',
  'wound-destroyed': 'Ferida Destruída',
  capture: 'Captura',
};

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
    const itemSlug = itemObj?.id || slugify(itemNameEn);
    for (const cond of rew.conditions || []) {
      const rank = (cond.rank || 'high').toUpperCase().startsWith('L')
        ? 'LR'
        : 'HR';
      const methodEn = cond.part
        ? `${cond.kind} (${cond.part})`
        : cond.kind || 'Reward';
      const methodPt = WILDS_COND_PT[cond.kind] || methodEn;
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

const wildsOut = {
  game: 'Monster Hunter Wilds',
  items: Array.from(wildsItemsMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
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
  mhwItemsByLower.set(key, {
    id: slugify(r.name_en),
    name: r.name_en,
    namePt: tr.namePt || r.name_en,
    desc: tr.descEn || '',
    descPt: tr.descPt || tr.descEn || '',
    rarity: parseInt(r.rarity, 10) || 1,
    carry: parseInt(r.carry_limit, 10) || 0,
    value: parseInt(r.sell_price, 10) || 0,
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
    itemId: itemObj?.id || slugify(rew.item_en),
    rank: rew.rank || 'HR',
    method: rew.condition_en || 'Reward',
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
  items: Array.from(mhwItemsByLower.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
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
    id: slugify(name),
    name,
    namePt: ptInfo?.namePt || name,
    desc: it?.Description || it?.description || '',
    descPt: ptInfo?.descPt || it?.Description || it?.description || '',
    rarity: parseInt(it?.Rarity ?? it?.rarity, 10) || 1,
    carry: parseInt(it?.CarryLimit ?? it?.carryLimit, 10) || 0,
    value: parseInt(it?.SellPrice ?? it?.value, 10) || 0,
    recipes: [],
    locations: [],
    dropsFrom: [],
  });
}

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

const riseOut = {
  game: 'Monster Hunter Rise',
  items: riseItemsList.sort((a, b) => a.name.localeCompare(b.name)),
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
  const rawItems = db
    .prepare(
      "SELECT _id, name, description, rarity, carry_capacity, sell FROM items WHERE name IS NOT NULL AND name != '' AND COALESCE(type, '') NOT IN ('Weapon', 'Armor', 'Palico Armor', 'Palico Weapon', 'Decoration')"
    )
    .all();

  const itemsByDbId = new Map();
  const itemsBySlug = new Map();

  for (const r of rawItems) {
    const ptInfo = sharedItemPt.get(r.name.toLowerCase());
    const slug = slugify(r.name);
    const obj = {
      id: slug,
      name: r.name,
      namePt: ptInfo?.namePt || r.name,
      desc: r.description || '',
      descPt: ptInfo?.descPt || r.description || '',
      rarity: r.rarity || 1,
      carry: r.carry_capacity || 0,
      value: r.sell || 0,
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
      qty: rw.stack_size || 1,
      chance: rw.percentage || 0,
    });
    if (item.dropsFrom.length < 18) {
      item.dropsFrom.push({
        monsterId: mon.id,
        monsterName: mon.name,
        rank: rw.rank || 'LR',
        method: rw.condition || 'Reward',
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
  const uniqueItems = Array.from(itemsBySlug.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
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

console.log('Done building all 6 game databases in public/data/games/!');
