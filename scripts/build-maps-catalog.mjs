import fs from 'node:fs/promises';
import path from 'node:path';

const API = 'https://monsterhunter.fandom.com/api.php';
const HEADERS = { 'User-Agent': 'MHBestiarioBuilder/1.0' };

async function getImageInfos(fileTitles) {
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
        iiurlwidth: '1400',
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

// Fetch Wilds locations PT & EN for real zone counts & camp names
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
  // ====== MONSTER HUNTER WILDS ======
  {
    id: 'wilds-windward-plains',
    game: 'Monster Hunter Wilds',
    namePt: 'Planícies Zéfiras',
    nameEn: 'Windward Plains',
    climatePt: 'Savana / Tempestade de Areia',
    climateEn: 'Savanna / Sandtide',
    zones: 17,
    file: 'File:MHWilds-Windward Plains Screenshot 001.png',
    isZoneMap: false,
    descPt: 'Vasta savana de dunas, pastagens e formações rochosas fulgurantes varridas periodicamente pela Maré de Areia e relâmpagos do Predador Alfa Rey Dau.',
    descEn: 'Vast desert savanna of dunes, grasslands, and fulgurite spires swept periodically by the Sandtide and lightning storms of apex predator Rey Dau.',
    habitatMatch: ['planícies zéfiras', 'windward plains'],
  },
  {
    id: 'wilds-scarlet-forest',
    game: 'Monster Hunter Wilds',
    namePt: 'Floresta Escarlate',
    nameEn: 'Scarlet Forest',
    climatePt: 'Floresta Tropical / Tormenta',
    climateEn: 'Rainforest / Downpour',
    zones: 17,
    file: 'File:MHWilds-Scarlet Forest Screenshot 001.png',
    isZoneMap: false,
    descPt: 'Selva densa cortada por rios avermelhados e ruínas antigas submersas; durante o Aguaceiro, ondas torrenciais anunciam a chegada de Uth Duna.',
    descEn: 'Dense rainforest carved by crimson rivers and sunken ruins; during the Downpour, torrential floods herald the apex Leviathan Uth Duna.',
    habitatMatch: ['floresta escarlate', 'scarlet forest'],
  },
  {
    id: 'wilds-oilwell-basin',
    game: 'Monster Hunter Wilds',
    namePt: 'Bacia Oleídea',
    nameEn: 'Oilwell Basin',
    climatePt: 'Vulcânico / Óleo Incandescente',
    climateEn: 'Volcanic / Firespring',
    zones: 17,
    file: 'File:MHWilds-Oilwell Basin Screenshot 001.png',
    isZoneMap: false,
    descPt: 'Região subterrânea de nascentes de petróleo negro e forjas ancestrais de Azuz que entram em combustão intensa durante o Fogo Nascente, domínio de Nu Udra.',
    descEn: 'Subterranean basin of black oil springs and ancient Azuz forges that ignite furiously during the Firespring, domain of Nu Udra.',
    habitatMatch: ['bacia oleídea', 'oilwell basin'],
  },
  {
    id: 'wilds-iceshard-cliffs',
    game: 'Monster Hunter Wilds',
    namePt: 'Escarpas Frígidas',
    nameEn: 'Iceshard Cliffs',
    climatePt: 'Glacial / Nevasca',
    climateEn: 'Glacial / Frostwinds',
    zones: 20,
    file: 'File:MHWilds-Iceshard Cliffs Screenshot 001.png',
    isZoneMap: false,
    descPt: 'Desfiladeiros verticais de gelo suspenso e estruturas antigas flutuantes assoladas por nevascas cortantes, território do colossal Jin Dahaad.',
    descEn: 'Vertical frozen cliffs and floating ancient ruins lashed by freezing blizzards, territory of the colossal Leviathan Jin Dahaad.',
    habitatMatch: ['escarpas frígidas', 'iceshard cliffs'],
  },
  {
    id: 'wilds-ruins-of-wyveria',
    game: 'Monster Hunter Wilds',
    namePt: 'Ruínas de Serperia',
    nameEn: 'Ruins of Wyveria',
    climatePt: 'Ruínas Ancestrais / Energia Dracônica',
    climateEn: 'Ancient Ruins / Wyvern Milk',
    zones: 15,
    file: 'File:MHWilds-Ruins of Wyveria Screenshot 001.png',
    isZoneMap: false,
    descPt: 'Capital subterrânea da civilização antiga de Serperia, banhada por canais de Leite de Serpe onde despertam os Guardiões artificiais e Zoh Shia.',
    descEn: 'Subterranean capital of the ancient Wyveria civilization, channeled with glowing Wyvern Milk where artificial Guardians and Zoh Shia awaken.',
    habitatMatch: ['ruínas de serperia', 'ruins of wyveria'],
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
    file: 'File:MHRise-Shrine Ruins Map.png',
    isZoneMap: true,
    descPt: 'Santuário montanhoso abandonado cercado por bambuzais, cachoeiras e penhascos ideais para escalada com Cabinseto, próximo à Aldeia Kamura.',
    descEn: 'Abandoned mountain shrine surrounded by bamboo groves, waterfalls, and Wirebug-friendly cliffs near Kamura Village.',
    habitatMatch: ['ruínas do santuário', 'shrine ruins'],
  },
  {
    id: 'rise-frost-islands',
    game: 'Monster Hunter Rise',
    namePt: 'Ilhas Geladas',
    nameEn: 'Frost Islands',
    climatePt: 'Ártico / Mar Congelado',
    climateEn: 'Arctic Archipelago',
    zones: 12,
    file: 'File:MHRise-Frost Islands Map.png',
    subFile: 'File:MHRise-Frost Islands Underground Map.png',
    isZoneMap: true,
    descPt: 'Arquipélago gélido marcado por navios naufragados, ossadas colossais de dragões e cavernas subterrâneas congeladas.',
    descEn: 'Frozen archipelago featuring shipwrecks, colossal dragon skeletons, and subterranean ice caverns.',
    habitatMatch: ['ilhas geladas', 'frost islands'],
  },
  {
    id: 'rise-flooded-forest',
    game: 'Monster Hunter Rise',
    namePt: 'Floresta Inundada',
    nameEn: 'Flooded Forest',
    climatePt: 'Pântano Tropical',
    climateEn: 'Tropical Swamp',
    zones: 14,
    file: 'File:MHRise-Flooded Forest Map.png',
    subFile: 'File:MHRise-Flooded Forest Underground Map.png',
    isZoneMap: true,
    descPt: 'Selva alagada dominada por uma pirâmide antiga no centro do mapa, lar de Leviatãs, Anfíbios e predadores aquáticos.',
    descEn: 'Waterlogged jungle crowned by a towering ancient pyramid at its center, home to Leviathans and aquatic predators.',
    habitatMatch: ['floresta inundada', 'flooded forest'],
  },
  {
    id: 'rise-sandy-plains',
    game: 'Monster Hunter Rise',
    namePt: 'Planícies Arenosas',
    nameEn: 'Sandy Plains',
    climatePt: 'Deserto Árido & Cavernas',
    climateEn: 'Arid Desert & Caverns',
    zones: 12,
    file: 'File:MHRise-Sandy Plains Map.png',
    isZoneMap: true,
    descPt: 'Deserto escaldante de cânions profundos na superfície conectado a uma extensa rede de cavernas subterrâneas e oásis.',
    descEn: 'Scorching desert of deep surface canyons linked to an expansive subterranean cavern network and oasis.',
    habitatMatch: ['planícies arenosas', 'sandy plains'],
  },
  {
    id: 'rise-lava-caverns',
    game: 'Monster Hunter Rise',
    namePt: 'Cavernas de Lava',
    nameEn: 'Lava Caverns',
    climatePt: 'Vulcânico & Subterrâneo',
    climateEn: 'Volcanic & Subterranean',
    zones: 14,
    file: 'File:MHRise-Lava Caverns Map.png',
    subFile: 'File:MHRise-Lava Caverns Underground Map.png',
    isZoneMap: true,
    descPt: 'Complexo vulcânico de dois andares que mistura câmaras de magma fervente com grutas inundadas por água fria.',
    descEn: 'Two-tiered volcanic complex blending molten magma chambers with cool water-filled underground caverns.',
    habitatMatch: ['cavernas de lava', 'lava caverns'],
  },
  {
    id: 'rise-citadel',
    game: 'Monster Hunter Rise',
    namePt: 'A Cidadela (Sunbreak)',
    nameEn: 'The Citadel (Sunbreak)',
    climatePt: 'Misto: Castelo, Floresta & Neve',
    climateEn: 'Mixed: Castle, Forest & Snow',
    zones: 13,
    file: 'File:MHRS Citadel.png',
    isZoneMap: true,
    descPt: 'Castelo em ruínas cercado por florestas sombrias, pântanos e picos nevados no Reino, território dos Três Senhores em Sunbreak.',
    descEn: 'Ruined castle surrounded by shadowed forests, swamps, and snowy peaks in the Kingdom, domain of the Three Lords in Sunbreak.',
    habitatMatch: ['cidadela', 'citadel'],
  },

  // ====== MONSTER HUNTER WORLD / ICEBORNE ======
  {
    id: 'world-ancient-forest',
    game: 'Monster Hunter World',
    namePt: 'Floresta Ancestral',
    nameEn: 'Ancient Forest',
    climatePt: 'Floresta Gigante Multinível',
    climateEn: 'Multi-Tiered Rainforest',
    zones: 17,
    file: 'File:Ancient Forest.png',
    isZoneMap: true,
    descPt: 'Ecossistema vertical construído em torno de uma árvore colossal, indo da costa litorânea até o ninho dos Rathalos no topo da copa.',
    descEn: 'Vertical ecosystem built around a colossal ancient tree, stretching from coastal beaches to the Rathalos nest atop the canopy.',
    habitatMatch: ['floresta ancestral', 'ancient forest'],
  },
  {
    id: 'world-wildspire-waste',
    game: 'Monster Hunter World',
    namePt: 'Ermo Agulhapedra',
    nameEn: 'Wildspire Waste',
    climatePt: 'Deserto, Cânion & Pântano',
    climateEn: 'Desert, Canyon & Marsh',
    zones: 15,
    file: 'File:Wildspire Wastes.jpg',
    isZoneMap: true,
    descPt: 'Território de contrastes entre dunas douradas, cupinzeiros gigantes, cavernas de Diablos e pântanos enlameados.',
    descEn: 'Land of contrasts spanning golden dunes, giant spire mounds, Diablos caverns, and muddy marshlands.',
    habitatMatch: ['ermo agulhapedra', 'wildspire waste'],
  },
  {
    id: 'world-coral-highlands',
    game: 'Monster Hunter World',
    namePt: 'Planalto de Coral',
    nameEn: 'Coral Highlands',
    climatePt: 'Montanha de Corais Aéreos',
    climateEn: 'Aerial Coral Mountains',
    zones: 15,
    file: 'File:Coral Highlands.jpg',
    isZoneMap: true,
    descPt: 'Cordilheira surreal coberta por recifes terrestres que simulam o fundo do oceano nas nuvens, lar de Legiana, Paolumu e Kirin.',
    descEn: 'Surreal mountain range covered in terrestrial coral reefs mimicking an ocean floor in the clouds, home to Legiana, Paolumu, and Kirin.',
    habitatMatch: ['planalto de coral', 'coral highlands'],
  },
  {
    id: 'world-rotten-vale',
    game: 'Monster Hunter World',
    namePt: 'Vale Putrefato',
    nameEn: 'Rotten Vale',
    climatePt: 'Abismo de Eflúvio & Ossadas',
    climateEn: 'Effluvial Boneyard',
    zones: 16,
    file: 'File:Rotten Vale.png',
    isZoneMap: true,
    descPt: 'Cemitério de monstros sob o Planalto de Coral envolto em névoa tóxica de Eflúvio e piscinas ácidas, domínio de Vaal Hazak e Odogaron.',
    descEn: 'Monster graveyard beneath the Coral Highlands shrouded in toxic Effluvium and acid pools, domain of Vaal Hazak and Odogaron.',
    habitatMatch: ['vale putrefato', 'rotten vale'],
  },
  {
    id: 'world-elders-recess',
    game: 'Monster Hunter World',
    namePt: 'Fenda dos Anciões',
    nameEn: "Elder's Recess",
    climatePt: 'Cavernas de Cristal & Magma',
    climateEn: 'Crystal Caverns & Magma',
    zones: 16,
    file: "File:MHW-Elder's Recess Map 001.png",
    isZoneMap: true,
    descPt: 'Região vulcânica repleta de bioenergia cristalizada onde Dragões Anciões se reúnem durante a Travessia dos Anciões.',
    descEn: 'Volcanic region rich in crystallized bioenergy where Elder Dragons converge during the Elder Crossing.',
    habitatMatch: ['fenda dos anciões', "elder's recess"],
  },
  {
    id: 'world-hoarfrost-reach',
    game: 'Monster Hunter World',
    namePt: 'Fronteira da Geada (Iceborne)',
    nameEn: 'Hoarfrost Reach (Iceborne)',
    climatePt: 'Tundra Glacial & Fontes Termais',
    climateEn: 'Glacial Tundra & Hot Springs',
    zones: 17,
    file: 'File:MHWI-Hoarfrost Reach Artwork 001.jpg',
    isZoneMap: false,
    descPt: 'Continente congelado descoberto em Iceborne, com neve profunda, cavernas glaciais, fontes termais relaxantes e picos de Velkhana.',
    descEn: 'Frozen hinterland discovered in Iceborne, featuring deep snow, glacial caves, hot springs, and Velkhana’s icy peaks.',
    habitatMatch: ['fronteira da geada', 'hoarfrost reach'],
  },
  {
    id: 'world-guiding-lands',
    game: 'Monster Hunter World',
    namePt: 'Terras Guias (Iceborne)',
    nameEn: 'Guiding Lands (Iceborne)',
    climatePt: 'Todos os Biomas Unificados',
    climateEn: 'All Biomes Unified',
    zones: 17,
    file: 'File:Guiding-lands-mhwi.jpg',
    isZoneMap: true,
    descPt: 'Ilha misteriosa do endgame de Iceborne que combina seis ecossistemas distintos (Floresta, Ermo, Coral, Vale, Vulcão e Tundra) em um único mapa contínuo.',
    descEn: 'Mysterious Iceborne endgame island combining six distinct ecosystems (Forest, Wildspire, Coral, Rotted, Volcanic, and Tundra) into one seamless map.',
    habitatMatch: ['terras guias', 'guiding lands'],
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
    file: 'File:MHGen-Jurassic Frontier Map.png',
    isZoneMap: true,
    descPt: 'Território selvagem de vegetação pré-histórica perto de Bherna, palco do primeiro encontro com Glavenus e Great Maccao.',
    descEn: 'Wild territory of prehistoric flora near Bherna Village, site of the first encounters with Glavenus and Great Maccao.',
    habitatMatch: ['fronteira jurássica', 'jurassic frontier'],
  },
  {
    id: 'mhgu-verdant-hills',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Colinas Verdejantes',
    nameEn: 'Verdant Hills',
    climatePt: 'Pradarias & Floresta Clássica',
    climateEn: 'Classic Grasslands & Forest',
    zones: 12,
    file: 'File:MHGen-Verdant Hills Map.png',
    isZoneMap: true,
    descPt: 'Releitura do mapa mais icônico de Monster Hunter 1, com campinas abertas, trilhas na floresta e o ninho de Rathalos no penhasco.',
    descEn: 'Revival of Monster Hunter 1’s most iconic hunting ground, featuring open meadows, forest trails, and the cliffside Rathalos nest.',
    habitatMatch: ['colinas verdejantes', 'verdant hills', 'floresta e colinas'],
  },
  {
    id: 'mhgu-arctic-ridge',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Cordilheira Ártica',
    nameEn: 'Arctic Ridge',
    climatePt: 'Montanha Nevada',
    climateEn: 'Snowy Mountain',
    zones: 8,
    file: 'File:MHGen-Arctic Ridge Map.png',
    isZoneMap: true,
    descPt: 'Picos nevados próximos à Vila Pokke onde caçadores escalam geleiras para enfrentar Tigrex, Gammoth e Khezu.',
    descEn: 'Snowy peaks near Pokke Village where hunters climb glaciers to confront Tigrex, Gammoth, and Khezu.',
    habitatMatch: ['cordilheira ártica', 'montanhas nevadas', 'arctic ridge'],
  },
  {
    id: 'mhgu-misty-peaks',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Picos Nebulosos',
    nameEn: 'Misty Peaks',
    climatePt: 'Montanha Oriental & Cachoeiras',
    climateEn: 'Eastern Mountain & Waterfalls',
    zones: 9,
    file: 'File:MHGen-Misty Peaks Map.png',
    isZoneMap: true,
    descPt: 'Santuário sereno de cachoeiras e névoa próximo a Yukumo, lar clássico de Zinogre, Mizutsune e Arzuros.',
    descEn: 'Serene sanctuary of misty waterfalls near Yukumo Village, classic home of Zinogre, Mizutsune, and Arzuros.',
    habitatMatch: ['picos nebulosos', 'misty peaks'],
  },
  {
    id: 'mhgu-ruined-pinnacle',
    game: 'Monster Hunter Generations Ultimate',
    namePt: 'Pináculo em Ruínas',
    nameEn: 'Ruined Pinnacle',
    climatePt: 'Cume Nebuloso de Alta Altitude',
    climateEn: 'High-Altitude Ruined Summit',
    zones: 9,
    file: 'File:MHGU-Ruined Pinnacle Map.png',
    isZoneMap: true,
    descPt: 'Ruínas nas nuvens acima do limite das árvores, território principal do lendário Dragão Ancião Valstrax.',
    descEn: 'Cloud-piercing ruins above the treeline, signature territory of the rocket-powered Elder Dragon Valstrax.',
    habitatMatch: ['pináculo em ruínas', 'ruined pinnacle'],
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
    file: 'File:MH4U-Ancestral Steppe Map.png',
    isZoneMap: true,
    descPt: 'Mapa que inaugurou o combate vertical e montarias em MH4, repleto de degraus naturais, cipós escaláveis e ninhos no alto.',
    descEn: 'The map that introduced verticality and mounting in MH4, packed with natural ledges, climbable vines, and highland nests.',
    habitatMatch: ['estepe ancestral', 'ancestral steppe'],
  },
  {
    id: 'mh4u-sunken-hollow',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Cavidade Submersa',
    nameEn: 'Sunken Hollow',
    climatePt: 'Cavernas Profundas & Teias',
    climateEn: 'Deep Caverns & Webs',
    zones: 9,
    file: 'File:MH4U-Sunken Hollow Map.png',
    isZoneMap: true,
    descPt: 'Rede de grutas subterrâneas cobertas por teias suspensas de Nerscylla, fontes minerais e túneis de Tetsucabra.',
    descEn: 'Subterranean cavern network draped in suspended Nerscylla webs, mineral springs, and Tetsucabra tunnels.',
    habitatMatch: ['cavidade submersa', 'sunken hollow'],
  },
  {
    id: 'mh4u-primal-forest',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Floresta Primeva',
    nameEn: 'Primal Forest',
    climatePt: 'Selva Úmida & Ossadas Gigantes',
    climateEn: 'Humid Jungle & Giant Bones',
    zones: 9,
    file: 'File:MH4U-Primal Forest Map.png',
    isZoneMap: true,
    descPt: 'Selva densa formada sobre o esqueleto colossal de uma criatura pré-histórica, repleta de pântanos e árvores gigantes.',
    descEn: 'Dense jungle grown around the colossal skeleton of a prehistoric beast, filled with swamps and towering trees.',
    habitatMatch: ['floresta primeva', 'primal forest'],
  },
  {
    id: 'mh4u-frozen-seaway',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Passagem Congelada',
    nameEn: 'Frozen Seaway',
    climatePt: 'Mar Ártico & Geleiras',
    climateEn: 'Arctic Sea & Glaciers',
    zones: 9,
    file: 'File:MH4U-Frozen Seaway Map.png',
    isZoneMap: true,
    descPt: 'Rota marítima tomada por icebergs colossais e grutas de gelo translúcido habitadas por Zamtrios, Tigrex e Kushala Daora.',
    descEn: 'Maritime passage choked by towering icebergs and translucent ice caves inhabited by Zamtrios, Tigrex, and Kushala Daora.',
    habitatMatch: ['passagem congelada', 'frozen seaway'],
  },
  {
    id: 'mh4u-heavens-mount',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Monte Celestial',
    nameEn: "Heaven's Mount",
    climatePt: 'Montanha Sagrada & Ventos',
    climateEn: 'Sacred Mountain & Winds',
    zones: 10,
    file: "File:MH4U-Heaven's Mount Map.png",
    isZoneMap: true,
    descPt: 'Montanha mística que cerca o Santuário de Shagaru Magala, com pontes naturais, ravinas e ventos dourados.',
    descEn: 'Mystic mountain surrounding Shagaru Magala’s Sanctuary, featuring natural bridges, ravines, and golden winds.',
    habitatMatch: ['monte celestial', "heaven's mount"],
  },
  {
    id: 'mh4u-volcanic-hollow',
    game: 'Monster Hunter 4 Ultimate',
    namePt: 'Cavidade Vulcânica',
    nameEn: 'Volcanic Hollow',
    climatePt: 'Caverna de Magma',
    climateEn: 'Magma Cavern',
    zones: 9,
    file: 'File:MH4U-Volcanic Hollow Map.png',
    isZoneMap: true,
    descPt: 'Versão ativa e incandescente da Cavidade Submersa, tomada por rios de lava e rochas incandescentes onde vivem Brachydios e Teostra.',
    descEn: 'Active, molten transformation of Sunken Hollow flooded with lava rivers where Brachydios and Teostra dwell.',
    habitatMatch: ['cavidade vulcânica', 'volcanic hollow'],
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
    file: 'File:MHP3-Deserted Island Map.png',
    isZoneMap: true,
    descPt: 'Ilha paradisíaca vizinha à Vila Moga, famosa pelas batalhas costeiras e aquáticas contra Lagiacrus e Royal Ludroth.',
    descEn: 'Idyllic island bordering Moga Village, famous for coastal and underwater hunts against Lagiacrus and Royal Ludroth.',
    habitatMatch: ['ilha deserta', 'floresta moga', 'deserted island'],
  },
  {
    id: 'mh3u-sandy-plains',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Planícies Arenosas (3U)',
    nameEn: 'Sandy Plains (3U)',
    climatePt: 'Deserto & Lamaçal',
    climateEn: 'Desert & Mud Flats',
    zones: 11,
    file: 'File:MHP3-Sandy Plains Day Map.png',
    isZoneMap: true,
    descPt: 'Deserto árido de MH3/3U com banhos de lama de Barroth, dunas amplas e cavernas escuras no extremo norte.',
    descEn: 'Arid desert of MH3/3U featuring Barroth mud flats, wide dunes, and pitch-black northern caves.',
    habitatMatch: ['planícies arenosas', 'sandy plains'],
  },
  {
    id: 'mh3u-flooded-forest',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Floresta Inundada (3U)',
    nameEn: 'Flooded Forest (3U)',
    climatePt: 'Floresta Submersa & Rios',
    climateEn: 'Submerged Forest & Rivers',
    zones: 10,
    file: 'File:MHP3-Flooded Forest Map.png',
    isZoneMap: true,
    descPt: 'Floresta tropical alagada repleta de rios fundos onde Gobul, Royal Ludroth e Plesioth emboscam caçadores.',
    descEn: 'Submerged tropical forest crisscrossed by deep rivers where Gobul, Royal Ludroth, and Plesioth ambush hunters.',
    habitatMatch: ['floresta inundada', 'flooded forest'],
  },
  {
    id: 'mh3u-tundra',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Tundra',
    nameEn: 'Tundra',
    climatePt: 'Tundra Gelada & Cavernas Escuras',
    climateEn: 'Frozen Tundra & Dark Caves',
    zones: 9,
    file: 'File:MH3-Tundra Map.png',
    isZoneMap: true,
    descPt: 'Planícies nevadas e cavernas gélidas habitadas por Barioth, Gigginox e Deviljho, exigindo Bebida Quente constante.',
    descEn: 'Snowy plains and freezing caves inhabited by Barioth, Gigginox, and Deviljho, demanding Hot Drinks throughout the hunt.',
    habitatMatch: ['tundra'],
  },
  {
    id: 'mh3u-volcano',
    game: 'Monster Hunter 3 Ultimate',
    namePt: 'Vulcão (3U)',
    nameEn: 'Volcano (3U)',
    climatePt: 'Cratera Vulcânica Ativa',
    climateEn: 'Active Volcanic Crater',
    zones: 10,
    file: 'File:MHGen-Volcano Map.png',
    isZoneMap: true,
    descPt: 'Encostas vulcânicas escaldantes e câmaras de lava lar de Agnaktor, Uragaan e Brachydios.',
    descEn: 'Scorching volcanic slopes and lava chambers home to Agnaktor, Uragaan, and Brachydios.',
    habitatMatch: ['vulcão', 'volcano'],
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
    file: 'File:MH2-Snowy Mountains Map.png',
    isZoneMap: true,
    descPt: 'Icônica montanha de MHFU próxima à Vila Pokke, onde todo caçador veterano enfrentou seu primeiro Blangonga, Khezu e Tigrex.',
    descEn: 'Iconic MHFU mountain near Pokke Village where veteran hunters first clashed with Blangonga, Khezu, and Tigrex.',
    habitatMatch: ['montanhas nevadas', 'snowy mountains'],
  },
  {
    id: 'mhfu-forest-and-hills',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Floresta e Colinas',
    nameEn: 'Forest and Hills',
    climatePt: 'Floresta Temperada Clássica',
    climateEn: 'Classic Temperate Forest',
    zones: 12,
    file: 'File:MH1-Forest and Hills Map.png',
    isZoneMap: true,
    descPt: 'O berço da franquia Monster Hunter: campinas verdes, floresta densa e o lendário penhasco de Rathalos e Rathian.',
    descEn: 'The birthplace of Monster Hunter: green meadows, dense forest, and the legendary cliffside of Rathalos and Rathian.',
    habitatMatch: ['floresta e colinas', 'forest and hills'],
  },
  {
    id: 'mhfu-jungle',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Selva (MHFU)',
    nameEn: 'Jungle (MHFU)',
    climatePt: 'Praia Tropical & Selva Chuvosa',
    climateEn: 'Tropical Beach & Rainy Jungle',
    zones: 10,
    file: 'File:MH2-Jungle Day Map.png',
    isZoneMap: true,
    descPt: 'Litoral tropical cercado por mata fechada e cavernas úmidas, lar de Daimyo Hermitaur, Plesioth e Congalala.',
    descEn: 'Tropical shoreline bordered by dense rainforest and humid caves, home to Daimyo Hermitaur, Plesioth, and Congalala.',
    habitatMatch: ['selva', 'jungle'],
  },
  {
    id: 'mhfu-desert',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Deserto (MHFU)',
    nameEn: 'Desert (MHFU)',
    climatePt: 'Deserto Clássico Dia/Noite',
    climateEn: 'Classic Day/Night Desert',
    zones: 10,
    file: 'File:MH2-Desert Day Map.png',
    isZoneMap: true,
    descPt: 'Vasto deserto de areia escaldante durante o dia e frio congelante à noite, território de Diablos, Monoblos e Cephadrome.',
    descEn: 'Vast desert scorching by day and freezing by night, territory of Diablos, Monoblos, and Cephadrome.',
    habitatMatch: ['deserto', 'desert'],
  },
  {
    id: 'mhfu-swamp',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Pântano',
    nameEn: 'Swamp',
    climatePt: 'Brejo Nebuloso & Cavernas',
    climateEn: 'Misty Bog & Caves',
    zones: 9,
    file: 'File:MH2-Swamp Map.png',
    isZoneMap: true,
    descPt: 'Pântano sombrio de névoa espessa e cavernas subterrâneas habitadas por Gypceros, Shogun Ceanataur, Gravios e Chameleos.',
    descEn: 'Fog-shrouded bog and subterranean caverns inhabited by Gypceros, Shogun Ceanataur, Gravios, and Chameleos.',
    habitatMatch: ['pântano', 'swamp'],
  },
  {
    id: 'mhfu-volcano',
    game: 'Monster Hunter Freedom Unite',
    namePt: 'Vulcão (MHFU)',
    nameEn: 'Volcano (MHFU)',
    climatePt: 'Vulcão Clássico de Basalto',
    climateEn: 'Classic Basalt Volcano',
    zones: 8,
    file: 'File:MH2-Volcano Night Map.png',
    isZoneMap: true,
    descPt: 'Terreno vulcânico extremo de fluxos de lava onde caçadores desafiam Gravios, Rajang, Teostra e Shogun Ceanataur.',
    descEn: 'Extreme volcanic terrain of molten lava flows where hunters challenge Gravios, Rajang, Teostra, and Shogun Ceanataur.',
    habitatMatch: ['vulcão', 'volcano'],
  },
];

