import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://monsterhunter.fandom.com/api.php';
const HEADERS = { 'User-Agent': 'MHBestiarioBuilder/1.0' };

async function getFandomImageInfos(fileTitles) {
  const unique = Array.from(new Set(fileTitles.filter(Boolean)));
  const out = {};
  for (let i = 0; i < unique.length; i += 35) {
    const slice = unique.slice(i, i + 35);
    const url =
      API +
      '?' +
      new URLSearchParams({
        action: 'query',
        titles: slice.join('|'),
        prop: 'imageinfo',
        iiprop: 'url|size',
        iiurlwidth: '1600',
        format: 'json',
      });
    const res = await fetch(url, { headers: HEADERS });
    const data = await res.json();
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

// Fetch Wilds locations PT & EN for real camp names & zone counts
let wildsLocPt = [];
let wildsLocEn = [];
try {
  const [rp, re] = await Promise.all([
    fetch('https://wilds.mhdb.io/pt-BR/locations'),
    fetch('https://wilds.mhdb.io/en/locations'),
  ]);
  if (rp.ok) wildsLocPt = await rp.json();
  if (re.ok) wildsLocEn = await re.json();
} catch {}

const wildsPtById = new Map(wildsLocPt.map((l) => [l.id, l]));
const wildsByEn = new Map(
  wildsLocEn.map((en) => [en.name.toLowerCase(), { en, pt: wildsPtById.get(en.id) }])
);

const MAPS_DEF = [
  // ====== MONSTER HUNTER WILDS (REAL MULTI-LAYER OVERHEAD MAPS) ======
  {
    id: 'wilds-windward-plains',
    game: 'Monster Hunter Wilds',
    namePt: 'Planícies Zéfiras',
    nameEn: 'Windward Plains',
    climatePt: 'Savana / Tempestade de Areia',
    climateEn: 'Savanna / Sandtide',
    zones: 17,
    directLayers: [
      {
        labelPt: 'Superfície',
        labelEn: 'Surface',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/4/4e/Windward-plains1-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Subsolo / Cavernas',
        labelEn: 'Underground',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/d/d5/Windward-plains2-camps-location-icon-mhwilds-wiki-guide.png',
      },
    ],
    descPt: 'Vasta savana de dunas, pastagens e formações rochosas fulgurantes varridas periodicamente pela Maré de Areia e relâmpagos de Rey Dau.',
    descEn: 'Vast desert savanna of dunes, grasslands, and fulgurite spires swept periodically by the Sandtide and lightning storms of Rey Dau.',
    habitatMatch: ['planícies zéfiras', 'windward plains'],
    gatherMapMatch: ['windward plains'],
  },
  {
    id: 'wilds-scarlet-forest',
    game: 'Monster Hunter Wilds',
    namePt: 'Floresta Escarlate',
    nameEn: 'Scarlet Forest',
    climatePt: 'Floresta Tropical / Tormenta',
    climateEn: 'Rainforest / Downpour',
    zones: 17,
    directLayers: [
      {
        labelPt: 'Nível 1 (Rios)',
        labelEn: 'Layer 1 (Rivers)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/c/cc/Scarlet-forest-cliff1-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Nível 2 (Copa / Penhascos)',
        labelEn: 'Layer 2 (Canopy)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/8/83/Scarlet-forest-cliff2-camps-location-icon-mhwilds-wiki-guide.png',
      },
    ],
    descPt: 'Selva densa cortada por rios avermelhados e ruínas antigas submersas; durante o Aguaceiro, ondas torrenciais anunciam a chegada de Uth Duna.',
    descEn: 'Dense rainforest carved by crimson rivers and sunken ruins; during the Downpour, torrential floods herald Uth Duna.',
    habitatMatch: ['floresta escarlate', 'scarlet forest'],
    gatherMapMatch: ['scarlet forest'],
  },
  {
    id: 'wilds-oilwell-basin',
    game: 'Monster Hunter Wilds',
    namePt: 'Bacia Oleídea',
    nameEn: 'Oilwell Basin',
    climatePt: 'Vulcânico / Óleo Incandescente',
    climateEn: 'Volcanic / Firespring',
    zones: 17,
    directLayers: [
      {
        labelPt: 'Camada Superior',
        labelEn: 'Upper Stratum',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/a/a0/Oilwell-basin1-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Camada Média',
        labelEn: 'Middle Stratum',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/7/7d/Oilwell-basin2-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Camada Inferior',
        labelEn: 'Lower Stratum',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/a/a4/Oilwell-basin3-camps-location-icon-mhwilds-wiki-guide.png',
      },
    ],
    descPt: 'Região subterrânea de nascentes de petróleo negro e forjas ancestrais de Azuz que entram em combustão intensa durante o Fogo Nascente, domínio de Nu Udra.',
    descEn: 'Subterranean basin of black oil springs and ancient Azuz forges that ignite furiously during the Firespring, domain of Nu Udra.',
    habitatMatch: ['bacia oleídea', 'oilwell basin'],
    gatherMapMatch: ['oilwell basin'],
  },
  {
    id: 'wilds-iceshard-cliffs',
    game: 'Monster Hunter Wilds',
    namePt: 'Escarpas Frígidas',
    nameEn: 'Iceshard Cliffs',
    climatePt: 'Glacial / Nevasca',
    climateEn: 'Glacial / Frostwinds',
    zones: 20,
    directLayers: [
      {
        labelPt: 'Nível 1',
        labelEn: 'Layer 1',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/8/88/Iceshard-cliff1-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Nível 2',
        labelEn: 'Layer 2',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/9/9f/Iceshard-cliff2-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Nível 3',
        labelEn: 'Layer 3',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/b/b2/Iceshard-cliff3-camps-location-icon-mhwilds-wiki-guide.png',
      },
    ],
    descPt: 'Desfiladeiros verticais de gelo suspenso e estruturas antigas flutuantes assoladas por nevascas cortantes, território do colossal Jin Dahaad.',
    descEn: 'Vertical frozen cliffs and floating ancient ruins lashed by freezing blizzards, territory of Jin Dahaad.',
    habitatMatch: ['escarpas frígidas', 'iceshard cliffs'],
    gatherMapMatch: ['iceshard cliffs'],
  },
  {
    id: 'wilds-ruins-of-wyveria',
    game: 'Monster Hunter Wilds',
    namePt: 'Ruínas de Serperia',
    nameEn: 'Ruins of Wyveria',
    climatePt: 'Ruínas Ancestrais / Energia Dracônica',
    climateEn: 'Ancient Ruins / Wyvern Milk',
    zones: 15,
    directLayers: [
      {
        labelPt: 'Camada Superior',
        labelEn: 'Upper Ruins',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/5/5c/Ruins-of-wyveria1-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Camada Média',
        labelEn: 'Mid Ruins',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/7/7e/Ruins-of-wyveria2b-camps-location-icon-mhwilds-wiki-guide.png',
      },
      {
        labelPt: 'Camada Profunda',
        labelEn: 'Lower Ruins',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterwilds/4/40/Ruins-of-wyveria3-camps-location-icon-mhwilds-wiki-guide.png',
      },
    ],
    descPt: 'Capital subterrânea da civilização antiga de Serperia, banhada por canais de Leite de Serpe onde despertam os Guardiões artificiais e Zoh Shia.',
    descEn: 'Subterranean capital of ancient Wyveria channeled with glowing Wyvern Milk where artificial Guardians and Zoh Shia awaken.',
    habitatMatch: ['ruínas de serperia', 'ruins of wyveria'],
    gatherMapMatch: ['ruins of wyveria'],
  },

  // ====== MONSTER HUNTER RISE / SUNBREAK ======
  {
    id: 'rise-shrine-ruins',
    game: 'Monster Hunter Rise',
    namePt: 'Ruínas do Santuário',
    nameEn: 'Shrine Ruins',
    climatePt: 'Montanha Temperada',
    climateEn: 'Temperate Mountain',
    zones: 13,
    fandomLayers: [{ labelPt: 'Mapa Principal', labelEn: 'Main Map', file: 'File:MHRise-Shrine Ruins Map.png' }],
    descPt: 'Santuário montanhoso abandonado cercado por bambuzais, cachoeiras e penhascos ideais para escalada com Cabinseto.',
    descEn: 'Abandoned mountain shrine surrounded by bamboo groves, waterfalls, and Wirebug-friendly cliffs near Kamura Village.',
    habitatMatch: ['ruínas do santuário', 'shrine ruins'],
    gatherMapMatch: ['shrine ruins'],
  },
  {
    id: 'rise-frost-islands',
    game: 'Monster Hunter Rise',
    namePt: 'Ilhas Geladas',
    nameEn: 'Frost Islands',
    climatePt: 'Ártico / Mar Congelado',
    climateEn: 'Arctic Archipelago',
    zones: 12,
    fandomLayers: [
      { labelPt: 'Superfície', labelEn: 'Surface', file: 'File:MHRise-Frost Islands Map.png' },
      { labelPt: 'Subsolo', labelEn: 'Subfloor', file: 'File:MHRise-Frost Islands Underground Map.png' },
    ],
    descPt: 'Arquipélago gélido marcado por navios naufragados, ossadas colossais de dragões e cavernas subterrâneas congeladas.',
    descEn: 'Frozen archipelago featuring shipwrecks, colossal dragon skeletons, and subterranean ice caverns.',
    habitatMatch: ['ilhas geladas', 'frost islands'],
    gatherMapMatch: ['frost islands'],
  },
  {
    id: 'rise-flooded-forest',
    game: 'Monster Hunter Rise',
    namePt: 'Floresta Inundada',
    nameEn: 'Flooded Forest',
    climatePt: 'Pântano Tropical',
    climateEn: 'Tropical Swamp',
    zones: 14,
    fandomLayers: [
      { labelPt: 'Superfície', labelEn: 'Surface', file: 'File:MHRise-Flooded Forest Map.png' },
      { labelPt: 'Subsolo', labelEn: 'Subfloor', file: 'File:MHRise-Flooded Forest Underground Map.png' },
    ],
    descPt: 'Selva alagada dominada por uma pirâmide antiga no centro do mapa, lar de Leviatãs, Anfíbios e predadores aquáticos.',
    descEn: 'Waterlogged jungle crowned by a towering ancient pyramid at its center, home to Leviathans and aquatic predators.',
    habitatMatch: ['floresta inundada', 'flooded forest'],
    gatherMapMatch: ['flooded forest'],
  },
  {
    id: 'rise-sandy-plains',
    game: 'Monster Hunter Rise',
    namePt: 'Planícies Arenosas',
    nameEn: 'Sandy Plains',
    climatePt: 'Deserto Árido & Cavernas',
    climateEn: 'Arid Desert & Caverns',
    zones: 12,
    fandomLayers: [
      { labelPt: 'Superfície', labelEn: 'Surface', file: 'File:MHRise-Sandy Plains Map.png' },
      { labelPt: 'Subsolo', labelEn: 'Subfloor', file: 'File:MHRise-Sandy Plains Underground Map.png' },
    ],
    descPt: 'Deserto escaldante de cânions profundos na superfície conectado a uma extensa rede de cavernas subterrâneas e oásis.',
    descEn: 'Scorching desert of deep surface canyons linked to an expansive subterranean cavern network and oasis.',
    habitatMatch: ['planícies arenosas', 'sandy plains'],
    gatherMapMatch: ['sandy plains'],
  },
  {
    id: 'rise-lava-caverns',
    game: 'Monster Hunter Rise',
    namePt: 'Cavernas de Lava',
    nameEn: 'Lava Caverns',
    climatePt: 'Vulcânico & Subterrâneo',
    climateEn: 'Volcanic & Subterranean',
    zones: 14,
    fandomLayers: [
      { labelPt: 'Superfície', labelEn: 'Surface', file: 'File:MHRise-Lava Caverns Map.png' },
      { labelPt: 'Subsolo', labelEn: 'Subfloor', file: 'File:MHRise-Lava Caverns Underground Map.png' },
    ],
    descPt: 'Complexo vulcânico de dois andares que mistura câmaras de magma fervente com grutas inundadas por água fria.',
    descEn: 'Two-tiered volcanic complex blending molten magma chambers with cool water-filled underground caverns.',
    habitatMatch: ['cavernas de lava', 'lava caverns'],
    gatherMapMatch: ['lava caverns'],
  },
  {
    id: 'rise-citadel',
    game: 'Monster Hunter Rise',
    namePt: 'A Cidadela (Sunbreak)',
    nameEn: 'The Citadel (Sunbreak)',
    climatePt: 'Misto: Castelo, Floresta & Neve',
    climateEn: 'Mixed: Castle, Forest & Snow',
    zones: 13,
    directLayers: [
      {
        labelPt: 'Andar Principal',
        labelEn: 'Main Layer',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterrise/1/1b/Citadel-map-1-mhr-wiki-guide.png',
      },
      {
        labelPt: 'Subsolo / Ruínas',
        labelEn: 'Subfloor',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterrise/e/e6/Citadel-map-2-mhr-wiki-guide.png',
      },
    ],
    descPt: 'Castelo em ruínas cercado por florestas sombrias, pântanos e picos nevados no Reino, território dos Três Senhores em Sunbreak.',
    descEn: 'Ruined castle surrounded by shadowed forests, swamps, and snowy peaks in the Kingdom, domain of the Three Lords in Sunbreak.',
    habitatMatch: ['cidadela', 'citadel'],
    gatherMapMatch: ['citadel'],
  },

  // ====== MONSTER HUNTER WORLD / ICEBORNE (REAL MULTI-FLOOR OVERHEAD MAPS) ======
  {
    id: 'world-ancient-forest',
    game: 'Monster Hunter World',
    namePt: 'Floresta Ancestral',
    nameEn: 'Ancient Forest',
    climatePt: 'Floresta Gigante Multinível',
    climateEn: 'Multi-Tiered Rainforest',
    zones: 17,
    directLayers: [
      {
        labelPt: 'Nível 1 (Solo)',
        labelEn: 'Level 1 (Ground)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/1/1b/Ancient-Forest-lvl1-small.png',
      },
      {
        labelPt: 'Nível 2 (Médio)',
        labelEn: 'Level 2 (Mid)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/3/3b/Ancient-forest-lvl2-small.png',
      },
      {
        labelPt: 'Nível 3 (Copa)',
        labelEn: 'Level 3 (Canopy)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/2/24/Ancient-forest-lvl3-small.png',
      },
    ],
    descPt: 'Ecossistema vertical construído em torno de uma árvore colossal, indo da costa litorânea até o ninho dos Rathalos no topo da copa.',
    descEn: 'Vertical ecosystem built around a colossal ancient tree, stretching from coastal beaches to the Rathalos nest atop the canopy.',
    habitatMatch: ['floresta ancestral', 'ancient forest'],
    gatherMapMatch: ['ancient forest'],
  },
  {
    id: 'world-wildspire-waste',
    game: 'Monster Hunter World',
    namePt: 'Ermo Agulhapedra',
    nameEn: 'Wildspire Waste',
    climatePt: 'Deserto, Cânion & Pântano',
    climateEn: 'Desert, Canyon & Marsh',
    zones: 15,
    directLayers: [
      {
        labelPt: 'Nível 1 (Superfície)',
        labelEn: 'Level 1 (Surface)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/e/e4/Wildspire-waste-lvl1-small.png',
      },
      {
        labelPt: 'Nível 2 (Cavernas)',
        labelEn: 'Level 2 (Caverns)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/9/9a/Wildspire-Waste-lvl2-small.png',
      },
    ],
    descPt: 'Território de contrastes entre dunas douradas, cupinzeiros gigantes, cavernas de Diablos e pântanos enlameados.',
    descEn: 'Land of contrasts spanning golden dunes, giant spire mounds, Diablos caverns, and muddy marshlands.',
    habitatMatch: ['ermo agulhapedra', 'wildspire waste'],
    gatherMapMatch: ['wildspire waste'],
  },
  {
    id: 'world-coral-highlands',
    game: 'Monster Hunter World',
    namePt: 'Planalto de Coral',
    nameEn: 'Coral Highlands',
    climatePt: 'Montanha de Corais Aéreos',
    climateEn: 'Aerial Coral Mountains',
    zones: 15,
    directLayers: [
      {
        labelPt: 'Nível 1 (Base)',
        labelEn: 'Level 1 (Lower)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/1/11/Coral-highlands-lvl1-small.png',
      },
      {
        labelPt: 'Nível 2 (Cume)',
        labelEn: 'Level 2 (Upper)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/6/66/Coral-highlands-lvl2-small.png',
      },
    ],
    descPt: 'Cordilheira surreal coberta por recifes terrestres que simulam o fundo do oceano nas nuvens, lar de Legiana, Paolumu e Kirin.',
    descEn: 'Surreal mountain range covered in terrestrial coral reefs mimicking an ocean floor in the clouds, home to Legiana, Paolumu, and Kirin.',
    habitatMatch: ['planalto de coral', 'coral highlands'],
    gatherMapMatch: ['coral highlands'],
  },
  {
    id: 'world-rotten-vale',
    game: 'Monster Hunter World',
    namePt: 'Vale Putrefato',
    nameEn: 'Rotten Vale',
    climatePt: 'Abismo de Eflúvio & Ossadas',
    climateEn: 'Effluvial Boneyard',
    zones: 16,
    directLayers: [
      {
        labelPt: 'Nível 1 (Superior)',
        labelEn: 'Level 1 (Upper)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/7/79/Rotten-vale-lvl1-small.png',
      },
      {
        labelPt: 'Nível 2 (Médio)',
        labelEn: 'Level 2 (Mid)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/d/dc/Rotten-vale-lvl2-small.png',
      },
      {
        labelPt: 'Nível 3 (Abismo)',
        labelEn: 'Level 3 (Lower)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/5/57/Rotten-vale-lvl3-small.png',
      },
    ],
    descPt: 'Cemitério de monstros sob o Planalto de Coral envolto em névoa tóxica de Eflúvio e piscinas ácidas, domínio de Vaal Hazak e Odogaron.',
    descEn: 'Monster graveyard beneath the Coral Highlands shrouded in toxic Effluvium and acid pools, domain of Vaal Hazak and Odogaron.',
    habitatMatch: ['vale putrefato', 'rotten vale'],
    gatherMapMatch: ['rotten vale'],
  },
  {
    id: 'world-elders-recess',
    game: 'Monster Hunter World',
    namePt: 'Fenda dos Anciões',
    nameEn: "Elder's Recess",
    climatePt: 'Cavernas de Cristal & Magma',
    climateEn: 'Crystal Caverns & Magma',
    zones: 16,
    fandomLayers: [
      { labelPt: 'Nível 1 (Principal)', labelEn: 'Level 1 (Main)', file: "File:MHW-Elder's Recess Map 001.png" },
      { labelPt: 'Nível 2 (Subterrâneo)', labelEn: 'Level 2 (Lower)', file: "File:MHW-Elder's Recess Map 002.png" },
    ],
    descPt: 'Região vulcânica repleta de bioenergia cristalizada onde Dragões Anciões se reúnem durante a Travessia dos Anciões.',
    descEn: 'Volcanic region rich in crystallized bioenergy where Elder Dragons converge during the Elder Crossing.',
    habitatMatch: ['fenda dos anciões', "elder's recess"],
    gatherMapMatch: ["elder's recess"],
  },
  {
    id: 'world-hoarfrost-reach',
    game: 'Monster Hunter World',
    namePt: 'Fronteira da Geada (Iceborne)',
    nameEn: 'Hoarfrost Reach (Iceborne)',
    climatePt: 'Tundra Glacial & Fontes Termais',
    climateEn: 'Glacial Tundra & Hot Springs',
    zones: 17,
    directLayers: [
      {
        labelPt: 'Nível 1 (Superfície)',
        labelEn: 'Level 1 (Surface)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/0/03/Hoarfrostmap_layer1.png',
      },
      {
        labelPt: 'Nível 2 (Cume / Cavernas)',
        labelEn: 'Level 2 (Peaks / Caves)',
        url: 'https://static0.fextralifeimages.com/file/monsterhunterworld/8/87/Hoarfrostmap_layer2.png',
      },
    ],
    descPt: 'Continente congelado descoberto em Iceborne, com neve profunda, cavernas glaciais, fontes termais relaxantes e picos de Velkhana.',
    descEn: 'Frozen hinterland discovered in Iceborne, featuring deep snow, glacial caves, hot springs, and Velkhana’s icy peaks.',
    habitatMatch: ['fronteira da geada', 'hoarfrost reach'],
    gatherMapMatch: ['hoarfrost reach'],
  },

  // ====== MONSTER HUNTER GENERATIONS ULTIMATE ======
  {
    id: 'mhgu-jurassic-frontier',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Fronteira Jurássica',
    nameEn: 'Jurassic Frontier',
    climatePt: 'Planícies & Cavernas Pré-Históricas',
    climateEn: 'Prehistoric Plains & Caves',
    zones: 11,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Jurassic Frontier Map.png' }],
    descPt: 'Território selvagem de vegetação pré-histórica perto de Bherna, palco do primeiro encontro com Glavenus e Great Maccao.',
    descEn: 'Wild territory of prehistoric flora near Bherna Village, site of the first encounters with Glavenus and Great Maccao.',
    habitatMatch: ['fronteira jurássica', 'jurassic frontier'],
    gatherMapMatch: ['jurassic frontier'],
  },
  {
    id: 'mhgu-verdant-hills',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Colinas Verdejantes',
    nameEn: 'Verdant Hills',
    climatePt: 'Pradarias & Floresta Clássica',
    climateEn: 'Classic Grasslands & Forest',
    zones: 12,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Verdant Hills Map.png' }],
    descPt: 'Releitura do mapa mais icônico de Monster Hunter 1, com campinas abertas, trilhas na floresta e o ninho de Rathalos no penhasco.',
    descEn: 'Revival of Monster Hunter 1’s most iconic hunting ground, featuring open meadows, forest trails, and the cliffside Rathalos nest.',
    habitatMatch: ['colinas verdejantes', 'verdant hills', 'floresta e colinas'],
    gatherMapMatch: ['verdant hills'],
  },
  {
    id: 'mhgu-arctic-ridge',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Cordilheira Ártica',
    nameEn: 'Arctic Ridge',
    climatePt: 'Montanha Nevada',
    climateEn: 'Snowy Mountain',
    zones: 8,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Arctic Ridge Map.png' }],
    descPt: 'Picos nevados próximos à Vila Pokke onde caçadores escalam geleiras para enfrentar Tigrex, Gammoth e Khezu.',
    descEn: 'Snowy peaks near Pokke Village where hunters climb glaciers to confront Tigrex, Gammoth, and Khezu.',
    habitatMatch: ['cordilheira ártica', 'montanhas nevadas', 'arctic ridge'],
    gatherMapMatch: ['arctic ridge'],
  },
  {
    id: 'mhgu-misty-peaks',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Picos Nebulosos',
    nameEn: 'Misty Peaks',
    climatePt: 'Montanha Oriental & Cachoeiras',
    climateEn: 'Eastern Mountain & Waterfalls',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Misty Peaks Map.png' }],
    descPt: 'Santuário sereno de cachoeiras e névoa próximo a Yukumo, lar clássico de Zinogre, Mizutsune e Arzuros.',
    descEn: 'Serene sanctuary of misty waterfalls near Yukumo Village, classic home of Zinogre, Mizutsune, and Arzuros.',
    habitatMatch: ['picos nebulosos', 'misty peaks'],
    gatherMapMatch: ['misty peaks'],
  },
  {
    id: 'mhgu-ruined-pinnacle',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Pináculo em Ruínas',
    nameEn: 'Ruined Pinnacle',
    climatePt: 'Cume Nebuloso de Alta Altitude',
    climateEn: 'High-Altitude Ruined Summit',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGU-Ruined Pinnacle Map.png' }],
    descPt: 'Ruínas nas nuvens acima do limite das árvores, território principal do lendário Dragão Ancião Valstrax.',
    descEn: 'Cloud-piercing ruins above the treeline, signature territory of Valstrax.',
    habitatMatch: ['pináculo em ruínas', 'ruined pinnacle'],
    gatherMapMatch: ['ruined pinnacle'],
  },

  // ====== MONSTER HUNTER 4 ULTIMATE ======
  {
    id: 'mh4u-ancestral-steppe',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Estepe Ancestral',
    nameEn: 'Ancestral Steppe',
    climatePt: 'Estepe de Penhascos & Planaltos',
    climateEn: 'Cliffside Steppe & Plateaus',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH4U-Ancestral Steppe Map.png' }],
    descPt: 'Mapa que inaugurou o combate vertical e montarias em MH4, repleto de degraus naturais, cipós escaláveis e ninhos no alto.',
    descEn: 'The map that introduced verticality and mounting in MH4, packed with natural ledges, climbable vines, and highland nests.',
    habitatMatch: ['estepe ancestral', 'ancestral steppe'],
    gatherMapMatch: ['ancestral steppe'],
  },
  {
    id: 'mh4u-sunken-hollow',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Cavidade Submersa',
    nameEn: 'Sunken Hollow',
    climatePt: 'Cavernas Profundas & Teias',
    climateEn: 'Deep Caverns & Webs',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH4U-Sunken Hollow Map.png' }],
    descPt: 'Rede de grutas subterrâneas cobertas por teias suspensas de Nerscylla, fontes minerais e túneis de Tetsucabra.',
    descEn: 'Subterranean cavern network draped in suspended Nerscylla webs, mineral springs, and Tetsucabra tunnels.',
    habitatMatch: ['cavidade submersa', 'sunken hollow'],
    gatherMapMatch: ['sunken hollow'],
  },
  {
    id: 'mh4u-primal-forest',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Floresta Primeva',
    nameEn: 'Primal Forest',
    climatePt: 'Selva Úmida & Ossadas Gigantes',
    climateEn: 'Humid Jungle & Giant Bones',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH4U-Primal Forest Map.png' }],
    descPt: 'Selva densa formada sobre o esqueleto colossal de uma criatura pré-histórica, repleta de pântanos e árvores gigantes.',
    descEn: 'Dense jungle grown around the colossal skeleton of a prehistoric beast, filled with swamps and towering trees.',
    habitatMatch: ['floresta primeva', 'primal forest'],
    gatherMapMatch: ['primal forest'],
  },
  {
    id: 'mh4u-frozen-seaway',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Passagem Congelada',
    nameEn: 'Frozen Seaway',
    climatePt: 'Mar Ártico & Geleiras',
    climateEn: 'Arctic Sea & Glaciers',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH4U-Frozen Seaway Map.png' }],
    descPt: 'Rota marítima tomada por icebergs colossais e grutas de gelo translúcido habitadas por Zamtrios, Tigrex e Kushala Daora.',
    descEn: 'Maritime passage choked by towering icebergs and translucent ice caves inhabited by Zamtrios, Tigrex, and Kushala Daora.',
    habitatMatch: ['passagem congelada', 'frozen seaway'],
    gatherMapMatch: ['frozen seaway'],
  },
  {
    id: 'mh4u-heavens-mount',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Monte Celestial',
    nameEn: "Heaven's Mount",
    climatePt: 'Montanha Sagrada & Ventos',
    climateEn: 'Sacred Mountain & Winds',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: "File:MH4U-Heaven's Mount Map.png" }],
    descPt: 'Montanha mística que cerca o Santuário de Shagaru Magala, com pontes naturais, ravinas e ventos dourados.',
    descEn: 'Mystic mountain surrounding Shagaru Magala’s Sanctuary, featuring natural bridges, ravines, and golden winds.',
    habitatMatch: ['monte celestial', "heaven's mount"],
    gatherMapMatch: ["heaven's mount"],
  },
  {
    id: 'mh4u-volcanic-hollow',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Cavidade Vulcânica',
    nameEn: 'Volcanic Hollow',
    climatePt: 'Caverna de Magma',
    climateEn: 'Magma Cavern',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH4U-Volcanic Hollow Map.png' }],
    descPt: 'Versão ativa e incandescente da Cavidade Submersa, tomada por rios de lava e rochas incandescentes onde vivem Brachydios e Teostra.',
    descEn: 'Active, molten transformation of Sunken Hollow flooded with lava rivers where Brachydios and Teostra dwell.',
    habitatMatch: ['cavidade vulcânica', 'volcanic hollow'],
    gatherMapMatch: ['volcanic hollow'],
  },

  // ====== MONSTER HUNTER 3 ULTIMATE ======
  {
    id: 'mh3u-deserted-island',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Ilha Deserta (Floresta Moga)',
    nameEn: 'Deserted Island (Moga Woods)',
    climatePt: 'Ilha Costeira & Recifes',
    climateEn: 'Coastal Island & Reefs',
    zones: 12,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHP3-Deserted Island Map.png' }],
    descPt: 'Ilha paradisíaca vizinha à Vila Moga, famosa pelas batalhas costeiras e aquáticas contra Lagiacrus e Royal Ludroth.',
    descEn: 'Idyllic island bordering Moga Village, famous for coastal and underwater hunts against Lagiacrus and Royal Ludroth.',
    habitatMatch: ['ilha deserta', 'floresta moga', 'deserted island'],
    gatherMapMatch: ['deserted island'],
  },
  {
    id: 'mh3u-sandy-plains',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Planícies Arenosas (3U)',
    nameEn: 'Sandy Plains (3U)',
    climatePt: 'Deserto & Lamaçal',
    climateEn: 'Desert & Mud Flats',
    zones: 11,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHP3-Sandy Plains Day Map.png' }],
    descPt: 'Deserto árido de MH3/3U com banhos de lama de Barroth, dunas amplas e cavernas escuras no extremo norte.',
    descEn: 'Arid desert of MH3/3U featuring Barroth mud flats, wide dunes, and pitch-black northern caves.',
    habitatMatch: ['planícies arenosas', 'sandy plains'],
    gatherMapMatch: ['sandy plains'],
  },
  {
    id: 'mh3u-flooded-forest',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Floresta Inundada (3U)',
    nameEn: 'Flooded Forest (3U)',
    climatePt: 'Floresta Submersa & Rios',
    climateEn: 'Submerged Forest & Rivers',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHP3-Flooded Forest Map.png' }],
    descPt: 'Floresta tropical alagada repleta de rios fundos onde Gobul, Royal Ludroth e Plesioth emboscam caçadores.',
    descEn: 'Submerged tropical forest crisscrossed by deep rivers where Gobul, Royal Ludroth, and Plesioth ambush hunters.',
    habitatMatch: ['floresta inundada', 'flooded forest'],
    gatherMapMatch: ['flooded forest'],
  },
  {
    id: 'mh3u-tundra',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Tundra (3U)',
    nameEn: 'Tundra (3U)',
    climatePt: 'Tundra Gelada & Cavernas Escuras',
    climateEn: 'Frozen Tundra & Dark Caves',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH3-Tundra Map.png' }],
    descPt: 'Planícies nevadas e cavernas gélidas habitadas por Barioth, Gigginox e Deviljho, exigindo Bebida Quente constante.',
    descEn: 'Snowy plains and freezing caves inhabited by Barioth, Gigginox, and Deviljho.',
    habitatMatch: ['tundra'],
    gatherMapMatch: ['tundra'],
  },
  {
    id: 'mh3u-volcano',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Vulcão (3U)',
    nameEn: 'Volcano (3U)',
    climatePt: 'Cratera Vulcânica Ativa',
    climateEn: 'Active Volcanic Crater',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Volcano Map.png' }],
    descPt: 'Encostas vulcânicas escaldantes e câmaras de lava lar de Agnaktor, Uragaan e Brachydios.',
    descEn: 'Scorching volcanic slopes and lava chambers home to Agnaktor, Uragaan, and Brachydios.',
    habitatMatch: ['vulcão', 'volcano'],
    gatherMapMatch: ['volcano'],
  },

  // ====== MONSTER HUNTER PORTABLE 3RD (MHP3RD) ======
  {
    id: 'mhp3rd-misty-peaks',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Picos Nebulosos (Yukumo)',
    nameEn: 'Misty Peaks (Yukumo)',
    climatePt: 'Montanha Oriental & Cachoeiras',
    climateEn: 'Eastern Mountain & Waterfalls',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Misty Peaks Map.png' }],
    descPt: 'Mapa assinatura de Monster Hunter Portable 3rd próximo à Vila Yukumo, lar de estreia do Zinogre, Arzuros, Duramboros e Nargacuga.',
    descEn: 'Signature hunting ground of Monster Hunter Portable 3rd near Yukumo Village, debut home of Zinogre, Arzuros, Duramboros, and Nargacuga.',
    habitatMatch: ['picos nebulosos', 'misty peaks'],
    gatherMapMatch: ['misty peaks'],
  },
  {
    id: 'mhp3rd-deserted-island',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Ilha Deserta (MHP3rd)',
    nameEn: 'Deserted Island (MHP3rd)',
    climatePt: 'Ilha Costeira & Colinas',
    climateEn: 'Coastal Island & Hills',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHP3-Deserted Island Map.png' }],
    descPt: 'Versão terrestre de MHP3rd sem as zonas submersas de Tri, conectando praias, selva e cavernas onde vivem Rathalos, Rathian e Qurupeco.',
    descEn: 'Land-focused MHP3rd version of Deserted Island connecting beaches, jungle, and caves inhabited by Rathalos, Rathian, and Qurupeco.',
    habitatMatch: ['ilha deserta', 'deserted island'],
    gatherMapMatch: ['deserted island'],
  },
  {
    id: 'mhp3rd-sandy-plains',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Planícies Arenosas (MHP3rd)',
    nameEn: 'Sandy Plains (MHP3rd)',
    climatePt: 'Deserto Dia & Noite',
    climateEn: 'Day & Night Desert',
    zones: 11,
    fandomLayers: [
      { labelPt: 'Dia', labelEn: 'Day', file: 'File:MHP3-Sandy Plains Day Map.png' },
      { labelPt: 'Noite', labelEn: 'Night', file: 'File:MHP3-Sandy Plains Night Map.png' },
    ],
    descPt: 'Deserto clássico de MHP3rd onde caçadores rastreiam Barroth, Nibelsnarf, Diablos, Tigrex e Sand Barioth.',
    descEn: 'Classic MHP3rd desert where hunters track Barroth, Nibelsnarf, Diablos, Tigrex, and Sand Barioth.',
    habitatMatch: ['planícies arenosas', 'sandy plains'],
    gatherMapMatch: ['sandy plains'],
  },
  {
    id: 'mhp3rd-flooded-forest',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Floresta Inundada (MHP3rd)',
    nameEn: 'Flooded Forest (MHP3rd)',
    climatePt: 'Selva Alagada & Rios Rasos',
    climateEn: 'Flooded Jungle & Shallow Rivers',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHP3-Flooded Forest Map.png' }],
    descPt: 'Selva tropical adaptada ao combate terrestre em MHP3rd, território de Royal Ludroth, Purple Ludroth, Great Wroggi e Green Nargacuga.',
    descEn: 'Tropical wetland adapted for land combat in MHP3rd, territory of Royal Ludroth, Purple Ludroth, Great Wroggi, and Green Nargacuga.',
    habitatMatch: ['floresta inundada', 'flooded forest'],
    gatherMapMatch: ['flooded forest'],
  },
  {
    id: 'mhp3rd-tundra',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Tundra (MHP3rd)',
    nameEn: 'Tundra (MHP3rd)',
    climatePt: 'Tundra Glacial & Grutas',
    climateEn: 'Glacial Tundra & Caverns',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH3-Tundra Map.png' }],
    descPt: 'Região congelada de MHP3rd lar de Lagombi, Barioth, Jade Barroth, Gigginox, Baleful Gigginox e Glacial Agnaktor.',
    descEn: 'Frozen MHP3rd region home to Lagombi, Barioth, Jade Barroth, Gigginox, Baleful Gigginox, and Glacial Agnaktor.',
    habitatMatch: ['tundra'],
    gatherMapMatch: ['tundra'],
  },
  {
    id: 'mhp3rd-volcano',
    game: 'Monster Hunter Portable 3rd',
    namePt: 'Vulcão (MHP3rd)',
    nameEn: 'Volcano (MHP3rd)',
    climatePt: 'Vulcão Ativo',
    climateEn: 'Active Volcano',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MHGen-Volcano Map.png' }],
    descPt: 'Vulcão de alta temperatura de MHP3rd onde residem Volvidon, Uragaan, Steel Uragaan, Agnaktor e Brute Tigrex.',
    descEn: 'High-heat MHP3rd volcano inhabited by Volvidon, Uragaan, Steel Uragaan, Agnaktor, and Brute Tigrex.',
    habitatMatch: ['vulcão', 'volcano'],
    gatherMapMatch: ['volcano'],
  },

  // ====== MONSTER HUNTER FREEDOM UNITE ======
  {
    id: 'mhfu-snowy-mountains',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Montanhas Nevadas',
    nameEn: 'Snowy Mountains',
    climatePt: 'Montanha Alpina Glacial',
    climateEn: 'Alpine Glacial Mountain',
    zones: 8,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH2-Snowy Mountains Map.png' }],
    descPt: 'Icônica montanha de MHFU próxima à Vila Pokke, onde todo caçador veterano enfrentou Blangonga, Khezu e Tigrex.',
    descEn: 'Iconic MHFU mountain near Pokke Village where veteran hunters first clashed with Blangonga, Khezu, and Tigrex.',
    habitatMatch: ['montanhas nevadas', 'snowy mountains'],
    gatherMapMatch: ['snowy mountains'],
  },
  {
    id: 'mhfu-forest-and-hills',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Floresta e Colinas',
    nameEn: 'Forest and Hills',
    climatePt: 'Floresta Temperada Clássica',
    climateEn: 'Classic Temperate Forest',
    zones: 12,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH1-Forest and Hills Map.png' }],
    descPt: 'O berço da franquia Monster Hunter: campinas verdes, floresta densa e o lendário penhasco de Rathalos e Rathian.',
    descEn: 'The birthplace of Monster Hunter: green meadows, dense forest, and the legendary cliffside of Rathalos and Rathian.',
    habitatMatch: ['floresta e colinas', 'forest and hills'],
    gatherMapMatch: ['forest and hills'],
  },
  {
    id: 'mhfu-jungle',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Selva (MHFU)',
    nameEn: 'Jungle (MHFU)',
    climatePt: 'Praia Tropical & Selva Chuvosa',
    climateEn: 'Tropical Beach & Rainy Jungle',
    zones: 10,
    fandomLayers: [
      { labelPt: 'Dia', labelEn: 'Day', file: 'File:MH2-Jungle Day Map.png' },
      { labelPt: 'Noite', labelEn: 'Night', file: 'File:MH2-Jungle Night Map.png' },
    ],
    descPt: 'Litoral tropical cercado por mata fechada e cavernas úmidas, lar de Daimyo Hermitaur, Plesioth e Congalala.',
    descEn: 'Tropical shoreline bordered by dense rainforest and humid caves, home to Daimyo Hermitaur, Plesioth, and Congalala.',
    habitatMatch: ['selva', 'jungle'],
    gatherMapMatch: ['jungle'],
  },
  {
    id: 'mhfu-desert',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Deserto (MHFU)',
    nameEn: 'Desert (MHFU)',
    climatePt: 'Deserto Clássico Dia/Noite',
    climateEn: 'Classic Day/Night Desert',
    zones: 10,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH2-Desert Day Map.png' }],
    descPt: 'Vasto deserto de areia escaldante durante o dia e frio congelante à noite, território de Diablos, Monoblos e Cephadrome.',
    descEn: 'Vast desert scorching by day and freezing by night, territory of Diablos, Monoblos, and Cephadrome.',
    habitatMatch: ['deserto', 'desert'],
    gatherMapMatch: ['desert'],
  },
  {
    id: 'mhfu-swamp',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Pântano',
    nameEn: 'Swamp',
    climatePt: 'Brejo Nebuloso & Cavernas',
    climateEn: 'Misty Bog & Caves',
    zones: 9,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH2-Swamp Map.png' }],
    descPt: 'Pântano sombrio de névoa espessa e cavernas subterrâneas habitadas por Gypceros, Shogun Ceanataur, Gravios e Chameleos.',
    descEn: 'Fog-shrouded bog and subterranean caverns inhabited by Gypceros, Shogun Ceanataur, Gravios, and Chameleos.',
    habitatMatch: ['pântano', 'swamp'],
    gatherMapMatch: ['swamp'],
  },
  {
    id: 'mhfu-volcano',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Vulcão (MHFU)',
    nameEn: 'Volcano (MHFU)',
    climatePt: 'Vulcão Clássico de Basalto',
    climateEn: 'Classic Basalt Volcano',
    zones: 8,
    fandomLayers: [{ labelPt: 'Mapa de Áreas', labelEn: 'Zone Map', file: 'File:MH2-Volcano Night Map.png' }],
    descPt: 'Terreno vulcânico extremo de fluxos de lava onde caçadores desafiam Gravios, Rajang, Teostra e Shogun Ceanataur.',
    descEn: 'Extreme volcanic terrain of molten lava flows where hunters challenge Gravios, Rajang, Teostra, and Shogun Ceanataur.',
    habitatMatch: ['vulcão', 'volcano'],
    gatherMapMatch: ['volcano'],
  },
];

