import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('public/icons/items');
const MANIFEST_PATH = path.resolve('scripts/raw/item-icons-manifest.json');
await fs.mkdir(OUT_DIR, { recursive: true });
await fs.mkdir(path.dirname(MANIFEST_PATH), { recursive: true });

const H = { 'User-Agent': 'MHBestiarioIconsBuilder/1.0' };

// Official Monster Hunter 5th-Gen item color palette (from MHWorldDatabase colors.xml)
const MHW_COLORS = {
  White: '#F3F3F3',
  Grey: '#C2BFBF',
  Red: '#D44854',
  DarkRed: '#9A2E44',
  Orange: '#E8834A',
  Yellow: '#F2DC38',
  Gold: '#F2C92E',
  Green: '#66BD84',
  DarkGreen: '#3E7A45',
  YellowGreen: '#B5CE69',
  Cyan: '#55D1F0',
  Teal: '#4BA3A8',
  Blue: '#5E8EFC',
  Purple: '#9D83E7',
  Pink: '#F399A6',
  Brown: '#C48B5A',
};

// Extra 5th-Gen shapes from MHWorldDatabase not in the 4th-Gen PNG pack
const MHW_EXTRA_SHAPES = [
  { prefix: 'Tail', xml: 'ic_items_tail_base.xml' },
  { prefix: 'Wing', xml: 'ic_items_wing_base.xml' },
  { prefix: 'Plate', xml: 'ic_items_plate_base.xml' },
  { prefix: 'Jaw', xml: 'ic_items_monster_jaw_base.xml' },
  { prefix: 'Body', xml: 'ic_items_body_base.xml' },
  { prefix: 'Honey', xml: 'ic_items_honey_base.xml' },
  { prefix: 'Pellets', xml: 'ic_items_pellets_base.xml' },
  { prefix: 'Slinger', xml: 'ic_items_slinger_base.xml' },
  { prefix: 'Feystone', xml: 'ic_items_feystone_base.xml' },
  { prefix: 'Streamstone', xml: 'ic_items_streamstone_base.xml' },
  { prefix: 'Voucher', xml: 'ic_items_voucher_base.xml' },
];

function vectorXmlToSvg(xmlText, baseHex) {
  const vw = xmlText.match(/android:viewportWidth="([^"]+)"/)?.[1] || '512';
  const vh = xmlText.match(/android:viewportHeight="([^"]+)"/)?.[1] || '512';

  // Parse groups and paths in document order
  const tokenRegex = /<group([^>]*)>|<\/group>|<path([^>]*)\/>/g;
  let body = '';
  let m;
  while ((m = tokenRegex.exec(xmlText)) !== null) {
    if (m[0].startsWith('</group')) {
      body += '</g>';
    } else if (m[0].startsWith('<group')) {
      const attrs = m[1] || '';
      const tx = attrs.match(/android:translateX="([^"]+)"/)?.[1];
      const ty = attrs.match(/android:translateY="([^"]+)"/)?.[1];
      const transform =
        tx || ty ? ` transform="translate(${tx || 0} ${ty || 0})"` : '';
      body += `<g${transform}>`;
    } else if (m[0].startsWith('<path')) {
      const attrs = m[2] || '';
      const name = attrs.match(/android:name="([^"]+)"/)?.[1] || '';
      const rawFill = attrs.match(/android:fillColor="([^"]+)"/)?.[1] || '#000000';
      const fill = name === 'base' ? baseHex : rawFill;
      const fillAlpha = attrs.match(/android:fillAlpha="([^"]+)"/)?.[1];
      const fillType = attrs.match(/android:fillType="([^"]+)"/)?.[1];
      const d = attrs.match(/android:pathData="([^"]+)"/)?.[1] || '';
      const opacityAttr = fillAlpha ? ` fill-opacity="${fillAlpha}"` : '';
      const ruleAttr =
        fillType && fillType.toLowerCase() === 'evenodd'
          ? ' fill-rule="evenodd"'
          : '';
      body += `<path d="${d}" fill="${fill}"${opacityAttr}${ruleAttr}/>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}">${body}</svg>`;
}

console.log('1) Listing official MH item PNGs from MonsterHunter4UDatabase...');
const treeRes = await fetch(
  'https://api.github.com/repos/gatheringhallstudios/MonsterHunter4UDatabase/git/trees/master?recursive=1',
  { headers: H }
);
const treeJson = await treeRes.json();
const pngEntries = (treeJson.tree || []).filter(
  (t) =>
    t.path.startsWith('app/src/main/assets/icons_items/') &&
    t.path.endsWith('.png')
);
console.log(`Found ${pngEntries.length} official PNG item icons.`);

const PNG_BASE =
  'https://raw.githubusercontent.com/gatheringhallstudios/MonsterHunter4UDatabase/master/';

let downloaded = 0;
let skipped = 0;
const BATCH = 24;
for (let i = 0; i < pngEntries.length; i += BATCH) {
  const chunk = pngEntries.slice(i, i + BATCH);
  await Promise.all(
    chunk.map(async (entry) => {
      const fileName = path.basename(entry.path);
      const dest = path.join(OUT_DIR, fileName);
      try {
        await fs.access(dest);
        skipped++;
        return;
      } catch {
        // Need to download
      }
      const res = await fetch(PNG_BASE + entry.path, { headers: H });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${fileName}`);
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(dest, buf);
      downloaded++;
    })
  );
}
console.log(
  `PNGs ready: ${downloaded} downloaded, ${skipped} already cached.`
);

console.log('2) Building 5th-Gen official SVG icons from MHWorldDatabase...');
const MHW_XML_BASE =
  'https://raw.githubusercontent.com/gatheringhallstudios/MHWorldDatabase/master/app/src/main/res/xml/';
let svgCount = 0;
await Promise.all(
  MHW_EXTRA_SHAPES.map(async ({ prefix, xml }) => {
    const res = await fetch(MHW_XML_BASE + xml, { headers: H });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${xml}`);
    const xmlText = await res.text();
    for (const [colorName, hex] of Object.entries(MHW_COLORS)) {
      const svg = vectorXmlToSvg(xmlText, hex);
      await fs.writeFile(
        path.join(OUT_DIR, `${prefix}-${colorName}.svg`),
        svg,
        'utf8'
      );
      svgCount++;
    }
  })
);
console.log(`Generated ${svgCount} 5th-Gen official SVG icons.`);

const allFiles = (await fs.readdir(OUT_DIR))
  .filter((f) => /\.(png|svg)$/i.test(f))
  .sort();
await fs.writeFile(MANIFEST_PATH, JSON.stringify(allFiles, null, 2));
console.log(
  `Saved manifest with ${allFiles.length} official item icons to scripts/raw/item-icons-manifest.json`
);
