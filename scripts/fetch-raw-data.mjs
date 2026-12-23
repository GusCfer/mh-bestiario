import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('scripts/raw');
await fs.mkdir(OUT_DIR, { recursive: true });

const HEADERS = {
  'User-Agent': 'MHBestiarioBuilder/1.0 (https://github.com/mh-bestiario)',
  Accept: 'application/json',
};

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function slugify(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

console.log('1) Fetching CrimsonNynja monsters.json...');
const crimsonData = await fetchJson(
  'https://raw.githubusercontent.com/CrimsonNynja/monster-hunter-DB/master/monsters.json'
);

console.log('2) Fetching MHW-DB large monsters...');
let mhwData = [];
try {
  mhwData = await fetchJson(
    'https://mhw-db.com/monsters?q=%7B%22type%22%3A%22large%22%7D'
  );
} catch (e) {
  console.warn('MHW-DB fetch warning:', e.message);
}

console.log('3) Fetching MH Wilds PT-BR & EN monsters...');
let wildsPt = [];
let wildsEn = [];
try {
  wildsPt = await fetchJson('https://wilds.mhdb.io/pt-BR/monsters');
  wildsEn = await fetchJson('https://wilds.mhdb.io/en/monsters');
} catch (e) {
  console.warn('Wilds API fetch warning:', e.message);
}

// Build Wilds map by English name (matching IDs between EN and PT-BR)
const wildsPtById = new Map(wildsPt.map((m) => [m.id, m]));
const wildsByEnName = new Map();
for (const enM of wildsEn) {
  const ptM = wildsPtById.get(enM.id);
  wildsByEnName.set(enM.name.toLowerCase(), { en: enM, pt: ptM });
}

// Build MHW map by name
const mhwByName = new Map(mhwData.map((m) => [m.name.toLowerCase(), m]));

// Filter mainline large monsters from CrimsonNynja & deduplicate by name
const seen = new Map();
for (const m of crimsonData.monsters) {
  if (!m.isLarge) continue;
  const nonStoriesGames = (m.games || []).filter(
    (g) => !g.game.toLowerCase().includes('stories')
  );
  if (nonStoriesGames.length === 0) continue; // skip Stories-only monsters
  const key = m.name.trim().toLowerCase();
  if (!seen.has(key)) {
    seen.set(key, { ...m, games: nonStoriesGames });
  } else {
    // merge games if duplicate entry exists
    const existing = seen.get(key);
    const existingGames = new Set(existing.games.map((g) => g.game));
    for (const g of nonStoriesGames) {
      if (!existingGames.has(g.game)) existing.games.push(g);
    }
  }
}

// Add any MH Wilds large monsters not yet in CrimsonNynja
for (const [key, { en, pt }] of wildsByEnName.entries()) {
  if (en.kind && en.kind !== 'large') continue;
  if (!seen.has(key)) {
    seen.set(key, {
      name: en.name,
      type: en.species || 'Unknown',
      isLarge: true,
      elements: [],
      ailments: (en.ailments || []).map((a) => a.name),
      weakness: (en.weaknesses || [])
        .filter((w) => w.kind === 'element')
        .map((w) => w.element),
      games: [
        {
          game: 'Monster Hunter Wilds',
          image: '',
          info: pt?.description || en.description || '',
        },
      ],
    });
  }
}

const monsterList = Array.from(seen.values()).sort((a, b) =>
  a.name.localeCompare(b.name)
);
console.log(`Total deduplicated mainline large monsters: ${monsterList.length}`);

// 4) Fetch Fandom MediaWiki high-res renders + intro extracts in batches of 40
console.log('4) Fetching Fandom renders & extracts...');
const fandomInfo = new Map();
const BATCH = 40;
for (let i = 0; i < monsterList.length; i += BATCH) {
  const slice = monsterList.slice(i, i + BATCH);
  const titles = slice.map((m) => m.name).join('|');
  const url =
    'https://monsterhunter.fandom.com/api.php?' +
    new URLSearchParams({
      action: 'query',
      titles,
      redirects: '1',
      prop: 'pageimages|extracts',
      piprop: 'original|thumbnail',
      pithumbsize: '700',
      exintro: '1',
      explaintext: '1',
      exchars: '650',
      format: 'json',
    });
  try {
    const data = await fetchJson(url);
    const normalized = new Map();
    for (const n of data.query?.normalized || []) {
      normalized.set(n.to, n.from);
    }
    const redirects = new Map();
    for (const r of data.query?.redirects || []) {
      redirects.set(r.to, r.from);
    }
    const pages = Object.values(data.query?.pages || {});
    for (const p of pages) {
      if (p.missing !== undefined) continue;
      const origTitle =
        redirects.get(p.title) || normalized.get(p.title) || p.title;
      const entry = {
        pageTitle: p.title,
        renderUrl: p.thumbnail?.source || p.original?.source || '',
        originalRenderUrl: p.original?.source || '',
        extract: (p.extract || '').trim(),
      };
      fandomInfo.set(origTitle.toLowerCase(), entry);
      fandomInfo.set(p.title.toLowerCase(), entry);
    }
  } catch (e) {
    console.warn(`Batch ${i} error:`, e.message);
  }
}

// Check missing renders and try fallback search for any missing ones
const missingRenders = monsterList.filter(
  (m) => !fandomInfo.get(m.name.toLowerCase())?.renderUrl
);
console.log(`Monsters missing Fandom render on first pass: ${missingRenders.length}`);
if (missingRenders.length > 0 && missingRenders.length <= 60) {
  for (const m of missingRenders) {
    try {
      const searchUrl =
        'https://monsterhunter.fandom.com/api.php?' +
        new URLSearchParams({
          action: 'query',
          list: 'search',
          srsearch: `${m.name} Render`,
          srnamespace: '6',
          srlimit: '3',
          format: 'json',
        });
      const sData = await fetchJson(searchUrl);
      const firstFile = sData.query?.search?.[0]?.title;
      if (firstFile) {
        const imgUrl =
          'https://monsterhunter.fandom.com/api.php?' +
          new URLSearchParams({
            action: 'query',
            titles: firstFile,
            prop: 'imageinfo',
            iiprop: 'url',
            iiurlwidth: '700',
            format: 'json',
          });
        const iData = await fetchJson(imgUrl);
        const page = Object.values(iData.query?.pages || {})[0];
        const info = page?.imageinfo?.[0];
        if (info?.thumburl || info?.url) {
          const prev = fandomInfo.get(m.name.toLowerCase()) || {};
          fandomInfo.set(m.name.toLowerCase(), {
            ...prev,
            renderUrl: info.thumburl || info.url,
            originalRenderUrl: info.url || '',
          });
        }
      }
    } catch {
      // ignore individual search failure
    }
  }
}

// Check which CrimsonNynja icons exist in the GitHub repo
console.log('5) Fetching CrimsonNynja icon index...');
let iconSet = new Set();
try {
  const tree = await fetchJson(
    'https://api.github.com/repos/CrimsonNynja/monster-hunter-DB/git/trees/master?recursive=1'
  );
  for (const item of tree.tree || []) {
    if (item.path.startsWith('icons/')) {
      iconSet.add(item.path.replace('icons/', ''));
    }
  }
  console.log(`Found ${iconSet.size} icons in CrimsonNynja repo`);
} catch (e) {
  console.warn('GitHub tree API warning:', e.message);
}

// Combine everything into raw-monsters.json
const GAME_ORDER = [
  'Monster Hunter Wilds',
  'Monster Hunter Rise',
  'Monster Hunter World',
  'Monster Hunter Generations Ultimate',
  'Monster Hunter 4 Ultimate',
  'Monster Hunter 3 Ultimate',
  'Monster Hunter Freedom Unite',
];

const combined = monsterList.map((m) => {
  const key = m.name.toLowerCase();
  const mhw = mhwByName.get(key);
  const wilds = wildsByEnName.get(key);
  const fandom = fandomInfo.get(key) || {};

  // Pick newest available icon
  const sortedGames = [...(m.games || [])].sort((a, b) => {
    const ia = GAME_ORDER.indexOf(a.game);
    const ib = GAME_ORDER.indexOf(b.game);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  let iconFile = '';
  for (const g of sortedGames) {
    if (g.image && (iconSet.size === 0 || iconSet.has(g.image))) {
      iconFile = g.image;
      break;
    }
  }
  const iconUrl = iconFile
    ? `https://raw.githubusercontent.com/CrimsonNynja/monster-hunter-DB/master/icons/${encodeURIComponent(iconFile)}`
    : '';

  // Compute danger (1-10 scale normalized)
  const dangers = sortedGames
    .map((g) => parseInt(g.danger, 10))
    .filter((n) => !Number.isNaN(n));
  const danger = dangers.length ? Math.max(...dangers) : null;

  // Build detailed weaknesses (elemental + status stars 1-3)
  const elementWeaknesses = {};
  const statusWeaknesses = {};
  const resistances = [];

  if (wilds?.en?.weaknesses) {
    for (const w of wilds.en.weaknesses) {
      if (w.kind === 'element' && w.element) {
        elementWeaknesses[w.element.toLowerCase()] = Math.max(
          elementWeaknesses[w.element.toLowerCase()] || 0,
          w.level || 2
        );
      } else if (w.kind === 'status' && w.status) {
        statusWeaknesses[w.status.toLowerCase()] = Math.max(
          statusWeaknesses[w.status.toLowerCase()] || 0,
          w.level || 2
        );
      } else if (w.kind === 'effect' && w.effect === 'stun') {
        statusWeaknesses.stun = w.level || 2;
      }
    }
    for (const r of wilds.en.resistances || []) {
      if (r.element) resistances.push(r.element.toLowerCase());
    }
  } else if (mhw?.weaknesses) {
    for (const w of mhw.weaknesses) {
      const el = w.element.toLowerCase();
      if (['fire', 'water', 'thunder', 'ice', 'dragon'].includes(el)) {
        elementWeaknesses[el] = Math.max(elementWeaknesses[el] || 0, w.stars);
      } else {
        statusWeaknesses[el] = Math.max(statusWeaknesses[el] || 0, w.stars);
      }
    }
    for (const r of mhw.resistances || []) {
      if (r.element) resistances.push(r.element.toLowerCase());
    }
  } else {
    // Derive from CrimsonNynja weakness list (first listed is primary 3-star, next 2-star)
    const rawW = (m.weakness || []).map((w) => w.toLowerCase());
    rawW.forEach((w, idx) => {
      if (['fire', 'water', 'thunder', 'ice', 'dragon'].includes(w)) {
        elementWeaknesses[w] = idx === 0 ? 3 : 2;
      } else {
        statusWeaknesses[w] = 2;
      }
    });
  }

  // Habitats
  let habitats = [];
  if (wilds?.pt?.locations?.length) {
    habitats = wilds.pt.locations.map((l) => l.name);
  } else if (mhw?.locations?.length) {
    habitats = mhw.locations.map((l) => l.name);
  }

  // Best available game description (EN)
  const gameInfos = sortedGames
    .map((g) => ({ game: g.game, info: (g.info || '').trim() }))
    .filter((g) => g.info.length > 0);

  return {
    id: slugify(m.name),
    name: m.name,
    speciesEn: m.type,
    elementsEn: m.elements || [],
    ailmentsEn: m.ailments || [],
    elementWeaknesses,
    statusWeaknesses,
    resistances,
    danger,
    games: sortedGames.map((g) => g.game),
    habitats,
    size: wilds?.en?.size
      ? {
          base: Math.round(wilds.en.size.base),
          mini: Math.round(wilds.en.size.mini),
          gold: Math.round(wilds.en.size.gold),
        }
      : null,
    iconUrl,
    renderUrl: fandom.renderUrl || iconUrl,
    originalRenderUrl: fandom.originalRenderUrl || '',
    // Text sources for PT-BR localization
    hasOfficialPt: Boolean(wilds?.pt?.description),
    ptDescription: wilds?.pt?.description || '',
    ptTips: wilds?.pt?.tips || '',
    enSummary: gameInfos[0]?.info || mhw?.description || '',
    enLore: fandom.extract || '',
    allGameNotes: gameInfos.slice(0, 3),
  };
});

const withRender = combined.filter(
  (m) => m.renderUrl && m.renderUrl !== m.iconUrl
).length;
const withIcon = combined.filter((m) => Boolean(m.iconUrl)).length;
console.log(
  `Summary: ${combined.length} monsters | ${withRender} with official Fandom render | ${withIcon} with repo icon | ${combined.filter((m) => m.hasOfficialPt).length} with official PT-BR`
);

await fs.writeFile(
  path.join(OUT_DIR, 'raw-monsters.json'),
  JSON.stringify(combined, null, 2),
  'utf8'
);
console.log('Saved scripts/raw/raw-monsters.json');