const allFiles = [];
for (const m of MAPS_DEF) {
  allFiles.push(m.file);
  if (m.subFile) allFiles.push(m.subFile);
}

console.log(`Fetching image URLs for ${allFiles.length} map files...`);
const infos = await getImageInfos(allFiles);

// Load monsters.json to auto-link resident monsters to each map
const monsters = JSON.parse(
  await fs.readFile(path.resolve('src/data/monsters.json'), 'utf8')
);

const finalMaps = MAPS_DEF.map((m) => {
  const mainInfo = infos[m.file] || {};
  const subInfo = m.subFile ? infos[m.subFile] || null : null;

  // Enrich Wilds camps if available
  const wildsEntry = wildsByEn.get(m.nameEn.toLowerCase());
  const camps = wildsEntry?.pt?.camps
    ? wildsEntry.pt.camps.slice(0, 8).map((c, idx) => ({
        namePt: c.name,
        nameEn: wildsEntry.en?.camps?.[idx]?.name || c.name,
        zone: c.zone,
        risk: c.risk || 'safe',
      }))
    : [];

  // Match resident monsters by game + habitat keywords (fallback: top monsters in that game)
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

  const monsterIds = matched.slice(0, 18).map((x) => x.id);

  return {
    id: m.id,
    game: m.game,
    namePt: m.namePt,
    nameEn: m.nameEn,
    climatePt: m.climatePt,
    climateEn: m.climateEn,
    zones: wildsEntry?.en?.zoneCount || m.zones,
    isZoneMap: m.isZoneMap,
    imageUrl: mainInfo.url || '',
    originalImageUrl: mainInfo.originalUrl || mainInfo.url || '',
    width: mainInfo.width || 1280,
    height: mainInfo.height || 1000,
    subLayerUrl: subInfo?.url || '',
    descPt: m.descPt,
    descEn: m.descEn,
    camps,
    monsterIds,
  };
});

const missing = finalMaps.filter((m) => !m.imageUrl);
console.log(
  `Built ${finalMaps.length} maps across 7 games | Missing image URLs: ${missing.length}`
);
if (missing.length) console.log('Missing:', missing.map((x) => x.id));

await fs.writeFile(
  path.resolve('src/data/maps.json'),
  JSON.stringify(finalMaps, null, 2),
  'utf8'
);
console.log('Saved src/data/maps.json');
