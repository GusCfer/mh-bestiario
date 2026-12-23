import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Package,
  Search,
  X,
  ArrowLeft,
  ChevronRight,
  Hammer,
  MapPin,
  Footprints,
  Coins,
  Backpack,
  Sparkles,
  Loader2,
  Store,
  Gamepad2,
} from 'lucide-react';
import {
  SUPPORTED_DATA_GAMES,
  loadGameData,
  loadItemSourcesByGame,
  formatItemLabel,
} from '../services/gameDataService';
import { GAMES_META } from '../utils/mhConstants';
import ItemIcon from './ItemIcon';

const PAGE_STEP = 120;

const SEARCH_STOP_WORDS = new Set(['de', 'da', 'do', 'das', 'dos', 'of']);

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function ItemsModule({
  initialGame = 'Monster Hunter Wilds',
  initialItemId = null,
  lang = 'pt',
  isMobile,
  onTriggerFlip,
  flipKey,
  flipDirection,
  onOpenMonster,
}) {
  const isEn = lang === 'en';
  const [selectedGame, setSelectedGame] = useState(
    SUPPORTED_DATA_GAMES.includes(initialGame)
      ? initialGame
      : 'Monster Hunter Wilds'
  );
  const [gameData, setGameData] = useState(null);
  const [itemSourcesIndex, setItemSourcesIndex] = useState(null);
  const [sourceGameTab, setSourceGameTab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'craft' | 'gather' | 'drop'
  const [selectedItemId, setSelectedItemId] = useState(initialItemId);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);
  const [mobileView, setMobileView] = useState(initialItemId ? 'detail' : 'index');
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadItemSourcesByGame().then((idx) => {
      if (active) setItemSourcesIndex(idx);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadGameData(selectedGame).then((data) => {
      if (!active) return;
      setGameData(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedGame]);

  const allItems = useMemo(() => gameData?.items || [], [gameData]);
  const itemByEnLower = useMemo(
    () => new Map(allItems.map((i) => [i.name.toLowerCase(), i])),
    [allItems]
  );

  // Strict NAME-ONLY search (accent-insensitive, multi-token, relevance-ranked)
  const filteredItems = useMemo(() => {
    const normQuery = normalizeText(search);
    const rawTokens = normQuery ? normQuery.split(' ') : [];
    const significantTokens = rawTokens.filter((t) => !SEARCH_STOP_WORDS.has(t));
    const tokens = significantTokens.length > 0 ? significantTokens : rawTokens;

    const scored = [];
    for (const it of allItems) {
      if (sourceFilter === 'craft' && (!it.recipes || it.recipes.length === 0)) {
        continue;
      }
      if (
        sourceFilter === 'gather' &&
        (!it.locations || it.locations.length === 0)
      ) {
        continue;
      }
      if (
        sourceFilter === 'drop' &&
        (!it.dropsFrom || it.dropsFrom.length === 0)
      ) {
        continue;
      }

      if (!normQuery) {
        scored.push({ item: it, score: 0 });
        continue;
      }

      const nameEnNorm = normalizeText(it.name);
      const namePtNorm = normalizeText(it.namePt);
      const nameHaystack = `${namePtNorm} ${nameEnNorm}`;

      // Match ONLY against the item's PT-BR or EN name (never description)
      if (!tokens.every((tok) => nameHaystack.includes(tok))) {
        continue;
      }

      let score = 3;
      if (namePtNorm === normQuery || nameEnNorm === normQuery) {
        score = 0; // Exact name match first
      } else if (
        namePtNorm.startsWith(normQuery) ||
        nameEnNorm.startsWith(normQuery)
      ) {
        score = 1; // Starts with query
      } else if (
        namePtNorm.split(' ').some((w) => w.startsWith(normQuery)) ||
        nameEnNorm.split(' ').some((w) => w.startsWith(normQuery))
      ) {
        score = 2; // A word in the name starts with query
      }
      scored.push({ item: it, score });
    }

    if (normQuery) {
      scored.sort(
        (a, b) =>
          a.score - b.score ||
          a.item.namePt.length - b.item.namePt.length ||
          a.item.name.localeCompare(b.item.name)
      );
    }

    return scored.map((s) => s.item);
  }, [allItems, search, sourceFilter]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [search, sourceFilter, selectedGame]);

  const selectedItem = useMemo(() => {
    if (search.trim() && filteredItems.length === 0) {
      return null;
    }
    if (selectedItemId) {
      const inFiltered = filteredItems.find((i) => i.id === selectedItemId);
      if (inFiltered) return inFiltered;
      if (!search.trim()) {
        const exact = allItems.find((i) => i.id === selectedItemId);
        if (exact) return exact;
      }
    }
    return filteredItems[0] || (search.trim() ? null : allItems[0]) || null;
  }, [allItems, filteredItems, selectedItemId, search]);

  // If current sourceFilter hides search matches, count how many match under 'all'
  const unfilteredSearchCount = useMemo(() => {
    if (sourceFilter === 'all' || !search.trim()) return 0;
    const normQuery = normalizeText(search);
    const rawTokens = normQuery ? normQuery.split(' ') : [];
    const sig = rawTokens.filter((t) => !SEARCH_STOP_WORDS.has(t));
    const tokens = sig.length > 0 ? sig : rawTokens;
    if (!tokens.length) return 0;
    let count = 0;
    for (const it of allItems) {
      const hay = `${normalizeText(it.namePt)} ${normalizeText(it.name)}`;
      if (tokens.every((tok) => hay.includes(tok))) count++;
    }
    return count;
  }, [allItems, search, sourceFilter]);

  const handleSelectGame = (g) => {
    setSelectedGame(g);
    setSourceGameTab(g);
    setLoading(true);
    setSelectedItemId(null);
    setVisibleLimit(PAGE_STEP);
  };

  const handleSelectItem = (id) => {
    setSelectedItemId(id);
    setSourceGameTab(selectedGame);
    onTriggerFlip('next');
    if (isMobile) setMobileView('detail');
  };

  // Cross-game sources for the currently selected item
  const itemCrossGameSources = useMemo(() => {
    if (!selectedItem || !itemSourcesIndex) return null;
    return itemSourcesIndex[selectedItem.id] || null;
  }, [selectedItem, itemSourcesIndex]);

  const availableSourceGames = useMemo(() => {
    const games = SUPPORTED_DATA_GAMES.filter(
      (g) => g === selectedGame || Boolean(itemCrossGameSources?.[g])
    );
    return games.length ? games : [selectedGame];
  }, [selectedGame, itemCrossGameSources]);

  const activeSourceGame = availableSourceGames.includes(sourceGameTab)
    ? sourceGameTab
    : selectedGame;

  const activeSourceEntry =
    itemCrossGameSources?.[activeSourceGame] || null;

  const handleIngredientClick = (enName) => {
    const found = itemByEnLower.get(String(enName || '').toLowerCase());
    if (found) {
      setSearch('');
      setSourceFilter('all');
      setSelectedItemId(found.id);
      onTriggerFlip('next');
    }
  };

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const showIndex = isMobile ? mobileView === 'index' : true;
  const showDetail = isMobile ? mobileView === 'detail' : true;

  const displayedItems = filteredItems.slice(0, visibleLimit);

  return (
    <div className="tome-pages-stack">
      {showIndex && (
        <section
          key={isMobile ? `itm-idx-${flipKey}` : 'itm-idx-desktop'}
          className={`parchment-page parchment-page--left ${isMobile ? animClass : ''}`}
          aria-label={isEn ? 'Item Compendium' : 'Compêndio de Itens'}
        >
          <div className="page-content">
            <div className="page-header">
              <h2 className="page-title">
                <Package size={17} />
                {isEn ? 'Item Compendium' : 'Compêndio de Itens'}
              </h2>
              <span className="page-counter">
                {loading ? '...' : `${filteredItems.length} / ${allItems.length}`}
              </span>
            </div>

            <div className="index-controls">
              <select
                className="parchment-select"
                value={selectedGame}
                onChange={(e) => handleSelectGame(e.target.value)}
                aria-label={isEn ? 'Select game database' : 'Selecionar jogo'}
              >
                {SUPPORTED_DATA_GAMES.map((g) => (
                  <option key={g} value={g}>
                    {GAMES_META[g]?.short || g}
                  </option>
                ))}
              </select>

              <div className="parchment-search-wrap">
                <Search size={14} className="parchment-search-icon" />
                <input
                  type="text"
                  className="parchment-input"
                  placeholder={
                    isEn
                      ? 'Search by item name (e.g. Potion, Honey, Rathalos)...'
                      : 'Buscar pelo nome do item (ex: Poção, Mel, Rathalos)...'
                  }
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSelectedItemId(null);
                    setVisibleLimit(PAGE_STEP);
                  }}
                />
                {search && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => {
                      setSearch('');
                      setSelectedItemId(null);
                    }}
                    aria-label={isEn ? 'Clear search' : 'Limpar busca'}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="quick-filter-row">
                {[
                  { key: 'all', label: isEn ? 'All' : 'Todos' },
                  { key: 'craft', label: isEn ? '🔨 Craftable' : '🔨 Craft' },
                  { key: 'gather', label: isEn ? '🗺️ Gather' : '🗺️ Coleta' },
                  { key: 'drop', label: isEn ? '🐉 Monster Drop' : '🐉 Drops' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`ink-chip ${sourceFilter === opt.key ? 'active' : ''}`}
                    onClick={() => {
                      setSourceFilter(opt.key);
                      setVisibleLimit(PAGE_STEP);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="monster-index-list" role="listbox" ref={listRef}>
              {loading ? (
                <div className="empty-parchment">
                  <Loader2 size={22} className="spin-icon" />
                  <p>
                    {isEn
                      ? `Loading ${GAMES_META[selectedGame]?.short} database...`
                      : `Carregando base de ${GAMES_META[selectedGame]?.short}...`}
                  </p>
                </div>
              ) : displayedItems.length === 0 ? (
                <div className="empty-parchment">
                  <p style={{ margin: '0 0 8px' }}>
                    {isEn
                      ? `No items named "${search.trim()}" found in ${GAMES_META[selectedGame]?.short}.`
                      : `Nenhum item com "${search.trim()}" encontrado em ${GAMES_META[selectedGame]?.short}.`}
                  </p>
                  {unfilteredSearchCount > 0 && (
                    <button
                      type="button"
                      className="page-nav-btn page-nav-btn--primary"
                      onClick={() => setSourceFilter('all')}
                    >
                      {isEn
                        ? `Show ${unfilteredSearchCount} result(s) in All`
                        : `Ver ${unfilteredSearchCount} resultado(s) em Todos`}
                    </button>
                  )}
                </div>
              ) : (
                <div
                  key={`${selectedGame}::${sourceFilter}::${normalizeText(search)}`}
                  style={{ display: 'flex', flexDirection: 'column', gap: 'inherit' }}
                >
                  {displayedItems.map((it) => {
                    const isSelected = !isMobile && it.id === selectedItem?.id;
                    return (
                      <button
                        key={`${selectedGame}::${it.id}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`monster-row item-index-row ${
                          isSelected ? 'selected' : ''
                        }`}
                        onClick={() => handleSelectItem(it.id)}
                      >
                        <div className="item-icon-frame" title={`R${it.rarity || 1}`}>
                          <ItemIcon icon={it.icon} size={28} />
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div className="monster-row-name">
                            {formatItemLabel(it.name, it.namePt, lang)}
                          </div>
                          <div className="monster-row-meta">
                            <span>R{it.rarity || 1}</span>
                            {it.recipes?.length > 0 && (
                              <span>• 🔨 Craft</span>
                            )}
                            {it.locations?.length > 0 && (
                              <span>
                                • 🗺️ {it.locations.length}{' '}
                                {isEn ? 'spots' : 'locais'}
                              </span>
                            )}
                            {it.dropsFrom?.length > 0 && (
                              <span>• 🐉 {it.dropsFrom.length}</span>
                            )}
                          </div>
                        </div>

                        <div className="monster-row-badges">
                          {isMobile && <ChevronRight size={14} color="#6e553b" />}
                        </div>
                      </button>
                    );
                  })}

                  {filteredItems.length > visibleLimit && (
                    <button
                      type="button"
                      className="page-nav-btn"
                      style={{ alignSelf: 'center', margin: '8px 0' }}
                      onClick={() => setVisibleLimit((v) => v + PAGE_STEP)}
                    >
                      {isEn
                        ? `Show more (${filteredItems.length - visibleLimit} remaining)`
                        : `Mostrar mais (${filteredItems.length - visibleLimit} restantes)`}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="page-footer">
              <span>{GAMES_META[selectedGame]?.short || selectedGame}</span>
              <span>Tomo IV</span>
            </div>
          </div>
        </section>
      )}

      {showDetail && (
        <section
          key={`itm-detail-${selectedItem?.id || 'empty'}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={selectedItem?.name || 'Item'}
        >
          {flipKey > 0 && (
            <div
              className={`page-turn-overlay ${
                flipDirection === 'prev' ? 'reverse' : ''
              }`}
              aria-hidden="true"
            />
          )}

          <div className="page-content">
            <div className="page-header">
              {isMobile ? (
                <button
                  type="button"
                  className="page-nav-btn page-nav-btn--primary"
                  onClick={() => {
                    onTriggerFlip('prev');
                    setMobileView('index');
                  }}
                >
                  <ArrowLeft size={13} />
                  {isEn ? 'All Items' : 'Voltar aos Itens'}
                </button>
              ) : (
                <h2 className="page-title">
                  <Sparkles size={17} />
                  {isEn ? 'Item Details & Sources' : 'Ficha do Item & Fontes'}
                </h2>
              )}
              <span
                className="game-year-seal"
                style={{
                  background: GAMES_META[selectedGame]?.color || '#6b4226',
                }}
              >
                {GAMES_META[selectedGame]?.short || selectedGame}
              </span>
            </div>

            {!selectedItem ? (
              <div className="empty-parchment">
                {loading
                  ? isEn
                    ? 'Loading...'
                    : 'Carregando...'
                  : isEn
                    ? 'Select an item from the index.'
                    : 'Selecione um item no índice.'}
              </div>
            ) : (
              <div className="notes-scroll-area">
                <div className="item-detail-hero">
                  <div className="item-detail-seal">
                    <ItemIcon icon={selectedItem.icon} size={44} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h1
                      className="monster-name-heading"
                      style={{ fontSize: 'clamp(1.18rem, 2vw, 1.65rem)' }}
                    >
                      {formatItemLabel(
                        selectedItem.name,
                        selectedItem.namePt,
                        lang
                      )}
                    </h1>
                    <div className="dossier-quick-stats">
                      <span className="stat-seal">
                        ⭐ {isEn ? 'Rarity' : 'Raridade'} {selectedItem.rarity || 1}
                      </span>
                      {selectedItem.carry > 0 && (
                        <span className="stat-seal">
                          <Backpack size={12} />
                          {isEn ? 'Carry:' : 'Bolsa:'} {selectedItem.carry}
                        </span>
                      )}
                      {selectedItem.value > 0 && (
                        <span className="stat-seal">
                          <Coins size={12} />
                          {selectedItem.value}z
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {(selectedItem.descPt || selectedItem.desc) && (
                  <div className="journal-section" style={{ marginTop: 10 }}>
                    <p className="journal-lead">
                      {isEn
                        ? selectedItem.desc || selectedItem.descPt
                        : selectedItem.descPt || selectedItem.desc}
                    </p>
                  </div>
                )}

                <div className="ornamental-divider">❖</div>

                {/* WHERE TO FIND BY GAME (ALL GAMES) */}
                <div className="journal-section">
                  <h3 className="journal-section-title">
                    <MapPin size={14} />
                    {isEn
                      ? `Where to Find by Game (${availableSourceGames.length})`
                      : `Onde Encontrar por Jogo (${availableSourceGames.length})`}
                  </h3>

                  <div className="game-data-pills item-game-pills">
                    {availableSourceGames.map((g) => {
                      const entry = itemCrossGameSources?.[g];
                      const isCurrent = activeSourceGame === g;
                      const gCount = entry?.g?.length || 0;
                      const dCount = entry?.d?.length || 0;
                      return (
                        <button
                          key={g}
                          type="button"
                          className={`ink-chip ${isCurrent ? 'active' : ''}`}
                          onClick={() => setSourceGameTab(g)}
                        >
                          <Gamepad2 size={11} />
                          <span>{GAMES_META[g]?.short || g}</span>
                          {gCount > 0 && (
                            <span className="item-pill-badge" title={isEn ? 'Gathering spots' : 'Locais de coleta'}>
                              🗺️{gCount}
                            </span>
                          )}
                          {dCount > 0 && (
                            <span className="item-pill-badge" title={isEn ? 'Monster drops' : 'Drops de monstros'}>
                              🐉{dCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="item-game-sources-card">
                    {(() => {
                      const isSameAsActiveGame = activeSourceGame === selectedGame;
                      const gatherRows = isSameAsActiveGame
                        ? selectedItem.locations || []
                        : (activeSourceEntry?.g || []).map((l) => ({
                            map: l.m,
                            rank: l.r,
                            area: l.a,
                            chance: l.c,
                          }));
                      const dropSummary = activeSourceEntry?.d || [];
                      const breakTips = activeSourceEntry?.b || [];
                      const shopPrice = activeSourceEntry?.s || 0;
                      const isCraftableInGame = isSameAsActiveGame
                        ? (selectedItem.recipes || []).length > 0
                        : Boolean(activeSourceEntry?.c);

                      const hasAnySource =
                        gatherRows.length > 0 ||
                        dropSummary.length > 0 ||
                        breakTips.length > 0 ||
                        shopPrice > 0 ||
                        isCraftableInGame;

                      return (
                        <>
                          {breakTips.length > 0 && (
                            <div className="item-break-tip-box">
                              <div className="item-break-tip-title">
                                💥{' '}
                                {isEn
                                  ? 'Part to Break / Cut for Highest Chance:'
                                  : 'Parte para Quebrar / Cortar (Maior Chance):'}
                              </div>
                              <div className="item-break-tip-list">
                                {breakTips.map((bt, idx) => (
                                  <div key={`${bt.id}-${idx}`} className="item-break-tip-row">
                                    <span className="item-break-tip-action">
                                      🎯 <strong>{isEn ? bt.mEn : bt.mPt}</strong>{' '}
                                      {isEn ? 'on' : 'em'}{' '}
                                      <button
                                        type="button"
                                        className="table-link-btn"
                                        onClick={() => onOpenMonster(bt.id)}
                                      >
                                        {bt.n}
                                      </button>{' '}
                                      <span className="hz-tag">{bt.r}</span>
                                    </span>
                                    <strong className="item-break-tip-pct">{bt.c}%</strong>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {shopPrice > 0 && (
                            <div className="item-shop-banner">
                              <span>
                                <Store size={13} />{' '}
                                <strong>
                                  {isEn
                                    ? 'Provisions Stockpile / Village Shop'
                                    : 'Loja / Armazém de Provisões'}
                                </strong>
                              </span>
                              <span className="item-shop-price">{shopPrice}z</span>
                            </div>
                          )}

                          {gatherRows.length > 0 && (
                            <div style={{ marginBottom: dropSummary.length > 0 ? 10 : 0 }}>
                              <div className="item-sub-label">
                                🌿{' '}
                                {isEn
                                  ? `Map Gathering Locations in ${GAMES_META[activeSourceGame]?.short}`
                                  : `Locais de Coleta nos Mapas (${GAMES_META[activeSourceGame]?.short})`}
                              </div>
                              <div className="hitzone-table-wrap">
                                <table className="hitzone-table">
                                  <thead>
                                    <tr>
                                      <th>{isEn ? 'Map' : 'Mapa'}</th>
                                      <th>Rank</th>
                                      <th>{isEn ? 'Area / Spot' : 'Área / Ponto'}</th>
                                      <th>%</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {gatherRows.map((loc, idx) => (
                                      <tr key={idx}>
                                        <td className="hitzone-part-name">{loc.map}</td>
                                        <td>
                                          <span className="hz-tag">{loc.rank}</span>
                                        </td>
                                        <td>{loc.area}</td>
                                        <td className="hz-high">
                                          {loc.chance > 0 ? `${loc.chance}%` : '—'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {dropSummary.length > 0 && (
                            <div>
                              <div className="item-sub-label">
                                🐉{' '}
                                {isEn
                                  ? `Monster Drops & Hunting Maps (${GAMES_META[activeSourceGame]?.short})`
                                  : `Monstros, Parte & Mapas onde Dropa (${GAMES_META[activeSourceGame]?.short})`}
                              </div>
                              <div className="hitzone-table-wrap">
                                <table className="hitzone-table">
                                  <thead>
                                    <tr>
                                      <th>{isEn ? 'Monster' : 'Monstro'}</th>
                                      <th>{isEn ? 'Part / Method' : 'Parte / Método'}</th>
                                      <th>{isEn ? 'Maps' : 'Mapas'}</th>
                                      <th>%</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {dropSummary.map((dr, idx) => (
                                      <tr key={`${dr.id}-${idx}`}>
                                        <td>
                                          <button
                                            type="button"
                                            className="table-link-btn"
                                            onClick={() => onOpenMonster(dr.id)}
                                          >
                                            {dr.n}
                                          </button>{' '}
                                          <span className="hz-tag">{dr.r}</span>
                                        </td>
                                        <td className="item-drop-method-cell">
                                          {isEn
                                            ? dr.mEn || 'Reward'
                                            : dr.mPt || dr.mEn || 'Recompensa'}
                                        </td>
                                        <td className="item-source-maps-cell">
                                          {dr.maps?.length
                                            ? dr.maps.join(' · ')
                                            : '—'}
                                        </td>
                                        <td className="hz-high">{dr.c}%</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {!hasAnySource && (
                            <p
                              className="journal-paragraph"
                              style={{ fontStyle: 'italic', color: 'var(--ink-muted)', margin: 0 }}
                            >
                              {isEn
                                ? `Obtained via special quests, rewards, or village facilities in ${GAMES_META[activeSourceGame]?.short}.`
                                : `Obtido via missões especiais, recompensas ou instalações da vila em ${GAMES_META[activeSourceGame]?.short}.`}
                            </p>
                          )}

                          {isCraftableInGame && !gatherRows.length && !dropSummary.length && !shopPrice && (
                            <p
                              className="journal-paragraph"
                              style={{ margin: 0, fontWeight: 600 }}
                            >
                              🔨{' '}
                              {isEn
                                ? 'Obtained by Crafting (see recipes below).'
                                : 'Obtido por Craft / Combinação (veja as receitas abaixo).'}
                            </p>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* CRAFTING RECIPES */}
                <div className="journal-section">
                  <h3 className="journal-section-title">
                    <Hammer size={14} />
                    {isEn ? 'Crafting Recipes' : 'Como Craftar (Receitas)'}
                  </h3>
                  {selectedItem.recipes?.length > 0 ? (
                    <div className="recipes-list">
                      {selectedItem.recipes.map((rec, idx) => (
                        <div key={idx} className="recipe-row">
                          {rec.map((ing, i) => {
                            const ingObj = itemByEnLower.get(
                              String(ing.en || '').toLowerCase()
                            );
                            return (
                              <span
                                key={`${ing.en}-${i}`}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 6,
                                }}
                              >
                                {i > 0 && (
                                  <strong className="recipe-plus">+</strong>
                                )}
                                <button
                                  type="button"
                                  className="recipe-ing-btn"
                                  onClick={() => handleIngredientClick(ing.en)}
                                >
                                  <ItemIcon icon={ingObj?.icon} size={20} />
                                  <span>
                                    {formatItemLabel(ing.en, ing.pt, lang)}
                                  </span>
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p
                      className="journal-paragraph"
                      style={{ fontStyle: 'italic', color: 'var(--ink-muted)' }}
                    >
                      {isEn
                        ? 'Not craftable (obtained via monster drops, gathering, or shop).'
                        : 'Não é craftável por combinação (obtido via drop de monstro, coleta ou loja).'}
                    </p>
                  )}
                </div>

                {/* DETAILED MONSTER DROPS (ACTIVE GAME) */}
                {selectedItem.dropsFrom?.length > 0 && (
                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      <Footprints size={14} />
                      {isEn
                        ? `Detailed Drop Rates in ${GAMES_META[selectedGame]?.short} (${selectedItem.dropsFrom.length})`
                        : `Taxas Detalhadas de Drop em ${GAMES_META[selectedGame]?.short} (${selectedItem.dropsFrom.length})`}
                    </h3>
                    <div className="hitzone-table-wrap">
                      <table className="hitzone-table">
                        <thead>
                          <tr>
                            <th>{isEn ? 'Monster' : 'Monstro'}</th>
                            <th>Rank</th>
                            <th>{isEn ? 'Method' : 'Método'}</th>
                            <th>%</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedItem.dropsFrom.map((dr, idx) => (
                            <tr key={idx}>
                              <td>
                                <button
                                  type="button"
                                  className="table-link-btn"
                                  onClick={() => onOpenMonster(dr.monsterId)}
                                >
                                  {dr.monsterName}
                                </button>
                              </td>
                              <td>
                                <span className="hz-tag">{dr.rank}</span>
                              </td>
                              <td>
                                {isEn ? dr.method : dr.methodPt || dr.method}
                              </td>
                              <td className="hz-high">{dr.chance}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="page-footer">
              <span>{GAMES_META[selectedGame]?.short}</span>
              <span>
                {isEn
                  ? 'Click any ingredient or monster to navigate'
                  : 'Clique em ingredientes ou monstros para navegar'}
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
