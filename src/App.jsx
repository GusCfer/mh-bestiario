import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Book,
  BookOpen,
  Shuffle,
  X,
  Compass,
  Download,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Cloud,
  CloudOff,
  Settings,
  Languages,
  Map as MapIcon,
  LayoutGrid,
  Package,
} from 'lucide-react';
import {
  fetchMonsters,
  loadHunterLog,
  saveHunterLog,
  mergeHunterLogs,
  subscribeAuth,
  loginWithGoogle,
  logoutGoogle,
  loadCloudHunterLog,
  saveCloudHunterLog,
} from './services/monsterService';
import {
  loadSoundEnabled,
  saveSoundEnabled,
  playPageTurnSound,
} from './utils/pageSound';
import { loadLanguage, saveLanguage, UI } from './utils/i18n';
import { usePwaInstall } from './hooks/usePwaInstall';
import weaponsData from './data/weapons.json';
import mapsData from './data/maps.json';
import GrimoireHub from './components/GrimoireHub';
import BookCover from './components/BookCover';
import MonsterIndexPage from './components/MonsterIndexPage';
import MonsterDossierPage from './components/MonsterDossierPage';
import MonsterCompareSpread from './components/MonsterCompareSpread';
import WeaponsModule from './components/WeaponsModule';
import MapsModule from './components/MapsModule';
import ItemsModule from './components/ItemsModule';
import MonsterImage from './components/MonsterImage';
import InstallAppModal from './components/InstallAppModal';
import GuildProgressModal from './components/GuildProgressModal';
import CloudSyncModal from './components/CloudSyncModal';

const INITIAL_FILTERS = {
  search: '',
  species: 'all',
  game: 'all',
  weakness: 'all',
  sort: 'name',
  onlyFavorites: false,
  onlyHunted: false,
};

function useIsMobile(breakpoint = 960) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= breakpoint : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [breakpoint]);

  return isMobile;
}

function getMonsterFromUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get('monstro');
}

function setMonsterInUrl(id) {
  if (typeof window === 'undefined' || !id) return;
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('monstro', id);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore history API failures
  }
}

