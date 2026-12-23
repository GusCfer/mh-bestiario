const API = 'https://monsterhunter.fandom.com/api.php';
const HEADERS = { 'User-Agent': 'MHBestiarioBuilder/1.0' };

async function query(params) {
  const url = API + '?' + new URLSearchParams({ ...params, format: 'json' });
  const res = await fetch(url, { headers: HEADERS });
  return res.json();
}

async function searchFile(srsearch, limit = 6) {
  const data = await query({
    action: 'query',
    list: 'search',
    srsearch,
    srnamespace: '6',
    srlimit: String(limit),
  });
  return (data.query?.search || []).map((x) => x.title);
}

async function getImageUrls(titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 35) {
    const slice = titles.slice(i, i + 35);
    const data = await query({
      action: 'query',
      titles: slice.join('|'),
      prop: 'imageinfo',
      iiprop: 'url|size',
      iiurlwidth: '1200',
    });
    for (const p of Object.values(data.query?.pages || {})) {
      const info = p.imageinfo?.[0];
      if (info) {
        out[p.title] = {
          url: info.thumburl || info.url,
          originalUrl: info.url,
          width: info.width,
          height: info.height,
        };
      }
    }
  }
  return out;
}

const WEAPONS = [
  'Great Sword',
  'Long Sword',
  'Sword and Shield',
  'Dual Blades',
  'Hammer',
  'Hunting Horn',
  'Lance',
  'Gunlance',
  'Switch Axe',
  'Charge Blade',
  'Insect Glaive',
  'Light Bowgun',
  'Heavy Bowgun',
  'Bow',
];

console.log('=== Discovering Weapon Renders & Icons ===');
const weaponFound = {};
const allFiles = new Set();

for (const w of WEAPONS) {
  const [renders, icons] = await Promise.all([
    searchFile(`MHRise ${w} Render`, 4).then(async (r) =>
      r.length ? r : searchFile(`MHW ${w} Render`, 4)
    ),
    searchFile(`${w} Icon White`, 4).then(async (r) =>
      r.length ? r : searchFile(`MHW ${w} Icon`, 4)
    ),
  ]);
  const pickRender =
    renders.find((t) => /Render/i.test(t) && /\.png$/i.test(t)) ||
    renders[0] ||
    '';
  const pickIcon =
    icons.find((t) => /Icon/i.test(t) && /\.png$/i.test(t)) || icons[0] || '';
  weaponFound[w] = { renderFile: pickRender, iconFile: pickIcon };
  if (pickRender) allFiles.add(pickRender);
  if (pickIcon) allFiles.add(pickIcon);
}

