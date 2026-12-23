import { useState } from 'react';
import {
  Search,
  X,
  BookMarked,
  CheckCircle2,
  Star,
  Filter,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import {
  ELEMENTS_META,
  GAME_LIST,
  GAMES_META,
  formatSpecies,
  translateElement,
} from '../utils/mhConstants';
import { UI } from '../utils/i18n';

const ELEMENT_KEYS = ['fire', 'water', 'thunder', 'ice', 'dragon'];

export default function MonsterIndexPage({
  monsters,
  totalCount,
  selectedId,
  onSelect,
  filters,
  onFilterChange,
  speciesOptions,
  favoritesSet,
  huntedSet,
  isMobile,
  flipKey,
  flipDirection,
  lang = 'pt',
}) {
  const [filtersOpenMobile, setFiltersOpenMobile] = useState(false);
  const t = UI[lang] || UI.pt;

  const activeFilterCount =
    (filters.species !== 'all' ? 1 : 0) +
    (filters.game !== 'all' ? 1 : 0) +
    (filters.weakness !== 'all' ? 1 : 0) +
    (filters.onlyFavorites ? 1 : 0) +
    (filters.onlyHunted ? 1 : 0);

  const hasActiveFilters = Boolean(filters.search) || activeFilterCount > 0;

  const resetFilters = () => {
    onFilterChange({
      search: '',
      species: 'all',
      game: 'all',
      weakness: 'all',
      sort: 'name',
      onlyFavorites: false,
      onlyHunted: false,
    });
  };

  const pageAnimClass =
    isMobile && flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  return (
    <section
      key={isMobile ? `mobile-idx-${flipKey}` : 'desktop-idx'}
      className={`parchment-page parchment-page--left ${pageAnimClass}`}
      aria-label={t.fieldIndex}
    >
      {isMobile && flipKey > 0 && (
        <div
          className={`page-turn-overlay ${
            flipDirection === 'prev' ? 'reverse' : ''
          }`}
          aria-hidden="true"
        />
      )}

      <div className="page-content">
        <div className="page-header">
          <h2 className="page-title">
            <BookMarked size={17} />
            {t.fieldIndex}
          </h2>
          <span className="page-counter">
            {monsters.length} / {totalCount}
          </span>
        </div>

        <div className="index-controls">
          <div className="search-toolbar-row">
            <div className="parchment-search-wrap">
              <Search size={14} className="parchment-search-icon" />
              <input
                type="text"
                className="parchment-input"
                placeholder={t.searchPlaceholder}
                value={filters.search}
                onChange={(e) => onFilterChange({ search: e.target.value })}
              />
              {filters.search && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => onFilterChange({ search: '' })}
                  aria-label={t.clear}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              className={`mobile-filter-toggle ${
                filtersOpenMobile || activeFilterCount > 0 ? 'active' : ''
              }`}
              onClick={() => setFiltersOpenMobile((v) => !v)}
              aria-expanded={filtersOpenMobile}
            >
              <SlidersHorizontal size={13} />
              {t.filters}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>

          <div
            className={`collapsible-filters ${
              isMobile && !filtersOpenMobile ? 'is-collapsed' : ''
            }`}
          >
            <div className="filter-grid">
              <select
                className="parchment-select"
                value={filters.species}
                onChange={(e) => onFilterChange({ species: e.target.value })}
                aria-label={t.allSpecies}
              >
                <option value="all">{t.allSpecies}</option>
                {speciesOptions.map((sp) => (
                  <option key={sp} value={sp}>
                    {formatSpecies(sp, lang)}
                  </option>
                ))}
              </select>

              <select
                className="parchment-select"
                value={filters.game}
                onChange={(e) => onFilterChange({ game: e.target.value })}
                aria-label={t.allGames}
              >
                <option value="all">{t.allGames}</option>
                {GAME_LIST.map((g) => (
                  <option key={g} value={g}>
                    {GAMES_META[g]?.short || g}
                  </option>
                ))}
              </select>
            </div>

            <div className="quick-filter-row">
              <span
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--ink-muted)',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                }}
              >
                <Filter size={11} />
                {t.weaknessLabel}
              </span>
              {ELEMENT_KEYS.map((elKey) => {
                const meta = ELEMENTS_META[elKey];
                const isActive = filters.weakness === elKey;
                const elLabel = translateElement(elKey, lang);
                return (
                  <button
                    key={elKey}
                    type="button"
                    className={`ink-chip ${isActive ? 'active' : ''}`}
                    onClick={() =>
                      onFilterChange({ weakness: isActive ? 'all' : elKey })
                    }
                    title={elLabel}
                  >
                    <span>{meta.symbol}</span>
                    <span>{elLabel}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="quick-filter-row"
              style={{ justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`ink-chip ${filters.onlyFavorites ? 'active' : ''}`}
                  onClick={() =>
                    onFilterChange({ onlyFavorites: !filters.onlyFavorites })
                  }
                >
                  <Star size={11} />
                  {t.favorites} ({favoritesSet.size})
                </button>
                <button
                  type="button"
                  className={`ink-chip ${filters.onlyHunted ? 'active' : ''}`}
                  onClick={() =>
                    onFilterChange({ onlyHunted: !filters.onlyHunted })
                  }
                >
                  <CheckCircle2 size={11} />
                  {t.hunted} ({huntedSet.size})
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="ink-chip"
                    onClick={resetFilters}
                    style={{ color: '#7f1d1d' }}
                  >
                    <X size={11} />
                    {t.clear}
                  </button>
                )}
              </div>

              <select
                className="parchment-select"
                style={{ width: 'auto', padding: '3px 7px', fontSize: '0.78rem' }}
                value={filters.sort}
                onChange={(e) => onFilterChange({ sort: e.target.value })}
                aria-label="Sort"
              >
                <option value="name">{t.sortAZ}</option>
                <option value="danger">{t.sortDanger}</option>
                <option value="games">{t.sortGames}</option>
              </select>
            </div>
          </div>
        </div>

        <div
          className="monster-index-list"
          role="listbox"
          aria-label={t.fieldIndex}
        >
          {monsters.length === 0 ? (
            <div className="empty-parchment">{t.emptyIndex}</div>
          ) : (
            monsters.map((m) => {
              const isSelected = !isMobile && m.id === selectedId;
              const topWeaknesses = Object.entries(m.elementWeaknesses || {})
                .filter(([, stars]) => stars >= 2)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);

              return (
                <button
                  key={m.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`monster-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelect(m.id)}
                >
                  <div className="monster-row-icon-box">
                    <MonsterImage
                      src={m.iconUrl}
                      fallbackSrc={m.renderUrl}
                      alt={m.name}
                      className="monster-row-icon"
                    />
                  </div>

                  <div>
                    <div className="monster-row-name">{m.name}</div>
                    <div className="monster-row-meta">
                      <span>{formatSpecies(m.speciesEn, lang)}</span>
                      {m.games?.length > 0 && (
                        <span>
                          • {m.games.length}{' '}
                          {m.games.length === 1 ? t.gameSingular : t.gamePlural}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="monster-row-badges">
                    <div className="weakness-mini-dots">
                      {topWeaknesses.map(([k]) => (
                        <span key={k}>{ELEMENTS_META[k]?.symbol || ''}</span>
                      ))}
                    </div>
                    <div className="status-mark-row">
                      {favoritesSet.has(m.id) && (
                        <Star size={12} fill="currentColor" />
                      )}
                      {huntedSet.has(m.id) && <CheckCircle2 size={12} />}
                      {isMobile && <ChevronRight size={14} color="#6e553b" />}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="page-footer">
          <span>{isMobile ? t.tapMonsterHint : t.researchArchive}</span>
          <span>Fólio I</span>
        </div>
      </div>
    </section>
  );
}
