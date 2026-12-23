import { useState, useMemo } from 'react';
import {
  Swords,
  Search,
  X,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Gamepad2,
  ScrollText,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import { GAMES_META, GAME_LIST } from '../utils/mhConstants';

const DAMAGE_LABELS = {
  cut: { pt: 'Corte (Sever)', en: 'Sever (Cut)', icon: '⚔️' },
  blunt: { pt: 'Impacto (Blunt)', en: 'Blunt (KO)', icon: '🔨' },
  shot: { pt: 'Projétil (Shot)', en: 'Shot (Ranged)', icon: '🏹' },
};

function StatMeter({ label, value }) {
  return (
    <div className="weapon-stat-row">
      <span className="weapon-stat-label">{label}</span>
      <div className="weapon-stat-bars" aria-label={`${label}: ${value}/5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`weapon-stat-pip ${n <= value ? 'filled' : ''}`}
          />
        ))}
        <span className="weapon-stat-num">{value}/5</span>
      </div>
    </div>
  );
}

export default function WeaponsModule({
  weapons,
  lang = 'pt',
  isMobile,
  onTriggerFlip,
  flipKey,
  flipDirection,
  onOpenLightbox,
}) {
  const isEn = lang === 'en';
  const [search, setSearch] = useState('');
  const [damageFilter, setDamageFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(weapons[0]?.id || 'great-sword');
  const [selectedGame, setSelectedGame] = useState('Monster Hunter Wilds');
  const [activeTab, setActiveTab] = useState('combos'); // 'combos' | 'overview'
  const [mobileView, setMobileView] = useState('index'); // 'index' | 'detail'

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return weapons.filter((w) => {
      if (damageFilter !== 'all' && w.damageType !== damageFilter) return false;
      if (!q) return true;
      return `${w.namePt} ${w.nameEn} ${w.rolePt} ${w.roleEn}`
        .toLowerCase()
        .includes(q);
    });
  }, [weapons, search, damageFilter]);

  const currentIdx = Math.max(
    0,
    filtered.findIndex((w) => w.id === selectedId)
  );
  const weapon =
    filtered[currentIdx] ||
    weapons.find((w) => w.id === selectedId) ||
    filtered[0] ||
    null;

  const availableGames = useMemo(() => {
    if (!weapon?.combosByGame) return [];
    return GAME_LIST.filter((g) => Boolean(weapon.combosByGame[g]));
  }, [weapon]);

  const activeGame = availableGames.includes(selectedGame)
    ? selectedGame
    : availableGames[0] || 'Monster Hunter Wilds';

  const currentCombos = weapon?.combosByGame?.[activeGame] || [];

  const handleSelectWeapon = (id) => {
    setSelectedId(id);
    onTriggerFlip('next');
    if (isMobile) setMobileView('detail');
  };

  const handlePrev = () => {
    if (filtered.length <= 1) return;
    const prevIdx = (currentIdx - 1 + filtered.length) % filtered.length;
    setSelectedId(filtered[prevIdx].id);
    onTriggerFlip('prev');
  };

  const handleNext = () => {
    if (filtered.length <= 1) return;
    const nextIdx = (currentIdx + 1) % filtered.length;
    setSelectedId(filtered[nextIdx].id);
    onTriggerFlip('next');
  };

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const showIndex = isMobile ? mobileView === 'index' : true;
  const showDetail = isMobile ? mobileView === 'detail' : true;

  const formatWeaponName = (w) =>
    isEn ? w.nameEn : `${w.namePt} (${w.nameEn})`;

  return (
    <div className="tome-pages-stack">
      {showIndex && (
        <section
          key={isMobile ? `wep-idx-${flipKey}` : 'wep-idx-desktop'}
          className={`parchment-page parchment-page--left ${isMobile ? animClass : ''}`}
          aria-label={isEn ? 'Weapons Arsenal Index' : 'Índice do Arsenal de Armas'}
        >
          <div className="page-content">
            <div className="page-header">
              <h2 className="page-title">
                <Swords size={17} />
                {isEn ? 'Guild Armory' : 'Arsenal da Guilda'}
              </h2>
              <span className="page-counter">
                {filtered.length} / {weapons.length}
              </span>
            </div>

            <div className="index-controls">
              <div className="parchment-search-wrap">
                <Search size={14} className="parchment-search-icon" />
                <input
                  type="text"
                  className="parchment-input"
                  placeholder={
                    isEn ? 'Search weapon class...' : 'Buscar arma ou estilo...'
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSearch('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="quick-filter-row">
                {[
                  { key: 'all', label: isEn ? 'All (14)' : 'Todas (14)' },
                  { key: 'cut', label: isEn ? '⚔️ Cut' : '⚔️ Corte' },
                  { key: 'blunt', label: isEn ? '🔨 Blunt' : '🔨 Impacto' },
                  { key: 'shot', label: isEn ? '🏹 Shot' : '🏹 Projétil' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`ink-chip ${damageFilter === opt.key ? 'active' : ''}`}
                    onClick={() => setDamageFilter(opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="monster-index-list" role="listbox">
              {filtered.map((w) => {
                const isSelected = !isMobile && w.id === weapon?.id;
                const dmg = DAMAGE_LABELS[w.damageType] || DAMAGE_LABELS.cut;
                return (
                  <button
                    key={w.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`monster-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectWeapon(w.id)}
                  >
                    <div className="monster-row-icon-box weapon-icon-darkbox">
                      <MonsterImage
                        src={w.iconUrl}
                        fallbackSrc={w.renderUrl}
                        alt={w.nameEn}
                        className="monster-row-icon"
                      />
                    </div>

                    <div>
                      <div className="monster-row-name">
                        {formatWeaponName(w)}
                      </div>
                      <div className="monster-row-meta">
                        <span>
                          {dmg.icon} {isEn ? dmg.en : dmg.pt}
                        </span>
                        <span>
                          • {Object.keys(w.combosByGame || {}).length}{' '}
                          {isEn ? 'games' : 'jogos'}
                        </span>
                      </div>
                    </div>

                    <div className="monster-row-badges">
                      {isMobile && <ChevronRight size={14} color="#6e553b" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="page-footer">
              <span>
                {isEn
                  ? '14 Official Guild Weapon Classes'
                  : '14 Classes Oficiais da Guilda'}
              </span>
              <span>Tomo II</span>
            </div>
          </div>
        </section>
      )}

      {showDetail && weapon && (
        <section
          key={`wep-detail-${weapon.id}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={weapon.nameEn}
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
                  {isEn ? 'All Weapons' : 'Voltar às Armas'}
                </button>
              ) : (
                <h2 className="page-title">
                  <BookOpen size={17} />
                  {isEn ? 'Weapon Manual & Combos' : 'Manual da Arma & Combos'}
                </h2>
              )}
              <span className="page-counter">
                #{String(currentIdx + 1).padStart(2, '0')} / {filtered.length}
              </span>
            </div>

            <div className="dossier-hero">
              <div
                className="portrait-frame"
                onClick={() =>
                  onOpenLightbox({
                    name: formatWeaponName(weapon),
                    titlePt: isEn ? weapon.roleEn : weapon.rolePt,
                    renderUrl: weapon.renderUrl,
                    originalRenderUrl: weapon.originalRenderUrl,
                    iconUrl: weapon.iconUrl,
                  })
                }
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onOpenLightbox({
                      name: formatWeaponName(weapon),
                      titlePt: isEn ? weapon.roleEn : weapon.rolePt,
                      renderUrl: weapon.renderUrl,
                      originalRenderUrl: weapon.originalRenderUrl,
                      iconUrl: weapon.iconUrl,
                    });
                  }
                }}
              >
                {weapon.iconUrl && (
                  <div className="portrait-corner-icon weapon-icon-darkbox">
                    <MonsterImage
                      src={weapon.iconUrl}
                      alt={weapon.nameEn}
                      className="monster-render-img"
                      loading="eager"
                    />
                  </div>
                )}
                <MonsterImage
                  src={weapon.renderUrl}
                  fallbackSrc={weapon.iconUrl}
                  alt={weapon.nameEn}
                  className="monster-render-img"
                  loading="eager"
                />
                <span className="portrait-zoom-hint">
                  <Maximize2 size={10} />
                  {isEn ? 'Zoom' : 'Zoom'}
                </span>
              </div>

              <div className="monster-title-block">
                <span className="species-tag">
                  {DAMAGE_LABELS[weapon.damageType]?.icon}{' '}
                  {isEn
                    ? DAMAGE_LABELS[weapon.damageType]?.en
                    : DAMAGE_LABELS[weapon.damageType]?.pt}
                </span>
                <h1 className="monster-name-heading">
                  {isEn ? weapon.nameEn : weapon.namePt}
                </h1>
                <p className="monster-epithet">
                  {isEn ? weapon.roleEn : `${weapon.nameEn} • ${weapon.rolePt}`}
                </p>

                <div className="weapon-stats-grid">
                  <StatMeter
                    label={isEn ? 'Difficulty' : 'Dificuldade'}
                    value={weapon.difficulty}
                  />
                  <StatMeter
                    label={isEn ? 'Mobility' : 'Mobilidade'}
                    value={weapon.mobility}
                  />
                  <StatMeter
                    label={isEn ? 'Defense' : 'Defesa'}
                    value={weapon.defense}
                  />
                  <StatMeter
                    label={isEn ? 'Reach' : 'Alcance'}
                    value={weapon.reach}
                  />
                </div>
              </div>
            </div>

            <div className="notes-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'combos'}
                className={`notes-tab-btn ${activeTab === 'combos' ? 'active' : ''}`}
                onClick={() => setActiveTab('combos')}
              >
                <Gamepad2 size={12} />
                {isEn ? 'Combos by Game' : 'Combos por Jogo'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'overview'}
                className={`notes-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <ScrollText size={12} />
                {isEn ? 'Mechanics & Tips' : 'Mecânicas & Dicas'}
              </button>
            </div>

            <div className="notes-scroll-area">
              {activeTab === 'combos' ? (
                <div>
                  <div className="combo-game-pills">
                    {availableGames.map((g) => {
                      const meta = GAMES_META[g];
                      const active = g === activeGame;
                      return (
                        <button
                          key={g}
                          type="button"
                          className={`ink-chip ${active ? 'active' : ''}`}
                          onClick={() => setSelectedGame(g)}
                        >
                          {meta?.short || g}
                        </button>
                      );
                    })}
                  </div>

                  <p className="combo-legend">
                    {isEn
                      ? 'Controls: △/Y (Light) • ○/B (Special) • R2/RT (Guard/Morph) • L2/LT (Focus/Aim)'
                      : 'Botões: △/Y (Ataque) • ○/B (Especial) • R2/RT (Guarda/Troca) • L2/LT (Foco/Mira)'}
                  </p>

                  <div className="combos-list">
                    {currentCombos.map((c, idx) => (
                      <div key={idx} className="combo-card">
                        <div className="combo-card-title">
                          <Sparkles size={13} color="#8b1e24" />
                          <strong>{isEn ? c.nameEn : c.namePt}</strong>
                        </div>
                        <div className="combo-inputs-bar">{c.inputs}</div>
                        <p className="combo-card-desc">
                          {isEn ? c.descEn : c.descPt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      <ScrollText size={14} />
                      {isEn ? 'Weapon Overview' : 'Resumo da Arma'}
                    </h3>
                    <p className="journal-lead">
                      {isEn ? weapon.summaryEn : weapon.summaryPt}
                    </p>
                  </div>

                  <div className="ornamental-divider">⚔</div>

                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      {isEn ? 'Core Mechanics' : 'Mecânicas Essenciais'}
                    </h3>
                    <p className="journal-paragraph">
                      {isEn ? weapon.mechanicsEn : weapon.mechanicsPt}
                    </p>
                  </div>

                  <div className="journal-section">
                    <h3 className="journal-section-title">
                      {isEn ? 'Guild Combat Tip' : 'Dica de Combate da Guilda'}
                    </h3>
                    <div className="hunter-tip-box">
                      {isEn ? weapon.tipsEn : weapon.tipsPt}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="page-footer">
              <button
                type="button"
                className="page-nav-btn"
                onClick={handlePrev}
                disabled={filtered.length <= 1}
              >
                <ChevronLeft size={13} />
                {isEn ? 'Prev' : 'Anterior'}
              </button>
              <span>{GAMES_META[activeGame]?.short || activeGame}</span>
              <button
                type="button"
                className="page-nav-btn"
                onClick={handleNext}
                disabled={filtered.length <= 1}
              >
                {isEn ? 'Next' : 'Próxima'}
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
