export const GAME_DATA_SLUGS = {
  'Monster Hunter Wilds': 'wilds',
  'Monster Hunter World': 'world',
  'Monster Hunter Rise': 'rise',
  'Monster Hunter Generations Ultimate': 'mhgu',
  'Monster Hunter 4 Ultimate': 'mh4u',
  'Monster Hunter Portable 3rd': 'mhp3rd',
};

export const SUPPORTED_DATA_GAMES = Object.keys(GAME_DATA_SLUGS);

const DATA_VERSION = 'v6';
const gameCache = new Map();
const pendingPromises = new Map();
let physiologyCache = null;
let physiologyPromise = null;
let itemSourcesCache = null;
let itemSourcesPromise = null;

export async function loadItemSourcesByGame() {
  if (itemSourcesCache) return itemSourcesCache;
  if (itemSourcesPromise) return itemSourcesPromise;

  itemSourcesPromise = fetch(`/data/item-sources-by-game.json?${DATA_VERSION}`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      itemSourcesCache = data;
      itemSourcesPromise = null;
      return data;
    })
    .catch((err) => {
      itemSourcesPromise = null;
      console.warn('Falha ao carregar índice de locais por jogo:', err);
      return {};
    });

  return itemSourcesPromise;
}

export async function loadPhysiologyData() {
  if (physiologyCache) return physiologyCache;
  if (physiologyPromise) return physiologyPromise;

  physiologyPromise = fetch(`/data/monster-physiology.json?${DATA_VERSION}`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      physiologyCache = data;
      physiologyPromise = null;
      return data;
    })
    .catch((err) => {
      physiologyPromise = null;
      console.warn('Falha ao carregar fisiologia detalhada:', err);
      return {};
    });

  return physiologyPromise;
}

export function hasGameDatabase(gameName) {
  return Boolean(GAME_DATA_SLUGS[gameName]);
}

export async function loadGameData(gameName) {
  const slug = GAME_DATA_SLUGS[gameName];
  if (!slug) return null;

  if (gameCache.has(slug)) {
    return gameCache.get(slug);
  }
  if (pendingPromises.has(slug)) {
    return pendingPromises.get(slug);
  }

  const promise = fetch(`/data/games/${slug}.json?${DATA_VERSION}`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      gameCache.set(slug, data);
      pendingPromises.delete(slug);
      return data;
    })
    .catch((err) => {
      pendingPromises.delete(slug);
      console.warn(`Falha ao carregar base de ${gameName}:`, err);
      return null;
    });

  pendingPromises.set(slug, promise);
  return promise;
}

/**
 * Formats an item name according to active language:
 * - In PT-BR: "Nome PT-BR (English Name)" when distinct
 * - In EN: "English Name"
 */
export function formatItemLabel(nameEn, namePt, lang = 'pt') {
  if (lang === 'en') return nameEn || namePt || '';
  if (!namePt || !nameEn || namePt.toLowerCase() === nameEn.toLowerCase()) {
    return namePt || nameEn || '';
  }
  return `${namePt} (${nameEn})`;
}