export default function App() {
  const isMobile = useIsMobile(960);
  const { canNativeInstall, isInstalled, isIos, promptInstall } = usePwaInstall();

  const [activeModule, setActiveModule] = useState(() =>
    getMonsterFromUrl() ? 'monsters' : 'hub'
  ); // 'hub' | 'monsters' | 'weapons' | 'maps' | 'items'
  const [itemTarget, setItemTarget] = useState({
    game: 'Monster Hunter Wilds',
    itemId: null,
  });
  const [monsters, setMonsters] = useState([]);
  const [selectedId, setSelectedId] = useState(() => getMonsterFromUrl() || 'rathalos');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState('ecology');
  const [isCoverClosed, setIsCoverClosed] = useState(false);
  const [isSpreadMode, setIsSpreadMode] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [compareIds, setCompareIds] = useState({ left: 'rathalos', right: 'nergigante' });
  const [mobileView, setMobileView] = useState(() =>
    getMonsterFromUrl() ? 'detail' : 'index'
  );
  const [flipState, setFlipState] = useState({ key: 0, dir: 'next' });
  const [soundEnabled, setSoundEnabled] = useState(() => loadSoundEnabled());
  const [lang, setLang] = useState(() => loadLanguage());
  const t = UI[lang] || UI.pt;

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  }, [lang]);

  const handleToggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'pt' ? 'en' : 'pt';
      saveLanguage(next);
      return next;
    });
  }, []);

  const [lightboxMonster, setLightboxMonster] = useState(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const [hunterLog, setHunterLog] = useState(() => loadHunterLog());
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle');
  const [authError, setAuthError] = useState('');
  const syncTimerRef = useRef(null);
  const cloudReadyRef = useRef(false);
  const settingsRef = useRef(null);

  // Load monsters catalog
  useEffect(() => {
    let mounted = true;
    fetchMonsters().then(({ monsters: list }) => {
      if (!mounted) return;
      setMonsters(list);
      const urlId = getMonsterFromUrl();
      const target =
        (urlId && list.find((m) => m.id === urlId)) ||
        list.find((m) => m.id === 'rathalos') ||
        list[0];
      if (target) {
        setSelectedId(target.id);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Subscribe to Firebase Auth & merge cloud log on login
  useEffect(() => {
    const unsub = subscribeAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      cloudReadyRef.current = false;
      if (!firebaseUser) {
        setSyncStatus('idle');
        return;
      }
      setSyncStatus('syncing');
      try {
        const cloud = await loadCloudHunterLog(firebaseUser.uid);
        const local = loadHunterLog();
        const merged = cloud ? mergeHunterLogs(local, cloud) : local;
        setHunterLog(merged);
        saveHunterLog(merged);
        await saveCloudHunterLog(firebaseUser.uid, merged);
        cloudReadyRef.current = true;
        setSyncStatus('synced');
      } catch (err) {
        console.warn('Cloud sync warning:', err);
        setSyncStatus('error');
      }
    });
    return () => unsub();
  }, []);

  // Debounced cloud save when hunterLog updates while logged in
  const persistHunterLog = useCallback(
    (updater) => {
      setHunterLog((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveHunterLog(next);

        if (user && cloudReadyRef.current) {
          if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
          setSyncStatus('syncing');
          syncTimerRef.current = setTimeout(() => {
            saveCloudHunterLog(user.uid, next)
              .then(() => setSyncStatus('synced'))
              .catch(() => setSyncStatus('error'));
          }, 650);
        }
        return next;
      });
    },
    [user]
  );

  const triggerFlip = useCallback(
    (dir = 'next') => {
      setFlipState((prev) => ({ key: prev.key + 1, dir }));
      if (soundEnabled) {
        playPageTurnSound(dir);
      }
    },
    [soundEnabled]
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveSoundEnabled(next);
      if (next) playPageTurnSound('next');
      return next;
    });
  }, []);

  const favoritesSet = useMemo(
    () => new Set(hunterLog.favorites),
    [hunterLog.favorites]
  );
  const huntedSet = useMemo(() => new Set(hunterLog.hunted), [hunterLog.hunted]);
  const miniCrownsSet = useMemo(
    () => new Set(hunterLog.miniCrowns || []),
    [hunterLog.miniCrowns]
  );
  const goldCrownsSet = useMemo(
    () => new Set(hunterLog.goldCrowns || []),
    [hunterLog.goldCrowns]
  );

  const speciesOptions = useMemo(() => {
    const set = new Set();
    for (const m of monsters) {
      if (m.speciesEn) set.add(m.speciesEn);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [monsters]);

  const filteredMonsters = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = monsters.filter((m) => {
      if (filters.species !== 'all' && m.speciesEn !== filters.species) {
        return false;
      }
      if (filters.game !== 'all' && !(m.games || []).includes(filters.game)) {
        return false;
      }
      if (
        filters.weakness !== 'all' &&
        (m.elementWeaknesses?.[filters.weakness] || 0) < 2
      ) {
        return false;
      }
      if (filters.onlyFavorites && !favoritesSet.has(m.id)) {
        return false;
      }
      if (filters.onlyHunted && !huntedSet.has(m.id)) {
        return false;
      }
      if (q) {
        const haystack = [
          m.name,
          m.titlePt,
          m.speciesPt,
          m.speciesEn,
          m.summaryPt,
          m.lorePt,
          m.summaryEn,
          m.loreEn,
          ...(m.habitatsPt || []),
          ...(m.habitatsEn || []),
          ...(m.games || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    const sorted = [...list];
    if (filters.sort === 'danger') {
      sorted.sort(
        (a, b) => (b.danger || 0) - (a.danger || 0) || a.name.localeCompare(b.name)
      );
    } else if (filters.sort === 'games') {
      sorted.sort(
        (a, b) =>
          (b.games?.length || 0) - (a.games?.length || 0) ||
          a.name.localeCompare(b.name)
      );
    } else {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }, [monsters, filters, favoritesSet, huntedSet]);

  const currentIndex = useMemo(() => {
    const idx = filteredMonsters.findIndex((m) => m.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredMonsters, selectedId]);

  const selectedMonster =
    filteredMonsters[currentIndex] ||
    monsters.find((m) => m.id === selectedId) ||
    filteredMonsters[0] ||
    null;

  // Sync active monster ID into URL query parameter (?monstro=...) only when browsing monsters
  useEffect(() => {
    if (activeModule === 'monsters' && selectedMonster?.id) {
      setMonsterInUrl(selectedMonster.id);
    }
  }, [activeModule, selectedMonster?.id]);

  const handleSelectModule = useCallback(
    (mod) => {
      setActiveModule(mod);
      setIsCoverClosed(false);
      setIsCompareMode(false);
      triggerFlip('next');
    },
    [triggerFlip]
  );

  const handleOpenMonsterFromMap = useCallback(
    (id) => {
      setSelectedId(id);
      setActiveModule('monsters');
      setIsCoverClosed(false);
      setIsCompareMode(false);
      triggerFlip('next');
      if (isMobile) {
        setMobileView('detail');
      }
    },
    [isMobile, triggerFlip]
  );

  const handleOpenItemFromMonster = useCallback(
    (game, itemId) => {
      setItemTarget({ game, itemId });
      setActiveModule('items');
      setIsCoverClosed(false);
      setIsCompareMode(false);
      triggerFlip('next');
    },
    [triggerFlip]
  );

  const handleFilterChange = useCallback((patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectMonster = useCallback(
    (id) => {
      setSelectedId(id);
      setIsCompareMode(false);
      triggerFlip('next');
      if (isMobile) {
        setMobileView('detail');
      }
    },
    [isMobile, triggerFlip]
  );

  const handleMobileBack = useCallback(() => {
    triggerFlip('prev');
    setMobileView('index');
  }, [triggerFlip]);

  const toggleIdInField = useCallback(
    (field, id) => {
      persistHunterLog((prev) => {
        const list = prev[field] || [];
        const exists = list.includes(id);
        return {
          ...prev,
          [field]: exists ? list.filter((x) => x !== id) : [...list, id],
        };
      });
    },
    [persistHunterLog]
  );

  const handleToggleFavorite = useCallback(
    (id) => toggleIdInField('favorites', id),
    [toggleIdInField]
  );
  const handleToggleHunted = useCallback(
    (id) => toggleIdInField('hunted', id),
    [toggleIdInField]
  );
  const handleToggleMiniCrown = useCallback(
    (id) => toggleIdInField('miniCrowns', id),
    [toggleIdInField]
  );
  const handleToggleGoldCrown = useCallback(
    (id) => toggleIdInField('goldCrowns', id),
    [toggleIdInField]
  );

  const handleChangeNote = useCallback(
    (id, text) => {
      persistHunterLog((prev) => ({
        ...prev,
        notes: {
          ...(prev.notes || {}),
          [id]: text,
        },
      }));
    },
    [persistHunterLog]
  );

  const handleShareMonster = useCallback(async (monster) => {
    if (!monster) return;
    const url = `${window.location.origin}${window.location.pathname}?monstro=${monster.id}`;
    const shareTitle = `${monster.name} — Anotações do Caçador`;
    const shareText = `${monster.name}${monster.titlePt ? ` (${monster.titlePt})` : ''} no Bestiário Monster Hunter!`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url });
        return;
      } catch {
        // user cancelled or unsupported -> fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      window.prompt('Copie o link direto do monstro:', url);
    }
  }, []);

  const handlePrev = useCallback(() => {
    if (filteredMonsters.length <= 1) return;
    const nextIdx =
      (currentIndex - 1 + filteredMonsters.length) % filteredMonsters.length;
    setSelectedId(filteredMonsters[nextIdx].id);
    triggerFlip('prev');
  }, [filteredMonsters, currentIndex, triggerFlip]);

  const handleNext = useCallback(() => {
    if (filteredMonsters.length <= 1) return;
    const nextIdx = (currentIndex + 1) % filteredMonsters.length;
    setSelectedId(filteredMonsters[nextIdx].id);
    triggerFlip('next');
  }, [filteredMonsters, currentIndex, triggerFlip]);

  const handleRandomMonster = useCallback(() => {
    if (monsters.length === 0) return;
    const pool = filteredMonsters.length > 1 ? filteredMonsters : monsters;
    const rand = pool[Math.floor(Math.random() * pool.length)];
    if (rand) {
      setSelectedId(rand.id);
      setIsCoverClosed(false);
      setIsCompareMode(false);
      triggerFlip('next');
      if (isMobile) {
        setMobileView('detail');
      }
    }
  }, [monsters, filteredMonsters, isMobile, triggerFlip]);

  const handleStartCompareWith = useCallback(
    (monsterId) => {
      const fallbackRight =
        monsterId === 'nergigante' ? 'rathalos' : 'nergigante';
      setCompareIds({
        left: monsterId,
        right:
          monsters.find((m) => m.id === fallbackRight)?.id ||
          monsters[0]?.id ||
          monsterId,
      });
      setIsCoverClosed(false);
      setIsCompareMode(true);
      triggerFlip('next');
    },
    [monsters, triggerFlip]
  );

  const handleRandomDuel = useCallback(() => {
    if (monsters.length < 2) return;
    const a = monsters[Math.floor(Math.random() * monsters.length)];
    let b = monsters[Math.floor(Math.random() * monsters.length)];
    if (b.id === a.id) {
      b = monsters[(monsters.indexOf(a) + 1) % monsters.length];
    }
    setCompareIds({ left: a.id, right: b.id });
    triggerFlip('next');
  }, [monsters, triggerFlip]);

  const handleInstallClick = useCallback(async () => {
    if (canNativeInstall) {
      const res = await promptInstall();
      if (res?.outcome === 'manual') {
        setInstallModalOpen(true);
      }
    } else {
      setInstallModalOpen(true);
    }
  }, [canNativeInstall, promptInstall]);

  const handleGoogleLogin = useCallback(async () => {
    setAuthError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(
        err?.message === 'FIREBASE_NOT_CONFIGURED'
          ? 'Configure o .env.local do Firebase para ativar login Google.'
          : 'Não foi possível entrar com Google agora. Tente novamente.'
      );
    }
  }, []);

  const handleManualSync = useCallback(async () => {
    if (!user) return;
    setSyncStatus('syncing');
    try {
      const cloud = await loadCloudHunterLog(user.uid);
      const merged = cloud ? mergeHunterLogs(hunterLog, cloud) : hunterLog;
      setHunterLog(merged);
      saveHunterLog(merged);
      await saveCloudHunterLog(user.uid, merged);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, [user, hunterLog]);

  useEffect(() => {
    if (!settingsMenuOpen) return;
    const onPointerDown = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [settingsMenuOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (settingsMenuOpen) setSettingsMenuOpen(false);
        else if (lightboxMonster) setLightboxMonster(null);
        else if (progressModalOpen) setProgressModalOpen(false);
        else if (cloudModalOpen) setCloudModalOpen(false);
        else if (installModalOpen) setInstallModalOpen(false);
        return;
      }
      if (
        activeModule !== 'monsters' ||
        isCoverClosed ||
        isCompareMode ||
        settingsMenuOpen ||
        lightboxMonster ||
        progressModalOpen ||
        cloudModalOpen ||
        installModalOpen ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModule,
    handlePrev,
    handleNext,
    isCoverClosed,
    isCompareMode,
    settingsMenuOpen,
    lightboxMonster,
    progressModalOpen,
    cloudModalOpen,
    installModalOpen,
  ]);

  const showIndexPage =
    !isCompareMode && (isMobile ? mobileView === 'index' : !isSpreadMode);
  const showDossierPage =
    !isCompareMode && (isMobile ? mobileView === 'detail' : true);

  return (
    <div className="guild-desk">
      <header className="guild-topbar">
        <button
          type="button"
          className="guild-brand guild-brand-btn"
          onClick={() => handleSelectModule('hub')}
          title={lang === 'en' ? 'Back to Volume Selection' : 'Voltar à seleção de módulos'}
        >
          <div className="guild-crest-badge" aria-hidden="true">
            <Compass size={19} />
          </div>
          <div style={{ minWidth: 0, textAlign: 'left' }}>
            <h1 className="guild-brand-title">{t.brandTitle}</h1>
            <p className="guild-brand-sub">{t.brandSub(monsters.length)}</p>
          </div>
        </button>

        {!isMobile && activeModule !== 'hub' && (
          <nav className="module-switcher" aria-label="Módulos do Grimório">
            <button
              type="button"
              className="module-switch-btn"
              onClick={() => handleSelectModule('hub')}
            >
              <LayoutGrid size={13} />
              <span>{lang === 'en' ? 'Tomes' : 'Módulos'}</span>
            </button>
            <button
              type="button"
              className={`module-switch-btn ${activeModule === 'monsters' ? 'active' : ''}`}
              onClick={() => handleSelectModule('monsters')}
            >
              <BookOpen size={13} />
              <span>{lang === 'en' ? 'Monsters' : 'Monstros'}</span>
            </button>
            <button
              type="button"
              className={`module-switch-btn ${activeModule === 'weapons' ? 'active' : ''}`}
              onClick={() => handleSelectModule('weapons')}
            >
              <Swords size={13} />
              <span>{lang === 'en' ? 'Weapons' : 'Armas'}</span>
            </button>
            <button
              type="button"
              className={`module-switch-btn ${activeModule === 'maps' ? 'active' : ''}`}
              onClick={() => handleSelectModule('maps')}
            >
              <MapIcon size={13} />
              <span>{lang === 'en' ? 'Maps' : 'Mapas'}</span>
            </button>
            <button
              type="button"
              className={`module-switch-btn ${activeModule === 'items' ? 'active' : ''}`}
              onClick={() => handleSelectModule('items')}
            >
              <Package size={13} />
              <span>{lang === 'en' ? 'Items' : 'Itens'}</span>
            </button>
          </nav>
        )}

        <div className="guild-topbar-actions">
          {isMobile && activeModule !== 'hub' && (
            <button
              type="button"
              className="topbar-btn"
              onClick={() => handleSelectModule('hub')}
              title={lang === 'en' ? 'Modules' : 'Módulos'}
            >
              <LayoutGrid size={13} />
              <span>{lang === 'en' ? 'Tomes' : 'Tomos'}</span>
            </button>
          )}

          {isMobile && !isInstalled && (
            <button
              type="button"
              className="topbar-btn topbar-btn--install"
              onClick={handleInstallClick}
              title={t.downloadApp}
            >
              <Download size={13} />
              <span>{t.downloadApp}</span>
            </button>
          )}

          <div className="settings-menu-wrap" ref={settingsRef}>
            <button
              type="button"
              className={`topbar-btn ${settingsMenuOpen ? 'active' : ''}`}
              onClick={() => setSettingsMenuOpen((v) => !v)}
              aria-expanded={settingsMenuOpen}
              aria-haspopup="menu"
              title={t.optionsHeader}
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt="Account"
                  className="topbar-avatar"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Settings size={14} />
              )}
              <span>{t.options}</span>
            </button>

            {settingsMenuOpen && (
              <div
                className="settings-dropdown"
                role="menu"
                aria-label={t.optionsHeader}
              >
                <div className="settings-dropdown-header">
                  {t.optionsHeader}
                </div>

                <button
                  type="button"
                  role="menuitem"
                  className={`settings-item ${activeModule === 'hub' ? 'is-on' : ''}`}
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    handleSelectModule('hub');
                  }}
                >
                  <LayoutGrid size={15} />
                  <span>{lang === 'en' ? 'Select Module (Home)' : 'Seleção de Módulos'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={`settings-item ${activeModule === 'monsters' ? 'is-on' : ''}`}
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    handleSelectModule('monsters');
                  }}
                >
                  <BookOpen size={15} />
                  <span>{lang === 'en' ? 'Monster Bestiary' : 'Bestiário de Monstros'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={`settings-item ${activeModule === 'weapons' ? 'is-on' : ''}`}
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    handleSelectModule('weapons');
                  }}
                >
                  <Swords size={15} />
                  <span>{lang === 'en' ? 'Weapons & Combos' : 'Armas & Combos'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={`settings-item ${activeModule === 'maps' ? 'is-on' : ''}`}
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    handleSelectModule('maps');
                  }}
                >
                  <MapIcon size={15} />
                  <span>{lang === 'en' ? 'Hunting Maps Atlas' : 'Atlas de Mapas'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className={`settings-item ${activeModule === 'items' ? 'is-on' : ''}`}
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    handleSelectModule('items');
                  }}
                >
                  <Package size={15} />
                  <span>{lang === 'en' ? 'Items & Crafting' : 'Itens & Craft'}</span>
                </button>

                <div className="settings-divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="settings-item"
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    setProgressModalOpen(true);
                  }}
                >
                  <Trophy size={15} />
                  <span>{t.progressCrowns}</span>
                  <span className="settings-item-badge">
                    {huntedSet.size}/{monsters.length}
                  </span>
                </button>

                {activeModule === 'monsters' && !isCoverClosed && (
                  <button
                    type="button"
                    role="menuitem"
                    className={`settings-item ${isCompareMode ? 'is-on' : ''}`}
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      triggerFlip('next');
                      if (!isCompareMode && selectedMonster) {
                        handleStartCompareWith(selectedMonster.id);
                      } else {
                        setIsCompareMode(false);
                      }
                    }}
                  >
                    <Swords size={15} />
                    <span>
                      {isCompareMode ? t.exitCompare : t.compareMonsters}
                    </span>
                  </button>
                )}

                {activeModule === 'monsters' && (
                  <button
                    type="button"
                    role="menuitem"
                    className="settings-item"
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      handleRandomMonster();
                    }}
                  >
                    <Shuffle size={15} />
                    <span>{t.randomMonster}</span>
                  </button>
                )}

                {activeModule === 'monsters' && !isMobile && !isCoverClosed && !isCompareMode && (
                  <button
                    type="button"
                    role="menuitem"
                    className={`settings-item ${isSpreadMode ? 'is-on' : ''}`}
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      triggerFlip('next');
                      setIsSpreadMode((v) => !v);
                    }}
                  >
                    <BookOpen size={15} />
                    <span>{isSpreadMode ? t.backToIndex : t.twoPages}</span>
                  </button>
                )}

                {activeModule === 'monsters' && (
                  <button
                    type="button"
                    role="menuitem"
                    className="settings-item"
                    onClick={() => {
                      setSettingsMenuOpen(false);
                      setIsCoverClosed((v) => !v);
                    }}
                  >
                    <Book size={15} />
                    <span>{isCoverClosed ? t.openGrimoire : t.showCover}</span>
                  </button>
                )}

                <div className="settings-divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="settings-item"
                  onClick={handleToggleLanguage}
                >
                  <Languages size={15} />
                  <span>{t.languageLabel}</span>
                  <span className="settings-item-badge badge-on">
                    {lang === 'en' ? 'EN' : 'PT-BR'}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="settings-item"
                  onClick={handleToggleSound}
                >
                  {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  <span>{t.pageSound}</span>
                  <span
                    className={`settings-item-badge ${
                      soundEnabled ? 'badge-on' : ''
                    }`}
                  >
                    {soundEnabled ? t.soundOn : t.soundOff}
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="settings-item"
                  onClick={() => {
                    setSettingsMenuOpen(false);
                    setCloudModalOpen(true);
                  }}
                >
                  {user ? <Cloud size={15} /> : <CloudOff size={15} />}
                  <span>{user ? t.cloudGoogle : t.loginGoogleSync}</span>
                  <span
                    className={`settings-item-badge ${user ? 'badge-on' : ''}`}
                  >
                    {user ? t.online : t.local}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {activeModule === 'hub' ? (
        <GrimoireHub
          lang={lang}
          monsterCount={monsters.length}
          weaponCount={weaponsData.length}
          mapCount={mapsData.length}
          huntedCount={huntedSet.size}
          onSelectModule={handleSelectModule}
        />
      ) : activeModule === 'weapons' ? (
        <main className="tome-wrapper" aria-label="Arsenal de Armas">
          <span className="brass-corner tl" aria-hidden="true" />
          <span className="brass-corner tr" aria-hidden="true" />
          <span className="brass-corner bl" aria-hidden="true" />
          <span className="brass-corner br" aria-hidden="true" />
          <div className="silk-ribbon" aria-hidden="true" />
          <WeaponsModule
            weapons={weaponsData}
            lang={lang}
            isMobile={isMobile}
            onTriggerFlip={triggerFlip}
            flipKey={flipState.key}
            flipDirection={flipState.dir}
            onOpenLightbox={setLightboxMonster}
          />
        </main>
      ) : activeModule === 'maps' ? (
        <main className="tome-wrapper" aria-label="Atlas de Mapas">
          <span className="brass-corner tl" aria-hidden="true" />
          <span className="brass-corner tr" aria-hidden="true" />
          <span className="brass-corner bl" aria-hidden="true" />
          <span className="brass-corner br" aria-hidden="true" />
          <div className="silk-ribbon" aria-hidden="true" />
          <MapsModule
            maps={mapsData}
            monsters={monsters}
            lang={lang}
            isMobile={isMobile}
            onTriggerFlip={triggerFlip}
            flipKey={flipState.key}
            flipDirection={flipState.dir}
            onOpenMonster={handleOpenMonsterFromMap}
            onOpenItem={handleOpenItemFromMonster}
          />
        </main>
      ) : activeModule === 'items' ? (
        <main className="tome-wrapper" aria-label="Compêndio de Itens">
          <span className="brass-corner tl" aria-hidden="true" />
          <span className="brass-corner tr" aria-hidden="true" />
          <span className="brass-corner bl" aria-hidden="true" />
          <span className="brass-corner br" aria-hidden="true" />
          <div className="silk-ribbon" aria-hidden="true" />
          <ItemsModule
            key={`${itemTarget.game}-${itemTarget.itemId || 'root'}`}
            initialGame={itemTarget.game}
            initialItemId={itemTarget.itemId}
            lang={lang}
            isMobile={isMobile}
            onTriggerFlip={triggerFlip}
            flipKey={flipState.key}
            flipDirection={flipState.dir}
            onOpenMonster={handleOpenMonsterFromMap}
          />
        </main>
      ) : isCoverClosed ? (
        <BookCover
          totalMonsters={monsters.length}
          lang={lang}
          onOpen={() => {
            setIsCoverClosed(false);
            triggerFlip('next');
          }}
        />
      ) : (
        <main className="tome-wrapper" aria-label="Grimório do Bestiário">
          <span className="brass-corner tl" aria-hidden="true" />
          <span className="brass-corner tr" aria-hidden="true" />
          <span className="brass-corner bl" aria-hidden="true" />
          <span className="brass-corner br" aria-hidden="true" />
          <div className="silk-ribbon" aria-hidden="true" />

          <div
            className={`tome-pages-stack ${
              !isMobile && (isSpreadMode || isCompareMode) ? 'spread-mode' : ''
            }`}
          >
            {isCompareMode && (
              <MonsterCompareSpread
                monsters={monsters}
                leftId={compareIds.left}
                rightId={compareIds.right}
                onChangeLeft={(id) =>
                  setCompareIds((prev) => ({ ...prev, left: id }))
                }
                onChangeRight={(id) =>
                  setCompareIds((prev) => ({ ...prev, right: id }))
                }
                onSwap={() => {
                  triggerFlip('next');
                  setCompareIds((prev) => ({
                    left: prev.right,
                    right: prev.left,
                  }));
                }}
                onRandomDuel={handleRandomDuel}
                onExitCompare={() => {
                  triggerFlip('prev');
                  setIsCompareMode(false);
                }}
                onOpenDossier={(id) => handleSelectMonster(id)}
                isMobile={isMobile}
                lang={lang}
              />
            )}

            {showIndexPage && (
              <MonsterIndexPage
                monsters={filteredMonsters}
                totalCount={monsters.length}
                selectedId={selectedMonster?.id}
                onSelect={handleSelectMonster}
                filters={filters}
                onFilterChange={handleFilterChange}
                speciesOptions={speciesOptions}
                favoritesSet={favoritesSet}
                huntedSet={huntedSet}
                isMobile={isMobile}
                flipKey={flipState.key}
                flipDirection={flipState.dir}
                lang={lang}
              />
            )}

            {showDossierPage && (
              <MonsterDossierPage
                monster={selectedMonster}
                allMonsters={monsters}
                onSelectMonster={handleSelectMonster}
                onOpenItem={handleOpenItemFromMonster}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                isSpreadMode={isSpreadMode}
                onToggleSpread={() => {
                  triggerFlip('next');
                  setIsSpreadMode((v) => !v);
                }}
                isMobile={isMobile}
                onMobileBack={handleMobileBack}
                flipKey={flipState.key}
                flipDirection={flipState.dir}
                isFavorite={
                  selectedMonster ? favoritesSet.has(selectedMonster.id) : false
                }
                isHunted={
                  selectedMonster ? huntedSet.has(selectedMonster.id) : false
                }
                hasMiniCrown={
                  selectedMonster ? miniCrownsSet.has(selectedMonster.id) : false
                }
                hasGoldCrown={
                  selectedMonster ? goldCrownsSet.has(selectedMonster.id) : false
                }
                personalNote={
                  selectedMonster ? hunterLog.notes?.[selectedMonster.id] || '' : ''
                }
                onToggleFavorite={handleToggleFavorite}
                onToggleHunted={handleToggleHunted}
                onToggleMiniCrown={handleToggleMiniCrown}
                onToggleGoldCrown={handleToggleGoldCrown}
                onChangeNote={handleChangeNote}
                onShareMonster={handleShareMonster}
                shareCopied={shareCopied}
                onStartCompareWith={handleStartCompareWith}
                onOpenLightbox={setLightboxMonster}
                onPrev={handlePrev}
                onNext={handleNext}
                currentIndex={currentIndex}
                totalFiltered={filteredMonsters.length}
                lang={lang}
              />
            )}
          </div>
        </main>
      )}

      {lightboxMonster && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxMonster(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Ilustração ampliada de ${lightboxMonster.name}`}
        >
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxMonster(null)}
              aria-label="Fechar imagem ampliada"
            >
              <X size={18} />
            </button>
            <MonsterImage
              src={lightboxMonster.originalRenderUrl || lightboxMonster.renderUrl}
              fallbackSrc={lightboxMonster.renderUrl || lightboxMonster.iconUrl}
              alt={lightboxMonster.name}
              className="lightbox-img"
              loading="eager"
            />
            <div style={{ textAlign: 'center' }}>
              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-ornate)',
                  fontSize: '1.45rem',
                  color: '#24140a',
                }}
              >
                {lightboxMonster.name}
              </h2>
              {lightboxMonster.titlePt && (
                <p
                  style={{
                    margin: '4px 0 0',
                    fontFamily: 'var(--font-journal)',
                    fontStyle: 'italic',
                    fontSize: '1.08rem',
                    color: '#5c3415',
                  }}
                >
                  “{lightboxMonster.titlePt}”
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <GuildProgressModal
        isOpen={progressModalOpen}
        onClose={() => setProgressModalOpen(false)}
        monsters={monsters}
        hunterLog={hunterLog}
        user={user}
        lang={lang}
        onFilterByGame={(game) => {
          setFilters((prev) => ({ ...prev, game }));
          setActiveModule('monsters');
          setIsCompareMode(false);
          setIsCoverClosed(false);
          if (isMobile) setMobileView('index');
        }}
      />

      <CloudSyncModal
        isOpen={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        user={user}
        syncStatus={syncStatus}
        authError={authError}
        onLogin={handleGoogleLogin}
        onLogout={logoutGoogle}
        onManualSync={handleManualSync}
        lang={lang}
      />

      <InstallAppModal
        isOpen={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        canNativeInstall={canNativeInstall}
        isIos={isIos}
        onTriggerNativeInstall={promptInstall}
        lang={lang}
      />
    </div>
  );
}