const allFandomFiles = [];
for (const m of MAPS_DEF) {
  for (const fl of m.fandomLayers || []) {
    allFandomFiles.push(fl.file);
  }
}

console.log(`Fetching Fandom URLs for ${allFandomFiles.length} zone map layers...`);
const infos = await getFandomImageInfos(allFandomFiles);

const monsters = JSON.parse(
  await fs.readFile(path.resolve('src/data/monsters.json'), 'utf8')
);

const finalMaps = MAPS_DEF.map((m) => {
  const layers = [];
  if (m.directLayers?.length) {
    for (const dl of m.directLayers) {
      layers.push({
        labelPt: dl.labelPt,
        labelEn: dl.labelEn,
        url: dl.url,
        originalUrl: dl.url,
      });
    }
  } else if (m.fandomLayers?.length) {
    for (const fl of m.fandomLayers) {
      const info = infos[fl.file];
      if (info?.url) {
        layers.push({
          labelPt: fl.labelPt,
          labelEn: fl.labelEn,
          url: info.url,
          originalUrl: info.originalUrl || info.url,
        });
      }
    }
  }

  const wildsEntry = wildsByEn.get(m.nameEn.toLowerCase());
  const camps = wildsEntry?.pt?.camps
    ? wildsEntry.pt.camps.slice(0, 10).map((c, idx) => ({
        namePt: c.name,
        nameEn: wildsEntry.en?.camps?.[idx]?.name || c.name,
        zone: c.zone,
        risk: c.risk || 'safe',
      }))
    : [];

  const gameMonsters = monsters.filter((mon) => (mon.games || []).includes(m.game));
  const matched = gameMonsters.filter((mon) => {
    const habStr = [
      ...(mon.habitatsPt || []),
      ...(mon.habitatsEn || []),
      mon.summaryPt || '',
      mon.lorePt || '',
    ]
      .join(' ')
      .toLowerCase();
    return (m.habitatMatch || []).some((kw) => habStr.includes(kw));
  });

  return {
    id: m.id,
    game: m.game,
    namePt: m.namePt,
    nameEn: m.nameEn,
    climatePt: m.climatePt,
    climateEn: m.climateEn,
    zones: wildsEntry?.en?.zoneCount || m.zones,
    isZoneMap: true,
    imageUrl: layers[0]?.url || '',
    originalImageUrl: layers[0]?.originalUrl || layers[0]?.url || '',
    layers,
    descPt: m.descPt,
    descEn: m.descEn,
    camps,
    gatherMapMatch: m.gatherMapMatch || [m.nameEn.toLowerCase()],
    monsterIds: matched.slice(0, 18).map((x) => x.id),
  };
});

const missing = finalMaps.filter((m) => !m.imageUrl);
console.log(
  `Built ${finalMaps.length} REAL overhead maps across 8 games | Missing URLs: ${missing.length}`
);
if (missing.length) console.log('Missing:', missing.map((x) => x.id));

await fs.writeFile(
  path.resolve('src/data/maps.json'),
  JSON.stringify(finalMaps, null, 2),
  'utf8'
);
console.log('Saved src/data/maps.json');
