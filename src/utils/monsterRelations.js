const VARIANT_PREFIXES = [
  'abyssal',
  'acidic',
  'afflicted',
  'apex',
  'ash',
  'aurora',
  'azure',
  'baleful',
  'berserk',
  'black',
  'blackveil',
  'bloodbath',
  'blood orange',
  'blue',
  'boltreaver',
  'brute',
  'chaotic',
  'coral',
  'crimson',
  'crimson glow',
  'crystalbeard',
  'deadeye',
  'desert',
  'dreadking',
  'dreadqueen',
  'drilltusk',
  'ebony',
  'elderfrost',
  'emerald',
  'flaming',
  'frostfang',
  'fulgur',
  'furious',
  'gold',
  'glacial',
  'green',
  'grimclaw',
  'guardian',
  'guardian ebony',
  'guardian fulgur',
  'hellblade',
  'ivory',
  'jade',
  'lucent',
  'magma',
  'molten',
  'nightcloak',
  'nightshade',
  'old',
  'oroishi',
  'oroshi',
  'pink',
  'plum',
  'primordial',
  'purple',
  'pyre',
  'raging',
  'red',
  'redhelm',
  'risen',
  'risen crimson glow',
  'ruby',
  'ruiner',
  'rusted',
  'rustrazor',
  'sand',
  'savage',
  'scarred',
  'scorned',
  'seething',
  'shrieking',
  'shrouded',
  'silver',
  'silverwind',
  'snowbaron',
  'soulseer',
  'steel',
  'stonefist',
  'stygian',
  'terra',
  'thunderlord',
  'tidal',
  'tigerstripe',
  'violet',
  'viper',
  'white',
];

// Sort longest prefixes first so multi-word prefixes match before single-word ones
const SORTED_PREFIXES = [...VARIANT_PREFIXES].sort((a, b) => b.length - a.length);

// Canonical family groups where base names differ
const CANONICAL_FAMILIES = [
  ['rathalos', 'rathian'],
  ['teostra', 'lunastra'],
  ['gore magala', 'shagaru magala'],
  ["xeno'jiiva", "safi'jiiva"],
  ['wind serpent ibushi', 'thunder serpent narwa', 'narwa the allmother'],
  ['basarios', 'gravios'],
  ['diablos', 'monoblos'],
  ['seltas', 'seltas queen'],
  ['daimyo hermitaur', 'shogun ceanataur'],
  ['kushala daora', 'rusted kushala daora'],
  ['fatalis', 'crimson fatalis', 'old fatalis'],
  ['valstrax', 'crimson glow valstrax', 'risen crimson glow valstrax'],
  ['magnamalo', 'scorned magnamalo'],
  ['malzeno', 'primordial malzeno'],
  ['velkhana'],
  ['nergigante', 'ruiner nergigante'],
  ['deviljho', 'savage deviljho'],
  ['brachydios', 'raging brachydios'],
  ['rajang', 'furious rajang'],
  ['bazegleuse', 'bazelgeuse', 'seething bazelgeuse'],
  ['rakna-kadaki', 'pyre rakna-kadaki'],
  ['somnacanth', 'aurora somnacanth'],
  ['almudron', 'magma almudron'],
  ['bishaten', 'blood orange bishaten'],
  ['espinas', 'flaming espinas'],
  ['mizutsune', 'soulseer mizutsune', 'violet mizutsune', 'apex mizutsune'],
];

function extractBaseSpecies(name) {
  let clean = (name || '').toLowerCase().trim();
  // Keep stripping known prefixes (handles combinations like "Guardian Ebony Odogaron")
  let changed = true;
  while (changed) {
    changed = false;
    for (const prefix of SORTED_PREFIXES) {
      if (clean.startsWith(prefix + ' ')) {
        const rest = clean.slice(prefix.length + 1).trim();
        if (rest.length >= 4) {
          clean = rest;
          changed = true;
          break;
        }
      }
    }
  }
  return clean;
}

function getFamilyKey(name) {
  const lower = (name || '').toLowerCase().trim();
  const base = extractBaseSpecies(lower);

  for (let i = 0; i < CANONICAL_FAMILIES.length; i++) {
    const fam = CANONICAL_FAMILIES[i];
    if (fam.includes(lower) || fam.includes(base)) {
      return `canonical-${i}`;
    }
  }
  return `base-${base}`;
}

/**
 * Finds all related monsters (subspecies, rare species, variants, deviants,
 * guardians, apex, risen, or canonical pairs) for a given monster.
 */
export function getRelatedMonsters(monster, allMonsters) {
  if (!monster || !Array.isArray(allMonsters) || allMonsters.length === 0) {
    return [];
  }

  const targetKey = getFamilyKey(monster.name);
  const targetBase = extractBaseSpecies(monster.name);

  const related = allMonsters.filter((other) => {
    if (other.id === monster.id) return false;
    const otherKey = getFamilyKey(other.name);
    if (otherKey === targetKey) return true;
    // Also link exact base match (e.g. "Zinogre" <-> "Apex Zinogre" / "Stygian Zinogre")
    const otherBase = extractBaseSpecies(other.name);
    return targetBase.length >= 4 && otherBase === targetBase;
  });

  // Sort: base monster first, then alphabetical
  return related
    .sort((a, b) => {
      const aIsBase = a.name.toLowerCase() === targetBase;
      const bIsBase = b.name.toLowerCase() === targetBase;
      if (aIsBase && !bIsBase) return -1;
      if (!aIsBase && bIsBase) return 1;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 12);
}
