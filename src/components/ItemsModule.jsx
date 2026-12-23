import { useState, useEffect, useMemo } from 'react';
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
} from 'lucide-react';
import {
  SUPPORTED_DATA_GAMES,
  loadGameData,
  formatItemLabel,
} from '../services/gameDataService';
import { GAMES_META } from '../utils/mhConstants';
import ItemIcon from './ItemIcon';

const PAGE_STEP = 120;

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
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'craft' | 'gather' | 'drop'
  const [selectedItemId, setSelectedItemId] = useState(initialItemId);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);
  const [mobileView, setMobileView] = useState(initialItemId ? 'detail' : 'index');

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

  // Accent-insensitive, multi-token, relevance-ranked search
  const filteredItems = useMemo(() => {
    const normQuery = normalizeText(search);
    const tokens = normQuery ? normQuery.split(' ') : [];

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
      const descNorm = normalizeText(`${it.desc || ''} ${it.descPt || ''}`);
      const fullHaystack = `${namePtNorm} ${nameEnNorm} ${descNorm}`;

      if (!tokens.every((tok) => fullHaystack.includes(tok))) {
        continue;
      }

      let score = 4;
      if (namePtNorm === normQuery || nameEnNorm === normQuery) {
        score = 0; // Exact name match first
      } else if (
        namePtNorm.startsWith(normQuery) ||
        nameEnNorm.startsWith(normQuery)
      ) {
        score = 1; // Starts with query
      } else if (
        tokens.every((tok) => namePtNorm.includes(tok)) ||
        tokens.every((tok) => nameEnNorm.includes(tok))
      ) {
        score = 2; // All tokens in item name
      } else if (
        namePtNorm.includes(normQuery) ||
        nameEnNorm.includes(normQuery)
      ) {
        score = 3;
      }
      scored.push({ item: it, score });
    }

    if (normQuery) {
      scored.sort(
        (a, b) =>
          a.score - b.score ||
          a.item.name.length - b.item.name.length ||
          a.item.name.localeCompare(b.item.name)
      );
    }

    return scored.map((s) => s.item);
  }, [allItems, search, sourceFilter]);

  const selectedItem = useMemo(() => {
    if (selectedItemId) {
      const inFiltered = filteredItems.find((i) => i.id === selectedItemId);
      if (inFiltered) return inFiltered;
      if (!search.trim()) {
        const exact = allItems.find((i) => i.id === selectedItemId);
        if (exact) return exact;
      }
    }
    return filteredItems[0] || allItems[0] || null;
  }, [allItems, filteredItems, selectedItemId, search]);

  const handleSelectGame = (g) => {
    setSelectedGame(g);
    setLoading(true);
    setSelectedItemId(null);
    setVisibleLimit(PAGE_STEP);
  };

  const handleSelectItem = (id) => {
    setSelectedItemId(id);
    onTriggerFlip('next');
    if (isMobile) setMobileView('detail');
  };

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
                      ? 'Search item (e.g. Potion, Rathalos Ruby)...'
                      : 'Buscar item (ex: Poção, Mega, Rathalos)...'
                  }
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleLimit(PAGE_STEP);
                  }}
                />
                {search && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearch('')}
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

            <div className="monster-index-list" role="listbox">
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
                  {isEn
                    ? 'No items found for these filters.'
                    : 'Nenhum item encontrado para os filtros selecionados.'}
                </div>
              ) : (
                <>
                  {displayedItems.map((it) => {
                    const isSelected = !isMobile && it.id === selectedItem?.id;
                    return (
                      <button
                        key={it.id}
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
                </>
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

                {/* GATHERING LOCATIONS */}
                {selectedItem.locations?.length > 0 && (
                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      <MapPin size={14} />
                      {isEn
                        ? `Gathering Locations (${selectedItem.locations.length})`
                        : `Locais de Coleta nos Mapas (${selectedItem.locations.length})`}
                    </h3>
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
                          {selectedItem.locations.map((loc, idx) => (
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

                {/* MONSTER DROPS */}
                {selectedItem.dropsFrom?.length > 0 && (
                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      <Footprints size={14} />
                      {isEn
                        ? `Dropped by Monsters (${selectedItem.dropsFrom.length})`
                        : `Drop de Monstros (${selectedItem.dropsFrom.length})`}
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