console.log('=== Discovering Hunting Maps per Game ===');
const MAP_QUERIES = [
  // MH Wilds
  { game: 'Monster Hunter Wilds', name: 'Windward Plains', query: 'MHWilds Windward Plains' },
  { game: 'Monster Hunter Wilds', name: 'Scarlet Forest', query: 'MHWilds Scarlet Forest' },
  { game: 'Monster Hunter Wilds', name: 'Oilwell Basin', query: 'MHWilds Oilwell Basin' },
  { game: 'Monster Hunter Wilds', name: 'Iceshard Cliffs', query: 'MHWilds Iceshard Cliffs' },
  { game: 'Monster Hunter Wilds', name: 'Ruins of Wyveria', query: 'MHWilds Ruins of Wyveria' },
  // MH Rise / Sunbreak
  { game: 'Monster Hunter Rise', name: 'Shrine Ruins', query: 'MHRise Shrine Ruins Map' },
  { game: 'Monster Hunter Rise', name: 'Frost Islands', query: 'MHRise Frost Islands Map' },
  { game: 'Monster Hunter Rise', name: 'Flooded Forest', query: 'MHRise Flooded Forest Map' },
  { game: 'Monster Hunter Rise', name: 'Sandy Plains', query: 'MHRise Sandy Plains Map' },
  { game: 'Monster Hunter Rise', name: 'Lava Caverns', query: 'MHRise Lava Caverns Map' },
  { game: 'Monster Hunter Rise', name: 'Jungle', query: 'MHRS Jungle Map' },
  { game: 'Monster Hunter Rise', name: 'Citadel', query: 'MHRS Citadel Map' },
  // MH World / Iceborne
  { game: 'Monster Hunter World', name: 'Ancient Forest', query: 'MHW Ancient Forest Map' },
  { game: 'Monster Hunter World', name: 'Wildspire Waste', query: 'MHW Wildspire Waste Map' },
  { game: 'Monster Hunter World', name: 'Coral Highlands', query: 'MHW Coral Highlands Map' },
  { game: 'Monster Hunter World', name: 'Rotten Vale', query: 'MHW Rotten Vale Map' },
  { game: 'Monster Hunter World', name: "Elder's Recess", query: 'MHW Elders Recess Map' },
  { game: 'Monster Hunter World', name: 'Hoarfrost Reach', query: 'MHWI Hoarfrost Reach Map' },
  { game: 'Monster Hunter World', name: 'Guiding Lands', query: 'MHWI Guiding Lands Map' },
  // MHGU
  { game: 'Monster Hunter Generations Ultimate', name: 'Jurassic Frontier', query: 'MHGen Jurassic Frontier Map' },
  { game: 'Monster Hunter Generations Ultimate', name: 'Verdant Hills', query: 'MHGen Verdant Hills Map' },
  { game: 'Monster Hunter Generations Ultimate', name: 'Arctic Ridge', query: 'MHGen Arctic Ridge Map' },
  { game: 'Monster Hunter Generations Ultimate', name: 'Misty Peaks', query: 'MHGen Misty Peaks Map' },
  { game: 'Monster Hunter Generations Ultimate', name: 'Ruined Pinnacle', query: 'MHGU Ruined Pinnacle Map' },
  // MH4U
  { game: 'Monster Hunter 4 Ultimate', name: 'Ancestral Steppe', query: 'MH4U Ancestral Steppe Map' },
  { game: 'Monster Hunter 4 Ultimate', name: 'Sunken Hollow', query: 'MH4U Sunken Hollow Map' },
  { game: 'Monster Hunter 4 Ultimate', name: 'Primal Forest', query: 'MH4U Primal Forest Map' },
  { game: 'Monster Hunter 4 Ultimate', name: 'Frozen Seaway', query: 'MH4U Frozen Seaway Map' },
  { game: 'Monster Hunter 4 Ultimate', name: "Heaven's Mount", query: 'MH4U Heavens Mount Map' },
  { game: 'Monster Hunter 4 Ultimate', name: 'Volcanic Hollow', query: 'MH4U Volcanic Hollow Map' },
  // MH3U
  { game: 'Monster Hunter 3 Ultimate', name: 'Deserted Island', query: 'MHP3 Deserted Island Map' },
  { game: 'Monster Hunter 3 Ultimate', name: 'Sandy Plains (3U)', query: 'MH3 Sandy Plains Map' },
  { game: 'Monster Hunter 3 Ultimate', name: 'Flooded Forest (3U)', query: 'MH3 Flooded Forest Map' },
  { game: 'Monster Hunter 3 Ultimate', name: 'Tundra', query: 'MH3 Tundra Map' },
  { game: 'Monster Hunter 3 Ultimate', name: 'Volcano (3U)', query: 'MH3 Volcano Map' },
  // MHFU
  { game: 'Monster Hunter Freedom Unite', name: 'Snowy Mountains', query: 'MH2 Snowy Mountains Map' },
  { game: 'Monster Hunter Freedom Unite', name: 'Forest and Hills', query: 'MH1 Forest and Hills Map' },
  { game: 'Monster Hunter Freedom Unite', name: 'Jungle (MHFU)', query: 'MH2 Jungle Map' },
  { game: 'Monster Hunter Freedom Unite', name: 'Desert (MHFU)', query: 'MH2 Desert Map' },
  { game: 'Monster Hunter Freedom Unite', name: 'Swamp', query: 'MH2 Swamp Map' },
  { game: 'Monster Hunter Freedom Unite', name: 'Volcano (MHFU)', query: 'MH2 Volcano Map' },
];

const mapFound = [];
for (const mq of MAP_QUERIES) {
  const hits = await searchFile(mq.query, 5);
  const picked =
    hits.find((t) => /Map\.(png|jpg|jpeg)$/i.test(t)) ||
    hits.find((t) => /Map/i.test(t) && /\.(png|jpg|jpeg)$/i.test(t)) ||
    hits.find((t) => /\.(png|jpg|jpeg)$/i.test(t)) ||
    '';
  mapFound.push({ ...mq, file: picked, candidates: hits.slice(0, 3) });
  if (picked) allFiles.add(picked);
}

const urlMap = await getImageUrls(Array.from(allFiles));

console.log('\n--- WEAPONS RESULT ---');
for (const [w, f] of Object.entries(weaponFound)) {
  console.log(
    w.padEnd(18),
    '| R:', f.renderFile,
    '| I:', f.iconFile
  );
}

console.log('\n--- MAPS RESULT ---');
for (const m of mapFound) {
  const info = urlMap[m.file];
  console.log(
    m.game.slice(15).padEnd(20),
    '|', m.name.padEnd(20),
    '|', (m.file || 'MISSING'),
    info ? `(${info.width}x${info.height})` : ''
  );
}

import fs from 'node:fs/promises';
await fs.writeFile(
  'scripts/raw/discovered-weapons-maps.json',
  JSON.stringify({ weaponFound, mapFound, urlMap }, null, 2)
);
console.log('\nSaved scripts/raw/discovered-weapons-maps.json');
