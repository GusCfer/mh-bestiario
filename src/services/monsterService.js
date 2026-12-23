import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
} from '../firebase/config';

const STORAGE_HUNTER_LOG_KEY = 'mh_bestiario_hunter_log_v1';
let memoryCache = null;

export const EMPTY_HUNTER_LOG = {
  favorites: [],
  hunted: [],
  miniCrowns: [],
  goldCrowns: [],
  notes: {},
};

async function loadLocalCatalog() {
  const mod = await import('../data/monsters.json');
  return mod.default || [];
}

export async function fetchMonsters() {
  if (memoryCache) {
    return memoryCache;
  }

  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'monsters'), orderBy('name', 'asc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        // Hydrate any newer schema fields (hitzones, EN fields) from bundled catalog if Firestore docs predate them
        const local = await loadLocalCatalog();
        const localById = new Map(local.map((item) => [item.id, item]));
        const monsters = snap.docs.map((d) => {
          const remote = d.data();
          const fallback = localById.get(d.id) || {};
          return {
            ...fallback,
            ...remote,
            id: d.id,
            games: Array.from(
              new Set([...(fallback.games || []), ...(remote.games || [])])
            ),
            starsByGame: {
              ...(fallback.starsByGame || {}),
              ...(remote.starsByGame || {}),
            },
            danger: remote.danger || fallback.danger || null,
            hitzones: remote.hitzones || fallback.hitzones || null,
            summaryEn: remote.summaryEn || fallback.summaryEn || '',
            loreEn: remote.loreEn || fallback.loreEn || '',
            tipsEn: remote.tipsEn || fallback.tipsEn || '',
            habitatsEn:
              remote.habitatsEn?.length > 0
                ? remote.habitatsEn
                : fallback.habitatsEn || [],
          };
        });
        memoryCache = { monsters, source: 'firestore' };
        return memoryCache;
      }
      const local = await loadLocalCatalog();
      memoryCache = { monsters: local, source: 'local-unseeded' };
      return memoryCache;
    } catch (err) {
      console.warn('Falha ao consultar Firestore; usando catálogo local:', err);
      const local = await loadLocalCatalog();
      memoryCache = { monsters: local, source: 'local-fallback' };
      return memoryCache;
    }
  }

  const local = await loadLocalCatalog();
  memoryCache = { monsters: local, source: 'local' };
  return memoryCache;
}

function normalizeHunterLog(parsed) {
  return {
    favorites: Array.isArray(parsed?.favorites) ? parsed.favorites : [],
    hunted: Array.isArray(parsed?.hunted) ? parsed.hunted : [],
    miniCrowns: Array.isArray(parsed?.miniCrowns) ? parsed.miniCrowns : [],
    goldCrowns: Array.isArray(parsed?.goldCrowns) ? parsed.goldCrowns : [],
    notes:
      parsed?.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
  };
}

export function loadHunterLog() {
  try {
    const raw = localStorage.getItem(STORAGE_HUNTER_LOG_KEY);
    if (!raw) return { ...EMPTY_HUNTER_LOG, notes: {} };
    return normalizeHunterLog(JSON.parse(raw));
  } catch {
    return { ...EMPTY_HUNTER_LOG, notes: {} };
  }
}

export function saveHunterLog(log) {
  try {
    localStorage.setItem(STORAGE_HUNTER_LOG_KEY, JSON.stringify(log));
  } catch {
    // ignore quota errors
  }
}

export function mergeHunterLogs(localLog, cloudLog) {
  const a = normalizeHunterLog(localLog);
  const b = normalizeHunterLog(cloudLog);
  const uniq = (arr1, arr2) => Array.from(new Set([...arr1, ...arr2]));
  return {
    favorites: uniq(a.favorites, b.favorites),
    hunted: uniq(a.hunted, b.hunted),
    miniCrowns: uniq(a.miniCrowns, b.miniCrowns),
    goldCrowns: uniq(a.goldCrowns, b.goldCrowns),
    notes: { ...b.notes, ...a.notes },
  };
}

// ====== FIREBASE AUTH + CLOUD SYNC ======
export function subscribeAuth(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle() {
  if (!isFirebaseConfigured || !auth || !googleProvider) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutGoogle() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export async function loadCloudHunterLog(uid) {
  if (!isFirebaseConfigured || !db || !uid) return null;
  const ref = doc(db, 'users', uid, 'bestiary', 'hunterLog');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return normalizeHunterLog(snap.data());
}

export async function saveCloudHunterLog(uid, log) {
  if (!isFirebaseConfigured || !db || !uid) return false;
  const ref = doc(db, 'users', uid, 'bestiary', 'hunterLog');
  await setDoc(
    ref,
    {
      ...normalizeHunterLog(log),
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
  return true;
}
