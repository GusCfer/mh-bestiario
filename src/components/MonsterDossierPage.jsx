import { useRef, useMemo } from 'react';
import {
  ScrollText,
  Flame,
  Gamepad2,
  MapPin,
  Star,
  CheckCircle2,
  Maximize2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Ruler,
  ArrowLeft,
  Share2,
  Feather,
  Crown,
  Backpack,
  Crosshair,
  Swords,
  Check,
  GitBranch,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import {
  ELEMENTS_META,
  STATUS_META,
  GAMES_META,
  translateAilment,
  translateElement,
  translateSpecies,
} from '../utils/mhConstants';
import { buildHunterPrep } from '../utils/hunterPrep';
import { getRelatedMonsters } from '../utils/monsterRelations';

const ELEMENT_ORDER = ['fire', 'water', 'thunder', 'ice', 'dragon'];
const STATUS_ORDER = ['poison', 'sleep', 'paralysis', 'blast', 'stun'];

function renderStars(count) {
  if (!count || count <= 0) return '✕';
  return '★'.repeat(Math.min(3, count)) + '☆'.repeat(Math.max(0, 3 - count));
}

function getStatusRating(statusMap, key) {
  if (!statusMap) return null;
  if (key === 'blast') return statusMap.blast || statusMap.blastblight || null;
  return statusMap[key] || null;
}

function HitzonesTable({ monster }) {
  const hz = monster.hitzones;
  if (!hz?.parts?.length) return null;

  return (
    <div className="journal-section">
      <h3 className="journal-section-title" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Crosshair size={14} />
          Pontos Fracos & Partes Quebráveis
        </span>
        <span className="hitzone-source-badge">
          {hz.exact ? 'Dados MH Wilds' : 'Perfil Anatômico'}
        </span>
      </h3>

      <div className="hitzone-table-wrap">
        <table className="hitzone-table">
          <thead>
            <tr>
              <th>Parte</th>
              <th title="Corte">⚔ Corte</th>
              <th title="Impacto">🔨 Imp.</th>
              <th title="Projétil">🏹 Proj.</th>
              <th>Efeito</th>
            </tr>
          </thead>
          <tbody>
            {hz.parts.map((p) => (
              <tr key={p.part}>
                <td className="hitzone-part-name">{p.part}</td>
                <td className={p.slash >= 3 ? 'hz-high' : ''}>
                  {renderStars(p.slash)}
                </td>
                <td className={p.blunt >= 3 ? 'hz-high' : ''}>
                  {renderStars(p.blunt)}
                </td>
                <td className={p.pierce >= 3 ? 'hz-high' : ''}>
                  {renderStars(p.pierce)}
                </td>
                <td>
                  <div className="hz-badges">
                    {p.severable && (
                      <span className="hz-tag hz-tag--sever">Cortável</span>
                    )}
                    {p.breakable && !p.severable && (
                      <span className="hz-tag">Quebrável</span>
                    )}
                    {!p.breakable && !p.severable && (
                      <span className="hz-tag hz-tag--muted">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HunterPrepSection({ monster }) {
  const prep = useMemo(() => buildHunterPrep(monster), [monster]);

  return (
    <div className="journal-section">
      <h3 className="journal-section-title">
        <Backpack size={14} />
        Kit Rápido de Preparação para a Caçada
      </h3>

      <div className="prep-loadout-box">
        {(prep.bestElements.length > 0 || prep.bestStatuses.length > 0) && (
          <div className="prep-weapons-row">
            {prep.bestElements.length > 0 && (
              <div className="prep-weapon-chip">
                <span className="prep-label">Melhor Elemento:</span>
                <strong>
                  {prep.bestElements
                    .map((e) => `${e.symbol} ${e.label}`)
                    .join(' / ')}
                </strong>
              </div>
            )}
            {prep.bestStatuses.length > 0 && (
              <div className="prep-weapon-chip">
                <span className="prep-label">Status Recomendado:</span>
                <strong>
                  {prep.bestStatuses
                    .map((s) => `${s.symbol} ${s.label}`)
                    .join(' / ')}
                </strong>
              </div>
            )}
          </div>
        )}

        <div className="prep-items-grid">
          {prep.items.map((item) => (
            <div key={item.name} className="prep-item-card">
              <span className="prep-item-icon">{item.icon}</span>
              <div>
                <div className="prep-item-name">{item.name}</div>
                <div className="prep-item-reason">{item.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeaknessSection({ monster }) {
  const resistancesSet = new Set(
    (monster.resistances || []).map((r) => r.toLowerCase())
  );
  const hasAnyStatus = STATUS_ORDER.some(
    (k) => getStatusRating(monster.statusWeaknesses, k) !== null
  );

  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <Flame size={14} />
          Fraquezas Elementais (★★★ = Muito Eficaz • ✕ = Resistente)
        </h3>
        <div className="weakness-grid">
          {ELEMENT_ORDER.map((elKey) => {
            const meta = ELEMENTS_META[elKey];
            const stars = monster.elementWeaknesses?.[elKey] || 0;
            const isImmune = resistancesSet.has(elKey) && stars === 0;
            return (
              <div
                key={elKey}
                className={`weakness-card ${stars >= 3 ? 'strong' : ''}`}
                style={
                  stars >= 2
                    ? { background: meta.bg, borderColor: meta.border }
                    : undefined
                }
              >
                <span className="weakness-symbol">{meta.symbol}</span>
                <span className="weakness-name" style={{ color: meta.color }}>
                  {meta.label}
                </span>
                <span
                  className={`weakness-stars ${stars === 0 ? 'immune' : ''}`}
                  style={stars > 0 ? { color: meta.color } : undefined}
                >
                  {isImmune ? '✕ Imune' : renderStars(stars)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {hasAnyStatus && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <Sparkles size={14} />
            Eficácia de Estados Alterados
          </h3>
          <div className="status-grid">
            {STATUS_ORDER.map((stKey) => {
              const rating = getStatusRating(monster.statusWeaknesses, stKey);
              if (rating === null) return null;
              const meta = STATUS_META[stKey];
              return (
                <div key={stKey} className="status-pill-card">
                  <span>
                    {meta.symbol} {meta.label}
                  </span>
                  <span style={{ color: meta.color, letterSpacing: 1 }}>
                    {renderStars(rating)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <HitzonesTable monster={monster} />
      <HunterPrepSection monster={monster} />

      <div className="journal-section">
        <h3 className="journal-section-title">
          <ShieldAlert size={14} />
          Elementos e Aflições do Monstro
        </h3>
        <div className="tag-cloud">
          {(monster.elementsEn || []).length === 0 &&
          (monster.ailmentsEn || []).length === 0 ? (
            <span className="parchment-tag">Ataques predominantemente físicos</span>
          ) : (
            <>
              {(monster.elementsEn || []).map((el) => {
                const k = el.toLowerCase();
                const meta = ELEMENTS_META[k];
                return (
                  <span
                    key={`el-${el}`}
                    className="parchment-tag"
                    style={
                      meta
                        ? {
                            background: meta.bg,
                            borderColor: meta.border,
                            color: meta.color,
                          }
                        : undefined
                    }
                  >
                    {meta?.symbol || '✦'} Elemento {translateElement(el)}
                  </span>
                );
              })}
              {(monster.ailmentsEn || []).map((ail) => (
                <span key={`ail-${ail}`} className="parchment-tag">
                  ⚠️ {translateAilment(ail)}
                </span>
              ))}
            </>
          )}
        </div>
      </div>

      {(monster.resistances || []).length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">Resistências Conhecidas</h3>
          <div className="tag-cloud">
            {monster.resistances.map((r) => (
              <span key={r} className="parchment-tag">
                🛡️ {translateElement(r)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EcologySection({ monster, relatedMonsters, onSelectMonster }) {
  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <ScrollText size={14} />
          Sumário das Anotações do Caçador
        </h3>
        <p className="journal-lead">{monster.summaryPt}</p>
      </div>

      <div className="ornamental-divider">❖</div>

      <div className="journal-section">
        <h3 className="journal-section-title">História & Ecologia</h3>
        <p className="journal-paragraph">{monster.lorePt}</p>
      </div>

      {monster.tipsPt && (
        <div className="journal-section">
          <h3 className="journal-section-title">Nota Tática da Guilda</h3>
          <div className="hunter-tip-box">{monster.tipsPt}</div>
        </div>
      )}

      {(monster.habitatsPt || []).length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <MapPin size={14} />
            Habitats Registrados
          </h3>
          <div className="tag-cloud">
            {monster.habitatsPt.map((hab) => (
              <span key={hab} className="parchment-tag">
                🗺️ {hab}
              </span>
            ))}
          </div>
        </div>
      )}

      {relatedMonsters.length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <GitBranch size={14} />
            Parentes & Variantes ({relatedMonsters.length})
          </h3>
          <div className="related-monsters-grid">
            {relatedMonsters.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="related-monster-chip"
                onClick={() => onSelectMonster(rel.id)}
                title={`Abrir ficha de ${rel.name}`}
              >
                <span className="related-chip-icon-wrap">
                  <MonsterImage
                    src={rel.iconUrl}
                    fallbackSrc={rel.renderUrl}
                    alt={rel.name}
                    className="related-chip-icon"
                  />
                </span>
                <span className="related-chip-name">{rel.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GamesSection({ monster }) {
  return (
    <div className="journal-section" style={{ marginBottom: 0 }}>
      <h3 className="journal-section-title">
        <Gamepad2 size={14} />
        Aparições na Série Principal ({monster.games?.length || 0})
      </h3>
      <div className="games-list">
        {(monster.games || []).map((game) => {
          const meta = GAMES_META[game];
          return (
            <div key={game} className="game-entry-card">
              <div>
                <div className="game-entry-title">{meta?.short || game}</div>
                <div className="game-entry-sub">
                  {game} {meta?.gen ? `• ${meta.gen}` : ''}
                </div>
              </div>
              {meta?.year && (
                <span
                  className="game-year-seal"
                  style={{ background: meta.color }}
                >
                  {meta.year}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PersonalNotesSection({
  monster,
  noteText,
  onChangeNote,
  hasMiniCrown,
  hasGoldCrown,
  onToggleMiniCrown,
  onToggleGoldCrown,
}) {
  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <Crown size={14} />
          Registro de Coroas da Guilda
        </h3>
        <div className="crown-toggle-grid">
          <button
            type="button"
            className={`crown-card-btn ${hasMiniCrown ? 'active-mini' : ''}`}
            onClick={() => onToggleMiniCrown(monster.id)}
          >
            <Crown size={16} />
            <div>
              <strong>Coroa Miniatura</strong>
              <span>
                {monster.size?.mini
                  ? `≤ ${(monster.size.mini / 100).toFixed(2)} m`
                  : hasMiniCrown
                    ? 'Registrada ✓'
                    : 'Marcar obtida'}
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`crown-card-btn ${hasGoldCrown ? 'active-gold' : ''}`}
            onClick={() => onToggleGoldCrown(monster.id)}
          >
            <Crown size={16} />
            <div>
              <strong>Coroa de Ouro</strong>
              <span>
                {monster.size?.gold
                  ? `≥ ${(monster.size.gold / 100).toFixed(2)} m`
                  : hasGoldCrown
                    ? 'Registrada ✓'
                    : 'Marcar obtida'}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="journal-section">
        <h3 className="journal-section-title">
          <Feather size={14} />
          Anotações Pessoais à Tinta
        </h3>
        <textarea
          className="ink-notebook-textarea"
          rows={7}
          placeholder={`Anote aqui sua build, arma favorita, padrões de ataque ou lembretes contra ${monster.name}...`}
          value={noteText || ''}
          onChange={(e) => onChangeNote(monster.id, e.target.value)}
        />
        <p className="ink-notebook-hint">
          Salvo automaticamente no seu caderno (e sincronizado na nuvem se conectado ao Google).
        </p>
      </div>
    </div>
  );
}

export default function MonsterDossierPage({
  monster,
  allMonsters,
  onSelectMonster,
  activeTab,
  onTabChange,
  isSpreadMode,
  onToggleSpread,
  isMobile,
  onMobileBack,
  flipKey,
  flipDirection,
  isFavorite,
  isHunted,
  hasMiniCrown,
  hasGoldCrown,
  personalNote,
  onToggleFavorite,
  onToggleHunted,
  onToggleMiniCrown,
  onToggleGoldCrown,
  onChangeNote,
  onShareMonster,
  shareCopied,
  onStartCompareWith,
  onOpenLightbox,
  onPrev,
  onNext,
  currentIndex,
  totalFiltered,
}) {
  const touchStartRef = useRef(null);
  const relatedMonsters = useMemo(
    () => getRelatedMonsters(monster, allMonsters),
    [monster, allMonsters]
  );

  const handleTouchStart = (e) => {
    if (!isMobile || e.touches.length !== 1) return;
    const target = e.target;
    if (
      target?.closest?.(
        '.notes-tabs, .hitzone-table-wrap, button, a, input, textarea, select'
      )
    ) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e) => {
    if (!isMobile || !touchStartRef.current || e.changedTouches.length !== 1) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    if (
      dt < 550 &&
      Math.abs(dx) > 88 &&
      Math.abs(dy) < 48 &&
      Math.abs(dx) > Math.abs(dy) * 2.2
    ) {
      if (dx < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  if (!monster) {
    return (
      <section className="parchment-page parchment-page--right">
        <div className="empty-parchment">
          Selecione um monstro no índice para consultar suas anotações ecológicas.
        </div>
      </section>
    );
  }

  const dangerCount = monster.danger
    ? Math.max(1, Math.min(10, Math.round(monster.danger)))
    : null;

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const hasPersonalContent =
    Boolean(personalNote && personalNote.trim()) || hasMiniCrown || hasGoldCrown;

  const renderPortrait = (fullPlate = false) => (
    <div
      className="portrait-frame"
      onClick={() => onOpenLightbox(monster)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpenLightbox(monster);
      }}
      title="Clique para ampliar a ilustração oficial"
    >
      {monster.iconUrl && (
        <MonsterImage
          src={monster.iconUrl}
          alt={`Emblema de ${monster.name}`}
          className="portrait-corner-icon"
          loading="eager"
        />
      )}
      <MonsterImage
        src={monster.renderUrl}
        fallbackSrc={monster.iconUrl}
        alt={`Ilustração oficial de ${monster.name}`}
        className="monster-render-img"
        loading="eager"
      />
      <span className="portrait-zoom-hint">
        <Maximize2 size={10} />
        {fullPlate ? 'Ampliar' : 'Zoom'}
      </span>
    </div>
  );

  const renderTitleBlock = () => (
    <div className="monster-title-block">
      <span className="species-tag">
        {monster.speciesPt || translateSpecies(monster.speciesEn)}
      </span>
      <h1 className="monster-name-heading">{monster.name}</h1>
      {monster.titlePt && (
        <p className="monster-epithet">“{monster.titlePt}”</p>
      )}

      <div className="dossier-quick-stats">
        {dangerCount && (
          <span className="stat-seal" title={`Nível de ameaça ${dangerCount}/10`}>
            Ameaça:
            <span className="danger-stars">
              {'★'.repeat(Math.min(6, Math.ceil(dangerCount / 1.5)))}
            </span>
          </span>
        )}
        <span className="stat-seal">
          <Gamepad2 size={12} />
          {monster.games?.length || 1}{' '}
          {(monster.games?.length || 1) === 1 ? 'título' : 'títulos'}
        </span>
        {monster.size?.base && (
          <span className="stat-seal" title="Comprimento médio registrado">
            <Ruler size={12} />
            {(monster.size.base / 100).toFixed(1)} m
          </span>
        )}
      </div>

      <div className="dossier-action-row">
        <button
          type="button"
          className={`wax-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => onToggleFavorite(monster.id)}
        >
          <Star size={12} fill={isFavorite ? 'currentColor' : 'none'} />
          {isFavorite ? 'Favorito' : 'Favoritar'}
        </button>
        <button
          type="button"
          className={`wax-btn ${isHunted ? 'active' : ''}`}
          onClick={() => onToggleHunted(monster.id)}
        >
          <CheckCircle2 size={12} />
          {isHunted ? 'Caçado' : 'Caçado?'}
        </button>
        <button
          type="button"
          className={`wax-btn ${shareCopied ? 'active' : ''}`}
          onClick={() => onShareMonster(monster)}
          title="Compartilhar link direto deste monstro"
        >
          {shareCopied ? <Check size={12} /> : <Share2 size={12} />}
          {shareCopied ? 'Copiado!' : 'Enviar'}
        </button>
        <button
          type="button"
          className="wax-btn"
          onClick={() => onStartCompareWith(monster.id)}
          title="Comparar este monstro com outro lado a lado"
        >
          <Swords size={12} />
          Duelo
        </button>
        {!isMobile && (
          <button
            type="button"
            className="wax-btn"
            onClick={onToggleSpread}
            title={
              isSpreadMode
                ? 'Voltar à visualização com índice'
                : 'Expandir ficha nas duas páginas do livro'
            }
          >
            {isSpreadMode ? <ArrowLeft size={12} /> : <BookOpen size={12} />}
            {isSpreadMode ? 'Índice' : '2 Páginas'}
          </button>
        )}
      </div>
    </div>
  );

  // ====== TWO-PAGE ILLUMINATED SPREAD MODE (DESKTOP ONLY) ======
  if (!isMobile && isSpreadMode) {
    return (
      <>
        <section
          key={`spread-left-${monster.id}-${flipKey}`}
          className={`parchment-page parchment-page--left ${animClass}`}
          aria-label={`Prancha ilustrada de ${monster.name}`}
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
              <h2 className="page-title">
                <BookOpen size={17} />
                Prancha Ecológica
              </h2>
              <button
                type="button"
                className="page-nav-btn"
                onClick={onToggleSpread}
              >
                <ArrowLeft size={13} />
                Índice
              </button>
            </div>

            <div className="dossier-hero full-plate">
              {renderPortrait(true)}
              {renderTitleBlock()}
            </div>

            <div className="spread-games-strip" style={{ marginTop: 10 }}>
              <GamesSection monster={monster} />
            </div>

            <div className="page-footer">
              <button
                type="button"
                className="page-nav-btn"
                onClick={onPrev}
                disabled={totalFiltered <= 1}
              >
                <ChevronLeft size={14} />
                Anterior
              </button>
              <span>
                Registro {currentIndex + 1} de {totalFiltered}
              </span>
            </div>
          </div>
        </section>

        <section
          key={`spread-right-${monster.id}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={`Anotações detalhadas de ${monster.name}`}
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
              <h2 className="page-title">
                <ScrollText size={17} />
                Anotações do Caçador
              </h2>
              <span className="page-counter">Fólio II</span>
            </div>

            <div className="notes-scroll-area">
              <EcologySection
                monster={monster}
                relatedMonsters={relatedMonsters}
                onSelectMonster={onSelectMonster}
              />
              <div className="ornamental-divider">⚔</div>
              <WeaknessSection monster={monster} />
              <div className="ornamental-divider">✒</div>
              <PersonalNotesSection
                monster={monster}
                noteText={personalNote}
                onChangeNote={onChangeNote}
                hasMiniCrown={hasMiniCrown}
                hasGoldCrown={hasGoldCrown}
                onToggleMiniCrown={onToggleMiniCrown}
                onToggleGoldCrown={onToggleGoldCrown}
              />
            </div>

            <div className="page-footer">
              <span>Guilda dos Caçadores</span>
              <button
                type="button"
                className="page-nav-btn"
                onClick={onNext}
                disabled={totalFiltered <= 1}
              >
                Próximo
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ====== RIGHT-PAGE (DESKTOP) OR FULL-PAGE (MOBILE WITH SWIPE) ======
  return (
    <section
      key={`dossier-${monster.id}-${flipKey}`}
      className={`parchment-page parchment-page--right ${animClass}`}
      aria-label={`Ficha de ${monster.name}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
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
              onClick={onMobileBack}
            >
              <ArrowLeft size={14} />
              Voltar ao Índice
            </button>
          ) : (
            <h2 className="page-title">
              <ScrollText size={17} />
              Anotações do Caçador
            </h2>
          )}
          <span className="page-counter">
            #{String(currentIndex + 1).padStart(3, '0')} / {totalFiltered}
          </span>
        </div>

        <div className="dossier-hero">
          {renderPortrait(false)}
          {renderTitleBlock()}
        </div>

        <div className="notes-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ecology'}
            className={`notes-tab-btn ${activeTab === 'ecology' ? 'active' : ''}`}
            onClick={() => onTabChange('ecology')}
          >
            <ScrollText size={13} />
            História
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'weaknesses'}
            className={`notes-tab-btn ${
              activeTab === 'weaknesses' ? 'active' : ''
            }`}
            onClick={() => onTabChange('weaknesses')}
          >
            <Flame size={13} />
            Fraquezas & Kit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'games'}
            className={`notes-tab-btn ${activeTab === 'games' ? 'active' : ''}`}
            onClick={() => onTabChange('games')}
          >
            <Gamepad2 size={13} />
            Jogos ({monster.games?.length || 0})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            className={`notes-tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => onTabChange('notes')}
          >
            <Feather size={13} />
            Notas
            {hasPersonalContent && <span className="tab-ink-dot" />}
          </button>
        </div>

        <div className="notes-scroll-area">
          {activeTab === 'ecology' && (
            <EcologySection
              monster={monster}
              relatedMonsters={relatedMonsters}
              onSelectMonster={onSelectMonster}
            />
          )}
          {activeTab === 'weaknesses' && <WeaknessSection monster={monster} />}
          {activeTab === 'games' && <GamesSection monster={monster} />}
          {activeTab === 'notes' && (
            <PersonalNotesSection
              monster={monster}
              noteText={personalNote}
              onChangeNote={onChangeNote}
              hasMiniCrown={hasMiniCrown}
              hasGoldCrown={hasGoldCrown}
              onToggleMiniCrown={onToggleMiniCrown}
              onToggleGoldCrown={onToggleGoldCrown}
            />
          )}
        </div>

        <div className="page-footer">
          <button
            type="button"
            className="page-nav-btn"
            onClick={onPrev}
            disabled={totalFiltered <= 1}
          >
            <ChevronLeft size={14} />
            Anterior
          </button>
          <span>
            {isMobile ? 'Deslize ← → para virar' : 'Use ← → para folhear'}
          </span>
          <button
            type="button"
            className="page-nav-btn"
            onClick={onNext}
            disabled={totalFiltered <= 1}
          >
            Próximo
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
